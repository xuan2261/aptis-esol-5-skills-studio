/* =========================================================================
   Aptis ESOL 5-Skills Master Studio v4.5 — Grammar Interactive Drills Data
   IIFE Classic Script -> window.APTIS.data.grammarDrills
   Contains:
     - legoItems: 18 Sentence Lego items (Tier 0..3 / A0->B2, SHAPE CODING POS)
     - xrayItems: 12 Clause X-Ray items (A1->B2, Reading P3/P4 & Writing B2)
     - speedGateItems: 24 Interleaved Mixed Speed-Gate 30s items (13 Core topics)
   100% grammarNodeId values match the 36 nodes G0-01..G3-09 in grammar_foundation.js
   ========================================================================= */
(function (global) {
  "use strict";

  var APTIS = (global.APTIS = global.APTIS || {});
  APTIS.data = APTIS.data || {};

  var posRoles = {
    S: { code: "S", label_vi: "Chủ ngữ (S)", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5" },
    V: { code: "V", label_vi: "Động từ (V)", color: "#2563eb", bg: "#eff6ff", border: "#93c5fd" },
    O: { code: "O", label_vi: "Tân ngữ / Bổ ngữ (O)", color: "#0f766e", bg: "#f0fdfa", border: "#5eead4" },
    Mod: { code: "Mod", label_vi: "Bổ nghĩa / Trạng-Tính (Mod)", color: "#d97706", bg: "#fffbeb", border: "#fcd34d" },
    Conn: { code: "Conn", label_vi: "Từ nối / MĐQH (Conn)", color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd" },
    Clause: { code: "Clause", label_vi: "Mệnh đề phụ (Clause)", color: "#4f46e5", bg: "#eef2ff", border: "#a5b4fc" }
  };

  // =========================================================================
  // 1. 18 SENTENCE LEGO ITEMS (A0 -> B2 · Tier 0..3)
  // =========================================================================
  var legoItems = [
    // --- Tier 0 (A0 · 5 items) ---
    {
      id: "LEGO-01",
      tier: 0,
      cefr: "A0",
      grammarNodeId: "G0-02",
      prompt_vi: "Xếp đúng trật tự câu đơn S–V–O–Nơi chốn–Thời gian (tránh đưa 'every Sunday' lên giữa V và O).",
      tokens: [
        { id: "t1", text: "I", role: "S" },
        { id: "t2", text: "meet", role: "V" },
        { id: "t3", text: "my friends", role: "O" },
        { id: "t4", text: "at a café", role: "Mod" },
        { id: "t5", text: "every Sunday", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "I meet my friends at a café every Sunday.",
      tip_vi: "Luật Vàng G0-02: Tân ngữ ('my friends') luôn bám sát Động từ ('meet'), rồi mới tới Nơi chốn ('at a café') và Thời gian ('every Sunday')."
    },
    {
      id: "LEGO-02",
      tier: 0,
      cefr: "A0",
      grammarNodeId: "G0-03",
      prompt_vi: "Ghép câu miêu tả tính chất dùng động từ nối To Be + Tính từ (không bỏ rơi 'is').",
      tokens: [
        { id: "t1", text: "The public library", role: "S" },
        { id: "t2", text: "is", role: "V" },
        { id: "t3", text: "very quiet", role: "O" },
        { id: "t4", text: "in the morning", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4"],
      full_en: "The public library is very quiet in the morning.",
      tip_vi: "Tiếng Anh bắt buộc có To Be ('is') đứng trước cụm Tính từ ('very quiet'); không nối thẳng *The library very quiet."
    },
    {
      id: "LEGO-03",
      tier: 0,
      cefr: "A0",
      grammarNodeId: "G0-05",
      prompt_vi: "Dùng cấu trúc tồn tại 'There are' thay cho lỗi dịch Việt–Anh (*In the hall has...).",
      tokens: [
        { id: "t1", text: "There", role: "S" },
        { id: "t2", text: "are", role: "V" },
        { id: "t3", text: "twenty wooden desks", role: "O" },
        { id: "t4", text: "in the lecture hall", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4"],
      full_en: "There are twenty wooden desks in the lecture hall.",
      tip_vi: "Khi nói 'ở đâu có cái gì', dùng 'There is/are + Danh từ + Nơi chốn'. Vì 'twenty wooden desks' số nhiều nên dùng 'are'."
    },
    {
      id: "LEGO-04",
      tier: 0,
      cefr: "A0",
      grammarNodeId: "G0-06",
      prompt_vi: "Xếp đúng cụm danh từ Det + Adj (Quan điểm trước Sự thật) + Danh từ chính.",
      tokens: [
        { id: "t1", text: "They", role: "S" },
        { id: "t2", text: "booked", role: "V" },
        { id: "t3", text: "a", role: "Mod" },
        { id: "t4", text: "cosy", role: "Mod" },
        { id: "t5", text: "local", role: "Mod" },
        { id: "t6", text: "restaurant", role: "O" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6"],
      full_en: "They booked a cosy local restaurant.",
      tip_vi: "Trật tự cụm danh từ: Từ hạn định ('a') → Tính từ Quan điểm ('cosy') → Tính từ Sự thật ('local') → Danh từ ('restaurant')."
    },
    {
      id: "LEGO-05",
      tier: 0,
      cefr: "A0",
      grammarNodeId: "G0-07",
      prompt_vi: "Đặt câu hỏi Quá khứ đơn bằng cách đảo trợ động từ 'did' lên trước chủ ngữ + V0.",
      tokens: [
        { id: "t1", text: "When", role: "Conn" },
        { id: "t2", text: "did", role: "V" },
        { id: "t3", text: "your team", role: "S" },
        { id: "t4", text: "submit", role: "V" },
        { id: "t5", text: "the final report", role: "O" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "When did your team submit the final report?",
      tip_vi: "Câu hỏi với động từ thường quá khứ luôn theo khung: Từ để hỏi ('When') + 'did' + Chủ ngữ ('your team') + Động từ nguyên thể V0 ('submit')."
    },

    // --- Tier 1 (A1-A2 · 5 items) ---
    {
      id: "LEGO-06",
      tier: 1,
      cefr: "A1-A2",
      grammarNodeId: "G1-01",
      prompt_vi: "Đặt Trạng từ tần suất ('usually') đúng vị trí trước động từ thường chia ngôi 3 số ít.",
      tokens: [
        { id: "t1", text: "My colleague", role: "S" },
        { id: "t2", text: "usually", role: "Mod" },
        { id: "t3", text: "takes", role: "V" },
        { id: "t4", text: "the early train", role: "O" },
        { id: "t5", text: "to work", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "My colleague usually takes the early train to work.",
      tip_vi: "Trạng từ tần suất ('always/usually/often') đứng TRƯỚC động từ thường ('usually takes') và SAU To Be."
    },
    {
      id: "LEGO-07",
      tier: 1,
      cefr: "A1-A2",
      grammarNodeId: "G0-01",
      prompt_vi: "Lắp câu phân biệt Tính từ ('difficult') bổ danh từ và Trạng từ ('very clearly') bổ động từ.",
      tokens: [
        { id: "t1", text: "Our tutor", role: "S" },
        { id: "t2", text: "explains", role: "V" },
        { id: "t3", text: "difficult rules", role: "O" },
        { id: "t4", text: "very clearly", role: "Mod" },
        { id: "t5", text: "in class", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "Our tutor explains difficult rules very clearly in class.",
      tip_vi: "Trạng từ chỉ cách thức ('very clearly') đứng sau Tân ngữ ('difficult rules') và trước Nơi chốn ('in class'), không chen vào giữa 'explains' và 'difficult rules'."
    },
    {
      id: "LEGO-08",
      tier: 1,
      cefr: "A1-A2",
      grammarNodeId: "G1-06",
      prompt_vi: "Xếp câu hỏi trải nghiệm Hiện tại hoàn thành với trợ động từ 'Have' ở đầu câu.",
      tokens: [
        { id: "t1", text: "Have", role: "V" },
        { id: "t2", text: "you", role: "S" },
        { id: "t3", text: "ever", role: "Mod" },
        { id: "t4", text: "visited", role: "V" },
        { id: "t5", text: "an art gallery", role: "O" },
        { id: "t6", text: "in London", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6"],
      full_en: "Have you ever visited an art gallery in London?",
      tip_vi: "Câu hỏi Hiện tại hoàn thành: 'Have/Has' + Chủ ngữ + 'ever' + V3 ('visited') + Tân ngữ + Nơi chốn."
    },
    {
      id: "LEGO-09",
      tier: 1,
      cefr: "A1-A2",
      grammarNodeId: "G1-08",
      prompt_vi: "Lắp câu với ngoại động từ 'discuss' đi thẳng tân ngữ (tuyệt đối không chèn 'about').",
      tokens: [
        { id: "t1", text: "We", role: "S" },
        { id: "t2", text: "need to discuss", role: "V" },
        { id: "t3", text: "the new membership fee", role: "O" },
        { id: "t4", text: "at tomorrow's meeting", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4"],
      full_en: "We need to discuss the new membership fee at tomorrow's meeting.",
      tip_vi: "'discuss' đi thẳng với tân ngữ ('discuss the new membership fee'), không có 'about'; cụm thời gian/hội họp đặt cuối câu."
    },
    {
      id: "LEGO-10",
      tier: 1,
      cefr: "A1-A2",
      grammarNodeId: "G1-09",
      prompt_vi: "Xếp câu so sánh hơn có từ nhấn mạnh 'far' đứng trước tính từ ngắn '-er'.",
      tokens: [
        { id: "t1", text: "The new bus route", role: "S" },
        { id: "t2", text: "is", role: "V" },
        { id: "t3", text: "far faster", role: "Mod" },
        { id: "t4", text: "than", role: "Conn" },
        { id: "t5", text: "the old one", role: "O" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "The new bus route is far faster than the old one.",
      tip_vi: "Nhấn mạnh so sánh hơn bằng 'far/much' + Adj-er + 'than' ('far faster than'); tránh ghép sai *more faster."
    },

    // --- Tier 2 (B1 · 5 items) ---
    {
      id: "LEGO-11",
      tier: 2,
      cefr: "B1",
      grammarNodeId: "G2-08",
      prompt_vi: "Nối hai mệnh đề tương phản với 'Although' (không thêm 'but' giữa hai vế).",
      tokens: [
        { id: "t1", text: "Although", role: "Conn" },
        { id: "t2", text: "the ticket", role: "S" },
        { id: "t3", text: "was expensive", role: "V" },
        { id: "t4", text: "every seat", role: "S" },
        { id: "t5", text: "was sold out", role: "V" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "Although the ticket was expensive, every seat was sold out.",
      tip_vi: "Trong tiếng Anh chỉ dùng MỘT liên từ nhượng bộ: có 'Although' ở đầu câu thì KHÔNG thêm 'but' trước mệnh đề chính."
    },
    {
      id: "LEGO-12",
      tier: 2,
      cefr: "B1",
      grammarNodeId: "G2-08",
      prompt_vi: "Dùng giới từ nhượng bộ 'Despite' đi với Cụm danh từ trước mệnh đề chính.",
      tokens: [
        { id: "t1", text: "Despite", role: "Conn" },
        { id: "t2", text: "the heavy rain", role: "O" },
        { id: "t3", text: "all participants", role: "S" },
        { id: "t4", text: "arrived", role: "V" },
        { id: "t5", text: "on time", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "Despite the heavy rain, all participants arrived on time.",
      tip_vi: "Sau 'Despite / In spite of' là Cụm danh từ ('the heavy rain') hoặc V-ing, không dùng mệnh đề S+V."
    },
    {
      id: "LEGO-13",
      tier: 2,
      cefr: "B1",
      grammarNodeId: "G2-03",
      prompt_vi: "Lắp Mệnh đề quan hệ sở hữu với 'whose + Danh từ' nằm ngay sau danh từ chỉ người.",
      tokens: [
        { id: "t1", text: "The architect", role: "S" },
        { id: "t2", text: "whose", role: "Conn" },
        { id: "t3", text: "design", role: "S" },
        { id: "t4", text: "won the prize", role: "V" },
        { id: "t5", text: "will speak", role: "V" },
        { id: "t6", text: "tonight", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6"],
      full_en: "The architect whose design won the prize will speak tonight.",
      tip_vi: "Đại từ quan hệ 'whose' thay cho 'his/her' và kéo ngay danh từ thuộc sở hữu ('design') theo sau để bổ nghĩa cho 'The architect'."
    },
    {
      id: "LEGO-14",
      tier: 2,
      cefr: "B1",
      grammarNodeId: "G2-02",
      prompt_vi: "Ghép câu Bị động với động từ khuyết thiếu 'must be + V3' cho chủ ngữ vật.",
      tokens: [
        { id: "t1", text: "All application forms", role: "S" },
        { id: "t2", text: "must", role: "Mod" },
        { id: "t3", text: "be submitted", role: "V" },
        { id: "t4", text: "to the office", role: "Mod" },
        { id: "t5", text: "before Friday", role: "Mod" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5"],
      full_en: "All application forms must be submitted to the office before Friday.",
      tip_vi: "Chủ ngữ vật ('forms') chịu tác động → dùng Modal Passive: 'must be submitted'; cụm nơi nhận ('to the office') đặt trước thời hạn ('before Friday')."
    },
    {
      id: "LEGO-15",
      tier: 2,
      cefr: "B1",
      grammarNodeId: "G2-04",
      prompt_vi: "Xếp Câu điều kiện loại 2 giả định trái hiện tại (If + S + V2, S + could/would + V0).",
      tokens: [
        { id: "t1", text: "If", role: "Conn" },
        { id: "t2", text: "we", role: "S" },
        { id: "t3", text: "had", role: "V" },
        { id: "t4", text: "a bigger room", role: "O" },
        { id: "t5", text: "more students", role: "S" },
        { id: "t6", text: "could attend", role: "V" },
        { id: "t7", text: "the workshop", role: "O" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6", "t7"],
      full_en: "If we had a bigger room, more students could attend the workshop.",
      tip_vi: "Điều kiện loại 2 dùng Quá khứ đơn ('had') ở vế 'If' và 'could/would + V0' ở mệnh đề chính."
    },

    // --- Tier 3 (B2 · 3 items) ---
    {
      id: "LEGO-16",
      tier: 3,
      cefr: "B2",
      grammarNodeId: "G3-01",
      prompt_vi: "Lắp Câu điều kiện loại 3 giả định trái quá khứ (If + S + had V3, S + would have V3).",
      tokens: [
        { id: "t1", text: "If", role: "Conn" },
        { id: "t2", text: "Linh", role: "S" },
        { id: "t3", text: "had practised", role: "V" },
        { id: "t4", text: "more regularly", role: "Mod" },
        { id: "t5", text: "she", role: "S" },
        { id: "t6", text: "would have felt", role: "V" },
        { id: "t7", text: "confident", role: "O" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6", "t7"],
      full_en: "If Linh had practised more regularly, she would have felt confident.",
      tip_vi: "Điều kiện loại 3 nối nguyên nhân trái quá khứ ('had practised') với kết quả trái quá khứ ('would have felt')."
    },
    {
      id: "LEGO-17",
      tier: 3,
      cefr: "B2",
      grammarNodeId: "G3-03",
      prompt_vi: "Lắp câu Đảo ngữ B2 với 'Not only' ở đầu câu: bắt buộc đảo 'did' lên trước chủ ngữ.",
      tokens: [
        { id: "t1", text: "Not only", role: "Conn" },
        { id: "t2", text: "did", role: "V" },
        { id: "t3", text: "the manager", role: "S" },
        { id: "t4", text: "explain", role: "V" },
        { id: "t5", text: "the new policy", role: "O" },
        { id: "t6", text: "but", role: "Conn" },
        { id: "t7", text: "he", role: "S" },
        { id: "t8", text: "also answered questions", role: "V" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"],
      full_en: "Not only did the manager explain the new policy, but he also answered questions.",
      tip_vi: "Khi 'Not only' đứng đầu câu, chỉ ĐẢO vế đầu ('did the manager explain'), vế sau 'but' giữ trật tự bình thường S + V."
    },
    {
      id: "LEGO-18",
      tier: 3,
      cefr: "B2",
      grammarNodeId: "G3-06",
      prompt_vi: "Ghép câu So sánh kép B2: giữ 'the + so sánh hơn' ở đầu cả hai mệnh đề.",
      tokens: [
        { id: "t1", text: "The more regularly", role: "Mod" },
        { id: "t2", text: "students", role: "S" },
        { id: "t3", text: "practise", role: "V" },
        { id: "t4", text: "the more confident", role: "Mod" },
        { id: "t5", text: "they", role: "S" },
        { id: "t6", text: "become", role: "V" }
      ],
      answer_order: ["t1", "t2", "t3", "t4", "t5", "t6"],
      full_en: "The more regularly students practise, the more confident they become.",
      tip_vi: "Khung so sánh kép G3-06: 'The + so sánh hơn + S + V, the + so sánh hơn + S + V' (không quên chữ 'the' ở vế hai!)."
    }
  ];

  // =========================================================================
  // 2. 12 CLAUSE X-RAY ITEMS (A1 -> B2 · Reading P3/P4 & Writing B2)
  // =========================================================================
  var xrayItems = [
    {
      id: "XRAY-01",
      cefr: "A1",
      grammarNodeId: "G0-02",
      question_vi: "Bấm vào Động từ chính (Main Verb) của câu.",
      targetRole: "V",
      targetChunkId: "c2",
      explain_vi: "'usually organises' là cụm động từ chính chia theo chủ ngữ số ít 'The local community centre'. Các cụm phía sau chỉ là Tân ngữ và Thời gian.",
      chunks: [
        { id: "c1", text: "The local community centre", role: "S", label_vi: "Chủ ngữ (S)" },
        { id: "c2", text: "usually organises", role: "V", label_vi: "Động từ chính + Trạng từ tần suất (V)" },
        { id: "c3", text: "free language workshops", role: "O", label_vi: "Tân ngữ trực tiếp (O)" },
        { id: "c4", text: "for residents", role: "Mod", label_vi: "Cụm giới từ chỉ đối tượng (Mod)" },
        { id: "c5", text: "on Saturday mornings.", role: "Mod", label_vi: "Trạng ngữ thời gian (Mod)" }
      ]
    },
    {
      id: "XRAY-02",
      cefr: "A2",
      grammarNodeId: "G1-04",
      question_vi: "Bấm vào Mệnh đề nền đang diễn ra (Background Clause) trước khi sự cố xảy ra.",
      targetRole: "Clause",
      targetChunkId: "c1",
      explain_vi: "Mệnh đề 'While the technician was repairing the classroom projector,' dùng Quá khứ tiếp diễn để dựng bối cảnh nền kéo dài; 'went out' là sự cố cắt ngang.",
      chunks: [
        { id: "c1", text: "While the technician was repairing the classroom projector,", role: "Clause", label_vi: "Mệnh đề nền QK Tiếp diễn (Clause)" },
        { id: "c2", text: "the lights", role: "S", label_vi: "Chủ ngữ chính (S)" },
        { id: "c3", text: "suddenly", role: "Mod", label_vi: "Trạng từ (Mod)" },
        { id: "c4", text: "went out.", role: "V", label_vi: "Động từ cắt ngang V2 (V)" }
      ]
    },
    {
      id: "XRAY-03",
      cefr: "A2",
      grammarNodeId: "G1-08",
      question_vi: "Bấm vào Tân ngữ trực tiếp (Direct Object) đi thẳng sau ngoại động từ 'discuss'.",
      targetRole: "O",
      targetChunkId: "c4",
      explain_vi: "Ngoại động từ 'discuss' nối thẳng với Tân ngữ 'the revised budget' mà không cần 'about'; 'During tomorrow's committee meeting,' chỉ là trạng ngữ mở đầu.",
      chunks: [
        { id: "c1", text: "During tomorrow's committee meeting,", role: "Mod", label_vi: "Trạng ngữ thời gian/bối cảnh (Mod)" },
        { id: "c2", text: "all department heads", role: "S", label_vi: "Chủ ngữ (S)" },
        { id: "c3", text: "must discuss", role: "V", label_vi: "Động từ khuyết thiếu + Ngoại V (V)" },
        { id: "c4", text: "the revised budget", role: "O", label_vi: "Tân ngữ trực tiếp (O)" },
        { id: "c5", text: "carefully.", role: "Mod", label_vi: "Trạng từ cách thức (Mod)" }
      ]
    },
    {
      id: "XRAY-04",
      cefr: "B1",
      grammarNodeId: "G2-10",
      question_vi: "Bấm vào Cụm Chủ ngữ thật (True Subject) quyết định chia động từ số ít 'has increased'.",
      targetRole: "S",
      targetChunkId: "c1",
      explain_vi: "Từ hạt nhân là 'The number' (con số — số ít) chứ không phải danh từ số nhiều 'applicants' hay mệnh đề quan hệ 'who registered...'; do đó động từ phải chia 'has increased'.",
      chunks: [
        { id: "c1", text: "The number of applicants", role: "S", label_vi: "Chủ ngữ thật số ít (S)" },
        { id: "c2", text: "who registered for the autumn session", role: "Clause", label_vi: "MĐQH bổ nghĩa (Clause)" },
        { id: "c3", text: "has increased", role: "V", label_vi: "Động từ chính số ít (V)" },
        { id: "c4", text: "sharply", role: "Mod", label_vi: "Trạng từ mức độ (Mod)" },
        { id: "c5", text: "this year.", role: "Mod", label_vi: "Trạng ngữ thời gian (Mod)" }
      ]
    },
    {
      id: "XRAY-05",
      cefr: "B1",
      grammarNodeId: "G2-03",
      question_vi: "Bấm vào Mệnh đề quan hệ bổ sung (Non-defining Clause) kẹp giữa hai dấu phẩy.",
      targetRole: "Clause",
      targetChunkId: "c2",
      explain_vi: "Khi đọc câu dài Reading P3/P4, hãy 'khoanh ngoặc' phần kẹp giữa 2 dấu phẩy (', which attracts...,') để nối thẳng Chủ ngữ 'The city museum' với Động từ chính 'will renovate'.",
      chunks: [
        { id: "c1", text: "The city museum", role: "S", label_vi: "Chủ ngữ chính (S)" },
        { id: "c2", text: ", which attracts thousands of visitors every summer,", role: "Clause", label_vi: "MĐQH không xác định (Clause)" },
        { id: "c3", text: "will renovate", role: "V", label_vi: "Động từ chính (V)" },
        { id: "c4", text: "its main exhibition hall.", role: "O", label_vi: "Tân ngữ (O)" }
      ]
    },
    {
      id: "XRAY-06",
      cefr: "B1",
      grammarNodeId: "G2-08",
      question_vi: "Bấm vào Từ nối nhượng bộ (Connector) mở đầu cụm danh từ ở đầu câu.",
      targetRole: "Conn",
      targetChunkId: "c1",
      explain_vi: "'Notwithstanding' (= Despite) là giới từ nhượng bộ trang trọng ở Writing B2/Reading P4, kéo theo cụm danh từ 'the rising maintenance costs'.",
      chunks: [
        { id: "c1", text: "Notwithstanding", role: "Conn", label_vi: "Từ nối nhượng bộ + Cụm N (Conn)" },
        { id: "c2", text: "the rising maintenance costs,", role: "Mod", label_vi: "Cụm danh từ nhượng bộ (Mod)" },
        { id: "c3", text: "the club", role: "S", label_vi: "Chủ ngữ chính (S)" },
        { id: "c4", text: "decided to keep", role: "V", label_vi: "Động từ chính + to V (V)" },
        { id: "c5", text: "student membership fees", role: "O", label_vi: "Tân ngữ (O)" },
        { id: "c6", text: "unchanged.", role: "Mod", label_vi: "Bổ ngữ tính từ cho tân ngữ (Mod)" }
      ]
    },
    {
      id: "XRAY-07",
      cefr: "B1",
      grammarNodeId: "G2-02",
      question_vi: "Bấm vào Cụm Động từ Bị động chính (Main Passive Verb) của toàn câu.",
      targetRole: "V",
      targetChunkId: "c3",
      explain_vi: "Chú ý bẫy Reading P4: 'submitted after the October deadline' là rút gọn bị động (= which are submitted) bổ nghĩa cho 'proposals'; Động từ chính thật sự là 'will be reviewed'.",
      chunks: [
        { id: "c1", text: "All research proposals", role: "S", label_vi: "Chủ ngữ vật (S)" },
        { id: "c2", text: "submitted after the October deadline", role: "Clause", label_vi: "Rút gọn MĐQH bị động (Clause)" },
        { id: "c3", text: "will be reviewed", role: "V", label_vi: "Động từ bị động chính (V)" },
        { id: "c4", text: "by a separate panel.", role: "Mod", label_vi: "Cụm tác nhân 'by' (Mod)" }
      ]
    },
    {
      id: "XRAY-08",
      cefr: "B2",
      grammarNodeId: "G3-04",
      question_vi: "Bấm vào Mệnh đề Phân từ hoàn thành (Participle Clause) chỉ hành động làm xong trước.",
      targetRole: "Clause",
      targetChunkId: "c1",
      explain_vi: "'Having completed all preliminary surveys,' rút gọn từ 'After the urban planning team had completed...' khi hai vế có cùng chủ ngữ 'the urban planning team'.",
      chunks: [
        { id: "c1", text: "Having completed all preliminary surveys,", role: "Clause", label_vi: "Phân từ hoàn thành (Clause)" },
        { id: "c2", text: "the urban planning team", role: "S", label_vi: "Chủ ngữ chính (S)" },
        { id: "c3", text: "drafted", role: "V", label_vi: "Động từ chính (V)" },
        { id: "c4", text: "a detailed report", role: "O", label_vi: "Tân ngữ (O)" },
        { id: "c5", text: "for the council.", role: "Mod", label_vi: "Cụm giới từ đích (Mod)" }
      ]
    },
    {
      id: "XRAY-09",
      cefr: "B2",
      grammarNodeId: "G3-05",
      question_vi: "Bấm vào Động từ nguyên thể giả định (Subjunctive V0) đứng sau 'essential that...'.",
      targetRole: "V",
      targetChunkId: "c5",
      explain_vi: "Trong cấu trúc giả định B2 'it is essential that + S + V0', động từ 'attend' giữ nguyên mẫu không chia '-s' dù chủ ngữ 'every new volunteer' là số ít.",
      chunks: [
        { id: "c1", text: "In our formal proposal,", role: "Mod", label_vi: "Trạng ngữ dẫn (Mod)" },
        { id: "c2", text: "it is essential", role: "V", label_vi: "Khung đánh giá chủ ngữ giả (V)" },
        { id: "c3", text: "that", role: "Conn", label_vi: "Liên từ mệnh đề danh ngữ (Conn)" },
        { id: "c4", text: "every new volunteer", role: "S", label_vi: "Chủ ngữ số ít (S)" },
        { id: "c5", text: "attend", role: "V", label_vi: "Động từ giả định V0 (V)" },
        { id: "c6", text: "a two-hour safety briefing.", role: "O", label_vi: "Tân ngữ (O)" }
      ]
    },
    {
      id: "XRAY-10",
      cefr: "B2",
      grammarNodeId: "G3-03",
      question_vi: "Bấm vào Trạng từ phủ định/giới hạn (Inversion Trigger) kích hoạt đảo ngữ 'have local commuters'.",
      targetRole: "Conn",
      targetChunkId: "c1",
      explain_vi: "'Rarely' mang nghĩa phủ định/hiếm hoi đứng đầu câu nên buộc trợ động từ 'have' đảo lên trước chủ ngữ 'local commuters' (G3-03).",
      chunks: [
        { id: "c1", text: "Rarely", role: "Conn", label_vi: "Từ kích hoạt đảo ngữ (Conn)" },
        { id: "c2", text: "have", role: "V", label_vi: "Trợ động từ đảo lên trước S (V)" },
        { id: "c3", text: "local commuters", role: "S", label_vi: "Chủ ngữ (S)" },
        { id: "c4", text: "experienced", role: "V", label_vi: "Phân từ V3 (V)" },
        { id: "c5", text: "such reliable train services", role: "O", label_vi: "Tân ngữ (O)" },
        { id: "c6", text: "during the winter months.", role: "Mod", label_vi: "Trạng ngữ thời gian (Mod)" }
      ]
    },
    {
      id: "XRAY-11",
      cefr: "B2",
      grammarNodeId: "G3-06",
      question_vi: "Bấm vào Cụm nguyên nhân được nhấn mạnh bên trong Câu chẻ (It was ... that).",
      targetRole: "S",
      targetChunkId: "c2",
      explain_vi: "Câu chẻ 'It was [X] that...' đẩy toàn bộ cụm danh từ nguyên nhân 'the lack of quiet study rooms' vào tâm điểm để nhấn mạnh lý do sinh viên kiến nghị.",
      chunks: [
        { id: "c1", text: "It was", role: "V", label_vi: "Khung mở Câu chẻ (V)" },
        { id: "c2", text: "the lack of quiet study rooms", role: "S", label_vi: "Trọng tâm được nhấn mạnh (S)" },
        { id: "c3", text: "that", role: "Conn", label_vi: "Từ nối Câu chẻ (Conn)" },
        { id: "c4", text: "prompted", role: "V", label_vi: "Động từ chính (V)" },
        { id: "c5", text: "students", role: "O", label_vi: "Tân ngữ (O)" },
        { id: "c6", text: "to petition the university library.", role: "Mod", label_vi: "Cụm động từ mục đích (Mod)" }
      ]
    },
    {
      id: "XRAY-12",
      cefr: "B2",
      grammarNodeId: "G3-07",
      question_vi: "Bấm vào Cụm lượng từ + Giới từ + Đại từ quan hệ (Prep + which) nối sau dấu phẩy.",
      targetRole: "Conn",
      targetChunkId: "c4",
      explain_vi: "'several of which' thay cho 'several of those essays' để nối hợp pháp hai mệnh đề sau dấu phẩy (nếu viết *several of them sẽ thành lỗi Run-on sentence).",
      chunks: [
        { id: "c1", text: "The anthology", role: "S", label_vi: "Chủ ngữ chính (S)" },
        { id: "c2", text: "contains", role: "V", label_vi: "Động từ chính (V)" },
        { id: "c3", text: "twelve essays,", role: "O", label_vi: "Tân ngữ tiền ngữ (O)" },
        { id: "c4", text: "several of which", role: "Conn", label_vi: "Lượng từ + of + which (Conn)" },
        { id: "c5", text: "examine", role: "V", label_vi: "Động từ mệnh đề phụ (V)" },
        { id: "c6", text: "how historic buildings adapt to modern cities.", role: "O", label_vi: "Mệnh đề danh ngữ tân ngữ (O)" }
      ]
    }
  ];

  // =========================================================================
  // 3. 24 INTERLEAVED MIXED SPEED-GATE 30s ITEMS (13 Core Topics)
  // =========================================================================
  var speedGateItems = [
    {
      id: "SG-01",
      topic: "Tenses",
      grammarNodeId: "G1-03",
      stem: "Our community centre ___ a new indoor swimming pool two years ago.",
      options: ["has opened", "opened", "was opening"],
      answer: 1,
      explain_vi: "Có mốc thời gian quá khứ khép kín 'two years ago' → bắt buộc dùng Quá khứ đơn 'opened'."
    },
    {
      id: "SG-02",
      topic: "Tenses",
      grammarNodeId: "G1-06",
      stem: "Mr Harris ___ at this college since 2018, and he still leads the debate society.",
      options: ["works", "is working", "has worked"],
      answer: 2,
      explain_vi: "Có 'since 2018' kéo dài tới hiện tại ('still leads') → dùng Hiện tại hoàn thành 'has worked'."
    },
    {
      id: "SG-03",
      topic: "Verb Patterns",
      grammarNodeId: "G2-06",
      stem: "All club members are looking forward to ___ the new science exhibition next week.",
      options: ["visit", "visiting", "visited"],
      answer: 1,
      explain_vi: "Trong 'look forward to', 'to' là giới từ nên động từ phía sau phải ở dạng V-ing ('visiting')."
    },
    {
      id: "SG-04",
      topic: "Verb Patterns",
      grammarNodeId: "G2-06",
      stem: "The coordinator suggested ___ the drama rehearsal to Saturday morning.",
      options: ["moving", "to move", "move"],
      answer: 0,
      explain_vi: "Sau 'suggest' (không có mệnh đề that) luôn dùng trực tiếp V-ing ('suggested moving')."
    },
    {
      id: "SG-05",
      topic: "Verb Patterns",
      grammarNodeId: "G2-06",
      stem: "The strict deadline made every trainee ___ the presentation slides twice.",
      options: ["to check", "checking", "check"],
      answer: 2,
      explain_vi: "Cấu trúc sai khiến 'make + Tân ngữ + V0' dùng nguyên mẫu không to ('check')."
    },
    {
      id: "SG-06",
      topic: "Prepositions",
      grammarNodeId: "G1-08",
      stem: "During the afternoon briefing, the manager will ___ the revised travel policy.",
      options: ["discuss about", "discuss", "discuss on"],
      answer: 1,
      explain_vi: "'discuss' là ngoại động từ đi thẳng với tân ngữ; không thêm 'about' hay 'on'."
    },
    {
      id: "SG-07",
      topic: "Prepositions",
      grammarNodeId: "G3-09",
      stem: "Full-time students with a valid card are eligible ___ a 40% rail discount.",
      options: ["for", "with", "to"],
      answer: 0,
      explain_vi: "Cụm tính từ cố định trong Aptis Core: 'be eligible for' (đủ điều kiện hưởng gì)."
    },
    {
      id: "SG-08",
      topic: "Passive",
      grammarNodeId: "G2-02",
      stem: "All borrowed reference books must ___ to the front desk before Friday.",
      options: ["return", "be returned", "have returned"],
      answer: 1,
      explain_vi: "Chủ ngữ vật 'books' phải chịu tác động → dùng Bị động sau Modal: 'must be returned'."
    },
    {
      id: "SG-09",
      topic: "Passive",
      grammarNodeId: "G3-07",
      stem: "The stone footbridge is believed ___ by local builders in the fourteenth century.",
      options: ["to build", "to have built", "to have been built"],
      answer: 2,
      explain_vi: "Bị động tường thuật cho hành động đã xảy ra trong quá khứ ('fourteenth century') dùng 'to have been + V3'."
    },
    {
      id: "SG-10",
      topic: "Conditionals",
      grammarNodeId: "G2-04",
      stem: "If I ___ closer to the campus, I would cycle to my morning lectures.",
      options: ["lived", "live", "would live"],
      answer: 0,
      explain_vi: "Câu điều kiện loại 2 (vế chính 'would cycle') chia Quá khứ đơn 'lived' trong vế If."
    },
    {
      id: "SG-11",
      topic: "Conditionals",
      grammarNodeId: "G3-01",
      stem: "If Lan had accepted the transfer in 2024, she ___ managing the Edinburgh branch right now.",
      options: ["would have been", "would be", "will be"],
      answer: 1,
      explain_vi: "Điều kiện hỗn hợp (3+2): giả định trái quá khứ ('in 2024') nhưng kết quả ở hiện tại ('right now') → 'would be'."
    },
    {
      id: "SG-12",
      topic: "Relative Clauses",
      grammarNodeId: "G2-03",
      stem: "The photographer ___ camera was handed in at reception left a thank-you note.",
      options: ["who", "which", "whose"],
      answer: 2,
      explain_vi: "Trước danh từ thuộc sở hữu ('camera') dùng đại từ quan hệ sở hữu 'whose'."
    },
    {
      id: "SG-13",
      topic: "Relative Clauses",
      grammarNodeId: "G2-03",
      stem: "The express train was delayed by an hour, ___ caused several passengers to miss the ferry.",
      options: ["that", "which", "what"],
      answer: 1,
      explain_vi: "Thay thế cho cả mệnh đề đứng trước và đứng sau dấu phẩy chỉ có thể dùng ', which' (cấm 'that')."
    },
    {
      id: "SG-14",
      topic: "Modals",
      grammarNodeId: "G2-05",
      stem: "You ___ print your museum pass; showing the QR code on your phone is fine.",
      options: ["mustn't", "don't have to", "couldn't"],
      answer: 1,
      explain_vi: "Không cần thiết làm (làm cũng được, không cũng sao) dùng 'don't have to'; 'mustn't' là bị cấm."
    },
    {
      id: "SG-15",
      topic: "Modals",
      grammarNodeId: "G3-02",
      stem: "Ben's bicycle is still locked outside the library, so he ___ gone home yet.",
      options: ["mustn't have", "shouldn't have", "can't have"],
      answer: 2,
      explain_vi: "Suy đoán phủ định chắc chắn về quá khứ dựa trên bằng chứng hiện tại dùng 'can't have + V3'."
    },
    {
      id: "SG-16",
      topic: "Inversion",
      grammarNodeId: "G3-03",
      stem: "Not only ___ the charity concert, but she also designed every event poster.",
      options: ["she organised", "did she organise", "she did organise"],
      answer: 1,
      explain_vi: "'Not only' đứng đầu câu bắt buộc đảo trợ động từ 'did' lên trước chủ ngữ 'she' + V0 ('organise')."
    },
    {
      id: "SG-17",
      topic: "Inversion",
      grammarNodeId: "G3-03",
      stem: "No sooner ___ the art gallery than a heavy thunderstorm broke out.",
      options: ["had we left", "we had left", "did we left"],
      answer: 0,
      explain_vi: "Cấu trúc đảo ngữ cố định: 'No sooner + had + S + V3 + than + S + V2' → 'had we left'."
    },
    {
      id: "SG-18",
      topic: "SVA",
      grammarNodeId: "G2-10",
      stem: "The number of applicants for the winter language programme ___ doubled since May.",
      options: ["have", "has", "are"],
      answer: 1,
      explain_vi: "'The number of + N(nhiều)' mang nghĩa 'con số' nên chia động từ số ít 'has'."
    },
    {
      id: "SG-19",
      topic: "SVA",
      grammarNodeId: "G2-10",
      stem: "The coach, together with twelve junior athletes, ___ travelling to Manchester tonight.",
      options: ["are", "were", "is"],
      answer: 2,
      explain_vi: "Bỏ qua cụm xen giữa hai dấu phẩy ('together with...'), chủ ngữ thật là 'The coach' (số ít) → 'is'."
    },
    {
      id: "SG-20",
      topic: "Articles",
      grammarNodeId: "G1-07",
      stem: "Most postgraduate students on this campus commute to lectures ___ bicycle.",
      options: ["by", "by the", "on a"],
      answer: 0,
      explain_vi: "Phương tiện di chuyển sau 'by' không dùng mạo từ: 'by bicycle / by bus / by train'."
    },
    {
      id: "SG-21",
      topic: "Articles",
      grammarNodeId: "G1-07",
      stem: "Her younger brother began learning to play ___ cello when he was eight.",
      options: ["a", "Ø (không điền)", "the"],
      answer: 2,
      explain_vi: "Tên nhạc cụ sau động từ 'play' luôn có mạo từ 'the' ('play the cello / the violin')."
    },
    {
      id: "SG-22",
      topic: "Uncountable",
      grammarNodeId: "G1-10",
      stem: "The lab technician ordered some modern ___ for the chemistry department.",
      options: ["equipment", "equipments", "an equipment"],
      answer: 0,
      explain_vi: "'equipment' (thiết bị) là danh từ không đếm được: không thêm '-s' và không đi sau 'a/an'."
    },
    {
      id: "SG-23",
      topic: "Conjunctions",
      grammarNodeId: "G2-08",
      stem: "___ the heavy snowfall this morning, the regional library opened right on schedule.",
      options: ["Although", "Despite", "Even though"],
      answer: 1,
      explain_vi: "Theo sau chỗ trống là Cụm danh từ ('the heavy snowfall') không có động từ → chọn giới từ 'Despite'."
    },
    {
      id: "SG-24",
      topic: "Subjunctive",
      grammarNodeId: "G3-05",
      stem: "The safety officer insisted that every visitor ___ a protective helmet inside the workshop.",
      options: ["wears", "to wear", "wear"],
      answer: 2,
      explain_vi: "Thể giả định B2 sau 'insist/recommend that + S': động từ giữ nguyên thể không 'to' và không chia '-s' ('wear')."
    }
  ];

  APTIS.data.grammarDrills = {
    version: "4.5",
    posRoles: posRoles,
    legoItems: legoItems,
    xrayItems: xrayItems,
    speedGateItems: speedGateItems
  };
})(window);
