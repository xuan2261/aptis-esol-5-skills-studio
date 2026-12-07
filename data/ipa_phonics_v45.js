/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.5 — Phonics-to-IPA BrE & Mock 2–3 Bridge
   Classic IIFE Script (Zero-CDN, file:// & HTTP compatible)
   Appends 7 real Mock 2 & Mock 3 excerpts to window.APTIS.data.ipa.connectedSpeech
   (8 -> 15 items total) and assigns window.APTIS.data.ipa.phonicsV45
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};
  APTIS.data.ipa = APTIS.data.ipa || {};
  var ipaData = APTIS.data.ipa;

  // ==================== 1. +7 REAL CONNECTED SPEECH EXCERPTS (MOCK 2 & MOCK 3) ====================
  var extraConnectedSpeech = [
    {
      id: "cs_m2_p1_2",
      audioSrc: "./audio/aptis_m2_p1_2.mp3",
      mockRef: "Mock 2 · Part 1 · Câu 2 (Triển lãm chân dung)",
      startSec: 23.6,
      endSec: 28.45,
      greenhouse_text: "Since we both want the commentary, each of us will pay fourteen pounds altogether.",
      greenhouse_ipa: "/sɪns wiː bəʊθ wɒnt ðə ˈkɒməntri iːtʃ ɒv ʌs wɪl peɪ ˌfɔːˈtiːn paʊndz ˌɔːltəˈɡeðə/",
      jungle_ipa: "/sɪns wi bəʊθ wɒnt ðə ˈkɒməntri iːtʃ‿əv‿əs wɪl peɪ ˌfɔːˈtiːn paʊndz‿ˌɔːltəˈɡeðə/",
      rule_vi: "Chuỗi nối phụ–nguyên & từ yếu 'each_of_us' (/iːtʃ‿əv‿əs/), đuôi -s đọc /z/ nối liền nguyên âm 'pounds_altogether' (/paʊndz‿ˌɔːltəˈɡeðə/), và trọng âm -TEEN trong 'fourTEEN' (/ˌfɔːˈtiːn/).",
      weak_tokens: ["we", "the", "of", "us", "will"],
      dict_prompt: "Since we both want the commentary, [___] will pay fourteen pounds altogether.",
      dict_answer: "each of us"
    },
    {
      id: "cs_m2_p2_1",
      audioSrc: "./audio/aptis_m2_p2_1.mp3",
      mockRef: "Mock 2 · Part 2 · Speaker A (Làm việc tại nhà)",
      startSec: 26.6,
      endSec: 32.9,
      greenhouse_text: "Now, shutting that door at half past five draws a clear line between my job and my evening.",
      greenhouse_ipa: "/naʊ ˈʃʌtɪŋ ðæt dɔː æt hɑːf pɑːst faɪv drɔːz eɪ klɪə laɪn bɪˈtwiːn maɪ dʒɒb ænd maɪ ˈiːvnɪŋ/",
      jungle_ipa: "/naʊ ˈʃʌtɪŋ ðæt dɔːr‿ət hɑːf pɑːst faɪv drɔːz‿ə klɪə laɪn bɪˈtwiːn maɪ dʒɒb‿ən maɪ ˈiːvnɪŋ/",
      rule_vi: "Linking-R bắt buộc giữa 'door_at' (/dɔːr‿ət/), đặc sản Anh–Anh /ɑː/ trong 'half past' (/hɑːf pɑːst/), nối /z/→/ə/ ở 'draws_a', và 'and' sụp thành /ən/.",
      weak_tokens: ["that", "at", "a", "and"],
      dict_prompt: "Now, shutting [___] past five draws a clear line between my job and my evening.",
      dict_answer: "that door at half"
    },
    {
      id: "cs_m2_p3",
      audioSrc: "./audio/aptis_m2_p3.mp3",
      mockRef: "Mock 2 · Part 3 · Hội thoại (Tuần làm việc 4 ngày)",
      startSec: 0.25,
      endSec: 9.05,
      greenhouse_text: "Have you seen the results of the nationwide trial on the four-day working week? Apparently, over ninety percent of the participating firms decided to keep it.",
      greenhouse_ipa: "/hæv juː siːn ðə rɪˈzʌlts ɒv ðə ˈneɪʃənwaɪd ˈtraɪəl ɒn ðə fɔː deɪ ˈwɜːkɪŋ wiːk ... dɪˈsaɪdɪd tuː kiːp ɪt/",
      jungle_ipa: "/həv jə siːn ðə rɪˈzʌlts‿əv ðə ˈneɪʃənwaɪd ˈtraɪəl‿ɒn ðə fɔː deɪ ˈwɜːkɪŋ wiːk ... dɪˈsaɪdɪd tə kiːp‿ɪt/",
      rule_vi: "Cặp trợ động từ yếu đầu câu hỏi 'Have you' (/həv jə/), cụm nối 'results_of the' & 'trial_on', cùng 'to keep_it' (/tə kiːp‿ɪt/) và BrE non-rhotic 'four' /fɔː/, 'firms' /fɜːmz/.",
      weak_tokens: ["Have", "you", "the", "of", "on", "to"],
      dict_prompt: "[___] the results of the nationwide trial on the four-day working week? Apparently, over ninety percent of the participating firms decided to keep it.",
      dict_answer: "Have you seen"
    },
    {
      id: "cs_m3_p1_3",
      audioSrc: "./audio/aptis_m3_p1_3.mp3",
      mockRef: "Mock 3 · Part 1 · Câu 3 (Chuyến phà Belfast)",
      startSec: 2.6,
      endSec: 9.1,
      greenhouse_text: "Foot passengers booked on the sixteen thirty crossing to Belfast are informed of a boarding alteration.",
      greenhouse_ipa: "/fʊt ˈpæsɪndʒəz bʊkt ɒn ðə ˌsɪksˈtiːn ˈθɜːti ˈkrɒsɪŋ tuː ˈbelfɑːst ɑː ɪnˈfɔːmd ɒv eɪ ˈbɔːdɪŋ ˌɔːltəˈreɪʃən/",
      jungle_ipa: "/fʊt ˈpæsɪndʒəz bʊkt‿ɒn ðə ˌsɪksˈtiːn ˈθɜːti ˈkrɒsɪŋ tə ˈbelfɑːst‿ər‿ɪnˈfɔːmd‿əv‿ə ˈbɔːdɪŋ ˌɔːltəˈreɪʃən/",
      rule_vi: "Nối đuôi -ed (/t/) sang giới từ 'booked_on' (/bʊkt‿ɒn/), Linking-R ở 'are_informed' (/ər‿ɪnˈfɔːmd/), nối chuỗi 'of_a' (/əv‿ə/), và trọng âm trước -tion ở 'al-te-RA-tion'.",
      weak_tokens: ["on", "the", "to", "are", "of", "a"],
      dict_prompt: "Foot passengers [___] sixteen thirty crossing to Belfast are informed of a boarding alteration.",
      dict_answer: "booked on the"
    },
    {
      id: "cs_m3_p2_4",
      audioSrc: "./audio/aptis_m3_p2_4.mp3",
      mockRef: "Mock 3 · Part 2 · Speaker D (Thiện nguyện người cao tuổi)",
      startSec: 21.65,
      endSec: 29.25,
      greenhouse_text: "Walking home after laughing with ninety-year-old Arthur completely shook off the quiet gloom I hadn't realised I was carrying.",
      greenhouse_ipa: "/ˈwɔːkɪŋ həʊm ˈɑːftə ˈlɑːfɪŋ wɪð ˈnaɪnti jɪə əʊld ˈɑːθə kəmˈpliːtli ʃʊk ɒf ðə ˈkwaɪət ɡluːm aɪ ˈhædnt ˈrɪəlaɪzd aɪ wɒz ˈkæriɪŋ/",
      jungle_ipa: "/ˈwɔːkɪŋ həʊm ˈɑːftə ˈlɑːfɪŋ wɪð ˈnaɪnti jɪər‿əʊld‿ˈɑːθə kəmˈpliːtli ʃʊk‿ɒf ðə ˈkwaɪət ɡluːm ... aɪ wəz ˈkæriɪŋ/",
      rule_vi: "Nguyên âm BrE /ɑː/ trong 'after, laughing, Arthur' (không đọc 'a' bẹt Mỹ!), Linking-R trong 'year-old' (/jɪər‿əʊld/), nối cụm động từ 'shook_off' (/ʃʊk‿ɒf/) và 'was' yếu (/wəz/).",
      weak_tokens: ["with", "the", "was"],
      dict_prompt: "Walking home after laughing with ninety-year-old Arthur completely [___] quiet gloom I hadn't realised I was carrying.",
      dict_answer: "shook off the"
    },
    {
      id: "cs_m3_p3",
      audioSrc: "./audio/aptis_m3_p3.mp3",
      mockRef: "Mock 3 · Part 3 · Hội thoại (Thư viện mở muộn)",
      startSec: 0.25,
      endSec: 9.2,
      greenhouse_text: "Did you hear our borough council plans to keep three branch libraries open until ten at night using automated swipe-card entry and no staff on site?",
      greenhouse_ipa: "/dɪd juː hɪə ˈaʊə ˈbʌrə ˈkaʊnsəl plænz tuː kiːp θriː brɑːntʃ ˈlaɪbrəriz ˈəʊpən ʌnˈtɪl ten æt naɪt ... stɑːf ɒn saɪt/",
      jungle_ipa: "/ˈdɪdʒu hɪər‿aʊə ˈbʌrə ˈkaʊnsəl plænz tə kiːp θriː brɑːntʃ ˈlaɪbrəriz ˈəʊpən‿ənˈtɪl ten‿ət naɪt ... stɑːf‿ɒn saɪt/",
      rule_vi: "Đồng hóa mở đầu 'Did you' → /ˈdɪdʒu/, Linking-R 'hear_our' (/hɪər‿aʊə/), nối giờ 'ten_at night' (/ten‿ət/), đặc sản BrE /ɑː/ trong 'branch, staff', và nối 'staff_on'.",
      weak_tokens: ["Did", "you", "our", "to", "until", "at", "and", "on"],
      dict_prompt: "Did you [___] borough council plans to keep three branch libraries open until ten at night using automated swipe-card entry and no staff on site?",
      dict_answer: "hear our"
    },
    {
      id: "cs_m3_p4_1",
      audioSrc: "./audio/aptis_m3_p4_1.mp3",
      mockRef: "Mock 3 · Part 4 · Bài nói 1 (Bảo tồn nhà xưởng cũ)",
      startSec: 78.65,
      endSec: 85.65,
      greenhouse_text: "True conservation should keep old buildings liveable and affordable, not turn them into freezing museum pieces.",
      greenhouse_ipa: "/truː ˌkɒnsəˈveɪʃən ʃʊd kiːp əʊld ˈbɪldɪŋz ˈlɪvəbəl ænd əˈfɔːdəbəl nɒt tɜːn ðem ˈɪntuː ˈfriːzɪŋ mjuːˈziːəm ˈpiːsɪz/",
      jungle_ipa: "/truː ˌkɒnsəˈveɪʃən ʃəd kiːp‿əʊld ˈbɪldɪŋz ˈlɪvəbəl‿ən‿əˈfɔːdəbəl nɒt tɜːn ðəm‿ˈɪntə ˈfriːzɪŋ mjuːˈziːəm ˈpiːsɪz/",
      rule_vi: "Trợ động từ 'should' sụp về /ʃəd/, cụm tính từ nối nuốt /d/ 'liveable_and_affordable' (/ˈlɪvəbəl‿ən‿əˈfɔːdəbəl/), nối tân ngữ yếu 'them_into' (/ðəm‿ˈɪntə/), và BrE non-rhotic 'conservation, affordable, turn'.",
      weak_tokens: ["should", "and", "them", "into"],
      dict_prompt: "True conservation should keep old buildings liveable and affordable, not [___] freezing museum pieces.",
      dict_answer: "turn them into"
    }
  ];

  ipaData.connectedSpeech = Array.isArray(ipaData.connectedSpeech) ? ipaData.connectedSpeech : [];
  var seenCsIds = {};
  for (var i = 0; i < ipaData.connectedSpeech.length; i++) {
    if (ipaData.connectedSpeech[i] && ipaData.connectedSpeech[i].id) {
      seenCsIds[ipaData.connectedSpeech[i].id] = true;
    }
  }
  for (var j = 0; j < extraConnectedSpeech.length; j++) {
    var csItem = extraConnectedSpeech[j];
    if (!seenCsIds[csItem.id]) {
      ipaData.connectedSpeech.push(csItem);
      seenCsIds[csItem.id] = true;
    }
  }

  // ==================== 2. PHONICS-TO-IPA BrE DATASET (10 RULES · 15 X-RAY · 10 QUIZ) ====================
  ipaData.phonicsV45 = {
    rules: [
      {
        id: "ph_magic_e",
        title: "1. Quy tắc Magic-E (e câm kéo nguyên âm thành tên chữ cái)",
        badge: "a_e · e_e · i_e · o_e · u_e",
        pattern: "Nguyên âm + 1 phụ âm + e cuối",
        ipa_output: "/eɪ · iː · aɪ · əʊ · juː/",
        rule_vi: "Chữ 'e' cuối từ hoàn toàn CÂM, nhưng làm nguyên âm đứng trước nó đổi từ âm ngắn sang âm dài/đôi BrE: a_e→/eɪ/, e_e→/iː/, i_e→/aɪ/, o_e→/əʊ/, u_e→/juː/ hoặc /uː/.",
        trap_vi: "Bẫy ngoại lệ tần suất cao không theo Magic-E: have /hæv/, live (động từ) /lɪv/, give /ɡɪv/, come /kʌm/, done /dʌn/.",
        examples: [
          { word: "make", ipa: "/meɪk/", vi: "làm (a_e → /eɪ/)" },
          { word: "home", ipa: "/həʊm/", vi: "nhà (o_e → /əʊ/ BrE)" },
          { word: "complete", ipa: "/kəmˈpliːt/", vi: "hoàn thành (e_e → /iː/)" }
        ]
      },
      {
        id: "ph_ea_ee",
        title: "2. Cụm ea / ee (Đa phần /iː/ nhưng coi chừng bẫy /e/)",
        badge: "ee · ea",
        pattern: "ee → /iː/ | ea → /iː/ (hoặc /e/, /eɪ/)",
        ipa_output: "/iː/ vs /e/",
        rule_vi: "'ee' hầu như 100% đọc /iː/ căng dài (week, meet, agree). 'ea' đọc /iː/ ở ~70% từ thông dụng (seat, leave, clean, colleague), nhưng hạ về /e/ ngắn trong nhóm từ sức khỏe & thường nhật.",
        trap_vi: "Nhóm 'ea' đọc /e/ ngắn hay sai nhất: head /hed/, bread /bred/, weather /ˈweðə/, already /ɔːlˈredi/, instead /ɪnˈsted/, health /helθ/; và /eɪ/ trong great, break.",
        examples: [
          { word: "seat", ipa: "/siːt/", vi: "ghế ngồi (/iː/)" },
          { word: "instead", ipa: "/ɪnˈsted/", vi: "thay vì (/e/ ngắn!)" },
          { word: "colleague", ipa: "/ˈkɒliːɡ/", vi: "đồng nghiệp (/iː/)" }
        ]
      },
      {
        id: "ph_oo_short_long",
        title: "3. Cụm oo ngắn /ʊ/ vs oo dài /uː/",
        badge: "oo",
        pattern: "oo + k / d / t → hay đọc /ʊ/ | oo khác → /uː/",
        ipa_output: "/ʊ/ vs /uː/",
        rule_vi: "'oo' đứng trước k luôn đọc /ʊ/ ngắn (book, look, cook, took), và ở nhóm quen thuộc (good, foot, wood, stood). Phần lớn trường hợp còn lại đọc /uː/ chu môi dài (room, school, food, afternoon, soon).",
        trap_vi: "Đừng đánh đồng mọi 'oo' là 'u' dài! Và nhớ 2 ngoại lệ đọc /ʌ/: blood /blʌd/, flood /flʌd/; trước r thành /ɔː/ (door /dɔː/, floor /flɔː/).",
        examples: [
          { word: "book", ipa: "/bʊk/", vi: "quyển sách (/ʊ/ ngắn)" },
          { word: "school", ipa: "/skuːl/", vi: "trường học (/uː/ dài)" },
          { word: "floor", ipa: "/flɔː/", vi: "tầng/sàn (BrE /ɔː/)" }
        ]
      },
      {
        id: "ph_non_rhotic",
        title: "4. Nguyên âm + R chuẩn Anh–Anh (Non-Rhotic: Nuốt R!)",
        badge: "ar · or · er · ir · ur",
        pattern: "V + r (cuối từ hoặc trước phụ âm)",
        ipa_output: "/ɑː · ɔː · ɜː · ə/",
        rule_vi: "Quy tắc vàng phân biệt giọng Anh–Anh (BrE): ar → /ɑː/ (park), or → /ɔː/ (sport), er/ir/ur → /ɜː/ (work, first, Thursday) khi nhấn, và hạ về /ə/ khi không nhấn (teacher, opportunity). KHÔNG cuốn lưỡi đọc âm /r/!",
        trap_vi: "Chỉ đọc /r/ khi ngay sau chữ 'r' là NGUYÊN ÂM (around, library, for_a). Gặp 'opportunity /ˌɒpəˈtjuːnəti/' nhớ 'or' không nhấn đọc /ə/!",
        examples: [
          { word: "park", ipa: "/pɑːk/", vi: "công viên (/ɑː/, câm r)" },
          { word: "Thursday", ipa: "/ˈθɜːzdeɪ/", vi: "thứ Năm (/ɜː/, câm r)" },
          { word: "sport", ipa: "/spɔːt/", vi: "thể thao (/ɔː/, câm r)" }
        ]
      },
      {
        id: "ph_tion_sion",
        title: "5. Đuôi -tion / -sion (Giải mã /ʃən/, /ʒən/ & /tʃən/)",
        badge: "-tion · -sion · -stion",
        pattern: "-tion → /ʃən/ | V+sion → /ʒən/ | s+tion → /tʃən/",
        ipa_output: "/ʃən · ʒən · tʃən/",
        rule_vi: "Đuôi '-tion' đọc /ʃən/ (station, accommodation); '-sion' sau phụ âm đọc /ʃən/ (discussion, permission), nhưng sau NGUYÊN ÂM đổi sang rung họng /ʒən/ (decision, television, occasion).",
        trap_vi: "Ngoại lệ vàng khi sau chữ 's': question /ˈkwestʃən/ và suggestion /səˈdʒestʃən/ đổi '-tion' thành /tʃən/!",
        examples: [
          { word: "accommodation", ipa: "/əˌkɒməˈdeɪʃən/", vi: "chỗ ở (/ʃən/)" },
          { word: "decision", ipa: "/dɪˈsɪʒən/", vi: "quyết định (/ʒən/)" },
          { word: "suggestion", ipa: "/səˈdʒestʃən/", vi: "đề xuất (/tʃən/)" }
        ]
      },
      {
        id: "ph_soft_hard_cg",
        title: "6. Chữ C & G mềm (trước e, i, y) vs cứng",
        badge: "c/g + e, i, y",
        pattern: "c + e/i/y → /s/ | g + e/i/y → /dʒ/ (đa số)",
        ipa_output: "/s/ vs /k/ · /dʒ/ vs /ɡ/",
        rule_vi: "Chữ 'c' đứng trước e, i, y hầu như luôn mềm thành /s/ (centre, city, necessary, bicycle); các vị trí còn lại đọc /k/ (colleague, clinic). Chữ 'g' trước e, i, y thường mềm thành /dʒ/ (manage, stage, gym, suggestion).",
        trap_vi: "Nhóm từ gốc Germanic giữ 'g' cứng dù đứng trước e/i: get /ɡet/, give /ɡɪv/, girl /ɡɜːl/, begin /bɪˈɡɪn/.",
        examples: [
          { word: "necessary", ipa: "/ˈnesəsəri/", vi: "cần thiết (c+e → /s/)" },
          { word: "manage", ipa: "/ˈmænɪdʒ/", vi: "quản lý (g+e → /dʒ/)" },
          { word: "colleague", ipa: "/ˈkɒliːɡ/", vi: "đồng nghiệp (c+o → /k/)" }
        ]
      },
      {
        id: "ph_silent_letters",
        title: "7. Phụ âm câm kinh điển (kn-, wr-, -mb, -st-, -ue, -mn)",
        badge: "kn · wr · mb · st · ue",
        pattern: "Cụm phụ âm ghép bỏ 1 chữ cái",
        ipa_output: "Câm hoàn toàn",
        rule_vi: "Đầu từ: kn- câm k (know, knowledge), wr- câm w (write, wrong). Cuối từ: -mb câm b (thumb, climb), -mn câm n (autumn), -gue câm ue (colleague). Giữa từ: -st-/-ft- hay câm t (listen, castle, often).",
        trap_vi: "Đừng cố bật âm /k/ trong knowledge (/ˈnɒlɪdʒ/), /t/ trong listen (/ˈlɪsən/), hay /b/ trong thumb (/θʌm/) — bật ra là sai ngay!",
        examples: [
          { word: "knowledge", ipa: "/ˈnɒlɪdʒ/", vi: "kiến thức (k câm)" },
          { word: "thumb", ipa: "/θʌm/", vi: "ngón tay cái (b câm)" },
          { word: "listen", ipa: "/ˈlɪsən/", vi: "lắng nghe (t câm)" }
        ]
      },
      {
        id: "ph_ed_es_endings",
        title: "8. Đuôi ngữ pháp -ed & -es (Nhìn ÂM cuối, không nhìn chữ 'e')",
        badge: "-ed · -s/-es",
        pattern: "Vô thanh / Hữu thanh / Nhóm đặc biệt",
        ipa_output: "/t, d, ɪd/ · /s, z, ɪz/",
        rule_vi: "Đuôi -ed chỉ thêm 1 âm tiết /ɪd/ sau âm /t, d/ (waited, needed); sau vô thanh đọc /t/ (booked, worked), còn lại đọc /d/ (advised, reserved). Đuôi -s/-es chỉ thêm /ɪz/ sau âm xì-xát (prices, boxes, changes).",
        trap_vi: "Tránh bệnh đọc mọi -ed thành '-id' (worked = 1 âm tiết /wɜːkt/) và quên bỏ 'e' câm khi xét âm cuối (like kết thúc bằng /k/, không phải 'e').",
        examples: [
          { word: "booked", ipa: "/bʊkt/", vi: "đã đặt chỗ (-ed = /t/)" },
          { word: "reserved", ipa: "/rɪˈzɜːvd/", vi: "đã giữ chỗ (-ed = /d/)" },
          { word: "prices", ipa: "/ˈpraɪsɪz/", vi: "giá cả (-es = /ɪz/)" }
        ]
      },
      {
        id: "ph_ough_patterns",
        title: "9. Cụm 'ough' — 5 cách đọc thực chiến trong Aptis",
        badge: "ough",
        pattern: "although · through · thought · enough · cough",
        ipa_output: "/əʊ · uː · ɔː · ʌf · ɒf/",
        rule_vi: "Chữ 'gh' trong 'ough' hoặc CÂM (although /ɔːlˈðəʊ/, through /θruː/, thought /θɔːt/), hoặc hóa thành /f/ (enough /ɪˈnʌf/, cough /kɒf/). Hãy nhớ theo 4 từ neo: although (/əʊ/), through (/uː/), thought (/ɔː/), enough (/ʌf/).",
        trap_vi: "Cụm 'ought' (thought, bought, brought, ought) đọc thống nhất là /ɔːt/ — câm 'gh' và không đọc 'o' thành 'ao'!",
        examples: [
          { word: "although", ipa: "/ɔːlˈðəʊ/", vi: "mặc dù (/əʊ/, gh câm)" },
          { word: "through", ipa: "/θruː/", vi: "xuyên qua (/uː/, gh câm)" },
          { word: "enough", ipa: "/ɪˈnʌf/", vi: "đủ (/ʌf/, gh → /f/)" }
        ]
      },
      {
        id: "ph_stress_schwa_magnet",
        title: "10. Nam châm trọng âm (-ic / -tion / -ity) & Sụp Schwa /ə/",
        badge: "-ic · -tion · -ity",
        pattern: "Nhấn ngay TRƯỚC hậu tố → các âm còn lại sụp về /ə/",
        ipa_output: "ˈ... + /ə/",
        rule_vi: "Thấy đuôi -ic, -tion/-sion, -ity, trọng âm lập tức hút vào âm tiết đứng NGAY TRƯỚC nó (ecoNOmic, cancelLAtion, opporTUnity). Đồng thời, các nguyên âm không nhấn xung quanh tự động hạ về /ə/ hoặc /ɪ/.",
        trap_vi: "Nhấn sai âm tiết + đọc rõ mọi chữ a/o/u khiến từ dài mất hẳn nhịp BrE (accommodation = /əˌkɒməˈdeɪʃən/, có tới 3 âm /ə/ lướt!).",
        examples: [
          { word: "opportunity", ipa: "/ˌɒpəˈtjuːnəti/", vi: "cơ hội (nhấn trước -ity)" },
          { word: "economic", ipa: "/ˌekəˈnɒmɪk/", vi: "thuộc kinh tế (nhấn trước -ic)" },
          { word: "comfortable", ipa: "/ˈkʌmftəbəl/", vi: "thoải mái (nuốt 'or', hạ /ə/)" }
        ]
      }
    ],

    xrayWords: [
      {
        id: "xr_knowledge",
        word: "knowledge",
        ipa: "/ˈnɒlɪdʒ/",
        vi: "kiến thức, sự hiểu biết",
        ruleRef: "ph_silent_letters",
        segments: [
          { letters: "k", phoneme: "∅ (câm)", note_vi: "Cụm 'kn-' đầu từ luôn nuốt hoàn toàn chữ 'k' (giống know, knee).", kind: "silent" },
          { letters: "n", phoneme: "/n/", note_vi: "Đọc âm mũi /n/ bình thường (nhánh Bắc chú ý không lẫn /l/).", kind: "consonant" },
          { letters: "ow", phoneme: "/ɒ/", note_vi: "Bẫy mặt chữ! Khác 'know /nəʊ/', trong 'knowledge' cụm 'ow' rút gọn thành /ɒ/ ngắn BrE.", kind: "shift" },
          { letters: "l", phoneme: "/l/", note_vi: "Phụ âm bên /l/ nối sang âm tiết hai.", kind: "consonant" },
          { letters: "e", phoneme: "/ɪ/", note_vi: "Âm tiết không nhấn giảm xuống /ɪ/ nhẹ.", kind: "vowel" },
          { letters: "dge", phoneme: "/dʒ/", note_vi: "Tổ hợp '-dge' cuối từ đọc thành 1 âm tắc-xát hữu thanh /dʒ/ (chữ 'e' câm).", kind: "shift" }
        ]
      },
      {
        id: "xr_schedule",
        word: "schedule",
        ipa: "/ˈʃedjuːl/",
        vi: "lịch trình, thời khóa biểu",
        ruleRef: "ph_soft_hard_cg",
        segments: [
          { letters: "sch", phoneme: "/ʃ/", note_vi: "Chuẩn Anh–Anh (BrE): 'sch' trong schedule đọc /ʃ/ (suỵt chu môi), khác giọng Mỹ /sk/!", kind: "shift" },
          { letters: "e", phoneme: "/e/", note_vi: "Nguyên âm ngắn /e/ mang trọng âm chính.", kind: "vowel" },
          { letters: "d", phoneme: "/d/", note_vi: "Âm bật hữu thanh /d/ đứng đầu âm tiết hai.", kind: "consonant" },
          { letters: "u", phoneme: "/juː/", note_vi: "Chữ 'u' chuẩn BrE giữ bán nguyên âm /j/ → /djuː/ (tránh đọc cứng 'đu').", kind: "shift" },
          { letters: "le", phoneme: "/l/", note_vi: "Âm Dark L cuối từ (/l/), chữ 'e' cuối câm.", kind: "consonant" }
        ]
      },
      {
        id: "xr_environment",
        word: "environment",
        ipa: "/ɪnˈvaɪrənmənt/",
        vi: "môi trường",
        ruleRef: "ph_non_rhotic",
        segments: [
          { letters: "e", phoneme: "/ɪ/", note_vi: "Âm đầu không nhấn đọc nhẹ /ɪ/.", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ khép âm tiết đầu.", kind: "consonant" },
          { letters: "v", phoneme: "/v/", note_vi: "Răng trên chạm nhẹ môi dưới rung thanh /v/ (nhánh Nam tránh trượt thành /j/).", kind: "consonant" },
          { letters: "i", phoneme: "/aɪ/", note_vi: "Trọng âm chính rơi vào âm tiết 2 → nguyên âm đôi /aɪ/.", kind: "vowel" },
          { letters: "r", phoneme: "/r/", note_vi: "Đứng trước nguyên âm nên /r/ ĐƯỢC đọc rõ.", kind: "consonant" },
          { letters: "o", phoneme: "/ə/", note_vi: "Sụp về Schwa /ə/ rất ngắn.", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Chữ 'n' giữa 'ron-ment' thường bị đọc lướt hoặc nuốt nhẹ; người học hay bỏ quên hẳn khi nói chậm.", kind: "consonant" },
          { letters: "m", phoneme: "/m/", note_vi: "Âm mũi môi /m/.", kind: "consonant" },
          { letters: "e", phoneme: "/ə/", note_vi: "Sụp về Schwa /ə/ trước cụm phụ âm cuối.", kind: "vowel" },
          { letters: "nt", phoneme: "/nt/", note_vi: "Bật gọn cụm /nt/ ở cuối từ.", kind: "consonant" }
        ]
      },
      {
        id: "xr_colleague",
        word: "colleague",
        ipa: "/ˈkɒliːɡ/",
        vi: "đồng nghiệp",
        ruleRef: "ph_ea_ee",
        segments: [
          { letters: "c", phoneme: "/k/", note_vi: "'c' đứng trước 'o' là C cứng → đọc /k/.", kind: "consonant" },
          { letters: "o", phoneme: "/ɒ/", note_vi: "Nguyên âm ngắn BrE /ɒ/ mang trọng âm chính (mở hàm tròn nhẹ).", kind: "vowel" },
          { letters: "ll", phoneme: "/l/", note_vi: "Phụ âm đôi viết 2 chữ nhưng chỉ đọc 1 âm /l/.", kind: "consonant" },
          { letters: "ea", phoneme: "/iː/", note_vi: "Theo quy tắc 'ea' → /iː/ căng dài (tránh đọc thành 'lích' hay 'lét'!).", kind: "vowel" },
          { letters: "g", phoneme: "/ɡ/", note_vi: "Âm bật hữu thanh /ɡ/ kết thúc từ.", kind: "consonant" },
          { letters: "ue", phoneme: "∅ (câm)", note_vi: "Đuôi '-ue' sau 'g' hoàn toàn CÂM (chỉ dùng để giữ cho 'g' không biến thành /dʒ/!).", kind: "silent" }
        ]
      },
      {
        id: "xr_thumb",
        word: "thumb",
        ipa: "/θʌm/",
        vi: "ngón tay cái",
        ruleRef: "ph_silent_letters",
        segments: [
          { letters: "th", phoneme: "/θ/", note_vi: "Đặt đầu lưỡi kẹp giữa 2 hàm răng thổi gió vô thanh /θ/.", kind: "consonant" },
          { letters: "u", phoneme: "/ʌ/", note_vi: "Nguyên âm ngắn /ʌ/ (nghe gần 'ă' nhẹ, không đọc 'u').", kind: "vowel" },
          { letters: "m", phoneme: "/m/", note_vi: "Khép 2 môi rung mũi /m/ làm âm cuối thật sự của từ.", kind: "consonant" },
          { letters: "b", phoneme: "∅ (câm)", note_vi: "Quy tắc '-mb' cuối từ: chữ 'b' câm 100% (giống climb, comb, bomb).", kind: "silent" }
        ]
      },
      {
        id: "xr_listen",
        word: "listen",
        ipa: "/ˈlɪsən/",
        vi: "lắng nghe",
        ruleRef: "ph_silent_letters",
        segments: [
          { letters: "l", phoneme: "/l/", note_vi: "Đầu lưỡi chạm lợi trên, mũi không rung /l/.", kind: "consonant" },
          { letters: "i", phoneme: "/ɪ/", note_vi: "Nguyên âm ngắn /ɪ/ thả lỏng.", kind: "vowel" },
          { letters: "s", phoneme: "/s/", note_vi: "Âm xì vô thanh /s/.", kind: "consonant" },
          { letters: "t", phoneme: "∅ (câm)", note_vi: "Cụm '-st-' trước '-en' làm chữ 't' CÂM hoàn toàn (giống castle, whistle, fasten).", kind: "silent" },
          { letters: "e", phoneme: "/ə/", note_vi: "Sụp về Schwa /ə/ cực ngắn (hoặc nối thành âm tiết /n̩/).", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ kết thúc từ.", kind: "consonant" }
        ]
      },
      {
        id: "xr_decision",
        word: "decision",
        ipa: "/dɪˈsɪʒən/",
        vi: "quyết định",
        ruleRef: "ph_tion_sion",
        segments: [
          { letters: "d", phoneme: "/d/", note_vi: "Âm bật hữu thanh /d/.", kind: "consonant" },
          { letters: "e", phoneme: "/ɪ/", note_vi: "Âm đầu không nhấn đọc nhẹ /ɪ/.", kind: "vowel" },
          { letters: "c", phoneme: "/s/", note_vi: "Quy tắc C mềm: 'c' đứng trước 'i' đọc thành /s/!", kind: "shift" },
          { letters: "i", phoneme: "/ɪ/", note_vi: "Trọng âm nằm ngay trước '-sion' → nhấn mạnh /ˈsɪ/.", kind: "vowel" },
          { letters: "si", phoneme: "/ʒ/", note_vi: "Đứng sau nguyên âm nên '-sion' đổi thành âm rung /ʒ/ (KHÔNG đọc /ʃ/ hay /dʒ/).", kind: "shift" },
          { letters: "o", phoneme: "/ə/", note_vi: "Âm tiết cuối sụp về Schwa /ə/.", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ khép đuôi từ.", kind: "consonant" }
        ]
      },
      {
        id: "xr_restaurant",
        word: "restaurant",
        ipa: "/ˈrestrɒnt/",
        vi: "nhà hàng",
        ruleRef: "ph_silent_letters",
        segments: [
          { letters: "r", phoneme: "/r/", note_vi: "Chu nhẹ môi phát /r/.", kind: "consonant" },
          { letters: "e", phoneme: "/e/", note_vi: "Nguyên âm ngắn /e/ mang trọng âm chính.", kind: "vowel" },
          { letters: "st", phoneme: "/st/", note_vi: "Cụm phụ âm /st/ khép âm tiết đầu.", kind: "consonant" },
          { letters: "au", phoneme: "∅ (nuốt)", note_vi: "Trong giọng BrE tự nhiên, cặp 'au' bị NUỐT hoàn toàn để từ gọn còn 2 âm tiết /ˈrest.rɒnt/!", kind: "silent" },
          { letters: "r", phoneme: "/r/", note_vi: "Nối thẳng sang âm tiết hai /rɒnt/.", kind: "consonant" },
          { letters: "a", phoneme: "/ɒ/", note_vi: "Trong BrE đọc /ɒ/ tròn nhẹ (tránh đọc thành 'răng' tiếng Việt).", kind: "vowel" },
          { letters: "nt", phoneme: "/nt/", note_vi: "Khép rõ cụm /nt/ cuối từ.", kind: "consonant" }
        ]
      },
      {
        id: "xr_comfortable",
        word: "comfortable",
        ipa: "/ˈkʌmftəbəl/",
        vi: "thoải mái, dễ chịu",
        ruleRef: "ph_stress_schwa_magnet",
        segments: [
          { letters: "c", phoneme: "/k/", note_vi: "'c' trước 'o' đọc cứng /k/.", kind: "consonant" },
          { letters: "o", phoneme: "/ʌ/", note_vi: "Đọc /ʌ/ ngắn mang trọng âm đầu.", kind: "vowel" },
          { letters: "mf", phoneme: "/mf/", note_vi: "Giữ cụm /mf/ mượt mà.", kind: "consonant" },
          { letters: "or", phoneme: "∅ (nuốt)", note_vi: "Bẫy kinh điển! Toàn bộ âm tiết 'or' bị NUỐT mất khi nói chuẩn: chỉ còn 3 âm tiết 'KUMF-tə-bəl', KHÔNG đọc 'com-for-ta-ble'!", kind: "silent" },
          { letters: "t", phoneme: "/t/", note_vi: "Bật nhẹ /t/ đầu âm tiết hai.", kind: "consonant" },
          { letters: "a", phoneme: "/ə/", note_vi: "Sụp về Schwa /ə/.", kind: "vowel" },
          { letters: "bl", phoneme: "/bəl/", note_vi: "Đuôi '-ble' đọc /bəl/ với Dark L.", kind: "consonant" },
          { letters: "e", phoneme: "∅ (câm)", note_vi: "Chữ 'e' cuối câm.", kind: "silent" }
        ]
      },
      {
        id: "xr_accommodation",
        word: "accommodation",
        ipa: "/əˌkɒməˈdeɪʃən/",
        vi: "chỗ ở, nơi lưu trú",
        ruleRef: "ph_stress_schwa_magnet",
        segments: [
          { letters: "a", phoneme: "/ə/", note_vi: "Âm đầu không nhấn sụp ngay về Schwa /ə/.", kind: "vowel" },
          { letters: "cc", phoneme: "/k/", note_vi: "Phụ âm đôi 'cc' trước 'o' đọc 1 âm /k/.", kind: "consonant" },
          { letters: "o", phoneme: "/ɒ/", note_vi: "Trọng âm phụ chuẩn BrE /ɒ/.", kind: "vowel" },
          { letters: "mm", phoneme: "/m/", note_vi: "Phụ âm đôi 'mm' đọc 1 âm /m/.", kind: "consonant" },
          { letters: "o", phoneme: "/ə/", note_vi: "Sụp tiếp về Schwa /ə/ (Schwa thứ 2!).", kind: "vowel" },
          { letters: "d", phoneme: "/d/", note_vi: "Âm /d/ mở âm tiết mang trọng âm chính.", kind: "consonant" },
          { letters: "a", phoneme: "/eɪ/", note_vi: "Đứng ngay trước '-tion' → hút trọng âm chính và đọc /eɪ/!", kind: "shift" },
          { letters: "ti", phoneme: "/ʃ/", note_vi: "Tổ hợp 'ti' trước '-on' hóa thành âm suỵt chu môi /ʃ/.", kind: "shift" },
          { letters: "o", phoneme: "/ə/", note_vi: "Schwa thứ 3 trong đuôi /-ʃən/.", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ khép từ.", kind: "consonant" }
        ]
      },
      {
        id: "xr_necessary",
        word: "necessary",
        ipa: "/ˈnesəsəri/",
        vi: "cần thiết",
        ruleRef: "ph_soft_hard_cg",
        segments: [
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ mở đầu.", kind: "consonant" },
          { letters: "e", phoneme: "/e/", note_vi: "Trọng âm 1 rơi ngay đây (/e/).", kind: "vowel" },
          { letters: "c", phoneme: "/s/", note_vi: "Quy tắc C mềm: 'c' đứng trước 'e' đổi thành /s/!", kind: "shift" },
          { letters: "e", phoneme: "/ə/", note_vi: "Không nhấn → sụp về Schwa /ə/.", kind: "vowel" },
          { letters: "ss", phoneme: "/s/", note_vi: "Hai chữ 's' chỉ đọc 1 âm /s/.", kind: "consonant" },
          { letters: "a", phoneme: "/ə/", note_vi: "Chuẩn BrE hạ 'a' về /ə/ (nghe như 3–4 âm 'NES-ə-sə-ri', khác Mỹ 'NE-sə-se-ri'!).", kind: "vowel" },
          { letters: "r", phoneme: "/r/", note_vi: "Đứng trước 'y' nên đọc /r/.", kind: "consonant" },
          { letters: "y", phoneme: "/i/", note_vi: "Đuôi '-y' cuối tính từ đọc /i/ gọn.", kind: "vowel" }
        ]
      },
      {
        id: "xr_although",
        word: "although",
        ipa: "/ɔːlˈðəʊ/",
        vi: "mặc dù",
        ruleRef: "ph_ough_patterns",
        segments: [
          { letters: "a", phoneme: "/ɔː/", note_vi: "Chữ 'a' trước 'l'+phụ âm đọc tròn dài /ɔː/.", kind: "vowel" },
          { letters: "l", phoneme: "/l/", note_vi: "Âm Dark L /l/.", kind: "consonant" },
          { letters: "th", phoneme: "/ð/", note_vi: "Kẹp đầu lưỡi giữa răng RUNG HỌNG /ð/ (tránh đọc thành 'đ' Việt!).", kind: "consonant" },
          { letters: "ou", phoneme: "/əʊ/", note_vi: "Trong 'although', 'ou' đọc nguyên âm đôi BrE /əʊ/.", kind: "vowel" },
          { letters: "gh", phoneme: "∅ (câm)", note_vi: "Cụm 'gh' câm hoàn toàn ở cuối từ!", kind: "silent" }
        ]
      },
      {
        id: "xr_library",
        word: "library",
        ipa: "/ˈlaɪbrəri/",
        vi: "thư viện",
        ruleRef: "ph_non_rhotic",
        segments: [
          { letters: "l", phoneme: "/l/", note_vi: "Nhánh Bắc: bấm mũi giữ không rung để tránh đọc thành /n/.", kind: "consonant" },
          { letters: "i", phoneme: "/aɪ/", note_vi: "Nguyên âm đôi /aɪ/ mang trọng âm chính.", kind: "vowel" },
          { letters: "b", phoneme: "/b/", note_vi: "Âm bật môi hữu thanh /b/.", kind: "consonant" },
          { letters: "r", phoneme: "/r/", note_vi: "ĐỪNG NUỐT chữ 'r' này! Phải đọc đủ /brə/ thay vì 'lai-bơ-ri'.", kind: "consonant" },
          { letters: "a", phoneme: "/ə/", note_vi: "Chuẩn BrE hạ 'a' không nhấn về Schwa /ə/.", kind: "vowel" },
          { letters: "r", phoneme: "/r/", note_vi: "Âm /r/ thứ 2 trước 'y'.", kind: "consonant" },
          { letters: "y", phoneme: "/i/", note_vi: "Đuôi '-y' đọc /i/ nhẹ.", kind: "vowel" }
        ]
      },
      {
        id: "xr_opportunity",
        word: "opportunity",
        ipa: "/ˌɒpəˈtjuːnəti/",
        vi: "cơ hội",
        ruleRef: "ph_stress_schwa_magnet",
        segments: [
          { letters: "o", phoneme: "/ɒ/", note_vi: "Trọng âm phụ chuẩn BrE /ɒ/.", kind: "vowel" },
          { letters: "pp", phoneme: "/p/", note_vi: "Phụ âm đôi 'pp' đọc 1 âm bật /p/.", kind: "consonant" },
          { letters: "or", phoneme: "/ə/", note_vi: "Non-rhotic + không nhấn → toàn bộ 'or' sụp về /ə/ (KHÔNG cuốn R!).", kind: "vowel" },
          { letters: "t", phoneme: "/t/", note_vi: "Âm /t/ đứng trước '-u-' mang trọng âm chính (hút từ đuôi '-ity'!).", kind: "consonant" },
          { letters: "u", phoneme: "/juː/", note_vi: "Đặc sản Anh–Anh: 't + u' đọc /tjuː/ (có âm lướt /j/), không đọc /tuː/.", kind: "shift" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/.", kind: "consonant" },
          { letters: "i", phoneme: "/ə/", note_vi: "Không nhấn → hạ về /ə/ hoặc /ɪ/ nhẹ.", kind: "vowel" },
          { letters: "t", phoneme: "/t/", note_vi: "Âm /t/ rõ (BrE không vỗ nhẹ thành /d/ như giọng Mỹ!).", kind: "consonant" },
          { letters: "y", phoneme: "/i/", note_vi: "Đuôi '-y' kết thúc bằng /i/.", kind: "vowel" }
        ]
      },
      {
        id: "xr_suggestion",
        word: "suggestion",
        ipa: "/səˈdʒestʃən/",
        vi: "lời đề nghị, gợi ý",
        ruleRef: "ph_tion_sion",
        segments: [
          { letters: "s", phoneme: "/s/", note_vi: "Âm xì vô thanh /s/ mở đầu.", kind: "consonant" },
          { letters: "u", phoneme: "/ə/", note_vi: "Âm tiết đầu không nhấn sụp về Schwa /ə/.", kind: "vowel" },
          { letters: "gg", phoneme: "/dʒ/", note_vi: "Trước 'e', cụm 'gg' hóa mềm thành /dʒ/ (rung họng, chu môi).", kind: "shift" },
          { letters: "e", phoneme: "/e/", note_vi: "Nguyên âm ngắn /e/ mang trọng âm chính.", kind: "vowel" },
          { letters: "s", phoneme: "/s/", note_vi: "Âm /s/ đóng âm tiết thứ hai.", kind: "consonant" },
          { letters: "ti", phoneme: "/tʃ/", note_vi: "Ngoại lệ vàng! Đứng ngay sau 's', cụm 'ti' đọc /tʃ/ thay vì /ʃ/ (giống question)!", kind: "shift" },
          { letters: "o", phoneme: "/ə/", note_vi: "Sụp về Schwa /ə/.", kind: "vowel" },
          { letters: "n", phoneme: "/n/", note_vi: "Âm mũi /n/ cuối từ.", kind: "consonant" }
        ]
      }
    ],

    quiz: [
      {
        id: "q01",
        word: "knowledge",
        hint_vi: "Áp dụng luật phụ âm câm kn- & bẫy nguyên âm ngắn BrE",
        options: ["/ˈknəʊlɪdʒ/", "/ˈnɒlɪdʒ/", "/kəˈnɒlɪdʒ/"],
        answer: 1,
        explain_vi: "Đầu từ 'kn-' câm hoàn toàn 'k'; 'ow' trong knowledge rút ngắn thành /ɒ/ BrE → /ˈnɒlɪdʒ/."
      },
      {
        id: "q02",
        word: "schedule",
        hint_vi: "Phát âm chuẩn Anh–Anh (BrE) của từ này là gì?",
        options: ["/ˈʃedjuːl/", "/ˈskedʒuːl/", "/ˈʃedʊl/"],
        answer: 0,
        explain_vi: "Trong giọng Anh–Anh (BrE), 'sch-' của schedule đọc /ʃ/ và '-du-' giữ âm lướt /juː/ → /ˈʃedjuːl/."
      },
      {
        id: "q03",
        word: "thumb",
        hint_vi: "Lưu ý đuôi '-mb' và nguyên âm 'u' trong từ đơn âm tiết",
        options: ["/θʌmb/", "/tʌm/", "/θʌm/"],
        answer: 2,
        explain_vi: "'th' thổi gió kẹp lưỡi /θ/, 'u' đọc /ʌ/, và chữ 'b' sau 'm' ở cuối từ CÂM hoàn toàn → /θʌm/."
      },
      {
        id: "q04",
        word: "listen",
        hint_vi: "Chữ cái nào bị câm trong cụm '-st-' trước '-en'?",
        options: ["/ˈlɪstən/", "/ˈlɪsən/", "/ˈlaɪsən/"],
        answer: 1,
        explain_vi: "Cụm '-st-' trước '-en' (listen, fasten) làm chữ 't' câm 100% → /ˈlɪsən/."
      },
      {
        id: "q05",
        word: "decision",
        hint_vi: "Xét luật C mềm + đuôi '-sion' đứng sau nguyên âm",
        options: ["/dɪˈsɪʒən/", "/dɪˈkɪʃən/", "/deˈsɪdʒən/"],
        answer: 0,
        explain_vi: "'c' đứng trước 'i' đọc /s/; '-sion' đứng sau nguyên âm chuyển sang âm rung /ʒən/ → /dɪˈsɪʒən/."
      },
      {
        id: "q06",
        word: "comfortable",
        hint_vi: "Từ này chỉ có 3 âm tiết khi đọc tự nhiên — cụm nào bị nuốt?",
        options: ["/ˌkʌmfɔːˈteɪbəl/", "/ˈkʌmftəbəl/", "/ˈkɒmfətəbəl/"],
        answer: 1,
        explain_vi: "Cả cụm 'or' giữa từ bị nuốt hoàn toàn, chỉ còn 3 âm tiết nhấn âm 1 → /ˈkʌmftəbəl/."
      },
      {
        id: "q07",
        word: "although",
        hint_vi: "Nhóm 'ough' này đọc ra sao và 'th' có rung họng không?",
        options: ["/ɔːlˈθʌf/", "/ɔːlˈðɔːt/", "/ɔːlˈðəʊ/"],
        answer: 2,
        explain_vi: "'th' hữu thanh /ð/, 'ough' trong although đọc /əʊ/ (gh câm) → /ɔːlˈðəʊ/."
      },
      {
        id: "q08",
        word: "colleague",
        hint_vi: "Xét luật 'ea' → /iː/ và đuôi '-ue' sau 'g'",
        options: ["/ˈkɒliːɡ/", "/ˈkəʊlɪɡjuː/", "/ˈkɒlɪdʒ/"],
        answer: 0,
        explain_vi: "'ea' đọc /iː/ dài, và đuôi '-ue' sau 'g' hoàn toàn CÂM → /ˈkɒliːɡ/."
      },
      {
        id: "q09",
        word: "opportunity",
        hint_vi: "Luật nam châm trọng âm trước '-ity' & chuẩn BrE non-rhotic",
        options: ["/ˈɒpɔːtuːnəti/", "/ˌɒpəˈtjuːnəti/", "/ˌɒpərˈtʃuːnɪti/"],
        answer: 1,
        explain_vi: "Đuôi '-ity' hút trọng âm vào âm tiết ngay trước nó ('-tu-' → /ˈtjuː/ BrE), còn 'or' không nhấn sụp về /ə/ (không cuốn R) → /ˌɒpəˈtjuːnəti/."
      },
      {
        id: "q10",
        word: "suggestion",
        hint_vi: "Luật G mềm trước 'e' và ngoại lệ '-stion' sau 's'",
        options: ["/sʌˈɡesʃən/", "/səˈdʒeʃən/", "/səˈdʒestʃən/"],
        answer: 2,
        explain_vi: "Cụm 'gg' trước 'e' hóa mềm thành /dʒ/; đứng sau 's', đuôi '-tion' đổi thành /tʃən/ → /səˈdʒestʃən/."
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
