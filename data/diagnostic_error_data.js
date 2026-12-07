/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.0 — Diagnostic, ETA & Error Topic Map
   IIFE Classic Script -> window.APTIS.data.hub
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};

  // 20 Diagnostic X-Ray Items (4 pillars × 5 items, spanning A0 -> B2)
  // UI appends "❓ Chưa biết (Bỏ qua để đo thật)" automatically to prevent guessing noise.
  var diagnosticItems = [
    // === PILLAR 1: IPA & LISTENING DECODING (5 items) ===
    {
      id: "D_IPA_1",
      pillar: "ipa",
      level_weight: 1,
      requires_audio: true,
      clip_slug: "pair_seats_a_f",
      audio_text: "seats",
      prompt_vi: "Nghe từ mẫu Anh–Anh (bấm 🔊 Nghe) và chọn đúng từ bạn nghe được (cẩn thận cặp /iː/ vs /ɪ/):",
      options: [
        "seats (/siːts/ — ghế ngồi, âm dài căng)",
        "sits (/sɪts/ — ngồi xuống, âm ngắn giật)",
        "sets (/sets/ — đặt để, âm /e/)"
      ],
      answer: 0,
      explain_vi: "Âm /iː/ trong 'seats' kéo dài ~1.6x và căng khóe miệng; còn 'sits' (/sɪts/) đọc ngắn và thả lỏng môi. Lỗi lẫn 2 âm này rất hay gài bẫy ở Listening Part 1–2.",
      link_node: "ipa:p_ii"
    },
    {
      id: "D_IPA_2",
      pillar: "ipa",
      level_weight: 2,
      requires_audio: true,
      clip_slug: "pair_can_b_f",
      audio_text: "I can't go.",
      prompt_vi: "Nghe câu mẫu BrE và phân biệt bẫy đặc sản Anh–Anh (can /kən/ vs can't /kɑːnt/):",
      options: [
        "I can't go. (KHÔNG thể — âm /ɑː/ mở rộng, kéo dài)",
        "I can go. (CÓ thể — âm schwa /ə/ rất ngắn, lướt)",
        "I couldn't go. (Quá khứ)"
      ],
      answer: 0,
      explain_vi: "Trong giọng BrE, âm /t/ cuối 'can't' thường bị nuốt nhẹ! Hãy nghe nguyên âm: 'can' lướt ngắn /kən/, còn 'can't' mở rộng kéo dài /kɑːnt/.",
      link_node: "ipa:pair_can_cant"
    },
    {
      id: "D_IPA_3",
      pillar: "ipa",
      level_weight: 2,
      requires_audio: true,
      clip_slug: "pair_bad_a_f",
      audio_text: "bad",
      prompt_vi: "Nghe từ mẫu BrE và phân biệt cặp nguyên âm người Việt hay lẫn (/æ/ vs /e/):",
      options: [
        "bad (/bæd/ — tệ, xấu, mở hàm sâu)",
        "bed (/bed/ — cái giường, hàm mở vừa)",
        "bud (/bʌd/ — chồi non)"
      ],
      answer: 0,
      explain_vi: "Âm /æ/ đòi hỏi hạ hàm xuống sâu hơn hẳn chữ 'e' tiếng Việt. Nếu khép hàm, 'bad' sẽ biến thành 'bed'.",
      link_node: "ipa:p_ae"
    },
    {
      id: "D_IPA_4",
      pillar: "ipa",
      level_weight: 2,
      requires_audio: false,
      clip_slug: "pair_worked_a_f",
      audio_text: "worked",
      prompt_vi: "Từ nào sau đây có đuôi '-ed' đọc thành /t/ (1 âm tiết, KHÔNG tách thêm âm /ɪd/)?",
      options: [
        "worked (/wɜːkt/)",
        "waited (/ˈweɪtɪd/)",
        "needed (/ˈniːdɪd/)",
        "decided (/dɪˈsaɪdɪd/)"
      ],
      answer: 0,
      explain_vi: "Chỉ đọc '-ed' là /ɪd/ khi âm cuối gốc là /t/ hoặc /d/ (waited, needed, decided). Sau âm vô thanh /k/ trong 'work', đọc gọn 1 âm tiết thành /wɜːkt/.",
      link_node: "ipa:pair_worked_waited"
    },
    {
      id: "D_IPA_5",
      pillar: "ipa",
      level_weight: 3,
      requires_audio: false,
      clip_slug: "pair_15_b_f",
      audio_text: "fifty",
      prompt_vi: "Bẫy số Listening Part 1: Bấm nghe (hoặc đọc quy tắc trọng âm) — từ nào nhấn trọng âm ở âm tiết ĐẦU TIÊN (âm sau rơi nhẹ thành /ti/)?",
      options: [
        "fifty (/ˈfɪfti/ — 50)",
        "fifteen (/ˌfɪfˈtiːn/ — 15)",
        "thirteen (/ˌθɜːˈtiːn/ — 13)",
        "eighteen (/ˌeɪˈtiːn/ — 18)"
      ],
      answer: 0,
      explain_vi: "Nhóm -ty (fifty, thirty, forty) nhấn mạnh âm tiết 1 ('FIF-ty') và đuôi ngắn; nhóm -teen (fifteen, thirteen) nhấn mạnh đuôi /ˈtiːn/ kéo dài.",
      link_node: "ipa:pair_fifteen_fifty"
    },

    // === PILLAR 2: GRAMMAR SKELETON (5 items: A0 -> A2 -> B1 -> B2) ===
    {
      id: "D_GRAM_1",
      pillar: "grammar",
      level_weight: 1,
      prompt_vi: "[A0] Chọn câu đúng (tránh lỗi dịch từ tiếng Việt quên động từ To Be trước tính từ): 'Cô ấy rất thân thiện.'",
      options: [
        "She is very friendly.",
        "She very friendly.",
        "She does very friendly.",
        "She are very friendly."
      ],
      answer: 0,
      explain_vi: "Luật 1 câu = 1 động từ chính: tiếng Việt nói 'Cô ấy rất thân thiện' không cần 'là', nhưng tiếng Anh BẮT BUỘC có động từ 'is' trước tính từ 'friendly'.",
      link_node: "gram:G0-03"
    },
    {
      id: "D_GRAM_2",
      pillar: "grammar",
      level_weight: 1,
      prompt_vi: "[A1] Hoàn thành câu với mốc thời gian quá khứ xác định: 'I ___ my former English teacher at the library yesterday.'",
      options: [
        "met",
        "meet",
        "have met",
        "am meeting"
      ],
      answer: 0,
      explain_vi: "Có trạng từ chỉ thời gian quá khứ đã kết thúc ('yesterday') → dùng Quá khứ đơn (V2 'met'), không dùng Hiện tại hoàn thành.",
      link_node: "gram:G1-03"
    },
    {
      id: "D_GRAM_3",
      pillar: "grammar",
      level_weight: 2,
      prompt_vi: "[A2] Chọn câu ĐÚNG ngữ pháp (tránh các bẫy dịch Việt–Anh kinh điển trong đề Aptis):",
      options: [
        "We need to discuss the new plan.",
        "We need to discuss about the new plan.",
        "My teacher gave me an useful advice.",
        "Although it rained heavily, but we arrived on time."
      ],
      answer: 0,
      explain_vi: "'discuss' là ngoại động từ đi thẳng với tân ngữ (cấm 'discuss about'); 'advice' không đếm được (cấm 'an advice'); 'Although' không đi cùng 'but'.",
      link_node: "gram:G1-08"
    },
    {
      id: "D_GRAM_4",
      pillar: "grammar",
      level_weight: 3,
      prompt_vi: "[B1] Hoàn thành câu điều kiện loại 2 (giả định trái hiện tại): 'If I ___ more free time during the week, I would join the club.'",
      options: [
        "had",
        "have",
        "will have",
        "would have"
      ],
      answer: 0,
      explain_vi: "Câu điều kiện loại 2 (vế chính 'would join') → mệnh đề 'If' chia Quá khứ đơn giả định ('had'). Không đặt 'would' trong vế 'If'.",
      link_node: "gram:G2-04"
    },
    {
      id: "D_GRAM_5",
      pillar: "grammar",
      level_weight: 4,
      prompt_vi: "[B2 Core] Chọn đáp án đúng bẫy Verb Pattern hay thi nhất trong Aptis: 'I am really looking forward to ___ my classmates at the reunion.'",
      options: [
        "meeting",
        "meet",
        "met",
        "be met"
      ],
      answer: 0,
      explain_vi: "Trong 'look forward to' và 'get used to', chữ 'to' là GIỚI TỪ chứ không phải 'to + V0', nên phía sau bắt buộc dùng V-ing ('meeting').",
      link_node: "gram:G2-06"
    },

    // === PILLAR 3: CORE VOCABULARY LADDER (5 items: A1 -> A2 -> B1 -> B2) ===
    {
      id: "D_VOC_1",
      pillar: "vocab",
      level_weight: 1,
      prompt_vi: "[A1] Từ nào sau đây có nghĩa là 'bận rộn'?",
      options: [
        "busy (/ˈbɪzi/)",
        "early (/ˈɜːli/)",
        "easy (/ˈiːzi/)",
        "cheap (/tʃiːp/)"
      ],
      answer: 0,
      explain_vi: "'busy' (/ˈbɪzi/ — âm /ɪ/, không đọc 'bu-si') = bận rộn; 'early' = sớm; 'easy' = dễ dàng; 'cheap' = rẻ.",
      link_node: "voc:a1_busy"
    },
    {
      id: "D_VOC_2",
      pillar: "vocab",
      level_weight: 2,
      prompt_vi: "[A2 Collocation] Chọn động từ đi đúng với danh từ 'research' / 'homework': 'Students have to ___ some research before the presentation.'",
      options: [
        "do",
        "make",
        "take",
        "create"
      ],
      answer: 0,
      explain_vi: "Cụm cố định chuẩn Anh–Anh: 'do research / do homework / do an assignment' (KHÔNG dùng 'make research' dù tiếng Việt dịch là 'làm nghiên cứu').",
      link_node: "voc:hub_do"
    },
    {
      id: "D_VOC_3",
      pillar: "vocab",
      level_weight: 2,
      prompt_vi: "[A2–B1 Confusable] Chọn từ đúng nghĩa 'cho mượn': 'Could you ___ me your notes from yesterday's lecture?'",
      options: [
        "lend",
        "borrow",
        "rent",
        "keep"
      ],
      answer: 0,
      explain_vi: "'lend someone something' = cho ai mượn (hướng ra ngoài); còn 'borrow something from someone' = mượn từ ai (hướng về mình).",
      link_node: "voc:conf_borrow_lend"
    },
    {
      id: "D_VOC_4",
      pillar: "vocab",
      level_weight: 3,
      prompt_vi: "[B1→B2 Synonym] Từ nào đồng nghĩa sát nhất và nâng band tốt cho 'harmful / very bad' trong Writing & Reading Aptis?",
      options: [
        "detrimental",
        "beneficial",
        "substantial",
        "temporary"
      ],
      answer: 0,
      explain_vi: "Thang nâng từ: bad (A1) → unhealthy (A2) → harmful (B1) → detrimental (B2/C1: gây hại nghiêm trọng).",
      link_node: "voc:v_upgrade_02"
    },
    {
      id: "D_VOC_5",
      pillar: "vocab",
      level_weight: 4,
      prompt_vi: "[B2 Core Collocation] Điền cụm từ cố định hay gặp trong đề Aptis Work: 'Our team worked overtime to ___ a tight deadline.'",
      options: [
        "meet",
        "arrive",
        "reach",
        "pass"
      ],
      answer: 0,
      explain_vi: "Collocation chuẩn: 'meet a tight deadline' (kịp hạn chót sát sao) — đây là dạng câu chiếm tới 40% (10/25 câu) điểm Core Vocabulary.",
      link_node: "voc:v_work_02"
    },

    // === PILLAR 4: OUTPUT & SENTENCE ASSEMBLY (5 items: A0 -> B2) ===
    {
      id: "D_OUT_1",
      pillar: "output",
      level_weight: 1,
      prompt_vi: "[A0–A1] Sắp xếp 4 mảnh sau thành 1 câu đúng trật tự tiếng Anh: '(1) in the evening / (2) usually / (3) listen to music / (4) I'",
      options: [
        "I usually listen to music in the evening.",
        "I listen to music usually in the evening.",
        "Usually listen I to music in the evening.",
        "In the evening usually I to music listen."
      ],
      answer: 0,
      explain_vi: "Trật tự chuẩn câu đơn: Chủ ngữ (I) + Trạng từ tần suất (usually) + Động từ chính (listen to music) + Thời gian đặt cuối câu (in the evening).",
      link_node: "gram:G0-02"
    },
    {
      id: "D_OUT_2",
      pillar: "output",
      level_weight: 2,
      prompt_vi: "[A2 Speaking P1] Chọn câu trả lời nối lý do tự nhiên & đúng ngữ pháp cho câu hỏi 'Why do you enjoy studying at the library?'",
      options: [
        "I enjoy studying at the library because it helps me stay focused.",
        "I enjoy study at the library because of it is quiet.",
        "Because the library is quiet, so I like studying there.",
        "I very like library because help me focus."
      ],
      answer: 0,
      explain_vi: "Sau 'enjoy' là V-ing ('studying'); sau 'because' là mệnh đề S+V ('it helps...'); không dùng 'very like' và không ghép thừa 'because ... so ...'.",
      link_node: "gram:G2-08"
    },
    {
      id: "D_OUT_3",
      pillar: "output",
      level_weight: 2,
      prompt_vi: "[B1 Writing P4b] Bạn viết email TRANG TRỌNG gửi Ban quản lý CLB (120–150 từ). Câu mở đầu nào đúng văn phong nhất?",
      options: [
        "I am writing to express my concern regarding the recent change to the club schedule.",
        "Hey there, why did you change the club schedule without asking us?",
        "I write this email for ask you about the new schedule change.",
        "Tell me quickly when the new club schedule will start."
      ],
      answer: 0,
      explain_vi: "Writing Part 4b bắt buộc giữ văn phong trang trọng (Formal Register): mở đầu bằng 'I am writing to express my concern regarding...', tránh từ lóng hoặc mệnh lệnh.",
      link_node: "voc:v_formal_01"
    },
    {
      id: "D_OUT_4",
      pillar: "output",
      level_weight: 3,
      prompt_vi: "[B1–B2 Speaking P2] Khi miêu tả tranh Speaking Part 2 (45 giây), câu mở đầu nào đúng ngữ pháp và ăn điểm nhất?",
      options: [
        "In this picture, I can see a group of colleagues discussing a project in a bright office.",
        "This picture have many people and they talk together very happy.",
        "I look this picture see an office and laptops very nice.",
        "The photo is show some workers who sitting at a table."
      ],
      answer: 0,
      explain_vi: "Khung miêu tả tranh chuẩn dùng Hiện tại tiếp diễn / cấu trúc 'see + O + V-ing' ('see colleagues discussing...'), tránh lỗi 'is show' hay thiếu to be.",
      link_node: "voc:v_pic_01"
    },
    {
      id: "D_OUT_5",
      pillar: "output",
      level_weight: 4,
      prompt_vi: "[B2 Output Upgrade] Nâng cấp câu 'I like travelling because it is fun' lên mức B2 tự nhiên cho Speaking P3–P4 & Writing:",
      options: [
        "What draws me to travelling is that it broadens my horizons and helps me recharge my batteries.",
        "Travelling is very fun and interesting for me to go every year.",
        "I am really liking to travel because it make me feel good.",
        "Despite travelling is expensive, but it gives me many joys."
      ],
      answer: 0,
      explain_vi: "Dùng mệnh đề danh ngữ 'What draws me to [X] is that...' kết hợp collocation B2 ('broaden one's horizons', 'recharge my batteries') giúp tăng mạnh điểm Lexical & Grammar.",
      link_node: "voc:v_upgrade_09"
    }
  ];

  // Honest ETA Models & Cambridge/Aptis Strategy
  var etaModels = {
    levels: {
      A0: {
        key: "A0",
        label: "A0 — Mất gốc toàn diện (True Zero)",
        badge: "badge-red",
        totalHoursRange: [450, 600],
        recommendedRhythm: "zero90",
        weeksByRhythm: {
          floor20: { label: "~190–250 tuần (Quá chậm!)", range: [190, 250], feasible24w: false },
          target60: { label: "~44–60 tuần (10–14 tháng)", range: [44, 60], feasible24w: false },
          zero90: { label: "~32–44 tuần (8–11 tháng @ 90–120p/ngày)", range: [32, 44], feasible24w: false }
        },
        firstNodes: ["ipa:p_schwa", "gram:G0-02", "voc:a1_core"],
        advice_vi: "Bạn cần xây lại từ âm thanh cốt lõi (16 âm IPA P0), luật câu đơn S–V–O và 500 từ A1 sống còn. Tuyệt đối KHÔNG nhảy vào đề thi 162 phút lúc này."
      },
      A1: {
        key: "A1",
        label: "A1 — Hổng nền phát âm & khung câu (False Beginner)",
        badge: "badge-amber",
        totalHoursRange: [260, 350],
        recommendedRhythm: "target60",
        weeksByRhythm: {
          floor20: { label: "~110–145 tuần (Chỉ đủ giữ chuỗi!)", range: [110, 145], feasible24w: false },
          target60: { label: "~24–32 tuần (@ 60–90p/ngày)", range: [24, 32], feasible24w: true },
          zero90: { label: "~18–24 tuần (@ 90–120p/ngày)", range: [18, 24], feasible24w: true }
        },
        firstNodes: ["ipa:pair_can_cant", "gram:G1-01", "voc:hub_do"],
        advice_vi: "Bạn đã có ít vốn chữ rời rạc nhưng hay rụng âm cuối, lẫn thì đơn/quá khứ và dịch word-by-word từ tiếng Việt. Nhịp 60–90p/ngày giúp bạn vào Thực chiến B2 sau ~12 tuần xây nền."
      },
      A2: {
        key: "A2",
        label: "A2 — Mất gốc nhẹ / Quên phản xạ (Bridge Ready)",
        badge: "badge-blue",
        totalHoursRange: [180, 250],
        recommendedRhythm: "target60",
        weeksByRhythm: {
          floor20: { label: "~75–105 tuần (Không kịp thi 24w)", range: [75, 105], feasible24w: false },
          target60: { label: "~16–22 tuần (@ 60–90p/ngày)", range: [16, 22], feasible24w: true },
          zero90: { label: "~12–16 tuần (@ 90–120p/ngày)", range: [12, 16], feasible24w: true }
        },
        firstNodes: ["ipa:p_schwa", "gram:G2-04", "voc:v_upgrade_02"],
        advice_vi: "Nền ngữ pháp & từ vựng thụ động của bạn khá ổn! Chỉ cần vá nhanh Connected Speech, Collocations và khung Speaking/Writing trong 4–6 tuần trước khi bước vào 12 tuần Thực chiến v3.6."
      },
      "B1+": {
        key: "B1+",
        label: "B1+ — Đủ nền tảng, sẵn sàng Thực Chiến B2",
        badge: "badge-green",
        totalHoursRange: [70, 120],
        recommendedRhythm: "target60",
        weeksByRhythm: {
          floor20: { label: "~30–50 tuần (Cần tăng tốc)", range: [30, 50], feasible24w: false },
          target60: { label: "~8–12 tuần (@ 60p/ngày)", range: [8, 12], feasible24w: true },
          zero90: { label: "~6–9 tuần (@ 90p/ngày)", range: [6, 9], feasible24w: true }
        },
        firstNodes: ["gram:G2-06", "voc:v_work_02", "trap:L2"],
        advice_vi: "Bạn đã sẵn sàng bật chế độ 🎯 Thực Chiến v3.6 ngay! Hãy tận dụng Sổ Lỗi (Mistake Graveyard) để vá đúng những bẫy Listening/Core khiến bạn mất điểm vùng biên."
      }
    },
    rhythms: {
      rescue5: {
        key: "rescue5",
        label: "🚑 5p Cứu chuỗi (Ngày bận)",
        dailyMin: 5,
        vocabCap: 5,
        desc_vi: "Chỉ ôn 5 thẻ FSRS gấp nhất + 1 lỗi đang chảy máu để không đứt mạch thói quen."
      },
      floor20: {
        key: "floor20",
        label: "🌱 20p Streak Floor (Sàn giữ chuỗi)",
        dailyMin: 20,
        vocabCap: 6,
        desc_vi: "Lưu ý trung thực: 20p/ngày (= ~56h sau 24 tuần) CHỈ là sàn giữ chuỗi tránh bỏ cuộc, KHÔNG đủ đưa người mất gốc lên B2 trong 24 tuần nếu không cộng thêm giờ luyện kỹ năng."
      },
      target60: {
        key: "target60",
        label: "🎯 60–90p Target B2 (220–350h)",
        dailyMin: 75,
        vocabCap: 12,
        desc_vi: "Autopilot 20p Xây Nền + 40–70p Nghe/Đọc/Nói/Viết thực chiến (khóa lý thuyết LFL ≤ 25–30%). Khớp chuẩn False Beginner A1–A2 đạt B2 trong 16–24 tuần."
      },
      zero90: {
        key: "zero90",
        label: "🔥 90–120p True Zero A0 (450–600h)",
        dailyMin: 105,
        vocabCap: 12,
        desc_vi: "Lộ trình chuyên sâu cho A0 mất gốc hoàn toàn: ~32–44 tuần bền bỉ để đạt chuẩn Cambridge 450–600 giờ lên B2 vững chắc."
      }
    }
  };

  var aptisStrategy = {
    formula: "W40 + R38 + Core≥35 + L34 (17/25)",
    thresholds: {
      listening: 34,
      reading: 38,
      writing: 40,
      speaking: 41,
      core_borderline: 30,
      core_safe: 35
    },
    targetModes: {
      overall_b2: {
        key: "overall_b2",
        label: "Overall B2 (2×B2 + 2×B1 + Core≥30)",
        note_vi: "Theo British Council §257, điểm Overall = trung bình làm tròn 4 kỹ năng: đạt 2 kỹ năng B2 (thường là Writing ≥40 + Reading ≥38) + 2 kỹ năng B1 (L≥24, S≥26) vẫn có thể ra Overall B2. Dùng Core ≥35 để cứu 1 kỹ năng vùng biên (thiếu 1–2 điểm)."
      },
      all4_b2: {
        key: "all4_b2",
        label: "Cả 4 kỹ năng đều đạt B2 (Chuẩn khắt khe)",
        note_vi: "Một số trường/cơ quan yêu cầu TỪNG kỹ năng đều ≥ B2 (L≥34 · R≥38 · W≥40 · S≥41), không cho phép lấy B2 bù B1. BẮT BUỘC kiểm tra văn bản chuẩn đầu ra của trường/đơn vị bạn trước khi đăng ký thi (lệ phí 2.000.000đ, không thi lẻ từng kỹ năng!)."
      }
    },
    reminders_vi: [
      "Kiểm tra kỹ chuẩn trường yêu cầu 'Overall B2' hay '4 kỹ năng B2' trước khi chốt mục tiêu.",
      "Chiến thuật tối ưu điểm cho người mất gốc: W40 + R38 gánh đầu + Core≥35 cứu vùng biên + L34 (chỉ cần đúng 17/25 câu: Part 1 13 câu + Part 2 4 câu) + luyện Speaking ≥41 từ Tuần 2.",
      "Giữ tỷ trọng Học lý thuyết/Graph (Language-Focused Learning: IPA + Grammar + Vocab Flashcard) ≤ 25–30% thời lượng ngày; ≥ 70% phải là Nghe/Đọc/Ghép câu Output thật."
    ]
  };

  // Exact mapping: 20/20 Core Grammar topics + 4 Core Vocab types + 4 Listening causes -> Canonical Node IDs
  var ERROR_TOPIC_MAP = {
    grammar: {
      "Articles": ["gram:G1-07"],
      "Cleft Sentences": ["gram:G3-06"],
      "Comparatives": ["gram:G1-09", "gram:G3-06"],
      "Conditionals": ["gram:G2-04", "gram:G3-01"],
      "Conjunctions": ["gram:G2-08", "gram:G3-08"],
      "Inversion": ["gram:G3-03"],
      "Modals": ["gram:G2-05", "gram:G3-02"],
      "Participle Clauses": ["gram:G3-04"],
      "Passive Voice": ["gram:G2-02", "gram:G3-07"],
      "Prepositions": ["gram:G1-08", "gram:G3-09"],
      "Quantifiers": ["gram:G1-10"],
      "Relative Clauses": ["gram:G2-03", "gram:G3-04", "gram:G3-07"],
      "Reported Speech": ["gram:G2-07"],
      "Subject-Verb Agreement": ["gram:G2-10", "gram:G1-01"],
      "Subjunctive": ["gram:G3-05"],
      "Subjunctive / Past Unreal": ["gram:G3-05", "gram:G3-01"],
      "Tenses": ["gram:G1-01", "gram:G1-03", "gram:G1-06"],
      "Uncountable Nouns": ["gram:G1-10"],
      "Verb Patterns": ["gram:G2-06"],
      "Vietnamese Errors": ["gram:G0-03", "gram:G1-08", "gram:G2-06"]
    },
    vocab: {
      "synonym": ["voc:v_upgrade_01", "voc:v_upgrade_02", "voc:v_upgrade_06"],
      "definition": ["voc:v_health_03", "voc:v_edu_04", "voc:v_travel_01"],
      "collocation": ["voc:v_work_02", "voc:v_edu_01", "voc:v_env_01"],
      "gapfill": ["voc:v_tech_03", "voc:v_formal_04", "voc:v_upgrade_03"]
    },
    listeningCauses: {
      sound: ["ipa:p_schwa", "ipa:pair_can_cant"],
      vocab: ["voc:a1_core"],
      trap: ["trap:L2"],
      speed: ["ipa:cs_bridge"]
    }
  };

  var LISTENING_CAUSE_OPTIONS = [
    {
      key: "sound",
      label: "🔊 Âm/nối âm",
      desc_vi: "Không nhận ra âm yếu schwa /ə/, âm cuối hoặc cặp can/can't",
      nodes: ERROR_TOPIC_MAP.listeningCauses.sound
    },
    {
      key: "vocab",
      label: "📚 Từ mới",
      desc_vi: "Không biết nghĩa từ hoặc cụm từ trong băng/câu hỏi",
      nodes: ERROR_TOPIC_MAP.listeningCauses.vocab
    },
    {
      key: "trap",
      label: "🪤 Bẫy đề",
      desc_vi: "Dính bẫy đổi ý (however/actually/originally), phủ định hoặc paraphrase",
      nodes: ERROR_TOPIC_MAP.listeningCauses.trap
    },
    {
      key: "speed",
      label: "⚡ Tốc độ",
      desc_vi: "Băng đọc nhanh, nối âm liền mạch không kịp tách từ",
      nodes: ERROR_TOPIC_MAP.listeningCauses.speed
    }
  ];

  function computeEtaPlan(levelKey, rhythmKey, examTargetKey) {
    var lv = etaModels.levels[levelKey] || etaModels.levels.A1;
    var rKey = etaModels.rhythms[rhythmKey] ? rhythmKey : lv.recommendedRhythm;
    var rInfo = etaModels.rhythms[rKey] || etaModels.rhythms.target60;
    var wInfo = lv.weeksByRhythm[rKey] || lv.weeksByRhythm.target60;
    var targetInfo = aptisStrategy.targetModes[examTargetKey] || aptisStrategy.targetModes.overall_b2;

    return {
      level: lv,
      rhythm: rInfo,
      weeks: wInfo,
      target: targetInfo,
      isFloorWarning: rKey === "floor20" || rKey === "rescue5"
    };
  }

  function evaluateDiagnostic(answers, options) {
    var opts = options && typeof options === "object" ? options : {};
    var noHeadphone = !!opts.noHeadphone;
    var pillars = {
      ipa: { score: 0, max: 0, pct: 0, wrongNodes: [], answered: 0, skipped: 0 },
      grammar: { score: 0, max: 0, pct: 0, wrongNodes: [], answered: 0, skipped: 0 },
      vocab: { score: 0, max: 0, pct: 0, wrongNodes: [], answered: 0, skipped: 0 },
      output: { score: 0, max: 0, pct: 0, wrongNodes: [], answered: 0, skipped: 0 }
    };

    diagnosticItems.forEach(function (item) {
      var p = pillars[item.pillar];
      if (!p) return;
      var ans = answers ? answers[item.id] : undefined;
      // If user has no headphones, exclude audio-required IPA items from max weight so IPA isn't falsely zeroed
      if (noHeadphone && item.requires_audio && (ans === undefined || ans === "unknown" || ans === "no_audio")) {
        p.skipped++;
        return;
      }
      var w = Number(item.level_weight) || 1;
      p.max += w;
      if (ans === "unknown" || ans === undefined || ans === null) {
        p.skipped++;
        if (item.link_node && p.wrongNodes.indexOf(item.link_node) === -1) {
          p.wrongNodes.push(item.link_node);
        }
      } else {
        p.answered++;
        if (Number(ans) === item.answer) {
          p.score += w;
        } else if (item.link_node && p.wrongNodes.indexOf(item.link_node) === -1) {
          p.wrongNodes.push(item.link_node);
        }
      }
    });

    var pillarPcts = {};
    var activePctSum = 0;
    var activeCount = 0;
    var weakestPillar = "ipa";
    var weakestPct = 101;

    ["ipa", "grammar", "vocab", "output"].forEach(function (k) {
      var p = pillars[k];
      if (p.max > 0) {
        p.pct = Math.round((p.score / p.max) * 100);
        activePctSum += p.pct;
        activeCount++;
        if (p.pct < weakestPct) {
          weakestPct = p.pct;
          weakestPillar = k;
        }
      } else {
        // Fallback when all IPA audio items were skipped due to no headphones
        p.pct = null;
      }
      pillarPcts[k] = p.pct !== null ? p.pct : 50;
    });

    var overallPct = activeCount > 0 ? Math.round(activePctSum / activeCount) : 0;
    var cefrLevel = "A0";
    var trackType = "true_zero";
    var recommendedMode = "foundation";
    var scaffoldLevel = 1;

    var minNonNullPct = Math.min(
      pillarPcts.ipa,
      pillarPcts.grammar,
      pillarPcts.vocab,
      pillarPcts.output
    );

    if (overallPct < 30 || (pillarPcts.grammar < 20 && pillarPcts.vocab < 30)) {
      cefrLevel = "A0";
      trackType = "true_zero";
      recommendedMode = "foundation";
      scaffoldLevel = 1;
    } else if (overallPct < 55) {
      cefrLevel = "A1";
      trackType = "false_beginner";
      recommendedMode = "foundation";
      scaffoldLevel = pillarPcts.output < 45 ? 1 : 2;
    } else if (overallPct < 75 || minNonNullPct < 50) {
      cefrLevel = "A2";
      trackType = "false_beginner";
      recommendedMode = "foundation";
      scaffoldLevel = pillarPcts.output < 60 ? 2 : 3;
    } else {
      cefrLevel = "B1+";
      trackType = "exam_ready";
      recommendedMode = "exam";
      scaffoldLevel = 4;
    }

    var frontierNodes = [];
    ["ipa", "grammar", "vocab", "output"].forEach(function (k) {
      pillars[k].wrongNodes.forEach(function (nid) {
        if (frontierNodes.indexOf(nid) === -1) frontierNodes.push(nid);
      });
    });
    if (!frontierNodes.length) {
      frontierNodes = etaModels.levels[cefrLevel].firstNodes.slice();
    }

    return {
      overallPct: overallPct,
      cefrLevel: cefrLevel,
      trackType: trackType,
      recommendedMode: recommendedMode,
      scaffoldLevel: scaffoldLevel,
      weakestPillar: weakestPillar,
      pillars: pillarPcts,
      pillarDetails: pillars,
      frontierNodes: frontierNodes.slice(0, 6),
      noHeadphone: noHeadphone
    };
  }

  APTIS.data.hub = {
    diagnosticItems: diagnosticItems,
    etaModels: etaModels,
    aptisStrategy: aptisStrategy,
    ERROR_TOPIC_MAP: ERROR_TOPIC_MAP,
    LISTENING_CAUSE_OPTIONS: LISTENING_CAUSE_OPTIONS,
    evaluateDiagnostic: evaluateDiagnostic,
    computeEtaPlan: computeEtaPlan
  };
})(window);
