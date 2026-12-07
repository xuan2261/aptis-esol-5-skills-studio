#!/usr/bin/env python3
"""
Generate authentic British English (BrE) MP3 audio clips for Aptis ESOL Studio v4.0 IPA module.
Uses Microsoft Edge Neural Voices:
  - en-GB-SoniaNeural (Female BrE)
  - en-GB-RyanNeural  (Male BrE, for multi-talker HVPT minimal pairs)

Outputs:
  - audio/ipa/<slug>.mp3 (short clips, target total size < 2 MB)
  - data/ipa_audio_manifest.js (window.APTIS.data.ipaAudioManifest)

Usage:
  python3 -m pip install --quiet edge-tts
  python3 scripts/generate_ipa_audio.py
"""

from __future__ import annotations

import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Tuple

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT_DIR / "data" / "ipa_foundation.js"
AUDIO_OUT_DIR = ROOT_DIR / "audio" / "ipa"
MANIFEST_FILE = ROOT_DIR / "data" / "ipa_audio_manifest.js"

FEMALE_VOICE = "en-GB-SoniaNeural"
MALE_VOICE = "en-GB-RyanNeural"
MAX_CONCURRENCY = 6


def load_ipa_dataset() -> dict:
    """Load window.APTIS.data.ipa via Node if present, else pure-Python fallback parser."""
    node_bin = shutil.which("node")
    if node_bin:
        cmd = [
            node_bin,
            "-e",
            (
                "global.window={};"
                f"require({json.dumps(str(DATA_FILE))});"
                "process.stdout.write(JSON.stringify(window.APTIS.data.ipa));"
            ),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return json.loads(res.stdout)

    # Pure-Python fallback parser for machines without Node.js
    raw = DATA_FILE.read_text(encoding="utf-8")
    phonemes = []
    for m in re.finditer(
        r'id:\s*"(?P<id>p_[^"]+)"[\s\S]*?priority:\s*"(?P<prio>P[012])"[\s\S]*?'
        r'clip:\s*"(?P<clip>ipa_[^"]+)"[\s\S]*?examples:\s*\[(?P<exs>[\s\S]*?)\]',
        raw,
    ):
        exs = []
        for em in re.finditer(
            r'word:\s*"(?P<word>[^"]+)"[\s\S]*?clip:\s*"(?P<clip>[^"]+)"',
            m.group("exs"),
        ):
            exs.append({"word": em.group("word"), "clip": em.group("clip")})
        phonemes.append(
            {
                "id": m.group("id"),
                "priority": m.group("prio"),
                "clip": m.group("clip"),
                "examples": exs,
            }
        )

    pairs = []
    for m in re.finditer(
        r'id:\s*"(?P<id>pair_[^"]+)"[\s\S]*?a:\s*\{(?P<a>[^}]+)\}[\s\S]*?b:\s*\{(?P<b>[^}]+)\}',
        raw,
    ):
        side_objs = {}
        for side_name, side_str in (("a", m.group("a")), ("b", m.group("b"))):
            w_m = re.search(r'word:\s*"([^"]+)"', side_str)
            c_m = re.search(r'clip:\s*"([^"]+)"', side_str)
            cm_m = re.search(r'clipMale:\s*"([^"]+)"', side_str)
            sp_m = re.search(r'speakText:\s*"([^"]+)"', side_str)
            side_objs[side_name] = {
                "word": w_m.group(1) if w_m else "",
                "clip": c_m.group(1) if c_m else "",
                "clipMale": cm_m.group(1) if cm_m else "",
                "speakText": sp_m.group(1) if sp_m else "",
            }
        pairs.append({"id": m.group("id"), **side_objs})

    return {"phonemes": phonemes, "minimalPairs": pairs}


def build_clip_jobs(dataset: dict) -> List[Tuple[str, str, str]]:
    """Return deduplicated list of (slug, text, voice)."""
    jobs: Dict[str, Tuple[str, str]] = {}

    for ph in dataset.get("phonemes", []):
        exs = ph.get("examples") or []
        p_clip = ph.get("clip")
        if p_clip and exs:
            jobs.setdefault(p_clip, (exs[0]["word"], FEMALE_VOICE))
        # Generate all 3 example clips for every P0 phoneme (and all 44 primary anchors above)
        if ph.get("priority") == "P0":
            for ex in exs:
                slug = ex.get("clip")
                word = ex.get("word")
                if slug and word:
                    jobs.setdefault(slug, (word, FEMALE_VOICE))

    for pair in dataset.get("minimalPairs", []):
        for side_key in ("a", "b"):
            side = pair.get(side_key) or {}
            text = side.get("speakText") or side.get("word")
            if not text:
                continue
            if side.get("clip"):
                jobs.setdefault(side["clip"], (text, FEMALE_VOICE))
            if side.get("clipMale"):
                jobs.setdefault(side["clipMale"], (text, MALE_VOICE))

    return [(slug, text, voice) for slug, (text, voice) in sorted(jobs.items())]


async def generate_one(
    edge_tts_mod,
    sem: asyncio.Semaphore,
    slug: str,
    text: str,
    voice: str,
    out_dir: Path,
) -> Tuple[str, bool, str]:
    out_path = out_dir / f"{slug}.mp3"
    if out_path.exists() and out_path.stat().st_size > 250:
        return slug, True, "cached"

    async with sem:
        last_err = ""
        for attempt in range(3):
            try:
                comm = edge_tts_mod.Communicate(text, voice)
                tmp_path = out_dir / f".{slug}.tmp.mp3"
                await comm.save(str(tmp_path))
                if tmp_path.exists() and tmp_path.stat().st_size > 250:
                    tmp_path.replace(out_path)
                    return slug, True, "generated"
                last_err = "empty output"
            except Exception as exc:  # noqa: BLE001
                last_err = str(exc)
                await asyncio.sleep(0.6 * (attempt + 1))
        return slug, False, last_err


def write_manifest(manifest_map: Dict[str, str]) -> None:
    lines = [
        "/* Auto-generated by scripts/generate_ipa_audio.py — do not edit manually */",
        "(function () {",
        "  window.APTIS = window.APTIS || {};",
        "  window.APTIS.data = window.APTIS.data || {};",
        "  window.APTIS.data.ipaAudioManifest = " + json.dumps(manifest_map, indent=2, sort_keys=True) + ";",
        "})();",
        "",
    ]
    MANIFEST_FILE.write_text("\n".join(lines), encoding="utf-8")


async def async_main() -> int:
    try:
        import edge_tts  # type: ignore
    except ImportError:
        print("ERROR: edge-tts is not installed. Run: python3 -m pip install --quiet edge-tts", file=sys.stderr)
        return 2

    dataset = load_ipa_dataset()
    jobs = build_clip_jobs(dataset)
    AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(MAX_CONCURRENCY)
    tasks = [generate_one(edge_tts, sem, slug, text, voice, AUDIO_OUT_DIR) for slug, text, voice in jobs]
    results = await asyncio.gather(*tasks)

    manifest: Dict[str, str] = {}
    failed: List[Tuple[str, str]] = []
    for slug, ok, status in results:
        out_path = AUDIO_OUT_DIR / f"{slug}.mp3"
        if ok and out_path.exists() and out_path.stat().st_size > 250:
            manifest[slug] = f"./audio/ipa/{slug}.mp3"
        else:
            failed.append((slug, status))

    write_manifest(manifest)

    total_bytes = sum((AUDIO_OUT_DIR / f"{s}.mp3").stat().st_size for s in manifest)
    total_mb = total_bytes / (1024 * 1024)
    print(f"Generated/verified {len(manifest)}/{len(jobs)} clips in {AUDIO_OUT_DIR} ({total_mb:.2f} MB)")
    if failed:
        print(f"Failed clips ({len(failed)}):", failed[:5], file=sys.stderr)
    return 0 if len(manifest) > 0 else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(async_main()))
