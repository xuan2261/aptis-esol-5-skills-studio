(function () {
  window.APTIS = window.APTIS || {};
  window.APTIS.data = window.APTIS.data || {};

  const phonemes = [
    // ================= 16 P0 KILLER PHONEMES FOR VIETNAMESE LEARNERS =================
    {
      id: "p_schwa",
      ipa: "/ə/",
      name_vi: "Schwa — Âm ơ thả lỏng",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 1, col: 1 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Đặt tay lên họng: rung rất nhẹ và cực ngắn (~0.08 giây). Toàn bộ môi, lưỡi, hàm thả lỏng 100% như tiếng thở nhẹ.",
      vn_trap: "Người Việt hay đọc rõ mọi nguyên âm theo mặt chữ ('for' thành 'pho', 'to' thành 'tu', 'cancellation' đọc 4 âm nặng) → vào băng Aptis BrE bị 'điếc đặc' các từ nối.",
      articulation_vi: "Môi mở hé tự nhiên, lưỡi nằm giữa khoang miệng không căng, phát ra tiếng 'ơ' cực ngắn và nhẹ ở âm tiết không trọng âm.",
      aptis_impact: "Chiếm ~30% tổng nguyên âm băng Listening BrE (từ chức năng: for, a, at, was, can /kən/). Làm chủ Schwa giúp bật nhịp stress-timed Speaking ≥41/50.",
      tract: { tongueX: 50, tongueY: 50, tipRaise: 0.1, lipRound: 0.15, jawOpen: 0.36, velumDrop: false, voiced: true, glideTo: null, vnGhost: [52, 42, "ơ (VN căng/dài)"] },
      clip: "ipa_p_schwa",
      examples: [
        { word: "about", ipa: "/əˈbaʊt/", vi: "về, khoảng", clip: "ipa_p_schwa" },
        { word: "doctor", ipa: "/ˈdɒktə/", vi: "bác sĩ", clip: "ipa_p_schwa_2" },
        { word: "cancellation", ipa: "/ˌkænsəˈleɪʃən/", vi: "sự hủy lịch", clip: "ipa_p_schwa_3" }
      ]
    },
    {
      id: "p_ii",
      ipa: "/iː/",
      name_vi: "i dài căng môi",
      category: "monophthong",
      underhillGroup: "vowel_long",
      grid: { zone: "mono", row: 0, col: 0 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Mỉm cười kéo 2 khóe miệng sang ngang, cảm nhận cơ má căng rõ và kéo dài gấp đôi âm /ɪ/.",
      vn_trap: "Đọc bằng âm 'i' tiếng Việt nửa vời khiến 'seats/sits', 'leave/live', 'fifteen/fifty' nghe giống hệt nhau.",
      articulation_vi: "Lưỡi nâng cao sát vòm trước, môi dẹt rộng như đang cười, giữ hơi ổn định dài hơn 1.6 lần nguyên âm ngắn.",
      aptis_impact: "Bẫy kinh điển Listening Part 1–2: seats/sits, leave/live, weeks/wicks, fifteen/fifty. Speaking dễ nhầm từ nhạy cảm (beach/sheet).",
      tract: { tongueX: 18, tongueY: 16, tipRaise: 0.2, lipRound: 0.05, jawOpen: 0.15, velumDrop: false, voiced: true, glideTo: null, vnGhost: [24, 22, "i (VN ngắn)"] },
      clip: "ipa_p_ii",
      examples: [
        { word: "seat", ipa: "/siːt/", vi: "ghế ngồi", clip: "ipa_p_ii" },
        { word: "leave", ipa: "/liːv/", vi: "rời đi", clip: "ipa_p_ii_2" },
        { word: "fifteen", ipa: "/ˌfɪfˈtiːn/", vi: "mười lăm", clip: "ipa_p_ii_3" }
      ]
    },
    {
      id: "p_i",
      ipa: "/ɪ/",
      name_vi: "i ngắn thả lỏng",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 0, col: 1 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Thả lỏng hoàn toàn khóe miệng (không cười!), đặt tay lên bụng thấy giật nhẹ 1 nhịp rất gọn giữa 'i' và 'ê'.",
      vn_trap: "Cố kéo dài hoặc căng môi như 'i' tiếng Việt khiến 'sit' thành 'seat', 'live' thành 'leave'.",
      articulation_vi: "Lưỡi hạ thấp và lùi nhẹ so với /iː/, môi buông tự nhiên không bành, phát âm dứt khoát như nửa 'i' nửa 'ê'.",
      aptis_impact: "Phân biệt chuẩn ở Listening P1 (fifteen vs fifty, six weeks, clinic) và giúp phát âm mượt các âm tiết không nhấn (-ed /ɪd/, -es /ɪz/).",
      tract: { tongueX: 28, tongueY: 27, tipRaise: 0.15, lipRound: 0.1, jawOpen: 0.25, velumDrop: false, voiced: true, glideTo: null, vnGhost: [24, 22, "i (VN căng)"] },
      clip: "ipa_p_i",
      examples: [
        { word: "sit", ipa: "/sɪt/", vi: "ngồi xuống", clip: "ipa_p_i" },
        { word: "live", ipa: "/lɪv/", vi: "sinh sống", clip: "ipa_p_i_2" },
        { word: "clinic", ipa: "/ˈklɪnɪk/", vi: "phòng khám", clip: "ipa_p_i_3" }
      ]
    },
    {
      id: "p_ae",
      ipa: "/æ/",
      name_vi: "a-bẹt mở hàm rộng",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 2, col: 0 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Dựng 2 ngón tay đo độ mở giữa 2 hàm răng: miệng phải mở rộng như sắp đọc 'A' nhưng lưỡi giữ phẳng phía trước kiểu 'E'.",
      vn_trap: "Tiếng Việt không có /æ/, người học khép hàm đọc thành 'e' khiến 'bad' thành 'bed', 'man' thành 'men', 'plan' nghe như 'pen'.",
      articulation_vi: "Hạ hàm dưới sâu, đầu lưỡi chạm nhẹ mặt sau răng cửa dưới, mặt lưỡi ép phẳng, bật âm ngắn giữa 'e' và 'a'.",
      aptis_impact: "Từ tần suất cực cao trong Speaking P1–4 (family, travel, happy, plan, habit, manage) và Listening P1–3 (cancellation, ban, packed).",
      tract: { tongueX: 28, tongueY: 82, tipRaise: 0.1, lipRound: 0.05, jawOpen: 0.85, velumDrop: false, voiced: true, glideTo: null, vnGhost: [20, 54, "e (VN khép)"] },
      clip: "ipa_p_ae",
      examples: [
        { word: "bad", ipa: "/bæd/", vi: "tệ, xấu", clip: "ipa_p_ae" },
        { word: "plan", ipa: "/plæn/", vi: "kế hoạch", clip: "ipa_p_ae_2" },
        { word: "habit", ipa: "/ˈhæbɪt/", vi: "thói quen", clip: "ipa_p_ae_3" }
      ]
    },
    {
      id: "p_e",
      ipa: "/e/",
      name_vi: "e ngắn gọn",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 1, col: 0 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Chỉ mở hàm cỡ 1 ngón tay (hẹp hơn /æ/ một nửa), môi tự nhiên như khi đọc chữ 'e' gọn trong tiếng Việt.",
      vn_trap: "Trộn lẫn với /æ/ (bed/bad, men/man) hoặc lẫn với nguyên âm đôi /eɪ/ (test/taste, wet/wait).",
      articulation_vi: "Lưỡi ở độ cao trung bình phía trước, hàm mở vừa phải, phát âm ngắn dứt khoát không lướt.",
      aptis_impact: "Giờ giấc và giá tiền Listening Part 1: ten, seven, Wednesday /ˈwenzdeɪ/, check-up, extend, pension.",
      tract: { tongueX: 24, tongueY: 48, tipRaise: 0.15, lipRound: 0.1, jawOpen: 0.44, velumDrop: false, voiced: true, glideTo: null, vnGhost: [22, 50, "e (VN)"] },
      clip: "ipa_p_e",
      examples: [
        { word: "bed", ipa: "/bed/", vi: "cái giường", clip: "ipa_p_e" },
        { word: "check", ipa: "/tʃek/", vi: "kiểm tra", clip: "ipa_p_e_2" },
        { word: "Wednesday", ipa: "/ˈwenzdeɪ/", vi: "thứ Tư", clip: "ipa_p_e_3" }
      ]
    },
    {
      id: "p_aa",
      ipa: "/ɑː/",
      name_vi: "a dài sâu cuống họng (BrE)",
      category: "monophthong",
      underhillGroup: "vowel_long",
      grid: { zone: "mono", row: 2, col: 2 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Mở miệng dọc sâu như bác sĩ bảo 'há miệng nói Aaaa', đặt tay lên ngực thấy vang trầm và KHÔNG cuốn đầu lưỡi lên.",
      vn_trap: "Không nắm đặc sản Anh–Anh: đọc 'can't' thành /kænt/ kiểu Mỹ hoặc lẫn với /ʌ/ ngắn (heart/hut, March/much); tự ý thêm 'r' cuối.",
      articulation_vi: "Hạ sâu hàm dưới, kéo lùi gốc lưỡi về sau, môi mở tự nhiên không tròn, kéo dài âm (BrE nuốt hoàn toàn 'r' trong 'car, park, can't').",
      aptis_impact: "TỬ HUYỆT Listening P1–3: phân biệt 'can' /kən/ vs 'can't' /kɑːnt/ ngay cả khi âm /t/ cuối bị nuốt! Gặp dày đặc: cars, market, start, half.",
      tract: { tongueX: 74, tongueY: 86, tipRaise: 0.05, lipRound: 0.15, jawOpen: 0.88, velumDrop: false, voiced: true, glideTo: null, vnGhost: [56, 80, "a (VN nông)"] },
      clip: "ipa_p_aa",
      examples: [
        { word: "can't", ipa: "/kɑːnt/", vi: "không thể (BrE)", clip: "ipa_p_aa" },
        { word: "market", ipa: "/ˈmɑːkɪt/", vi: "khu chợ", clip: "ipa_p_aa_2" },
        { word: "heart", ipa: "/hɑːt/", vi: "trái tim", clip: "ipa_p_aa_3" }
      ]
    },
    {
      id: "p_er",
      ipa: "/ɜː/",
      name_vi: "ơ dài Anh–Anh (không cuốn R)",
      category: "monophthong",
      underhillGroup: "vowel_long",
      grid: { zone: "mono", row: 1, col: 2 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Đặt ngón tay chạm nhẹ môi: hơi chu nhẹ, đầu lưỡi giữ phẳng hoàn toàn (KHÔNG cong đầu lưỡi chạm vòm kiểu Mỹ) và kéo dài gấp đôi /ə/.",
      vn_trap: "Đọc thành 'ơ' ngắn ngủi hoặc 'ớc/uốc' khiến 'work' nhầm sang 'walk', 'Thursday' nhầm 'Tuesday', 'hurt' nhầm 'heart'.",
      articulation_vi: "Lưỡi ở vị trí trung tâm, hơi căng nhẹ ở giữa lưỡi, môi trung tính hơi thu gọn, giữ trường độ dài đều.",
      aptis_impact: "Bẫy kinh điển Listening Part 1: Thursday /ˈθɜːzdeɪ/ vs Tuesday /ˈtjuːzdeɪ/, thirty /ˈθɜːti/, thirteen, work, first, reserve.",
      tract: { tongueX: 52, tongueY: 44, tipRaise: 0.18, lipRound: 0.25, jawOpen: 0.36, velumDrop: false, voiced: true, glideTo: null, vnGhost: [52, 46, "ơ (VN ngắn)"] },
      clip: "ipa_p_er",
      examples: [
        { word: "work", ipa: "/wɜːk/", vi: "làm việc", clip: "ipa_p_er" },
        { word: "Thursday", ipa: "/ˈθɜːzdeɪ/", vi: "thứ Năm", clip: "ipa_p_er_2" },
        { word: "hurt", ipa: "/hɜːt/", vi: "làm đau", clip: "ipa_p_er_3" }
      ]
    },
    {
      id: "p_ou",
      ipa: "/əʊ/",
      name_vi: "Nguyên âm đôi ơ-u (BrE)",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 1, col: 2 },
      priority: "P0",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Soi gương: môi bắt đầu THẢ LỎNG (/ə/) rồi mới khép dần thành vòng tròn nhỏ (/ʊ/). Môi KHÔNG đứng yên thành chữ 'ô'!",
      vn_trap: "Đơn hóa thành chữ 'ô' ngắn tiếng Việt làm 'coat' nghe giống 'caught', 'low' nhầm 'law', 'proposal' mất hẳn màu giọng BrE.",
      articulation_vi: "Xuất phát ở trung tâm miệng /ə/ (khác giọng Mỹ /oʊ/), lướt mượt lên phía sau cao kèm chu tròn môi về /ʊ/.",
      aptis_impact: "Nhận diện chuẩn từ khóa Listening P1–4 (proposal, sold, mobile, don't, cold, local) và tạo âm sắc Anh–Anh tự nhiên trong Speaking.",
      tract: { tongueX: 50, tongueY: 50, tipRaise: 0.1, lipRound: 0.65, jawOpen: 0.38, velumDrop: false, voiced: true, glideTo: [74, 26], vnGhost: [82, 46, "ô (VN tĩnh)"] },
      clip: "ipa_p_ou",
      examples: [
        { word: "coat", ipa: "/kəʊt/", vi: "áo khoác", clip: "ipa_p_ou" },
        { word: "proposal", ipa: "/prəˈpəʊzəl/", vi: "đề xuất", clip: "ipa_p_ou_2" },
        { word: "sold", ipa: "/səʊld/", vi: "đã bán", clip: "ipa_p_ou_3" }
      ]
    },
    {
      id: "p_t",
      ipa: "/t/",
      name_vi: "Âm bật vô thanh t",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 2 },
      priority: "P0",
      regional: "south",
      voiced: false,
      place: "alveolar",
      tactile_vi: "📄 Giữ tờ giấy cách miệng 5cm đọc 'ten, ticket': giấy PHẢI RUNG MẠNH. Cổ họng tuyệt đối KHÔNG rung.",
      vn_trap: "Đầu từ bật thiếu hơi (nhầm /d/); cuối từ đóng kín kiểu tiếng Việt hoặc bị người miền Nam nhầm thành /-k/ (cat↔cap/cack); đọc 'worked' thành 'work-id'.",
      articulation_vi: "Đầu lưỡi ấn chặt lên gờ lợi trên (sau răng cửa), nén hơi rồi bật dứt khoát (không thêm 'ờ' phía sau). Đứng trước /t/ làm nguyên âm ngắn lại.",
      aptis_impact: "Quyết định nghe/nói đuôi quá khứ -ed (/t/ trong booked, worked, checked), phủ định (can't, don't) và nối âm C-V (booked_in).",
      tract: { tongueX: 22, tongueY: 16, tipRaise: 0.92, lipRound: 0.1, jawOpen: 0.14, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_t",
      examples: [
        { word: "ticket", ipa: "/ˈtɪkɪt/", vi: "vé", clip: "ipa_p_t" },
        { word: "seat", ipa: "/siːt/", vi: "ghế ngồi", clip: "ipa_p_t_2" },
        { word: "worked", ipa: "/wɜːkt/", vi: "đã làm việc", clip: "ipa_p_t_3" }
      ]
    },
    {
      id: "p_d",
      ipa: "/d/",
      name_vi: "Âm bật hữu thanh d",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 3 },
      priority: "P0",
      regional: null,
      voiced: true,
      place: "alveolar",
      tactile_vi: "✋ Đặt 2 ngón tay lên cổ họng: rung rõ ngay khi đầu lưỡi chạm lợi. Giấy trước miệng KHÔNG bay mạnh như /t/.",
      vn_trap: "Rụng âm /d/ cuối từ (advised, reserved, second-hand) khiến giám khảo tưởng sai thì quá khứ; hoặc đọc thành 'đờ' có nguyên âm thừa.",
      articulation_vi: "Vị trí lưỡi giống /t/ (đầu lưỡi chạm gờ lợi trên, không thè ra như 'đ' Việt mềm) nhưng rung dây thanh. Làm nguyên âm trước nó kéo dài ~1.5x.",
      aptis_impact: "Đuôi -ed (/d/ trong advised, reserved, played) và hiện tượng đồng hóa nối âm (Did you → /ˈdɪdʒu/) trong Listening P1–3.",
      tract: { tongueX: 22, tongueY: 16, tipRaise: 0.92, lipRound: 0.1, jawOpen: 0.16, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_d",
      examples: [
        { word: "day", ipa: "/deɪ/", vi: "ngày", clip: "ipa_p_d" },
        { word: "advised", ipa: "/ədˈvaɪzd/", vi: "đã khuyên", clip: "ipa_p_d_2" },
        { word: "cab", ipa: "/kæb/", vi: "xe taxi (kéo dài /æ/)", clip: "ipa_p_d_3" }
      ]
    },
    {
      id: "p_s",
      ipa: "/s/",
      name_vi: "Âm xì vô thanh s",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 4 },
      priority: "P0",
      regional: null,
      voiced: false,
      place: "alveolar",
      tactile_vi: "✋ Sờ cổ họng: hoàn toàn TĨNH. Môi hơi kéo ngang, luồng gió rít sắc gọn như tiếng xì lốp xe.",
      vn_trap: "Bỏ rụng -s cuối từ (seats, books, prices) hoặc mắc bệnh chèn -s bừa vào cuối mọi từ; nhầm /s/ với /ʃ/ (sea/she) và /z/ (ice/eyes).",
      articulation_vi: "Đầu lưỡi nâng gần gờ lợi trên tạo khe hẹp, mặt lưỡi tạo rãnh nhỏ thổi luồng hơi thẳng qua kẽ răng cửa.",
      aptis_impact: "Cực kỳ quan trọng cho số nhiều (-s /s/), ngôi 3 số ít và phân biệt cặp tối thiểu Listening (seats/sits, ice/eyes, rice/rise).",
      tract: { tongueX: 21, tongueY: 20, tipRaise: 0.8, lipRound: 0.05, jawOpen: 0.12, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_s",
      examples: [
        { word: "seats", ipa: "/siːts/", vi: "các ghế ngồi", clip: "ipa_p_s" },
        { word: "ice", ipa: "/aɪs/", vi: "nước đá", clip: "ipa_p_s_2" },
        { word: "books", ipa: "/bʊks/", vi: "những quyển sách", clip: "ipa_p_s_3" }
      ]
    },
    {
      id: "p_z",
      ipa: "/z/",
      name_vi: "Âm xì rung hữu thanh z",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 5 },
      priority: "P0",
      regional: null,
      voiced: true,
      place: "alveolar",
      tactile_vi: "✋ Sờ cổ họng và răng cửa: cảm thấy RUNG MẠNH như tiếng ong vo ve 'zzzz'. Không rung là nhầm sang /s/!",
      vn_trap: "Tiếng Việt miền Nam thiếu âm /z/ chuẩn nên biến thành /s/ vô thanh (eyes → ice, rise → rice) hoặc người Bắc đem /z/ gán cho chữ 'r' (read → zead).",
      articulation_vi: "Khẩu hình y hệt /s/ nhưng rung dây thanh liên tục và kéo dài nguyên âm đứng trước nó.",
      aptis_impact: "Chiếm >60% đuôi -s/-es (pounds /paʊndz/, days, cars, advises) và tạo cặp nối âm sống còn Listening P1 (pounds_each).",
      tract: { tongueX: 21, tongueY: 20, tipRaise: 0.8, lipRound: 0.05, jawOpen: 0.14, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_z",
      examples: [
        { word: "eyes", ipa: "/aɪz/", vi: "đôi mắt", clip: "ipa_p_z" },
        { word: "pounds", ipa: "/paʊndz/", vi: "bảng Anh", clip: "ipa_p_z_2" },
        { word: "rise", ipa: "/raɪz/", vi: "tăng lên", clip: "ipa_p_z_3" }
      ]
    },
    {
      id: "p_sh",
      ipa: "/ʃ/",
      name_vi: "Âm suỵt chu môi vô thanh",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 6 },
      priority: "P0",
      regional: null,
      voiced: false,
      place: "postalveolar",
      tactile_vi: "✋ Chu tròn môi ra trước như ra hiệu 'suỵt! giữ im lặng', họng KHÔNG rung, hơi ra dày và trầm hơn /s/.",
      vn_trap: "Quên chu môi khiến /ʃ/ bị xẹp thành /s/ (she → see, short → sort, show → so, shop → sop).",
      articulation_vi: "Đẩy tròn hai môi ra trước, nâng mặt lưỡi rộng về phía sau gờ lợi tạo khe gió dày và ấm.",
      aptis_impact: "Xuất hiện liên tục trong đuôi -tion (cancellation, information) và động từ mô tả tranh Speaking P2–3 (she, shopping, show, shuttle).",
      tract: { tongueX: 34, tongueY: 22, tipRaise: 0.65, lipRound: 0.78, jawOpen: 0.16, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_sh",
      examples: [
        { word: "she", ipa: "/ʃiː/", vi: "cô ấy", clip: "ipa_p_sh" },
        { word: "shuttle", ipa: "/ˈʃʌtəl/", vi: "xe trung chuyển", clip: "ipa_p_sh_2" },
        { word: "station", ipa: "/ˈsteɪʃən/", vi: "nhà ga", clip: "ipa_p_sh_3" }
      ]
    },
    {
      id: "p_ch",
      ipa: "/tʃ/",
      name_vi: "Âm bật-xát chu môi vô thanh",
      category: "affricate",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 4 },
      priority: "P0",
      regional: null,
      voiced: false,
      place: "postalveolar",
      tactile_vi: "📄 Chu môi + bật hơi mạnh làm rung tờ giấy trước miệng ('check!'), cổ họng KHÔNG rung.",
      vn_trap: "Đọc thành 'ch' tiếng Việt (môi dẹt, thiếu bật hơi) hoặc nhầm với /dʒ/ (cheap/jeep) và /ʃ/ (watch/wash).",
      articulation_vi: "Kết hợp nén hơi /t/ + bung gió chu môi /ʃ/ trong 1 nhịp duy nhất, đầu lưỡi áp sát sau lợi rồi thả bật mạnh.",
      aptis_impact: "Từ khóa Listening P1–2 (check-up, forty-eight pounds each, catch, match) và mô tả hành động Speaking (watching, teacher).",
      tract: { tongueX: 32, tongueY: 16, tipRaise: 0.8, lipRound: 0.72, jawOpen: 0.16, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_ch",
      examples: [
        { word: "cheap", ipa: "/tʃiːp/", vi: "rẻ tiền", clip: "ipa_p_ch" },
        { word: "check-up", ipa: "/ˈtʃekʌp/", vi: "kiểm tra sức khỏe", clip: "ipa_p_ch_2" },
        { word: "each", ipa: "/iːtʃ/", vi: "mỗi cái", clip: "ipa_p_ch_3" }
      ]
    },
    {
      id: "p_dz",
      ipa: "/dʒ/",
      name_vi: "Âm bật-xát chu môi hữu thanh",
      category: "affricate",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 5 },
      priority: "P0",
      regional: null,
      voiced: true,
      place: "postalveolar",
      tactile_vi: "✋ Chu môi giống /tʃ/ nhưng sờ cổ họng RUNG MẠNH ngay lúc bật âm; tuyệt đối không thêm 'giờ' ở cuối từ.",
      vn_trap: "Đọc thành 'gi/d' nhẹ ở đầu từ (jeep/jazz/just) và nuốt mất hoàn toàn ở cuối từ B2 (manage, advantage, college, challenge).",
      articulation_vi: "Đầu-mặt lưỡi chặn hơi sau gờ lợi rồi bật ra có rung dây thanh, môi chu tròn vừa phải.",
      aptis_impact: "Từ B2 chủ lực trong Speaking/Writing (advantage, challenge, manage, knowledge) và đồng hóa nghe 'Did you' → /ˈdɪdʒu/.",
      tract: { tongueX: 32, tongueY: 16, tipRaise: 0.8, lipRound: 0.7, jawOpen: 0.18, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_dz",
      examples: [
        { word: "jeep", ipa: "/dʒiːp/", vi: "xe jeep", clip: "ipa_p_dz" },
        { word: "jazz", ipa: "/dʒæz/", vi: "nhạc jazz", clip: "ipa_p_dz_2" },
        { word: "manage", ipa: "/ˈmænɪdʒ/", vi: "quản lý, xoay xở", clip: "ipa_p_dz_3" }
      ]
    },
    {
      id: "p_th",
      ipa: "/θ/",
      name_vi: "Âm răng thè lưỡi vô thanh",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 2 },
      priority: "P0",
      regional: null,
      voiced: false,
      place: "dental",
      tactile_vi: "🪞 Soi gương: đầu lưỡi kẹp nhẹ nhô ra giữa 2 hàm răng 2mm, thổi gió êm (KHÔNG bật như 'thờ' Việt), họng KHÔNG rung.",
      vn_trap: "Thay bằng 'thờ' tiếng Việt (chạm sau răng bật hơi) khiến 'think' nghe như 'tink', 'three' như 'tree', 'Thursday' như 'Tuesday'.",
      articulation_vi: "Đặt nhẹ đầu lưỡi vào kẽ 2 hàm răng cửa, thổi luồng hơi liên tục qua khe răng-lưỡi mà không cắn chặt.",
      aptis_impact: "BẪY SỐ ĐẾM & NGÀY Listening Part 1: three, third, thirteen, thirty, Thursday, thousand, thought through.",
      tract: { tongueX: 8, tongueY: 34, tipRaise: 0.95, lipRound: 0.1, jawOpen: 0.14, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_th",
      examples: [
        { word: "think", ipa: "/θɪŋk/", vi: "suy nghĩ", clip: "ipa_p_th" },
        { word: "thirty", ipa: "/ˈθɜːti/", vi: "ba mươi", clip: "ipa_p_th_2" },
        { word: "Thursday", ipa: "/ˈθɜːzdeɪ/", vi: "thứ Năm", clip: "ipa_p_th_3" }
      ]
    },

    // ================= 28 P1 & P2 PHONEMES (COMPLETING ALL 44 BrE PHONEMES) =================
    {
      id: "p_aw",
      ipa: "/ɔː/",
      name_vi: "o tròn dài Anh–Anh",
      category: "monophthong",
      underhillGroup: "vowel_long",
      grid: { zone: "mono", row: 1, col: 3 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Chu môi tròn sâu thành hình chữ O nhỏ và kéo dài hơi (BrE nuốt âm 'r' trong four, morning, walk).",
      vn_trap: "Đọc dẹt ngắn như 'o/ô' hoặc nhầm với /ɜː/ (walk/work) và /əʊ/ (caught/coat).",
      articulation_vi: "Lưỡi lùi sâu phía sau ở độ cao trung bình, môi chu tròn rõ, kéo dài âm ổn định.",
      aptis_impact: "Bẫy Listening Part 1–2: four, forty-eight, autumn, morning, walk, proposal, before.",
      tract: { tongueX: 86, tongueY: 48, tipRaise: 0.05, lipRound: 0.88, jawOpen: 0.48, velumDrop: false, voiced: true, glideTo: null, vnGhost: [82, 54, "o (VN dẹt)"] },
      clip: "ipa_p_aw",
      examples: [
        { word: "walk", ipa: "/wɔːk/", vi: "đi bộ", clip: "ipa_p_aw" },
        { word: "caught", ipa: "/kɔːt/", vi: "đã bắt được", clip: "ipa_p_aw_2" },
        { word: "autumn", ipa: "/ˈɔːtəm/", vi: "mùa thu", clip: "ipa_p_aw_3" }
      ]
    },
    {
      id: "p_o",
      ipa: "/ɒ/",
      name_vi: "o ngắn mở miệng (BrE)",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 2, col: 3 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Mở hàm khá rộng ở cuống họng, môi chỉ hơi thu tròn nhẹ, phát cực ngắn (BrE: hot, box, slot, boxes).",
      vn_trap: "Kéo dài như /ɔː/ (cot↔caught, spot↔sport) hoặc lẫn sang 'a' kiểu Mỹ.",
      articulation_vi: "Lưỡi lùi thấp phía sau, hàm hạ rộng, môi tròn nhẹ, phát âm ngắn dứt khoát.",
      aptis_impact: "Từ khóa thường gặp Listening Part 1: slot, boxes, cost, coffee, office, concert.",
      tract: { tongueX: 84, tongueY: 82, tipRaise: 0.05, lipRound: 0.62, jawOpen: 0.78, velumDrop: false, voiced: true, glideTo: null, vnGhost: [78, 72, "o (VN)"] },
      clip: "ipa_p_o",
      examples: [
        { word: "boxes", ipa: "/ˈbɒksɪz/", vi: "những cái hộp", clip: "ipa_p_o" },
        { word: "slot", ipa: "/slɒt/", vi: "khung giờ trống", clip: "ipa_p_o_2" },
        { word: "office", ipa: "/ˈɒfɪs/", vi: "văn phòng", clip: "ipa_p_o_3" }
      ]
    },
    {
      id: "p_uu",
      ipa: "/uː/",
      name_vi: "u dài chu môi chặt",
      category: "monophthong",
      underhillGroup: "vowel_long",
      grid: { zone: "mono", row: 0, col: 3 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Chu môi thật tròn nhỏ như đang thổi sáo, kéo dài gấp ~1.6 lần /ʊ/.",
      vn_trap: "Đọc ngắn lửng lơ làm lẫn 'fool/full', 'pool/pull', 'suit/soot', 'Tuesday/Thursday'.",
      articulation_vi: "Nâng cuống lưỡi cao về phía sau, môi chu tròn chặt, giữ hơi dài.",
      aptis_impact: "Listening Part 1–3: Tuesday /ˈtjuːzdeɪ/, two, group, fumes, afternoon, school.",
      tract: { tongueX: 86, tongueY: 16, tipRaise: 0.05, lipRound: 0.94, jawOpen: 0.16, velumDrop: false, voiced: true, glideTo: null, vnGhost: [80, 22, "u (VN ngắn)"] },
      clip: "ipa_p_uu",
      examples: [
        { word: "fool", ipa: "/fuːl/", vi: "kẻ ngốc / đánh lừa", clip: "ipa_p_uu" },
        { word: "Tuesday", ipa: "/ˈtjuːzdeɪ/", vi: "thứ Ba", clip: "ipa_p_uu_2" },
        { word: "group", ipa: "/ɡruːp/", vi: "nhóm", clip: "ipa_p_uu_3" }
      ]
    },
    {
      id: "p_u",
      ipa: "/ʊ/",
      name_vi: "u ngắn thả lỏng",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 0, col: 2 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Môi chỉ nhô nhẹ tự nhiên (không chu chặt!), giật gọn 1 nhịp hơi giống giữa 'u' và 'ư'.",
      vn_trap: "Chu môi căng và kéo dài giống /uː/ khiến 'full' nghe như 'fool', 'booked' như 'bút' cứng.",
      articulation_vi: "Lưỡi lùi nhẹ hơi thấp hơn /uː/, môi thư giãn, phát âm ngắn dứt khoát.",
      aptis_impact: "Xuất hiện trong booked, books, good, look, could, would, footbridge.",
      tract: { tongueX: 74, tongueY: 26, tipRaise: 0.05, lipRound: 0.65, jawOpen: 0.28, velumDrop: false, voiced: true, glideTo: null, vnGhost: [80, 22, "u (VN chu căng)"] },
      clip: "ipa_p_u",
      examples: [
        { word: "full", ipa: "/fʊl/", vi: "đầy đủ", clip: "ipa_p_u" },
        { word: "books", ipa: "/bʊks/", vi: "quyển sách", clip: "ipa_p_u_2" },
        { word: "booked", ipa: "/bʊkt/", vi: "đã đặt trước", clip: "ipa_p_u_3" }
      ]
    },
    {
      id: "p_ah",
      ipa: "/ʌ/",
      name_vi: "ă-ơ ngắn mở vừa",
      category: "monophthong",
      underhillGroup: "vowel_short",
      grid: { zone: "mono", row: 2, col: 1 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Hàm buông thả nhẹ, phát gọn 1 nhịp nghe gần như chữ 'ă' ngắn nhẹ trong tiếng Việt.",
      vn_trap: "Nhầm với /æ/ (hat/hut), /ɑː/ (calm/come), hoặc đọc mặt chữ 'u' thành 'u' trong 'budget, shuttle, club'.",
      articulation_vi: "Lưỡi hơi hạ ở vùng trung-sau, môi trung tính không tròn, phát ngắn gọn.",
      aptis_impact: "Từ vựng Speaking/Listening cốt lõi: club, public, shuttle, budget, cut, month, London.",
      tract: { tongueX: 54, tongueY: 70, tipRaise: 0.1, lipRound: 0.15, jawOpen: 0.64, velumDrop: false, voiced: true, glideTo: null, vnGhost: [56, 74, "ă (VN)"] },
      clip: "ipa_p_ah",
      examples: [
        { word: "club", ipa: "/klʌb/", vi: "câu lạc bộ", clip: "ipa_p_ah" },
        { word: "budget", ipa: "/ˈbʌdʒɪt/", vi: "ngân sách", clip: "ipa_p_ah_2" },
        { word: "public", ipa: "/ˈpʌblɪk/", vi: "công cộng", clip: "ipa_p_ah_3" }
      ]
    },
    {
      id: "p_ei",
      ipa: "/eɪ/",
      name_vi: "Nguyên âm đôi ê-i",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 0, col: 1 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Bắt đầu bằng /e/ rồi trượt rõ sang /ɪ/ (môi kéo dẹt hơn ở cuối); không cắt cụt thành 'ê' đơn.",
      vn_trap: "Cắt mất phần đuôi /ɪ/ khiến 'late' nghe thành 'let', 'wait' thành 'wet', 'main' thành 'men'.",
      articulation_vi: "Khởi phát ở /e/ trung-trước rồi nâng lưỡi trượt về /ɪ/ trước cao.",
      aptis_impact: "Tên các thứ (Tuesday, Wednesday, Thursday), waited, late, train, pay.",
      tract: { tongueX: 24, tongueY: 48, tipRaise: 0.15, lipRound: 0.1, jawOpen: 0.44, velumDrop: false, voiced: true, glideTo: [28, 27] },
      clip: "ipa_p_ei",
      examples: [
        { word: "waited", ipa: "/ˈweɪtɪd/", vi: "đã chờ đợi", clip: "ipa_p_ei" },
        { word: "day", ipa: "/deɪ/", vi: "ngày", clip: "ipa_p_ei_2" },
        { word: "train", ipa: "/treɪn/", vi: "tàu hỏa", clip: "ipa_p_ei_3" }
      ]
    },
    {
      id: "p_ai",
      ipa: "/aɪ/",
      name_vi: "Nguyên âm đôi a-i",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 2, col: 1 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Hàm mở rộng ở /a/ rồi khép dần lên /ɪ/. Chú ý kéo dài khi đứng trước âm hữu thanh (eyes, rise)!",
      vn_trap: "Đọc quá ngắn như 'ai' cụt hoặc nuốt âm cuối làm ice/eyes/I nghe giống nhau.",
      articulation_vi: "Trượt từ nguyên âm thấp mở phía trước lên /ɪ/ phía trước cao.",
      aptis_impact: "Pre-Fortis Clipping sống còn: ice/eyes, rice/rise, advised, right, night, light.",
      tract: { tongueX: 38, tongueY: 84, tipRaise: 0.1, lipRound: 0.08, jawOpen: 0.82, velumDrop: false, voiced: true, glideTo: [28, 27] },
      clip: "ipa_p_ai",
      examples: [
        { word: "light", ipa: "/laɪt/", vi: "ánh sáng / nhẹ", clip: "ipa_p_ai" },
        { word: "price", ipa: "/praɪs/", vi: "giá cả", clip: "ipa_p_ai_2" },
        { word: "rise", ipa: "/raɪz/", vi: "tăng lên", clip: "ipa_p_ai_3" }
      ]
    },
    {
      id: "p_au",
      ipa: "/aʊ/",
      name_vi: "Nguyên âm đôi a-u",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 2, col: 2 },
      priority: "P1",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Mở rộng miệng ở /a/ rồi chu môi gọn lại thành /ʊ/ ở cuối.",
      vn_trap: "Đọc cứng thành 'ao' tiếng Việt hoặc bỏ âm cuối sau /aʊ/ (pounds, council, around).",
      articulation_vi: "Lưỡi trượt từ vùng thấp mở lên góc sau cao /ʊ/ kèm thu tròn môi.",
      aptis_impact: "Giá tiền & địa điểm Listening P1–3: pounds /paʊndz/, council, hour, downtown, around.",
      tract: { tongueX: 46, tongueY: 84, tipRaise: 0.08, lipRound: 0.65, jawOpen: 0.8, velumDrop: false, voiced: true, glideTo: [74, 26] },
      clip: "ipa_p_au",
      examples: [
        { word: "pounds", ipa: "/paʊndz/", vi: "bảng Anh", clip: "ipa_p_au" },
        { word: "council", ipa: "/ˈkaʊnsəl/", vi: "hội đồng", clip: "ipa_p_au_2" },
        { word: "hour", ipa: "/ˈaʊə/", vi: "giờ đồng hồ", clip: "ipa_p_au_3" }
      ]
    },
    {
      id: "p_oi",
      ipa: "/ɔɪ/",
      name_vi: "Nguyên âm đôi o-i",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 1, col: 1 },
      priority: "P2",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Bắt đầu tròn môi /ɔː/ rồi kéo dẹt nhẹ sang /ɪ/.",
      vn_trap: "Ít lỗi nhưng dễ rụng âm cuối phía sau (choice, voice, avoid, noisy).",
      articulation_vi: "Lưỡi trượt từ góc sau-tròn /ɔ/ chéo lên phía trước cao /ɪ/.",
      aptis_impact: "Từ khóa Speaking/Listening: choice, enjoy, noisy, avoid, point.",
      tract: { tongueX: 80, tongueY: 54, tipRaise: 0.1, lipRound: 0.72, jawOpen: 0.5, velumDrop: false, voiced: true, glideTo: [28, 27] },
      clip: "ipa_p_oi",
      examples: [
        { word: "choice", ipa: "/tʃɔɪs/", vi: "sự lựa chọn", clip: "ipa_p_oi" },
        { word: "point", ipa: "/pɔɪnt/", vi: "điểm, quan điểm", clip: "ipa_p_oi_2" },
        { word: "enjoy", ipa: "/ɪnˈdʒɔɪ/", vi: "tận hưởng", clip: "ipa_p_oi_3" }
      ]
    },
    {
      id: "p_ia",
      ipa: "/ɪə/",
      name_vi: "Nguyên âm đôi i-ơ (BrE)",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 0, col: 0 },
      priority: "P2",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Bắt đầu ở /ɪ/ rồi thả lỏng hàm về /ə/ ở cuối — KHÔNG cuốn R cuối như giọng Mỹ!",
      vn_trap: "Đọc thành 'ia' cứng hoặc thêm 'r' cuối không đúng chuẩn BrE (here, near, idea, volunteer).",
      articulation_vi: "Lưỡi bắt đầu ở vị trí trước-cao /ɪ/ rồi thả rơi tự nhiên về trung tâm /ə/.",
      aptis_impact: "Phân biệt đặc trưng BrE trong Listening: here, near, year, clear, career, volunteer.",
      tract: { tongueX: 28, tongueY: 27, tipRaise: 0.15, lipRound: 0.12, jawOpen: 0.28, velumDrop: false, voiced: true, glideTo: [50, 50] },
      clip: "ipa_p_ia",
      examples: [
        { word: "near", ipa: "/nɪə/", vi: "gần", clip: "ipa_p_ia" },
        { word: "clear", ipa: "/klɪə/", vi: "rõ ràng", clip: "ipa_p_ia_2" },
        { word: "idea", ipa: "/aɪˈdɪə/", vi: "ý tưởng", clip: "ipa_p_ia_3" }
      ]
    },
    {
      id: "p_ea",
      ipa: "/eə/",
      name_vi: "Nguyên âm đôi e-ơ (BrE /ɛː/)",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 2, col: 0 },
      priority: "P2",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Mở miệng kiểu /e/ rộng rồi lướt nhẹ về /ə/ (BrE hiện đại thường kéo dài /ɛː/), KHÔNG cuốn R.",
      vn_trap: "Đọc cứng thành 'e' kèm 'r' kiểu Mỹ hoặc nhầm với /ɪə/ (hair/here, bear/beer).",
      articulation_vi: "Khởi phát ở trước-giữa hơi mở /ɛ/, lướt nhẹ về trung tâm /ə/.",
      aptis_impact: "Từ xuất hiện thường xuyên: there, where, square, repair, share, fair.",
      tract: { tongueX: 26, tongueY: 56, tipRaise: 0.12, lipRound: 0.1, jawOpen: 0.52, velumDrop: false, voiced: true, glideTo: [50, 50] },
      clip: "ipa_p_ea",
      examples: [
        { word: "share", ipa: "/ʃeə/", vi: "chia sẻ", clip: "ipa_p_ea" },
        { word: "square", ipa: "/skweə/", vi: "quảng trường", clip: "ipa_p_ea_2" },
        { word: "fair", ipa: "/feə/", vi: "công bằng / hợp lý", clip: "ipa_p_ea_3" }
      ]
    },
    {
      id: "p_ua",
      ipa: "/ʊə/",
      name_vi: "Nguyên âm đôi u-ơ (hay hòa /ɔː/)",
      category: "diphthong",
      underhillGroup: "diphthong",
      grid: { zone: "diph", row: 1, col: 0 },
      priority: "P2",
      regional: null,
      voiced: true,
      tactile_vi: "✋ Bắt đầu /ʊ/ thả lỏng rồi trượt về /ə/. Lưu ý BrE hiện đại đọc 'sure, poor, tour' gần sang /ɔː/!",
      vn_trap: "Bối rối khi nghe giọng Anh–Anh hiện đại đọc 'sure' = /ʃɔː/ thay vì /ʃʊə/ như sách cũ.",
      articulation_vi: "Lưỡi từ sau-cao /ʊ/ trượt vào trung tâm /ə/, hoặc ổn định ở /ɔː/ trong giọng RP hiện đại.",
      aptis_impact: "Nhận diện sure, tour, cure, poor, ensure trong hội thoại Listening Part 3.",
      tract: { tongueX: 74, tongueY: 26, tipRaise: 0.05, lipRound: 0.65, jawOpen: 0.3, velumDrop: false, voiced: true, glideTo: [50, 50] },
      clip: "ipa_p_ua",
      examples: [
        { word: "tour", ipa: "/tʊə/", vi: "chuyến tham quan", clip: "ipa_p_ua" },
        { word: "sure", ipa: "/ʃʊə/", vi: "chắc chắn", clip: "ipa_p_ua_2" },
        { word: "pure", ipa: "/pjʊə/", vi: "tinh khiết", clip: "ipa_p_ua_3" }
      ]
    },
    {
      id: "p_p",
      ipa: "/p/",
      name_vi: "Âm bật môi vô thanh p",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 0 },
      priority: "P1",
      regional: null,
      voiced: false,
      place: "bilabial",
      tactile_vi: "📄 Đưa tờ giấy trước miệng, mím 2 môi bật mạnh 'park / pen': giấy bay rõ! Họng KHÔNG rung.",
      vn_trap: "Đọc như 'p' không bật hơi tiếng Việt (giống /b/) hoặc đóng tắc biến mất ở cuối từ (cap/cab, group, check-up).",
      articulation_vi: "Mím chặt hai môi nén khí rồi bật phì ra dứt khoát; làm ngắn nguyên âm trước nó ở cuối từ (cap vs cab).",
      aptis_impact: "Pre-Fortis Clipping (cap/cab), đuôi -ed (/t/ sau /p/: stop→stopped) và cụm phụ âm sp-, pl-, pr-.",
      tract: { tongueX: 40, tongueY: 50, tipRaise: 0.1, lipRound: 0.35, jawOpen: 0.02, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_p",
      examples: [
        { word: "cap", ipa: "/kæp/", vi: "mũ lưỡi trai", clip: "ipa_p_p" },
        { word: "park", ipa: "/pɑːk/", vi: "công viên", clip: "ipa_p_p_2" },
        { word: "group", ipa: "/ɡruːp/", vi: "nhóm", clip: "ipa_p_p_3" }
      ]
    },
    {
      id: "p_b",
      ipa: "/b/",
      name_vi: "Âm bật môi hữu thanh b",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 1 },
      priority: "P1",
      regional: null,
      voiced: true,
      place: "bilabial",
      tactile_vi: "✋ Sờ họng RUNG trước khi mở môi; giữ tờ giấy trước miệng: giấy gần như đứng yên.",
      vn_trap: "Nuốt mất /b/ ở cuối từ khiến 'cab' thành 'ca' hoặc nhầm với 'cap'; thêm 'ờ' thành 'cáp-bờ'.",
      articulation_vi: "Mím hai môi, rung dây thanh và nhả môi nhẹ ở cuối từ; kéo dài nguyên âm đứng trước (cab [kæːb]).",
      aptis_impact: "Phân biệt cặp tối thiểu cuối từ (cap/cab, lab/lap) và từ vựng cốt lõi (booked, bus, habit, budget).",
      tract: { tongueX: 40, tongueY: 50, tipRaise: 0.1, lipRound: 0.3, jawOpen: 0.03, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_b",
      examples: [
        { word: "cab", ipa: "/kæb/", vi: "xe taxi", clip: "ipa_p_b" },
        { word: "booked", ipa: "/bʊkt/", vi: "đã đặt chỗ", clip: "ipa_p_b_2" },
        { word: "club", ipa: "/klʌb/", vi: "câu lạc bộ", clip: "ipa_p_b_3" }
      ]
    },
    {
      id: "p_k",
      ipa: "/k/",
      name_vi: "Âm bật cuống lưỡi vô thanh k",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 6 },
      priority: "P1",
      regional: "south",
      voiced: false,
      place: "velar",
      tactile_vi: "📄 Bật mạnh 'car / key' trước tờ giấy: giấy rung rõ! Họng KHÔNG rung.",
      vn_trap: "Đọc cuối từ đóng kín không nhả hơi; nhánh Nam dễ lẫn coda /-k/ với /-t/ (cat/cack, work/wort) hoặc mất /k/ trong cụm -kt (worked, asked).",
      articulation_vi: "Nâng phần sau lưỡi áp sát ngạc mềm phía trong, nén hơi và bật dứt khoát.",
      aptis_impact: "Nhận diện đuôi -ed (/t/ sau /k/: worked, booked, checked) và phân biệt work/walk.",
      tract: { tongueX: 78, tongueY: 16, tipRaise: 0.05, lipRound: 0.1, jawOpen: 0.22, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_k",
      examples: [
        { word: "work", ipa: "/wɜːk/", vi: "làm việc", clip: "ipa_p_k" },
        { word: "clinic", ipa: "/ˈklɪnɪk/", vi: "phòng khám", clip: "ipa_p_k_2" },
        { word: "check", ipa: "/tʃek/", vi: "kiểm tra", clip: "ipa_p_k_3" }
      ]
    },
    {
      id: "p_g",
      ipa: "/ɡ/",
      name_vi: "Âm bật cuống lưỡi hữu thanh g",
      category: "plosive",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 0, col: 7 },
      priority: "P2",
      regional: null,
      voiced: true,
      place: "velar",
      tactile_vi: "✋ Đặt ngón tay lên yết hầu: rung rõ ở gốc lưỡi; cuối từ 'bag' kéo dài nguyên âm /æ/.",
      vn_trap: "Làm mất độ rung hoặc đọc nhầm sang /k/ ở cuối từ (bag/back, dog/dock); đọc 'g' câm trong sign/foreign.",
      articulation_vi: "Phần sau lưỡi nâng chạm ngạc mềm như /k/ nhưng dây thanh rung trước khi nhả hơi.",
      aptis_impact: "Phân biệt bag/back, big/bik và cụm từ Listening (guitar, go, group, gallery).",
      tract: { tongueX: 78, tongueY: 16, tipRaise: 0.05, lipRound: 0.1, jawOpen: 0.24, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_g",
      examples: [
        { word: "guitar", ipa: "/ɡɪˈtɑː/", vi: "đàn ghi-ta", clip: "ipa_p_g" },
        { word: "bag", ipa: "/bæɡ/", vi: "cái túi", clip: "ipa_p_g_2" },
        { word: "group", ipa: "/ɡruːp/", vi: "nhóm", clip: "ipa_p_g_3" }
      ]
    },
    {
      id: "p_f",
      ipa: "/f/",
      name_vi: "Âm xát môi-răng vô thanh f",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 0 },
      priority: "P1",
      regional: null,
      voiced: false,
      place: "labiodental",
      tactile_vi: "🪞 Răng cửa trên chạm nhẹ mặt trong môi dưới, thổi gió 'phì...', cổ họng KHÔNG rung.",
      vn_trap: "Rụng /f/ cuối từ (life, off, half, check-off) hoặc đọc 'ph' hai môi kiểu Việt; quên dạng yếu 'for' = /fə/.",
      articulation_vi: "Đặt nhẹ cạnh răng trên lên môi dưới và đẩy luồng hơi ma sát liên tục.",
      aptis_impact: "Số đếm & giá tiền Listening P1: four, forty-eight, fifteen, fifty, off, fee, fumes.",
      tract: { tongueX: 45, tongueY: 50, tipRaise: 0.1, lipRound: 0.45, jawOpen: 0.1, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_f",
      examples: [
        { word: "fifty", ipa: "/ˈfɪfti/", vi: "năm mươi", clip: "ipa_p_f" },
        { word: "fee", ipa: "/fiː/", vi: "lệ phí", clip: "ipa_p_f_2" },
        { word: "half", ipa: "/hɑːf/", vi: "một nửa", clip: "ipa_p_f_3" }
      ]
    },
    {
      id: "p_v",
      ipa: "/v/",
      name_vi: "Âm xát môi-răng hữu thanh v",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 1 },
      priority: "P1",
      regional: "south",
      voiced: true,
      place: "labiodental",
      tactile_vi: "✋ Răng trên chạm nhẹ môi dưới + họng RUNG RÕ làm rung cả môi dưới ('vvvv').",
      vn_trap: "Nhánh Nam biến /v/ thành /j/ ('very' → 'yerry', 'view' → 'you'); nhiều bạn bỏ mất /v/ cuối từ (live, leave, five, reserved).",
      articulation_vi: "Tư thế răng-môi y hệt /f/ nhưng rung dây thanh liên tục và không mở thành nguyên âm 'ờ'.",
      aptis_impact: "Phân biệt leave/live, five, reserved, advised, heavy, very trong Listening & Speaking B2.",
      tract: { tongueX: 45, tongueY: 50, tipRaise: 0.1, lipRound: 0.45, jawOpen: 0.12, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_v",
      examples: [
        { word: "very", ipa: "/ˈveri/", vi: "rất", clip: "ipa_p_v" },
        { word: "leave", ipa: "/liːv/", vi: "rời đi", clip: "ipa_p_v_2" },
        { word: "reserved", ipa: "/rɪˈzɜːvd/", vi: "đã đặt giữ", clip: "ipa_p_v_3" }
      ]
    },
    {
      id: "p_dh",
      ipa: "/ð/",
      name_vi: "Âm răng thè lưỡi hữu thanh",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 3 },
      priority: "P1",
      regional: null,
      voiced: true,
      place: "dental",
      tactile_vi: "🪞✋ Kẹp nhẹ đầu lưỡi giữa 2 hàm răng y như /θ/, nhưng đặt tay lên cổ họng phải RUNG MẠNH!",
      vn_trap: "Thay bằng 'đ' hoặc 'd/z' tiếng Việt khiến 'they' thành 'day', 'there' thành 'dare', 'breathe' thành 'breed'.",
      articulation_vi: "Đầu lưỡi thò nhẹ giữa hai hàm răng, vừa xát hơi vừa rung dây thanh.",
      aptis_impact: "Xuất hiện ở 100% câu tiếng Anh qua từ chức năng (the, this, that, they, there, although, rather than).",
      tract: { tongueX: 8, tongueY: 34, tipRaise: 0.95, lipRound: 0.1, jawOpen: 0.16, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_dh",
      examples: [
        { word: "they", ipa: "/ðeɪ/", vi: "họ", clip: "ipa_p_dh" },
        { word: "the", ipa: "/ðə/", vi: "mạo từ xác định", clip: "ipa_p_dh_2" },
        { word: "rather", ipa: "/ˈrɑːðə/", vi: "hơn là", clip: "ipa_p_dh_3" }
      ]
    },
    {
      id: "p_zh",
      ipa: "/ʒ/",
      name_vi: "Âm suỵt chu môi hữu thanh",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 1, col: 7 },
      priority: "P2",
      regional: null,
      voiced: true,
      place: "postalveolar",
      tactile_vi: "✋ Chu môi giống /ʃ/ ('suỵt'), đồng thời rung họng mạnh thành tiếng xát ấm trầm.",
      vn_trap: "Đọc thành /z/ (usual → u-zual) hoặc /dʒ/ (decision → đe-ci-giần).",
      articulation_vi: "Môi đẩy tròn vừa, mặt lưỡi nâng gần ngạc cứng sau lợi và rung dây thanh liên tục.",
      aptis_impact: "Gặp ở nhiều từ B2 hay dùng trong Speaking/Writing: usually, decision, measure, leisure, television.",
      tract: { tongueX: 34, tongueY: 22, tipRaise: 0.65, lipRound: 0.78, jawOpen: 0.18, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_zh",
      examples: [
        { word: "usually", ipa: "/ˈjuːʒuəli/", vi: "thường xuyên", clip: "ipa_p_zh" },
        { word: "decision", ipa: "/dɪˈsɪʒən/", vi: "quyết định", clip: "ipa_p_zh_2" },
        { word: "leisure", ipa: "/ˈleʒə/", vi: "giải trí, nhàn rỗi", clip: "ipa_p_zh_3" }
      ]
    },
    {
      id: "p_h",
      ipa: "/h/",
      name_vi: "Âm hà hơi hầu h",
      category: "fricative",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 3 },
      priority: "P2",
      regional: null,
      voiced: false,
      place: "glottal",
      tactile_vi: "✋ Đặt lòng bàn tay trước miệng thở hơi ấm 'hà...' như hà hơi lên kính, họng KHÔNG rung.",
      vn_trap: "Đọc nặng khàn ở họng hoặc quên 'h' câm trong 'hour, honest'; không nhận ra băng nối âm nuốt /h/ trong từ yếu (him/her/has).",
      articulation_vi: "Mở thông khe thanh môn đẩy luồng hơi nhẹ trước khi bước vào khẩu hình của nguyên âm kế tiếp.",
      aptis_impact: "Lưu ý H-dropping trong Connected Speech (has → /əz/ trong 'council has thought' ở Listening P3).",
      tract: { tongueX: 55, tongueY: 55, tipRaise: 0.1, lipRound: 0.15, jawOpen: 0.45, velumDrop: false, voiced: false, glideTo: null },
      clip: "ipa_p_h",
      examples: [
        { word: "heart", ipa: "/hɑːt/", vi: "trái tim", clip: "ipa_p_h" },
        { word: "hotel", ipa: "/həʊˈtel/", vi: "khách sạn", clip: "ipa_p_h_2" },
        { word: "habit", ipa: "/ˈhæbɪt/", vi: "thói quen", clip: "ipa_p_h_3" }
      ]
    },
    {
      id: "p_m",
      ipa: "/m/",
      name_vi: "Âm mũi môi m",
      category: "nasal",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 0 },
      priority: "P2",
      regional: null,
      voiced: true,
      place: "bilabial",
      tactile_vi: "✋ Mím nhẹ 2 môi và chạm nhẹ 2 ngón tay lên cánh mũi: mũi RUNG nhẹ (lưu thông hơi qua mũi).",
      vn_trap: "Bỏ qua /m/ cuối từ khi lướt nhanh (time, museum, room) hoặc không khép hẳn hai môi.",
      articulation_vi: "Đóng kín hai môi, hạ ngạc mềm để luồng hơi rung thoát qua khoang mũi.",
      aptis_impact: "Nối âm C-V cuối từ (museum_in, from_outside) và nhận diện từ khóa thời gian (morning, afternoon, autumn).",
      tract: { tongueX: 45, tongueY: 50, tipRaise: 0.1, lipRound: 0.25, jawOpen: 0.03, velumDrop: true, voiced: true, glideTo: null },
      clip: "ipa_p_m",
      examples: [
        { word: "museum", ipa: "/mjuːˈziːəm/", vi: "bảo tàng", clip: "ipa_p_m" },
        { word: "time", ipa: "/taɪm/", vi: "thời gian", clip: "ipa_p_m_2" },
        { word: "calm", ipa: "/kɑːm/", vi: "bình tĩnh (l câm)", clip: "ipa_p_m_3" }
      ]
    },
    {
      id: "p_n",
      ipa: "/n/",
      name_vi: "Âm mũi lợi n (Nhánh Bắc l/n)",
      category: "nasal",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 1 },
      priority: "P1",
      regional: "north",
      voiced: true,
      place: "alveolar",
      tactile_vi: "✋ Áp chặt đầu lưỡi lên lợi trên, sờ cánh mũi THẤY RUNG MŨI (nếu mũi không rung là bị trượt sang /l/!).",
      vn_trap: "Nhánh Bắc: lẫn giữa /n/ và /l/ (night↔light, nine↔line, connect↔collect). Nhánh Nam: cuối từ /-n/ bị đẩy ra sau thành /-ŋ/ (win→wing, sun→sung).",
      articulation_vi: "Chặn luồng hơi miệng bằng đầu lưỡi áp gờ lợi trên, mở ngạc mềm cho hơi rung thoát qua mũi.",
      aptis_impact: "Functional Load cực cao cho người Việt: night/light, nine/line, ten/fifteen, booked in, on Monday.",
      tract: { tongueX: 22, tongueY: 16, tipRaise: 0.9, lipRound: 0.1, jawOpen: 0.15, velumDrop: true, voiced: true, glideTo: null },
      clip: "ipa_p_n",
      examples: [
        { word: "night", ipa: "/naɪt/", vi: "ban đêm", clip: "ipa_p_n" },
        { word: "nine", ipa: "/naɪn/", vi: "số chín", clip: "ipa_p_n_2" },
        { word: "fifteen", ipa: "/ˌfɪfˈtiːn/", vi: "mười lăm", clip: "ipa_p_n_3" }
      ]
    },
    {
      id: "p_ng",
      ipa: "/ŋ/",
      name_vi: "Âm mũi ngạc mềm ŋ (ng)",
      category: "nasal",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 2 },
      priority: "P1",
      regional: "south",
      voiced: true,
      place: "velar",
      tactile_vi: "✋ Sờ cánh mũi thấy RUNG, đầu lưỡi NẰM YÊN ở dưới (KHÔNG chạm răng/lợi như /n/!), chỉ cuống lưỡi nâng lên.",
      vn_trap: "Nhánh Nam hay nhập /-n/ với /-ŋ/ (sun↔sung, win↔wing); hoặc đọc thừa âm /g/ cứng kiểu 'sin-gờ' ở cuối '-ing'.",
      articulation_vi: "Nâng cuống lưỡi chạm ngạc mềm, hạ ngạc mềm cho luồng khí qua mũi; cuối '-ing' không bật thêm /g/.",
      aptis_impact: "Đuôi V-ing trong mọi thì tiếp diễn (booking, practising, morning) và phân biệt think /θɪŋk/, long, song.",
      tract: { tongueX: 78, tongueY: 16, tipRaise: 0.05, lipRound: 0.1, jawOpen: 0.25, velumDrop: true, voiced: true, glideTo: null },
      clip: "ipa_p_ng",
      examples: [
        { word: "morning", ipa: "/ˈmɔːnɪŋ/", vi: "buổi sáng", clip: "ipa_p_ng" },
        { word: "booking", ipa: "/ˈbʊkɪŋ/", vi: "việc đặt chỗ", clip: "ipa_p_ng_2" },
        { word: "long", ipa: "/lɒŋ/", vi: "dài", clip: "ipa_p_ng_3" }
      ]
    },
    {
      id: "p_l",
      ipa: "/l/",
      name_vi: "Âm bên lưỡi l (Light & Dark L · Nhánh Bắc)",
      category: "approx",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 4 },
      priority: "P1",
      regional: "north",
      voiced: true,
      place: "alveolar",
      tactile_vi: "✋ Đầu lưỡi chạm gờ lợi trên nhưng 2 bên mép lưỡi mở cho hơi thoát ra miệng — cánh mũi TUYỆT ĐỐI KHÔNG RUNG (khác /n/!).",
      vn_trap: "Nhánh Bắc lẫn /l/-/n/ (light/night, low/know); hầu hết người Việt bỏ quên Dark L ở cuối từ (school, call, full, proposal).",
      articulation_vi: "Đầu lưỡi ấn vào gờ lợi sau răng trên để hơi lách qua hai bên lưỡi; cuối từ kéo nhẹ gốc lưỡi tạo âm vang ồ nhẹ.",
      aptis_impact: "Cặp tối thiểu P0 nhánh Bắc (light/night), nối âm C-V (proposal_at), và từ vựng học thuật (local, full, fool, hospital).",
      tract: { tongueX: 23, tongueY: 17, tipRaise: 0.92, lipRound: 0.12, jawOpen: 0.22, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_l",
      examples: [
        { word: "light", ipa: "/laɪt/", vi: "ánh sáng", clip: "ipa_p_l" },
        { word: "full", ipa: "/fʊl/", vi: "đầy đủ", clip: "ipa_p_l_2" },
        { word: "local", ipa: "/ˈləʊkəl/", vi: "địa phương", clip: "ipa_p_l_3" }
      ]
    },
    {
      id: "p_r",
      ipa: "/r/",
      name_vi: "Âm r Anh–Anh tròn môi (Nhánh Bắc r/z)",
      category: "approx",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 5 },
      priority: "P1",
      regional: "north",
      voiced: true,
      place: "postalveolar",
      tactile_vi: "✋ Chu nhẹ môi, đầu lưỡi uốn nhẹ về sau KHÔNG CHẠM vòm miệng và KHÔNG rung lưỡi như 'r' miền Trung.",
      vn_trap: "Nhánh Bắc đọc /r/ thành /z/ (read→zead, right→zight); hoặc đọc thừa 'r' ở cuối từ BrE (car, four) nhưng quên Linking-R khi nối nguyên âm (for_a).",
      articulation_vi: "Hơi chu tròn hai môi, đầu lưỡi nhấc nhẹ sau gờ lợi không chạm vào bất kỳ điểm nào; trong BrE chỉ đọc /r/ trước nguyên âm!",
      aptis_impact: "Nền tảng quy tắc BrE Non-Rhotic & Linking-R (were_originally, for_a) trong Listening Part 1–4.",
      tract: { tongueX: 36, tongueY: 28, tipRaise: 0.6, lipRound: 0.68, jawOpen: 0.24, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_r",
      examples: [
        { word: "right", ipa: "/raɪt/", vi: "đúng / bên phải", clip: "ipa_p_r" },
        { word: "reserve", ipa: "/rɪˈzɜːv/", vi: "đặt giữ trước", clip: "ipa_p_r_2" },
        { word: "around", ipa: "/əˈraʊnd/", vi: "xung quanh", clip: "ipa_p_r_3" }
      ]
    },
    {
      id: "p_w",
      ipa: "/w/",
      name_vi: "Bán nguyên âm chu môi w",
      category: "approx",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 6 },
      priority: "P2",
      regional: null,
      voiced: true,
      place: "bilabial",
      tactile_vi: "🪞✋ Chu tròn chặt môi như chữ 'u' nhỏ rồi bật mở nhanh vào nguyên âm sau ('w-work, w-walk').",
      vn_trap: "Thay /w/ bằng /v/ hoặc /qu/ Việt; quên 'w' câm trong 'Wednesday, write, answer, two'.",
      articulation_vi: "Môi chu tròn nhỏ giống /uː/, nâng phần sau lưỡi rồi lướt thật nhanh vào nguyên âm kế tiếp.",
      aptis_impact: "Cặp work/walk, week, wait, one, question và nối âm sau /uː, əʊ/ (you_are → /juː‿w‿ə/).",
      tract: { tongueX: 80, tongueY: 22, tipRaise: 0.08, lipRound: 0.92, jawOpen: 0.16, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_w",
      examples: [
        { word: "week", ipa: "/wiːk/", vi: "tuần lễ", clip: "ipa_p_w" },
        { word: "walk", ipa: "/wɔːk/", vi: "đi bộ", clip: "ipa_p_w_2" },
        { word: "wait", ipa: "/weɪt/", vi: "chờ đợi", clip: "ipa_p_w_3" }
      ]
    },
    {
      id: "p_j",
      ipa: "/j/",
      name_vi: "Bán nguyên âm dẹt j (chữ y/u)",
      category: "approx",
      underhillGroup: "consonant",
      grid: { zone: "cons", row: 2, col: 7 },
      priority: "P2",
      regional: "south",
      voiced: true,
      place: "palatal",
      tactile_vi: "✋ Kéo nhẹ môi dẹt như 'i' rồi lướt nhanh sang nguyên âm sau (yes, you, Tuesday /ˈtjuːzdeɪ/).",
      vn_trap: "Nhánh Nam lẫn /v/ thành /j/ (very→yerry); hoặc bỏ /j/ trong Tuesday /ˈtjuːzdeɪ/, new /njuː/, university.",
      articulation_vi: "Nâng thân lưỡi gần ngạc cứng giống /iː/ rồi thả nhanh xuống nguyên âm tiếp theo.",
      aptis_impact: "Cực quan trọng cho đồng hóa nghe băng BrE: 'Did you' → /ˈdɪdʒu/, 'slotted you' → /ˈslɒtɪdʒu/, Tuesday /ˈtjuːzdeɪ/.",
      tract: { tongueX: 35, tongueY: 16, tipRaise: 0.25, lipRound: 0.08, jawOpen: 0.18, velumDrop: false, voiced: true, glideTo: null },
      clip: "ipa_p_j",
      examples: [
        { word: "yes", ipa: "/jes/", vi: "vâng, có", clip: "ipa_p_j" },
        { word: "you", ipa: "/juː/", vi: "bạn", clip: "ipa_p_j_2" },
        { word: "new", ipa: "/njuː/", vi: "mới (BrE)", clip: "ipa_p_j_3" }
      ]
    }
  ];

  // ================= 20 HVPT MINIMAL PAIRS (P0-P1 APTIS TRAPS) =================
  const minimalPairs = [
    {
      id: "pair_can_cant",
      contrast: "/ə/ vs /ɑː/",
      priority: "P0",
      regional: null,
      a: { word: "can", phrase: "I can go.", ipa: "/kən/ (I can go)", vi: "có thể (nhẹ, lướt)", clip: "pair_can_a_f", clipMale: "pair_can_a_m", speakText: "I can go." },
      b: { word: "can't", phrase: "I can't go.", ipa: "/kɑːnt/ (I can't go)", vi: "KHÔNG thể (mở dài A)", clip: "pair_can_b_f", clipMale: "pair_can_b_m", speakText: "I can't go." },
      tip_vi: "Trong băng Anh–Anh, âm /t/ cuối 'can't' thường bị nuốt nhẹ! Hãy nghe nguyên âm: 'cần' lướt ngắn = CÓ THỂ; 'càn' mở rộng dài = KHÔNG THỂ.",
      aptis_note: "Bẫy lật ngược đáp án Đúng/Sai số 1 trong Listening Part 1–3."
    },
    {
      id: "pair_seats_sits",
      contrast: "/iː/ vs /ɪ/",
      priority: "P0",
      regional: null,
      a: { word: "seats", ipa: "/siːts/", vi: "ghế ngồi (số nhiều)", clip: "pair_seats_a_f", clipMale: "pair_seats_a_m" },
      b: { word: "sits", ipa: "/sɪts/", vi: "ngồi xuống (động từ)", clip: "pair_seats_b_f", clipMale: "pair_seats_b_m" },
      tip_vi: "seats (/iː/) kéo khóe miệng căng cười và dài ~1.6x; sits (/ɪ/) buông lỏng môi, giật ngắn gọn.",
      aptis_note: "Xuất hiện trực tiếp trong Mock 1 Part 1_2 ('Standard seats are listed...')."
    },
    {
      id: "pair_leave_live",
      contrast: "/iː/ vs /ɪ/",
      priority: "P0",
      regional: null,
      a: { word: "leave", ipa: "/liːv/", vi: "rời đi", clip: "pair_leave_a_f", clipMale: "pair_leave_a_m" },
      b: { word: "live", ipa: "/lɪv/", vi: "sinh sống", clip: "pair_leave_b_f", clipMale: "pair_leave_b_m" },
      tip_vi: "leave căng dài /iː/; live ngắn thả lỏng /ɪ/. Giữ rung nhẹ răng-môi /v/ ở cuối cả 2 từ.",
      aptis_note: "Lỗi phổ biến nhất ở Listening Part 1 (lịch tàu xe) và Speaking Part 1."
    },
    {
      id: "pair_fifteen_fifty",
      contrast: "Stress & /iː/ vs /i/",
      priority: "P0",
      regional: null,
      a: { word: "fifteen", ipa: "/ˌfɪfˈtiːn/", vi: "số 15 (nhấn cuối)", clip: "pair_15_a_f", clipMale: "pair_15_a_m" },
      b: { word: "fifty", ipa: "/ˈfɪfti/", vi: "số 50 (nhấn đầu)", clip: "pair_15_b_f", clipMale: "pair_15_b_m" },
      tip_vi: "fifteen dồn trọng âm mạnh và kéo dài âm 2 '-TEEN'; fifty nhấn mạnh âm 1 'FIF-' và rơi nhẹ âm 2 '-ty'.",
      aptis_note: "Bẫy kinh điển Listening Part 1 về giá vé, thời gian ('two fifteen', 'fifteen minutes')."
    },
    {
      id: "pair_bad_bed",
      contrast: "/æ/ vs /e/",
      priority: "P0",
      regional: null,
      a: { word: "bad", ipa: "/bæd/", vi: "tệ, xấu (mở hàm rộng)", clip: "pair_bad_a_f", clipMale: "pair_bad_a_m" },
      b: { word: "bed", ipa: "/bed/", vi: "cái giường (hàm vừa)", clip: "pair_bad_b_f", clipMale: "pair_bad_b_m" },
      tip_vi: "bad (/æ/) phải hạ hàm sâu cỡ 2 ngón tay; bed (/e/) giữ miệng hẹp hơn một nửa.",
      aptis_note: "Phân biệt từ khóa tính chất vs đồ vật trong Listening P1–2 và Speaking P2."
    },
    {
      id: "pair_man_men",
      contrast: "/æ/ vs /e/",
      priority: "P0",
      regional: null,
      a: { word: "man", ipa: "/mæn/", vi: "1 người đàn ông", clip: "pair_man_a_f", clipMale: "pair_man_a_m" },
      b: { word: "men", ipa: "/men/", vi: "những người đàn ông", clip: "pair_man_b_f", clipMale: "pair_man_b_m" },
      tip_vi: "Chỉ khác nhau độ mở hàm /æ/ vs /e/ để phân biệt số ít và số nhiều!",
      aptis_note: "Rất quan trọng khi nghe Part 3 ('Man/Woman/Both') và mô tả tranh Speaking Part 2–3."
    },
    {
      id: "pair_cap_cab",
      contrast: "/p/ vs /b/ (Pre-Fortis)",
      priority: "P0",
      regional: null,
      a: { word: "cap", ipa: "/kæp/", vi: "mũ lưỡi trai (âm ngắn)", clip: "pair_cap_a_f", clipMale: "pair_cap_a_m" },
      b: { word: "cab", ipa: "/kæb/", vi: "xe taxi (âm /æ/ dài ~1.5x)", clip: "pair_cap_b_f", clipMale: "pair_cap_b_m" },
      tip_vi: "Luật Pre-Fortis Clipping: nguyên âm /æ/ trong 'cap' bị cắt ngắn trước /p/ vô thanh; 'cab' kéo dài /æ/ rõ trước /b/ hữu thanh!",
      aptis_note: "Giải quyết tận gốc lỗi người Việt đóng tắc âm cuối giống nhau."
    },
    {
      id: "pair_ice_eyes",
      contrast: "/s/ vs /z/ (Coda)",
      priority: "P0",
      regional: null,
      a: { word: "ice", ipa: "/aɪs/", vi: "nước đá (ngắn, xì)", clip: "pair_ice_a_f", clipMale: "pair_ice_a_m" },
      b: { word: "eyes", ipa: "/aɪz/", vi: "đôi mắt (dài, rung)", clip: "pair_ice_b_f", clipMale: "pair_ice_b_m" },
      tip_vi: "eyes vừa kéo dài /aɪ/ hơn ~1.5x vừa kết thúc bằng tiếng rung /z/; ice ngắt nhanh và xì gió /s/.",
      aptis_note: "Mô tả người trong Speaking P2 và phân biệt danh từ số nhiều đuôi -s."
    },
    {
      id: "pair_work_walk",
      contrast: "/ɜː/ vs /ɔː/",
      priority: "P0",
      regional: null,
      a: { word: "work", ipa: "/wɜːk/", vi: "làm việc (lưỡi giữa)", clip: "pair_work_a_f", clipMale: "pair_work_a_m" },
      b: { word: "walk", ipa: "/wɔːk/", vi: "đi bộ (chu tròn môi)", clip: "pair_work_b_f", clipMale: "pair_work_b_m" },
      tip_vi: "Cả hai đều KHÔNG có 'r' và KHÔNG đọc 'l' trong BrE! work dùng /ɜː/ môi nhẹ; walk chu tròn môi sâu /ɔː/.",
      aptis_note: "Từ vựng tần suất top 10 trong cả 5 kỹ năng Aptis (đặc biệt Mock 1 Part 3 'walk through')."
    },
    {
      id: "pair_think_sink",
      contrast: "/θ/ vs /s/ (tink/sink)",
      priority: "P0",
      regional: null,
      a: { word: "think", ipa: "/θɪŋk/", vi: "suy nghĩ (lưỡi kẹp răng)", clip: "pair_think_a_f", clipMale: "pair_think_a_m" },
      b: { word: "sink", ipa: "/sɪŋk/", vi: "chìm / bồn rửa (xì răng)", clip: "pair_think_b_f", clipMale: "pair_think_b_m" },
      tip_vi: "think đặt đầu lưỡi kẹp giữa 2 hàm răng (tránh đọc thành 'tink' hay 'sink'); sink giấu lưỡi sau răng thổi xì /s/.",
      aptis_note: "Bắt đầu câu ý kiến Speaking ('I think...') và Listening Part 3–4."
    },
    {
      id: "pair_she_sea",
      contrast: "/ʃ/ vs /s/",
      priority: "P0",
      regional: null,
      a: { word: "she", ipa: "/ʃiː/", vi: "cô ấy (chu môi dày)", clip: "pair_she_a_f", clipMale: "pair_she_a_m" },
      b: { word: "sea", ipa: "/siː/", vi: "biển (kéo môi ngang)", clip: "pair_she_b_f", clipMale: "pair_she_b_m" },
      tip_vi: "she bắt buộc chu môi ra trước (/ʃ/); sea kéo dẹt khóe miệng thổi gió sắc (/s/).",
      aptis_note: "Tả tranh nhân vật nữ Speaking Part 2–3 và nghe xác định chủ thể."
    },
    {
      id: "pair_cheap_jeep",
      contrast: "/tʃ/ vs /dʒ/",
      priority: "P0",
      regional: null,
      a: { word: "cheap", ipa: "/tʃiːp/", vi: "rẻ (bật gió, họng tắt)", clip: "pair_cheap_a_f", clipMale: "pair_cheap_a_m" },
      b: { word: "jeep", ipa: "/dʒiːp/", vi: "xe jeep (rung họng)", clip: "pair_cheap_b_f", clipMale: "pair_cheap_b_m" },
      tip_vi: "Cả hai đều chu môi như nhau, nhưng cheap bật gió mạnh không rung họng; jeep rung họng rõ ngay âm đầu.",
      aptis_note: "Phân biệt từ khóa mua sắm & giao thông (cheapens/check-up vs jazz/manage)."
    },
    {
      id: "pair_light_night",
      contrast: "/l/ vs /n/ (Bắc)",
      priority: "P0",
      regional: "north",
      a: { word: "light", ipa: "/laɪt/", vi: "ánh sáng / nhẹ (không rung mũi)", clip: "pair_light_a_f", clipMale: "pair_light_a_m" },
      b: { word: "night", ipa: "/naɪt/", vi: "ban đêm (rung mũi)", clip: "pair_light_b_f", clipMale: "pair_light_b_m" },
      tip_vi: "Sờ 2 bên cánh mũi! Đọc 'light' cánh mũi ĐỨNG YÊN (hơi ra 2 bên lưỡi); đọc 'night' cánh mũi RUNG RÕ.",
      aptis_note: "Nhánh Bắc: /l/-/n/ có Functional Load 9/10 — nhầm từ này làm người chấm không hiểu nghĩa."
    },
    {
      id: "pair_worked_waited",
      contrast: "-ed /t/ vs /ɪd/",
      priority: "P0",
      regional: null,
      a: { word: "worked", ipa: "/wɜːkt/", vi: "đã làm việc (1 âm tiết!)", clip: "pair_worked_a_f", clipMale: "pair_worked_a_m" },
      b: { word: "waited", ipa: "/ˈweɪtɪd/", vi: "đã chờ (2 âm tiết)", clip: "pair_worked_b_f", clipMale: "pair_worked_b_m" },
      tip_vi: "worked kết thúc bằng /k/ vô thanh nên -ed đọc gọn thành /t/ (KHÔNG đọc 'work-id'); chỉ khi gốc kết thúc /t, d/ (wait) mới thêm âm tiết /ɪd/!",
      aptis_note: "Sửa lỗi kéo điểm Speaking kẹt B1 và nhận diện thì quá khứ Listening Part 2."
    },
    {
      id: "pair_books_boxes",
      contrast: "-s/-es /s/ vs /ɪz/",
      priority: "P0",
      regional: null,
      a: { word: "books", ipa: "/bʊks/", vi: "những quyển sách (1 âm)", clip: "pair_books_a_f", clipMale: "pair_books_a_m" },
      b: { word: "boxes", ipa: "/ˈbɒksɪz/", vi: "những cái hộp (2 âm)", clip: "pair_books_b_f", clipMale: "pair_books_b_m" },
      tip_vi: "book kết thúc /k/ → thêm /s/ (1 âm tiết); box kết thúc /ks/ (âm xì /s/) → bắt buộc thêm âm tiết /ɪz/!",
      aptis_note: "Bắt chuẩn số nhiều & giá tiền trong Listening Part 1 ('prices', 'seats')."
    },
    {
      id: "pair_they_day",
      contrast: "/ð/ vs /d/",
      priority: "P1",
      regional: null,
      a: { word: "they", ipa: "/ðeɪ/", vi: "họ (thè lưỡi rung xát)", clip: "pair_they_a_f", clipMale: "pair_they_a_m" },
      b: { word: "day", ipa: "/deɪ/", vi: "ngày (lưỡi chạm lợi bật)", clip: "pair_they_b_f", clipMale: "pair_they_b_m" },
      tip_vi: "they thò nhẹ đầu lưỡi ra kẽ răng cho hơi rít rung; day thu lưỡi sau răng bật nhẹ.",
      aptis_note: "Làm sạch giọng đọc ở các từ lặp nhiều nhất câu (they, the, there, then)."
    },
    {
      id: "pair_coat_caught",
      contrast: "/əʊ/ vs /ɔː/",
      priority: "P1",
      regional: null,
      a: { word: "coat", ipa: "/kəʊt/", vi: "áo khoác (lướt ơ→u)", clip: "pair_coat_a_f", clipMale: "pair_coat_a_m" },
      b: { word: "caught", ipa: "/kɔːt/", vi: "đã bắt (tròn o dài)", clip: "pair_coat_b_f", clipMale: "pair_coat_b_m" },
      tip_vi: "coat môi chuyển động từ thả lỏng sang tròn nhỏ (/əʊ/); caught giữ môi tròn đứng yên (/ɔː/).",
      aptis_note: "Đặc trưng BrE phân biệt /əʊ/ khởi đầu bằng schwa."
    },
    {
      id: "pair_full_fool",
      contrast: "/ʊ/ vs /uː/",
      priority: "P1",
      regional: null,
      a: { word: "full", ipa: "/fʊl/", vi: "đầy (ngắn, môi thả lỏng)", clip: "pair_full_a_f", clipMale: "pair_full_a_m" },
      b: { word: "fool", ipa: "/fuːl/", vi: "kẻ ngốc (dài, chu môi)", clip: "pair_full_b_f", clipMale: "pair_full_b_m" },
      tip_vi: "full thả lỏng môi và ngắt nhanh về Dark L; fool chu tròn chặt môi và kéo dài /uː/.",
      aptis_note: "Speaking mô tả sự kiện/phòng đầy người ('full room') tránh nhầm nghĩa nhạy cảm."
    },
    {
      id: "pair_heart_hurt",
      contrast: "/ɑː/ vs /ɜː/",
      priority: "P1",
      regional: null,
      a: { word: "heart", ipa: "/hɑːt/", vi: "trái tim (hàm mở sâu A)", clip: "pair_heart_a_f", clipMale: "pair_heart_a_m" },
      b: { word: "hurt", ipa: "/hɜːt/", vi: "đau (hàm khép giữa Ơ)", clip: "pair_heart_b_f", clipMale: "pair_heart_b_m" },
      tip_vi: "Cả hai đều KHÔNG đọc 'r' trong BrE! heart hạ rộng hàm chữ A; hurt giữ hàm hẹp nói Ơ dài.",
      aptis_note: "Xuất hiện trong Mock 1 Part 2_1 ('my fingers hurt')."
    },
    {
      id: "pair_rice_rise",
      contrast: "/s/ vs /z/ (Clipping)",
      priority: "P1",
      regional: null,
      a: { word: "rice", ipa: "/raɪs/", vi: "gạo / cơm (ngắn, xì /s/)", clip: "pair_rice_a_f", clipMale: "pair_rice_a_m" },
      b: { word: "rise", ipa: "/raɪz/", vi: "tăng lên (dài, rung /z/)", clip: "pair_rice_b_f", clipMale: "pair_rice_b_m" },
      tip_vi: "Kết hợp Pre-Fortis Clipping + hữu thanh: rice cắt ngắn /aɪ/ + /s/; rise kéo dài /aɪ/ + rung họng /z/.",
      aptis_note: "Phân biệt danh từ thức ăn (rice) vs động từ xu hướng B2 (rise)."
    }
  ];

  // ================= 8 REAL CONNECTED SPEECH EXCERPTS FROM LISTENING_MOCKS =================
  const connectedSpeech = [
    {
      id: "cs_m1_p1_1a",
      audioSrc: "./audio/aptis_m1_p1_1.mp3",
      startSec: 2.8,
      endSec: 8.2,
      mockRef: "Mock 1 · Part 1 · Câu 1 (Phòng khám nha khoa)",
      greenhouse_text: "You were originally booked in for a check-up on Tuesday at ten thirty.",
      greenhouse_ipa: "/juː wɜː əˈrɪdʒənəli bʊkt ɪn fɔː eɪ ˈtʃek ʌp ɒn ˈtjuːzdeɪ æt ten ˈθɜːti/",
      jungle_ipa: "/ju wər‿əˈrɪdʒənəli bʊkt‿ɪn fər‿ə ˈtʃekʌp ɒn ˈtjuːzdeɪ‿ət ten ˈθɜːti/",
      rule_vi: "Linking-R ('were_originally', 'for_a'), C-V Linking ('booked_in' nghe như 'book-tin' vì -ed = /t/), và hàng loạt Weak Forms ('were' → /wə/, 'for a' → /fər‿ə/, 'at' → /ət/).",
      weak_tokens: ["were", "in", "for", "a", "at"],
      dict_prompt: "You were originally [___] check-up on Tuesday at ten thirty.",
      dict_answer: "booked in for a"
    },
    {
      id: "cs_m1_p1_1b",
      audioSrc: "./audio/aptis_m1_p1_1.mp3",
      startSec: 10.7,
      endSec: 18.1,
      mockRef: "Mock 1 · Part 1 · Câu 1 (Đổi lịch hẹn)",
      greenhouse_text: "We could move you to Thursday afternoon, or actually, we just had a cancellation for Wednesday at two fifteen.",
      greenhouse_ipa: "/wiː kʊd muːv juː tuː ˈθɜːzdeɪ ˌɑːftəˈnuːn ... fɔː ˈwenzdeɪ æt tuː ˌfɪfˈtiːn/",
      jungle_ipa: "/wi kəd muːv jə tə ˈθɜːzdeɪ‿ˌɑːftəˈnuːn ... wi dʒʌst hæd‿ə ˌkænsəˈleɪʃən fə ˈwenzdeɪ‿ət tuː ˌfɪfˈtiːn/",
      rule_vi: "Phân biệt bẫy thứ Năm 'Thursday /ˈθɜːzdeɪ/' vs thứ Tư 'Wednesday /ˈwenzdeɪ/' (câm 'd'!), trọng âm '-tion' (/ˌkænsəˈleɪʃən/), cùng các dạng yếu 'could, to, for, at'.",
      weak_tokens: ["could", "to", "a", "for", "at"],
      dict_prompt: "We just had a cancellation [___] two fifteen.",
      dict_answer: "for Wednesday at"
    },
    {
      id: "cs_m1_p1_2",
      audioSrc: "./audio/aptis_m1_p1_2.mp3",
      startSec: 3.5,
      endSec: 9.2,
      mockRef: "Mock 1 · Part 1 · Câu 2 (Vé hòa nhạc Jazz)",
      greenhouse_text: "Standard seats are listed at forty-eight pounds each, which felt a bit steep.",
      greenhouse_ipa: "/ˈstændəd siːts ɑː ˈlɪstɪd æt ˈfɔːti eɪt paʊndz iːtʃ wɪtʃ felt eɪ bɪt stiːp/",
      jungle_ipa: "/ˈstændəd siːts‿ə ˈlɪstɪd‿ət ˈfɔːti‿eɪt paʊndz‿iːtʃ wɪtʃ felt‿ə bɪt stiːp/",
      rule_vi: "Nối phụ-nguyên liên hoàn trên đuôi ngữ pháp: 'seats_are' (-s = /s/ nối /ə/), 'listed_at' (-ed = /ɪd/ nối /ət/), 'pounds_each' (-s = /z/ nối /iːtʃ/).",
      weak_tokens: ["are", "at", "a"],
      dict_prompt: "Standard [___] forty-eight pounds each, which felt a bit steep.",
      dict_answer: "seats are listed at"
    },
    {
      id: "cs_m1_p2_1a",
      audioSrc: "./audio/aptis_m1_p2_1.mp3",
      startSec: 0.0,
      endSec: 7.7,
      mockRef: "Mock 1 · Part 2 · Speaker 1 (Mua đàn cũ)",
      greenhouse_text: "When I bought a second-hand guitar last autumn, I assumed practising for three solid hours every Sunday would be enough.",
      greenhouse_ipa: "/wen aɪ bɔːt eɪ ˈsekənd hænd ɡɪˈtɑː lɑːst ˈɔːtəm ... fɔː θriː ˈsɒlɪd ˈaʊəz/",
      jungle_ipa: "/wen‿aɪ bɔːt‿ə ˌsekən hænd ɡɪˈtɑː lɑːst‿ˈɔːtəm aɪ‿əˈsjuːmd ˈpræktɪsɪŋ fə θriː ˈsɒlɪd‿ˈaʊəz/",
      rule_vi: "Elision (nuốt /d/ giữa cụm phụ âm trong 'second-hand' → /ˌsekən hænd/), C-V Linking ('bought_a', 'last_autumn'), Weak 'for' (/fə/), và tròn môi BrE 'autumn' (/ˈɔːtəm/).",
      weak_tokens: ["a", "for"],
      dict_prompt: "When I bought [___] guitar last autumn, I assumed practising for three solid hours.",
      dict_answer: "a second-hand"
    },
    {
      id: "cs_m1_p2_1b",
      audioSrc: "./audio/aptis_m1_p2_1.mp3",
      startSec: 13.2,
      endSec: 20.7,
      mockRef: "Mock 1 · Part 2 · Speaker 1 (Thói quen 15 phút)",
      greenhouse_text: "Everything changed when a friend advised me to play for just fifteen minutes every morning before work.",
      greenhouse_ipa: "/ˈevriθɪŋ tʃeɪndʒd wen eɪ frend ədˈvaɪzd miː tuː pleɪ fɔː dʒʌst ˌfɪfˈtiːn ˈmɪnɪts/",
      jungle_ipa: "/ˈevriθɪŋ tʃeɪndʒd wen‿ə frend‿ədˈvaɪzd mi tə pleɪ fə dʒʌst ˌfɪfˈtiːn ˈmɪnɪts/",
      rule_vi: "Đuôi -ed /d/ liên tiếp ('changed', 'advised'), nối âm 'when_a' & 'friend_advised', cùng 2 từ chức năng sụp về schwa ('to' → /tə/, 'for' → /fə/) ngay trước trọng âm 'fifTEEN'.",
      weak_tokens: ["a", "to", "for"],
      dict_prompt: "Everything changed when a friend advised me [___] fifteen minutes every morning.",
      dict_answer: "to play for just"
    },
    {
      id: "cs_m1_p3",
      audioSrc: "./audio/aptis_m1_p3.mp3",
      startSec: 0.0,
      endSec: 6.1,
      mockRef: "Mock 1 · Part 3 · Hội thoại (Cấm xe cá nhân)",
      greenhouse_text: "Did you read the council's new proposal to ban private cars from four more streets around the central market?",
      greenhouse_ipa: "/dɪd juː riːd ðə ˈkaʊnsəlz njuː prəˈpəʊzəl tuː bæn ˈpraɪvət kɑːz frɒm fɔː mɔː striːts/",
      jungle_ipa: "/ˈdɪdʒu riːd ðə ˈkaʊnsəlz njuː prəˈpəʊzəl tə bæn ˈpraɪvət kɑːz frəm fɔː mɔː striːts/",
      rule_vi: "Coalescence (Đồng hóa ngay 2 từ đầu câu: 'Did you' → /ˈdɪdʒu/), Weak 'to' (/tə/) & 'from' (/frəm/), và BrE Non-rhotic 'cars /kɑːz/, four more /fɔː mɔː/'.",
      weak_tokens: ["the", "to", "from"],
      dict_prompt: "[___] read the council's new proposal to ban private cars from four more streets?",
      dict_answer: "Did you"
    },
    {
      id: "cs_m2_p1_1",
      audioSrc: "./audio/aptis_m2_p1_1.mp3",
      startSec: 15.7,
      endSec: 22.7,
      mockRef: "Mock 2 · Part 1 · Câu 1 (Garage sửa xe)",
      greenhouse_text: "Instead, I've booked your vehicle in for the first slot on Monday at nine thirty—give us a ring if that causes any trouble.",
      greenhouse_ipa: "/ɪnˈsted aɪv bʊkt jɔː ˈvɪəkəl ɪn fɔː ðə fɜːst slɒt ɒn ˈmʌndeɪ æt naɪn ˈθɜːti/",
      jungle_ipa: "/ɪnˈsted aɪv bʊkt jə ˈvɪəkəl‿ɪn fə ðə fɜːst slɒt‿ɒn ˈmʌndeɪ‿ət naɪn ˈθɜːti — ɡɪv‿əs‿ə rɪŋ/",
      rule_vi: "Cụm nén 3 từ yếu liên tiếp ('in for the' → /ɪn fə ðə/), nối phụ-nguyên ('vehicle_in', 'slot_on', 'give_us_a'), -ed = /t/ ('booked'), và 'at' sụp về /ət/.",
      weak_tokens: ["your", "in", "for", "the", "at", "us", "a"],
      dict_prompt: "Instead, I've booked your vehicle [___] first slot on Monday at nine thirty.",
      dict_answer: "in for the"
    },
    {
      id: "cs_m3_p1_1",
      audioSrc: "./audio/aptis_m3_p1_1.mp3",
      startSec: 16.9,
      endSec: 22.7,
      mockRef: "Mock 3 · Part 1 · Câu 1 (Hội thảo Summit)",
      greenhouse_text: "Instead, we've slotted you in at eleven forty-five right before lunch—please confirm if that works.",
      greenhouse_ipa: "/ɪnˈsted wiːv ˈslɒtɪd juː ɪn æt ɪˈlevən ˈfɔːti faɪv raɪt bɪˈfɔː lʌntʃ/",
      jungle_ipa: "/ɪnˈsted wiːv ˈslɒtɪdʒu‿ɪn‿ət‿ɪˈlevən ˈfɔːti faɪv raɪt bɪˈfɔː lʌntʃ/",
      rule_vi: "Đồng hóa giữa động từ -ed và đại từ: 'slotted you' → /ˈslɒtɪdʒu/, nối liền cụm yếu 'in_at_eleven' (/ɪn‿ət‿ɪˈlevən/) ở tốc độ phòng thi.",
      weak_tokens: ["you", "in", "at"],
      dict_prompt: "Instead, we've slotted [___] eleven forty-five right before lunch.",
      dict_answer: "you in at"
    }
  ];

  // ================= RULES (3-SECOND -S/-ED, 6 STRESS RULES, PRE-FORTIS CLIPPING) =================
  const rules = {
    endings_es: {
      title: "Quy tắc 3 giây đọc đuôi -s / -es",
      subtitle: "Nhìn vào ÂM CUỐI của từ gốc (không nhìn chữ 'e' câm!)",
      branches: [
        {
          id: "es_iz",
          badge: "/ɪz/ (+1 âm tiết)",
          color: "warning",
          condition: "Âm cuối xì-xát /s, z, ʃ, ʒ, tʃ, dʒ/ (s, ss, x, ch, sh, ce, ge, z)",
          mnemonic: "Sáng Sớm Chạy Xe SH Giờ Z",
          examples: [
            { word: "prices", ipa: "/ˈpraɪsɪz/", root: "price (/s/)" },
            { word: "boxes", ipa: "/ˈbɒksɪz/", root: "box (/s/)" },
            { word: "changes", ipa: "/ˈtʃeɪndʒɪz/", root: "change (/dʒ/)" }
          ]
        },
        {
          id: "es_s",
          badge: "/s/ (Gió vô thanh)",
          color: "primary",
          condition: "Âm cuối vô thanh /p, t, k, f, θ/",
          mnemonic: "Phải Thì Không Phải Thôi (p, t, k, f, th)",
          examples: [
            { word: "seats", ipa: "/siːts/", root: "seat (/t/)" },
            { word: "books", ipa: "/bʊks/", root: "book (/k/)" },
            { word: "streets", ipa: "/striːts/", root: "street (/t/)" }
          ]
        },
        {
          id: "es_z",
          badge: "/z/ (Rung họng)",
          color: "success",
          condition: "Tất cả âm cuối hữu thanh còn lại + mọi nguyên âm",
          mnemonic: "Mọi âm còn lại rung cổ họng → đọc /z/",
          examples: [
            { word: "pounds", ipa: "/paʊndz/", root: "pound (/d/)" },
            { word: "cars", ipa: "/kɑːz/", root: "car (nguyên âm /ɑː/)" },
            { word: "plays", ipa: "/pleɪz/", root: "play (nguyên âm /eɪ/)" }
          ]
        }
      ]
    },
    endings_ed: {
      title: "Quy tắc 3 giây đọc đuôi -ed",
      subtitle: "Tuyệt đối KHÔNG đọc mọi -ed thành '-id'! Chỉ thêm âm tiết khi gốc kết thúc /t, d/.",
      branches: [
        {
          id: "ed_id",
          badge: "/ɪd/ (+1 âm tiết)",
          color: "warning",
          condition: "Âm cuối của động từ gốc là /t/ hoặc /d/",
          mnemonic: "Tiền Đô (t, d) → mới đọc /ɪd/",
          examples: [
            { word: "waited", ipa: "/ˈweɪtɪd/", root: "wait (/t/)" },
            { word: "listed", ipa: "/ˈlɪstɪd/", root: "list (/t/)" },
            { word: "decided", ipa: "/dɪˈsaɪdɪd/", root: "decide (/d/)" }
          ]
        },
        {
          id: "ed_t",
          badge: "/t/ (Không thêm âm tiết!)",
          color: "danger",
          condition: "Âm cuối vô thanh /p, k, f, s, ʃ, tʃ, θ/",
          mnemonic: "Phải Không Phải Sao Sh Ch Th → đọc /t/",
          examples: [
            { word: "worked", ipa: "/wɜːkt/", root: "work (/k/)" },
            { word: "booked", ipa: "/bʊkt/", root: "book (/k/)" },
            { word: "checked", ipa: "/tʃekt/", root: "check (/k/)" }
          ]
        },
        {
          id: "ed_d",
          badge: "/d/ (Rung, không thêm âm tiết!)",
          color: "success",
          condition: "Âm cuối hữu thanh còn lại + mọi nguyên âm",
          mnemonic: "Còn lại rung cổ họng → đọc /d/",
          examples: [
            { word: "advised", ipa: "/ədˈvaɪzd/", root: "advise (/z/)" },
            { word: "reserved", ipa: "/rɪˈzɜːvd/", root: "reserve (/v/)" },
            { word: "called", ipa: "/kɔːld/", root: "call (/l/)" }
          ]
        }
      ]
    },
    word_stress: [
      {
        id: "stress_1",
        title: "Luật 1 · Từ 2 âm tiết: Danh/Tính nhấn 1 · Động từ nhấn 2",
        pattern: "N/Adj → âm 1 | Verb → âm 2 (~80% từ 2 âm tiết)",
        examples: ["PREsent (quà) / preSENT (trình bày)", "REcord (hồ sơ) / reCORD (ghi âm)", "CLInic, BUdget | adVISE, reSERVE"],
        vi_tip: "Đổi trọng âm làm đổi từ loại: nghe nhầm trọng âm trong câu sẽ hiểu nhầm cấu trúc."
      },
      {
        id: "stress_2",
        title: "Luật 2 · Nam châm ngay TRƯỚC đuôi -tion, -sion, -ic, -ity, -ial",
        pattern: "Trọng âm rơi vào âm tiết đứng NGAY TRƯỚC các hậu tố này",
        examples: ["cancelLAtion /ˌkænsəˈleɪʃən/", "ecoNOmic /ˌekəˈnɒmɪk/", "opporTUnity", "traDItional"],
        vi_tip: "Cứ thấy -tion/-ic/-ity là lùi 1 bước vào âm tiết ngay trước nó!"
      },
      {
        id: "stress_3",
        title: "Luật 3 · Nam châm rơi ĐÚNG đuôi -ee, -eer, -ese, -ette, -ique",
        pattern: "Hậu tố tự hút trọng âm chính (trừ committee, coffee)",
        examples: ["employEE /ɪmˌplɔɪˈiː/", "engiNEER", "VietnaMESE", "uNIQUE"],
        vi_tip: "Rất hay ra bẫy phân biệt: EMployer (sếp) vs employEE (nhân viên)."
      },
      {
        id: "stress_4",
        title: "Luật 4 · Đếm ngược 3 âm tiết từ cuối (-ate, -ise/-ize, -ify, -graphy, -logy)",
        pattern: "Từ ≥3 âm tiết mang đuôi này thường nhấn âm thứ 3 tính từ cuối lên",
        examples: ["phoTOgraphy (4→2)", "psyCHOlogy (4→2)", "COMmunicate (4→2)", "ORganise (3→1)"],
        vi_tip: "Đếm ngược 1-2-3 từ cuối lên là đoán trúng gần như toàn bộ từ học thuật B2."
      },
      {
        id: "stress_5",
        title: "Luật 5 · Từ ghép: Danh từ ghép nhấn 1 · Tính từ/Động từ ghép nhấn 2",
        pattern: "N+N → âm 1 | Adj+V-ed / Phrasal Verb → phần 2",
        examples: ["CHECK-up, FOOTbridge, WEEKend, BOX office", "second-HAND, old-FASHioned, give UP"],
        vi_tip: "Trong Listening M1_P1_1: 'CHECK-up' nhấn mạnh đầu, 'second-HAND' nhấn chữ HAND."
      },
      {
        id: "stress_6",
        title: "Luật 6 · Định luật Sụp Schwa /ə/",
        pattern: "Khi 1 âm tiết mang trọng âm chính, 70% nguyên âm không nhấn xung quanh tự hạ về /ə/ hoặc /ɪ/",
        examples: ["origiNAL → o-RI-gi-nal (/əˈrɪdʒənəl/)", "proPOsal (/prəˈpəʊzəl/)", "PHOtograph → phoTOgraphy"],
        vi_tip: "Chìa khóa thoát giọng 'đọc từng chữ': nhấn thật rõ 1 đỉnh, thả nhẹ tất cả phần còn lại về /ə/."
      }
    ],
    pre_fortis_clipping: {
      title: "Quy tắc Vàng Pre-Fortis Clipping (Độ dài nguyên âm báo hiệu âm cuối)",
      summary: "Trong tiếng Anh–Anh, nguyên âm đứng trước phụ âm cuối VÔ THANH (/p, t, k, f, s, ʃ, tʃ, θ/) bị cắt NGẮN (~1.0x); trước phụ âm cuối HỮU THANH (/b, d, g, v, z, ʒ, dʒ, ð/) được kéo DÀI (~1.5x).",
      why_vi: "Người Việt hay đóng tắc âm cuối /p, t, k/ giống /b, d, g/. Chỉ cần phân biệt độ dài nguyên âm đứng trước là người chấm hiểu đúng 100% dù âm cuối rất nhẹ!",
      contrasts: [
        { short: "cap /kæp/", long: "cab /kæːb/", note: "Từ 'cab' kéo dài /æ/ gấp 1.5x 'cap'." },
        { short: "seat /siːt/", long: "seed /siːːd/", note: "Cả hai cùng /iː/, nhưng 'seed' dài hơn rõ trước /d/." },
        { short: "ice /aɪs/", long: "eyes /aɪːz/", note: "'eyes' giữ âm lướt /aɪ/ dài và kết bằng rung /z/." },
        { short: "rice /raɪs/", long: "rise /raɪːz/", note: "'rice' ngắt nhanh trước /s/; 'rise' kéo dài trước /z/." }
      ]
    },
    quickQuiz: [
      { id: "rq1", word: "booked", stem: "Đuôi -ed trong 'booked' (kết thúc /k/ vô thanh) đọc là gì?", options: ["/t/", "/d/", "/ɪd/"], answer: 0, explain: "/k/ vô thanh → đọc /t/ (/bʊkt/), chỉ có 1 âm tiết!" },
      { id: "rq2", word: "advised", stem: "Đuôi -ed trong 'advised' (kết thúc /z/ hữu thanh) đọc là gì?", options: ["/t/", "/d/", "/ɪd/"], answer: 1, explain: "/z/ hữu thanh → đọc /d/ (/ədˈvaɪzd/), không thêm âm tiết!" },
      { id: "rq3", word: "waited", stem: "Đuôi -ed trong 'waited' (kết thúc /t/) đọc là gì?", options: ["/t/", "/d/", "/ɪd/"], answer: 2, explain: "Kết thúc /t/ hoặc /d/ → thêm 1 âm tiết /ɪd/ (/ˈweɪtɪd/)." },
      { id: "rq4", word: "prices", stem: "Đuôi -s/-es trong 'prices' (kết thúc /s/) đọc là gì?", options: ["/s/", "/z/", "/ɪz/"], answer: 2, explain: "Kết thúc âm xì /s/ → đọc /ɪz/ (/ˈpraɪsɪz/)." },
      { id: "rq5", word: "pounds", stem: "Đuôi -s trong 'pounds' (kết thúc /d/ hữu thanh) đọc là gì?", options: ["/s/", "/z/", "/ɪz/"], answer: 1, explain: "/d/ hữu thanh → đọc /z/ (/paʊndz/)." },
      { id: "rq6", word: "cancellation", stem: "Từ 'cancellation' nhấn trọng âm vào âm tiết nào?", options: ["can- (âm 1)", "-cel- (âm 2)", "-LA- (âm 3, trước -tion)"], answer: 2, explain: "Nam châm trước đuôi -tion → nhấn ngay trước nó: /ˌkænsəˈleɪʃən/." }
    ]
  };

  // ================= 21-DAY PRACTICAL ROADMAP (3 WEEKS x 7 DAYS) =================
  const roadmap21d = [
    {
      week: 1,
      title: "Tuần 1 · Cứu nguy Tai nghe & 8 Nguyên âm Sống còn",
      badge: "Pha 1 · LFL ≤ 25% + Chuyển Output ngay mỗi ngày",
      days: [
        { day: 1, title: "Schwa /ə/ — Vua nhịp điệu", focus: "Phân biệt 'about, for, at, a' ở dạng yếu /ə/; bỏ thói quen đọc rõ mọi nguyên âm.", target_nodes: ["p_schwa"], output_bridge: "Đọc to & tự ghi âm 3 câu giới thiệu bản thân Speaking P1 có dùng 'for a / at' lướt nhẹ." },
        { day: 2, title: "Cặp P0 #1: /iː/ vs /ɪ/", focus: "Đạt ≥5/6 HVPT cặp seats/sits & leave/live; tập cười căng vs thả lỏng.", target_nodes: ["p_ii", "p_i", "pair_seats_sits", "pair_leave_live"], output_bridge: "Đặt 2 câu nói thật về nơi ở ('I live in...') và giờ rời nhà ('I leave at...')." },
        { day: 3, title: "Cặp P0 #2: /æ/ vs /e/", focus: "Mở hàm 2 ngón tay cho /æ/ (bad/bed, man/men); đạt ≥5/6 HVPT.", target_nodes: ["p_ae", "p_e", "pair_bad_bed", "pair_man_men"], output_bridge: "Nói 30 giây về thói quen ('habit, plan, family') giữ khẩu hình mở rộng /æ/." },
        { day: 4, title: "Bẫy BrE: can /kən/ vs can't /kɑːnt/", focus: "Luyện tai bắt nguyên âm /ɑː/ dài vs /ə/ ngắn (≥5/6 HVPT) không chờ chữ 't'.", target_nodes: ["p_aa", "pair_can_cant"], output_bridge: "Nói 4 câu về khả năng cá nhân dùng xen kẽ 'I can...' và 'I can't...'." },
        { day: 5, title: "Số đếm 15/50 & Nguyên âm /ɜː/ vs /ɔː/", focus: "Vượt HVPT fifteen/fifty, work/walk, coat/caught, full/fool.", target_nodes: ["p_er", "pair_fifteen_fifty", "pair_work_walk"], output_bridge: "Đọc lại 5 mốc giờ & số lượng ('two fifteen, forty-eight pounds, Thursday')." },
        { day: 6, title: "Pre-Fortis Clipping & Âm cuối /t, d/", focus: "Phân biệt độ dài nguyên âm trước vô/hữu thanh: cap/cab, heart/hurt.", target_nodes: ["p_t", "p_d", "pair_cap_cab", "pair_heart_hurt"], output_bridge: "Ghi âm cặp cap/cab & seat/seed nghe lại A/B đối chiếu độ dài nguyên âm." },
        { day: 7, title: "Tổng kết Tuần 1 · Nghe băng Mock 1 P1", focus: "Nghe Bridge M1_P1_1 ở tốc độ 0.75x → 1.0x và làm Micro-Dictation.", target_nodes: ["cs_m1_p1_1a", "cs_m1_p1_1b"], output_bridge: "Chuyển sang Tab Listening làm thử 5 câu đầu Part 1 không mở transcript." }
      ]
    },
    {
      week: 2,
      title: "Tuần 2 · Phụ âm bẫy, Đuôi -s/-ed & Luật Trọng âm",
      badge: "Pha 2 · Mở khóa 80% âm vị & sửa giọng vùng miền",
      days: [
        { day: 8, title: "Âm xì /s/ vs /z/ & Chống rụng coda", focus: "Phân biệt ice/eyes, rice/rise (≥5/6 HVPT) + kiểm tra cổ họng rung.", target_nodes: ["p_s", "p_z", "pair_ice_eyes", "pair_rice_rise"], output_bridge: "Tả 3 câu về đồ vật số nhiều xung quanh phòng chú ý đuôi /s/ vs /z/." },
        { day: 9, title: "Âm suỵt /ʃ/ vs /s/ & Chu môi /tʃ, dʒ/", focus: "Chu môi đọc she/sea, cheap/jeep; giữ âm /dʒ/ cuối từ manage/advantage.", target_nodes: ["p_sh", "p_ch", "p_dz", "pair_she_sea", "pair_cheap_jeep"], output_bridge: "Nói 2 câu nêu 1 lợi thế (advantage) hoặc sở thích mua sắm (she, cheap)." },
        { day: 10, title: "Âm răng /θ/ & /ð/ (Số & Ngày Part 1)", focus: "Kẹp đầu lưỡi giữa răng cho think/sink, they/day, Thursday, thirty.", target_nodes: ["p_th", "pair_think_sink", "pair_they_day"], output_bridge: "Tập nói câu mở đầu Speaking 'I think that there are three reasons...'." },
        { day: 11, title: "Nguyên âm đôi BrE /əʊ/ & Vùng miền", focus: "Lướt /ə/→/ʊ/ trong coat/proposal/sold; vá nhánh Bắc (light/night) hoặc Nam (very, -t/-k).", target_nodes: ["p_ou", "pair_coat_caught", "pair_light_night"], output_bridge: "Ghi âm A/B 4 từ có /əʊ/ (home, phone, proposal, go) kiểm tra môi chuyển động." },
        { day: 12, title: "Đuôi vàng -ed (/t, d, ɪd/)", focus: "Nắm cây quyết định 3 giây; vượt HVPT worked/waited ≥5/6.", target_nodes: ["pair_worked_waited"], output_bridge: "Kể lại 3 việc bạn đã làm hôm qua (worked, booked, waited, called) chuẩn đuôi -ed." },
        { day: 13, title: "Đuôi vàng -s/-es (/s, z, ɪz/)", focus: "Vượt HVPT books/boxes ≥5/6; đạt 6/6 bài Quiz 3 giây.", target_nodes: ["pair_books_boxes"], output_bridge: "Viết & đọc to 3 câu nói về giá cả & số lượng dùng seats, pounds, prices." },
        { day: 14, title: "6 Luật Trọng âm 2–4 âm tiết", focus: "Thuộc luật nam châm -tion/-ic/-ity & đếm ngược 3 âm tiết + sụp Schwa.", target_nodes: ["p_schwa"], output_bridge: "Đọc đúng trọng âm 6 từ B2 vàng (cancellation, traditional, opportunity, environment, museum, photography)." }
      ]
    },
    {
      week: 3,
      title: "Tuần 3 · Nối âm Phòng thi (Greenhouse ↔ Jungle) & Output",
      badge: "Pha 3 · Băng thật Aptis 0.75x → 1.0x",
      days: [
        { day: 15, title: "Dạng yếu & C-V Linking (Mock 1 P1_2)", focus: "Giải mã 'seats are listed at' ở 0.75x → 0.9x → 1.0x + hoàn thành Dictation.", target_nodes: ["cs_m1_p1_2"], output_bridge: "Shadowing 3 lượt theo băng thật giữ nguyên tốc độ 1.0x." },
        { day: 16, title: "Linking-R & Đồng hóa Mock 1 P2_1", focus: "Giải mã Elision 'second-hand' & 'advised me to play for just fifteen minutes'.", target_nodes: ["cs_m1_p2_1a", "cs_m1_p2_1b"], output_bridge: "Ghi âm nói lại trải nghiệm học kỹ năng mới (Speaking P4) 45 giây." },
        { day: 17, title: "Đồng hóa Hội thoại Part 3 (Did you → /dɪdʒu/)", focus: "Nghe đoạn đối thoại Mock 1 Part 3, điền chuẩn cụm đồng hóa + weak forms.", target_nodes: ["cs_m1_p3"], output_bridge: "Vào Tab Listening làm trọn bộ Part 3 Mock 1." },
        { day: 18, title: "Nối âm Nhanh Mock 2 Part 1 (Garage)", focus: "Bắt cụm nén 3 từ yếu 'in for the' trong câu thoại tốc độ tự nhiên.", target_nodes: ["cs_m2_p1_1"], output_bridge: "Nghe Mock 2 Part 1 không nhìn chữ và kiểm tra độ chính xác." },
        { day: 19, title: "Đồng hóa Mock 3 Part 1 (slotted you in at)", focus: "Nhận diện d+j→dʒ và nối liền giới từ trong thông báo lịch trình.", target_nodes: ["cs_m3_p1_1"], output_bridge: "Đọc đuổi (Shadowing) câu thoại ở 0.9x → 1.0x bằng micro." },
        { day: 20, title: "Tổng ôn HVPT 12 Cặp P0 Đỏ/Vàng", focus: "Quét lại mọi cặp tối thiểu chưa lên Xanh FSRS (đạt ≥5/6 mỗi cặp).", target_nodes: ["pair_can_cant", "pair_seats_sits", "pair_bad_bed"], output_bridge: "Thu âm 1 bài Speaking Part 2 (45s) kiểm tra đủ âm cuối & trọng âm." },
        { day: 21, title: "Kiểm tra Đầu ra & Chuyển Thực chiến B2", focus: "Xác nhận xanh ≥80% cặp P0 + hoàn thành ≥6/8 đoạn Micro-Dictation.", target_nodes: ["p_schwa", "cs_m1_p3"], output_bridge: "Chuyển chế độ 🎯 Thực Chiến làm 1 bài Listening + Speaking chuẩn giờ!" }
      ]
    }
  ];

  window.APTIS.data.ipa = {
    version: "4.0.0",
    accent: "en-GB-RP",
    phonemes,
    minimalPairs,
    connectedSpeech,
    rules,
    roadmap21d
  };
})();
