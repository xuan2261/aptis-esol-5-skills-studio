#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "=== Aptis ESOL 5-Skills Master Studio (v3.6) - GitHub Release ==="
REPO_NAME="${1:-aptis-esol-5-skills-studio}"
if [ ! -d ".git" ]; then
  echo "Initializing clean Git repository on branch main..."
  git init -b main
  git add -A
  git commit -m "feat: Aptis ESOL 5-Skills Master Studio v3.6 (9 Tabs + 60 Studio MP3 + PDF v28)"
fi
if command -v gh >/dev/null 2>&1; then
  echo "Creating GitHub repo '${REPO_NAME}' and pushing main branch..."
  gh repo create "${REPO_NAME}" --public --source=. --remote=origin --push
  echo "Done! Enable GitHub Pages (Settings -> Pages -> Source: GitHub Actions) if not auto-enabled."
else
  echo "GitHub CLI (gh) not found. Create an empty repo on https://github.com/new named '${REPO_NAME}', then run:"
  echo "  git remote add origin https://github.com/<YOUR_USERNAME>/${REPO_NAME}.git"
  echo "  git push -u origin main"
fi
