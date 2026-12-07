(function () {
  'use strict';

  window.APTIS = window.APTIS || {};
  window.APTIS.data = window.APTIS.data || {};

  // =========================================================================
  // 1. 36 NUT NGU PHAP PARETO 4 TANG (A0 -> B2) — DAG KHONG CHU TRINH
  // =========================================================================
  var nodes = [
    // ---------------- TIER 0 (A0 · 7 nut) ----------------
    {
      id: 'G0-01',
      tier: 0,
      cefr: 'A0',
      short_label: '8 Từ loại Shape-Code',
      title_vi: '8 Từ loại & Hệ màu Shape-Code',
      formula: '[N: Ai/Cái gì] · [V: Làm/Là gì] · [Adj: Tính chất (trước N)] · [Adv: Cách/Nơi/Lúc]',
      prereqs: [],
      unlocks_aptis: ['Reading P1 (nhận diện loại từ chỗ trống)', 'Core Vocab (phân biệt N/V/Adj/Adv)', 'Writing P1–P4'],
      vn_pitfall: 'Tiếng Việt dùng chung 1 hình thức từ ("anh ấy chạy nhanh" vs "một sự thay đổi nhanh"), nên người Việt hay lắp nhầm Tính từ (good) vào chỗ Trạng từ (well) sau động từ thường.',
      shape_codes: [
        { role: 'S / N', label: 'Danh từ (Noun)', color: '#dc2626', q: 'Ai / Cái gì?' },
        { role: 'V', label: 'Động từ (Verb)', color: '#2563eb', q: 'Làm gì / Là gì?' },
        { role: 'ADJ', label: 'Tính từ (Adj)', color: '#16a34a', q: 'Như thế nào (bổ N / sau Be)?' },
        { role: 'ADV', label: 'Trạng từ (Adv)', color: '#d97706', q: 'Ra sao / Ở đâu / Khi nào?' },
        { role: 'PREP', label: 'Giới từ (Prep)', color: '#ca8a04', q: 'in / on / at / for + N/V-ing' },
        { role: 'CONJ', label: 'Liên từ (Conj)', color: '#7c3aed', q: 'and / but / because / although' }
      ],
      examples: [
        { en: 'She speaks English very clearly during meetings.', vi: 'Cô ấy nói tiếng Anh rất rõ ràng trong các cuộc họp.' },
        { en: 'A quiet study room helps students concentrate well.', vi: 'Một phòng học yên tĩnh giúp sinh viên tập trung tốt.' }
      ],
      checks: [
        {
          q: 'Chọn câu đúng ngữ pháp để miêu tả cách ai đó nói tiếng Anh:',
          options: [
            'She speaks English very good.',
            'She speaks English very well.',
            'She speak English very well.'
          ],
          answer: 1,
          explain_vi: 'Động từ thường "speaks" cần Trạng từ "well" (không dùng tính từ "good"), và chủ ngữ ngôi 3 số ít "She" phải chia "speaks".'
        },
        {
          q: 'Trong câu "The café offers affordable snacks for students", từ "affordable" thuộc loại từ nào?',
          options: [
            'Trạng từ (Adverb)',
            'Tính từ (Adjective)',
            'Động từ (Verb)'
          ],
          answer: 1,
          explain_vi: '"affordable" đứng trước danh từ "snacks" để miêu tả tính chất ("giá phải chăng") → là Tính từ.'
        }
      ]
    },
    {
      id: 'G0-02',
      tier: 0,
      cefr: 'A0',
      short_label: 'Luật 1 câu = 1 V chính',
      title_vi: 'Luật Vàng Câu Đơn S–V–(O)–(P)–(T)',
      formula: 'Chủ ngữ (S) + 1 Động từ chính chia thì (V) + Tân ngữ (O) + Nơi chốn (Place) + Thời gian (Time)',
      prereqs: ['G0-01'],
      unlocks_aptis: ['Writing P1–P4 (cắt lỗi mất động từ hoặc nối 2 V trần)', 'Speaking P1 (A–R–E)'],
      vn_pitfall: 'Thói quen ghép 2 động từ trần cạnh nhau (*I want go home, *I like play football) hoặc đặt thời gian lên giữa V và O (*I read every day books).',
      examples: [
        { en: 'I usually study English at the library in the evening.', vi: 'Tôi thường học tiếng Anh ở thư viện vào buổi tối.' },
        { en: 'Our club organises a small workshop every month.', vi: 'Câu lạc bộ của chúng tôi tổ chức một buổi hội thảo nhỏ mỗi tháng.' }
      ],
      checks: [
        {
          q: 'Câu nào sắp xếp đúng trật tự S – V – O – Place – Time?',
          options: [
            'I meet every Sunday my friends at a café.',
            'I meet my friends at a café every Sunday.',
            'At a café every Sunday meet I my friends.'
          ],
          answer: 1,
          explain_vi: 'Trật tự chuẩn tiếng Anh luôn giữ Tân ngữ ("my friends") ngay sau Động từ ("meet"), rồi mới đến Nơi chốn ("at a café") và Thời gian ("every Sunday").'
        },
        {
          q: 'Lỗi phổ biến nào vi phạm Luật "1 câu = 1 Động từ chính" trong câu "*I am really like classical music"?',
          options: [
            'Thiếu dấu phẩy sau chủ ngữ',
            'Nhồi 2 động từ chính "am" và "like" đứng cạnh nhau',
            'Sai vị trí của từ "really"'
          ],
          answer: 1,
          explain_vi: 'Đã có động từ thường "like" thì KHÔNG thêm "am". Câu đúng là: "I really like classical music."'
        }
      ]
    },
    {
      id: 'G0-03',
      tier: 0,
      cefr: 'A0',
      short_label: 'Động từ To Be',
      title_vi: 'Động từ To Be (am/is/are · was/were)',
      formula: 'S + am/is/are (hiện tại) | was/were (quá khứ) + [Danh từ / Tính từ / Nơi chốn]',
      prereqs: ['G0-02'],
      unlocks_aptis: ['Speaking P1–P2 (vá lỗi rơi To Be)', 'Writing P1–P2', 'Nền tảng Hiện tại tiếp diễn & Bị động'],
      vn_pitfall: 'Người Việt bỏ quên To Be trước tính từ hoặc danh từ nghề nghiệp (*She very busy, *I am student) hoặc nhét To Be trước V0 (*I am work here).',
      examples: [
        { en: 'The public library is very quiet in the morning.', vi: 'Thư viện công cộng rất yên tĩnh vào buổi sáng.' },
        { en: 'My cousin is a university student in Bristol.', vi: 'Em họ tôi là một sinh viên đại học ở Bristol.' }
      ],
      checks: [
        {
          q: 'Chọn câu ĐÚNG hoàn toàn cho ý "Món ăn này rất ngon nhưng hơi đắt":',
          options: [
            'This dish very delicious, but a bit expensive.',
            'This dish is very delicious, but it is a bit expensive.',
            'This dish is has very delicious and expensive.'
          ],
          answer: 1,
          explain_vi: '"delicious" và "expensive" là Tính từ nên BẮT BUỘC có động từ nối "is" đứng trước.'
        },
        {
          q: 'Chọn câu đúng khi giới thiệu nghề nghiệp của em gái:',
          options: [
            'My younger sister is nurse.',
            'My younger sister is a nurse.',
            'My younger sister nurse.'
          ],
          answer: 1,
          explain_vi: 'Cần đủ cả động từ nối "is" và mạo từ "a" trước danh từ nghề nghiệp đếm được số ít ("a nurse").'
        }
      ]
    },
    {
      id: 'G0-04',
      tier: 0,
      cefr: 'A0',
      short_label: 'Đại từ & Sở hữu',
      title_vi: 'Đại từ Nhân xưng, Tân ngữ & Sở hữu',
      formula: 'Chủ ngữ (I/he/she/they) + V + Tân ngữ (me/him/her/them) | Tính từ sở hữu (my/his/her/their) + N',
      prereqs: ['G0-01'],
      unlocks_aptis: ['Reading P2 (lần dấu đại từ để xếp đoạn văn)', 'Speaking P2–P4', 'Writing P3–P4'],
      vn_pitfall: 'Dùng nhầm đại từ chủ ngữ vào vị trí tân ngữ (*tell I, *help she) hoặc nhầm "its" (của nó) với "it\'s" (nó là).',
      examples: [
        { en: 'The club invited us to share our ideas at the meeting.', vi: 'Câu lạc bộ đã mời chúng tôi chia sẻ ý tưởng tại cuộc họp.' },
        { en: 'The museum updated its opening hours last week.', vi: 'Bảo tàng đã cập nhật giờ mở cửa của nó vào tuần trước.' }
      ],
      checks: [
        {
          q: 'Điền đại từ đúng: "My tutor gave ___ helpful feedback on ___ essay."',
          options: [
            'I / me',
            'me / my',
            'my / mine'
          ],
          answer: 1,
          explain_vi: 'Sau động từ "gave" cần đại từ tân ngữ "me"; trước danh từ "essay" cần tính từ sở hữu "my".'
        },
        {
          q: 'Chọn dạng đúng cho nghĩa "Trường học thay đổi quy định của nó":',
          options: [
            'The school changed it\'s rules.',
            'The school changed its rules.',
            'The school changed their\'s rules.'
          ],
          answer: 1,
          explain_vi: '"its" (không dấu nháy) là tính từ sở hữu "của nó"; còn "it\'s" là viết tắt của "it is / it has".'
        }
      ]
    },
    {
      id: 'G0-05',
      tier: 0,
      cefr: 'A0',
      short_label: 'There is/are vs Have',
      title_vi: 'There is / There are vs Have / Has',
      formula: 'There is + N(ít/KĐĐ) | There are + N(nhiều) [tồn tại ở đâu]  ≠  Chủ sở hữu + have/has + N',
      prereqs: ['G0-03'],
      unlocks_aptis: ['Speaking P2 (Khung P–P–A–B–F tả tranh)', 'Writing P2–P3'],
      vn_pitfall: 'Dịch thẳng "Trong khu tôi có nhiều cây" thành *In my area has many trees (thiếu chủ ngữ giả There).',
      examples: [
        { en: 'There are two people sitting on a wooden bench in the park.', vi: 'Có hai người đang ngồi trên ghế gỗ trong công viên.' },
        { en: 'Our neighbourhood has a modern sports centre.', vi: 'Khu phố của chúng tôi có một trung tâm thể thao hiện đại.' }
      ],
      checks: [
        {
          q: 'Mở đầu mô tả tranh Speaking P2: "Trong bức ảnh có một gia đình đang nấu ăn":',
          options: [
            'In the photo has a family cooking together.',
            'In the photo, there is a family cooking together.',
            'In the photo, there are a family cooking together.'
          ],
          answer: 1,
          explain_vi: 'Dùng "there is + a family" (danh từ tập hợp số ít "a family") để giới thiệu sự tồn tại trong tranh; không dùng "In the photo has...".'
        },
        {
          q: 'Chọn câu đúng cho ý "Có nhiều sinh viên tham gia buổi thảo luận":',
          options: [
            'There is many students in the hall.',
            'There are many students in the hall.',
            'The hall are having many students.'
          ],
          answer: 1,
          explain_vi: 'Danh từ chính "many students" ở số nhiều nên phải dùng "There are".'
        }
      ]
    },
    {
      id: 'G0-06',
      tier: 0,
      cefr: 'A0',
      short_label: 'Cụm danh từ Det+Adj+N',
      title_vi: 'Cụm Danh Từ (Det + Adj + N) & Số Nhiều',
      formula: '[Từ hạn định: a/the/my/two] + [Tính từ: Opinion → Fact] + [Danh từ chính (thêm -s nếu ≥2)]',
      prereqs: ['G0-01'],
      unlocks_aptis: ['Speaking P2–P3 (mở rộng cụm danh từ tả cảnh)', 'Reading P1', 'Core Grammar'],
      vn_pitfall: 'Đặt tính từ sau danh từ như tiếng Việt (*a café quiet) hoặc quên đánh dấu số nhiều sau con số (*two student).',
      examples: [
        { en: 'They are chatting in a cosy local café.', vi: 'Họ đang trò chuyện trong một quán cà phê địa phương ấm cúng.' },
        { en: 'The club plans to buy three new laptops.', vi: 'Câu lạc bộ dự định mua ba chiếc máy tính xách tay mới.' }
      ],
      checks: [
        {
          q: 'Chọn cụm danh từ đúng trật tự tiếng Anh:',
          options: [
            'a library modern and quiet',
            'a quiet modern library',
            'quiet a modern library'
          ],
          answer: 1,
          explain_vi: 'Từ hạn định ("a") đứng đầu, sau đó đến Tính từ ("quiet modern") rồi mới đến Danh từ ("library").'
        },
        {
          q: 'Câu nào đúng khi dùng cụm danh từ số nhiều?',
          options: [
            'There are five volunteer helping at the desk.',
            'There are five volunteers helping at the desk.',
            'There are five volunteers helpful at the desk.'
          ],
          answer: 1,
          explain_vi: 'Sau số đếm "five", danh từ đếm được bắt buộc thêm "-s" ("five volunteers").'
        }
      ]
    },
    {
      id: 'G0-07',
      tier: 0,
      cefr: 'A0',
      short_label: 'Câu hỏi Be/Do & Phủ định',
      title_vi: 'Câu Hỏi (Be vs Do/Does/Did) & Phủ Định',
      formula: 'Có Be/Modal → Đảo lên trước S | Động từ thường → Do/Does/Did + S + V0? | Phủ định: don\'t/doesn\'t/didn\'t + V0',
      prereqs: ['G0-02', 'G0-03'],
      unlocks_aptis: ['Listening P1 (nghe hiểu câu hỏi)', 'Speaking P1', 'Writing P4 (hỏi thông tin)'],
      vn_pitfall: 'Quên mượn trợ động từ khi đặt câu hỏi (*Where you live?), hoặc chia động từ sau did/does (*Did you went?, *She doesn\'t likes).',
      examples: [
        { en: 'How often do you visit the local museum?', vi: 'Bạn có thường xuyên ghé thăm bảo tàng địa phương không?' },
        { en: 'I did not attend yesterday\'s meeting because of the rain.', vi: 'Tôi đã không tham dự cuộc họp hôm qua vì trời mưa.' }
      ],
      checks: [
        {
          q: 'Chọn câu hỏi đúng thì Hiện tại đơn:',
          options: [
            'Where does your brother works?',
            'Where does your brother work?',
            'Where your brother works?'
          ],
          answer: 1,
          explain_vi: 'Đã mượn trợ động từ "does" thì động từ chính "work" phải trả về nguyên thể V0 (không thêm -s).'
        },
        {
          q: 'Chọn câu phủ định Quá khứ đơn đúng:',
          options: [
            'She didn\'t bought a ticket online.',
            'She didn\'t buy a ticket online.',
            'She wasn\'t buy a ticket online.'
          ],
          answer: 1,
          explain_vi: 'Phủ định động từ thường quá khứ dùng "didn\'t + V0" ("buy"), không dùng "wasn\'t" trước V0.'
        }
      ]
    },

    // ---------------- TIER 1 (A1-A2 · 10 nut) ----------------
    {
      id: 'G1-01',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'Hiện tại đơn & -s/-es',
      title_vi: 'Hiện tại đơn (Present Simple) & Chia -s/-es',
      formula: 'I/You/We/They + V0  |  He/She/It + V-s/-es  (chỉ thói quen, sự thật, lịch trình cố định)',
      prereqs: ['G0-02'],
      unlocks_aptis: ['Speaking P1 (khung A–R–E)', 'Writing P2–P3', 'Core Grammar SVA'],
      vn_pitfall: 'Quên chia "-s/-es" cho ngôi 3 số ít He/She/It hoặc chia sai vị trí trạng từ tần suất (*I go always).',
      examples: [
        { en: 'The train leaves Central Station at 7:30 every morning.', vi: 'Chuyến tàu rời Ga Trung Tâm lúc 7:30 mỗi sáng.' },
        { en: 'My father usually reads the newspaper before breakfast.', vi: 'Bố tôi thường đọc báo trước bữa sáng.' }
      ],
      checks: [
        {
          q: 'Chọn câu chia đúng Hiện tại đơn và vị trí trạng từ tần suất:',
          options: [
            'Minh always goes to the gym after work.',
            'Minh goes always to the gym after work.',
            'Minh always go to the gym after work.'
          ],
          answer: 0,
          explain_vi: 'Trạng từ tần suất ("always") đứng TRƯỚC động từ thường, và chủ ngữ "Minh" (ngôi 3 số ít) phải thêm "-es" thành "goes".'
        },
        {
          q: 'Điền đúng cho lịch trình: "The museum ___ at 9 a.m. on weekdays."',
          options: [
            'open',
            'opens',
            'opening'
          ],
          answer: 1,
          explain_vi: 'Lịch trình cố định dùng Hiện tại đơn; chủ ngữ "The museum" số ít nên động từ chia "opens".'
        }
      ]
    },
    {
      id: 'G1-02',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'HT Tiếp diễn & State V',
      title_vi: 'Hiện tại tiếp diễn & State Verbs',
      formula: 'S + am/is/are + V-ing  (đang xảy ra lúc nói / trong tranh)  |  Cấm -ing với: know, believe, want, belong, seem',
      prereqs: ['G0-03'],
      unlocks_aptis: ['Speaking P2 (tả hành động đang diễn ra trong ảnh)', 'Core Tenses'],
      vn_pitfall: 'Dùng V-ing cho động từ trạng thái (*I am knowing, *I am wanting) hoặc bỏ rơi "is/are" khi tả tranh (*Two people sitting).',
      examples: [
        { en: 'In the picture, two colleagues are discussing a report.', vi: 'Trong bức ảnh, hai đồng nghiệp đang thảo luận một bản báo cáo.' },
        { en: 'I prefer tea to coffee in the afternoon.', vi: 'Tôi thích trà hơn cà phê vào buổi chiều. (prefer là state verb)' }
      ],
      checks: [
        {
          q: 'Chọn câu tả hành động trong tranh Speaking P2 đúng chuẩn:',
          options: [
            'The woman sitting by the window and smiling.',
            'The woman is sitting by the window and smiling.',
            'The woman is sit by the window and smile.'
          ],
          answer: 1,
          explain_vi: 'Cần đủ cấu trúc "is + V-ing" ("is sitting ... and smiling") để tạo động từ chính hoàn chỉnh.'
        },
        {
          q: 'Chọn câu đúng với động từ trạng thái (State Verb):',
          options: [
            'This backpack is belonging to my classmate.',
            'This backpack belongs to my classmate.',
            'This backpack belonging to my classmate.'
          ],
          answer: 1,
          explain_vi: '"belong" diễn tả sự sở hữu (State Verb) không chia ở thì Tiếp diễn → dùng Hiện tại đơn "belongs".'
        }
      ]
    },
    {
      id: 'G1-03',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'Quá khứ đơn & 60 V2',
      title_vi: 'Quá khứ đơn & 60 Động từ Bất quy tắc Vàng',
      formula: 'S + V-ed / V2  |  Phủ định/Hỏi: did(n\'t) + V0  (Dấu hiệu: yesterday, last week, ago, in 2020)',
      prereqs: ['G1-01'],
      unlocks_aptis: ['Speaking P4 (kể kỷ niệm W–W–W–F–R–L)', 'Core M1-G02', 'Listening P1–P2'],
      vn_pitfall: 'Quên đổi động từ sang V2 khi kể chuyện quá khứ hoặc chia nhầm Hiện tại hoàn thành dù đã có "yesterday / in 2020" (bẫy Core M1-G02!).',
      reference_list: {
        title: '4 Nhóm Âm Vần Dễ Nhớ (60 Bất quy tắc Vàng thay vì học 360 từ)',
        groups: [
          '1. A–A–A (Giữ nguyên): cut, put, set, cost, hit, let, hurt, read (/red/), shut, spread',
          '2. A–B–B (V2 = V3): buy-bought, bring-brought, catch-caught, teach-taught, think-thought, feel-felt, keep-kept, leave-left, meet-met, send-sent, spend-spent, build-built, find-found, have-had, hear-heard, hold-held, lose-lost, make-made, pay-paid, say-said, sell-sold, tell-told, sit-sat, stand-stood, win-won, understand-understood',
          '3. i–a–u / 3 dạng khác nhau: begin-began-begun, drink-drank-drunk, ring-rang-rung, sing-sang-sung, swim-swam-swum; break-broke-broken, choose-chose-chosen, speak-spoke-spoken, steal-stole-stolen, wake-woke-woken, write-wrote-written, drive-drove-driven, ride-rode-ridden, rise-rose-risen',
          '4. Cặp hay gặp nhất Aptis: be-was/were-been, do-did-done, go-went-gone, come-came-come, eat-ate-eaten, fall-fell-fallen, forget-forgot-forgotten, get-got-got, give-gave-given, grow-grew-grown, know-knew-known, run-ran-run, see-saw-seen, show-showed-shown, take-took-taken, wear-wore-worn'
        ]
      },
      examples: [
        { en: 'I saw my former English teacher at the central library yesterday afternoon.', vi: 'Tôi đã gặp giáo viên tiếng Anh cũ ở thư viện trung tâm chiều qua. (Core M1-G02)' },
        { en: 'Last month, our team won first prize in the community project.', vi: 'Tháng trước, đội chúng tôi đã giành giải nhất trong dự án cộng đồng.' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G02): "I ___ my former English teacher at the central library yesterday afternoon."',
          options: [
            'have seen',
            'saw',
            'was seeing'
          ],
          answer: 1,
          explain_vi: 'Có mốc thời gian quá khứ xác định "yesterday afternoon" → bắt buộc dùng Quá khứ đơn "saw", không dùng Hiện tại hoàn thành.'
        },
        {
          q: 'Chọn câu kể chuyện Speaking P4 đúng dạng bất quy tắc:',
          options: [
            'We spended two hours waiting and feeled exhausted.',
            'We spent two hours waiting and felt exhausted.',
            'We spend two hours waiting and felt exhausted.'
          ],
          answer: 1,
          explain_vi: 'Quá khứ của "spend" là "spent" và của "feel" là "felt" (không thêm -ed).'
        }
      ]
    },
    {
      id: 'G1-04',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'QK Tiếp diễn & when/while',
      title_vi: 'Quá khứ tiếp diễn & Cặp When / While',
      formula: 'Hành động nền đang diễn ra (was/were + V-ing)  ←  Hành động ngắn cắt ngang (when + V2)',
      prereqs: ['G1-03'],
      unlocks_aptis: ['Core M2-G01', 'Speaking P4 (dựng bối cảnh mở đầu chuyện)'],
      vn_pitfall: 'Dùng Quá khứ đơn cho cả 2 hành động nên không phân biệt được hành động đang diễn ra dở dang lúc sự cố ập tới.',
      examples: [
        { en: 'While the technician was repairing the projector, the power suddenly went out.', vi: 'Trong lúc kỹ thuật viên đang sửa máy chiếu, điện bỗng tắt phụt. (Core M2-G01)' },
        { en: 'I was walking home when it started to pour with rain.', vi: 'Tôi đang đi bộ về nhà thì trời bắt đầu đổ mưa rào.' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G01): "While the technician ___ the projector in Lecture Hall B, the power suddenly went out."',
          options: [
            'repaired',
            'was repairing',
            'had repaired'
          ],
          answer: 1,
          explain_vi: 'Sau "While" diễn tả hành động nền đang diễn ra liên tục tại thời điểm sự cố "went out" cắt ngang → dùng Quá khứ tiếp diễn "was repairing".'
        },
        {
          q: 'Chọn câu miêu tả bối cảnh đúng:',
          options: [
            'They were having dinner when the doorbell rang.',
            'They had dinner when the doorbell was ringing.',
            'They were having dinner while the doorbell rang.'
          ],
          answer: 0,
          explain_vi: '"were having dinner" là hành động nền đang diễn ra, "when the doorbell rang" là sự việc ngắn xen vào.'
        }
      ]
    },
    {
      id: 'G1-05',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'will vs be going to',
      title_vi: 'Tương lai: will vs be going to (& Pres. Cont.)',
      formula: 'will + V0 (quyết định tức thì / hứa / dự đoán)  |  am/is/are going to + V0 (dự định trước / có dấu hiệu rõ)',
      prereqs: ['G1-01'],
      unlocks_aptis: ['Writing P3–P4 (đề xuất kế hoạch CLB)', 'Listening P1–P2 (bẫy đổi kế hoạch)'],
      vn_pitfall: 'Dùng "will" cho mọi tình huống tương lai, kể cả kế hoạch đã sắp xếp từ trước hoặc dấu hiệu hiển nhiên trước mắt.',
      examples: [
        { en: 'Look at those dark clouds! It is going to rain soon.', vi: 'Nhìn mấy đám mây đen kìa! Trời sắp mưa rồi. (dấu hiệu rõ)' },
        { en: 'Wait a second — I will help you carry those heavy boxes.', vi: 'Đợi chút nhé — tôi sẽ giúp bạn bê mấy thùng nặng đó. (quyết định ngay lúc nói)' }
      ],
      checks: [
        {
          q: 'Bạn thấy bạn mình làm rơi tập tài liệu và quyết định giúp ngay lập tức. Bạn nói:',
          options: [
            'I am going to pick them up for you.',
            'Hold on, I\'ll pick them up for you.',
            'I pick them up for you tomorrow.'
          ],
          answer: 1,
          explain_vi: 'Quyết định nảy ra ngay tại thời điểm nói luôn dùng "will / \'ll + V0".'
        },
        {
          q: 'Bạn đã mua vé và lên kế hoạch từ tuần trước để đi Đà Nẵng cuối tuần này:',
          options: [
            'I\'m going to fly to Da Nang this Saturday.',
            'I think I will fly to Da Nang maybe.',
            'I flying to Da Nang this Saturday.'
          ],
          answer: 0,
          explain_vi: 'Dự định/kế hoạch đã quyết định từ trước (có vé) dùng "be going to + V0" (hoặc Hiện tại tiếp diễn "I am flying...").'
        }
      ]
    },
    {
      id: 'G1-06',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'Hiện tại hoàn thành',
      title_vi: 'Hiện tại hoàn thành (since / for / ever / yet)',
      formula: 'S + have/has + V3  (bắt đầu từ QK kéo tới NAY: since + mốc / for + khoảng / so far / already / yet)',
      prereqs: ['G1-03'],
      unlocks_aptis: ['Core M1-G01 & M2-G02', 'Speaking P2–P4 (chia sẻ kinh nghiệm)', 'Reading P1–P2'],
      vn_pitfall: 'Nhầm Hiện tại tiếp diễn cho việc kéo dài từ quá khứ tới nay (*We are living here since 2020 — Core G01!) hoặc dùng nhầm since với khoảng thời gian (*since 3 years).',
      examples: [
        { en: 'We have lived in this neighbourhood since 2020, and we still love it.', vi: 'Chúng tôi đã sống ở khu này từ năm 2020 và vẫn rất thích nơi đây. (Core G01)' },
        { en: 'She has completed three chapters of the revision guide so far this week.', vi: 'Tuần này cô ấy đã học xong ba chương của tài liệu ôn tập tính đến lúc này. (Core M2-G02)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G01): "We ___ in this neighbourhood since 2020, and we still love the quiet streets."',
          options: [
            'are living',
            'have lived',
            'lived'
          ],
          answer: 1,
          explain_vi: 'Có "since 2020" kéo dài đến hiện tại ("still love") → bắt buộc dùng Hiện tại hoàn thành "have lived".'
        },
        {
          q: 'Core Mock 2 (M2-G02): "She ___ three chapters of the revision guide so far this week."',
          options: [
            'completed',
            'has completed',
            'was completing'
          ],
          answer: 1,
          explain_vi: '"so far this week" (tính tới bây giờ trong tuần chưa kết thúc) là tín hiệu chuẩn của Hiện tại hoàn thành "has completed".'
        }
      ]
    },
    {
      id: 'G1-07',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'Mạo từ a/an/the/Ø',
      title_vi: 'Mạo từ Thực chiến (a / an / the / Ø)',
      formula: 'by bus / play football (Ø) · nhạc cụ / duy nhất / đã rõ / nước số nhiều (the) · đếm được số ít lần đầu (a/an)',
      prereqs: ['G0-06'],
      unlocks_aptis: ['Core M1-G19, M2-G17, M3-G20', 'Writing P1–P4 (tránh lỗi rơi mạo từ)', 'Reading P2'],
      vn_pitfall: 'Thêm "the" vào phương tiện sau "by" (*by the bus — Core G19!), quên "the" trước nhạc cụ (*play violin — M2-G17) và trước quốc gia số nhiều (*in Netherlands — M3-G20).',
      examples: [
        { en: 'Most commuters prefer travelling to work by bus.', vi: 'Phần lớn người đi làm thích đi làm bằng xe buýt. (Core G19)' },
        { en: 'My sister began learning to play the violin at seven.', vi: 'Em gái tôi bắt đầu học chơi vĩ cầm năm lên bảy. (Core M2-G17)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G19): "Most commuters in my hometown prefer travelling to work ___ bus."',
          options: [
            'by',
            'by the',
            'in the'
          ],
          answer: 0,
          explain_vi: 'Phương tiện đi lại sau "by" KHÔNG dùng mạo từ: "by bus / by train / by car".'
        },
        {
          q: 'Core Mock 3 (M3-G20): "Linh hopes to conduct field research in ___ Netherlands."',
          options: [
            'Ø (không điền)',
            'a',
            'the'
          ],
          answer: 2,
          explain_vi: 'Tên quốc gia dạng số nhiều hoặc có cụm từ cấu tạo như "the Netherlands", "the UK", "the USA" bắt buộc dùng "the".'
        }
      ]
    },
    {
      id: 'G1-08',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'in/on/at & 8 V cấm giới từ',
      title_vi: 'Giới từ in/on/at & 8 Ngoại động từ Cấm Giới từ',
      formula: 'at (giờ/điểm) · on (ngày/bề mặt) · in (tháng/năm/không gian kín)  |  8 V đi thẳng Tân ngữ: discuss/enter/emphasise...',
      prereqs: ['G0-02', 'G0-06'],
      unlocks_aptis: ['Core M1-G21, M2-G19, M3-G22', 'Listening P1 (nghe giờ/địa điểm)', 'Writing P4'],
      vn_pitfall: 'Dịch "thảo luận về" → *discuss about, "bước vào" → *enter into, "nhấn mạnh vào" → *emphasise on (xuất hiện trong CẢ 3 đề Core Mock!).',
      reference_list: {
        title: '8 Ngoại động từ Trực tiếp (Tuyệt đối CẤM thêm giới từ phía sau)',
        items: [
          '1. discuss + vấn đề (KHÔNG discuss about)',
          '2. enter + căn phòng/kỳ thi (KHÔNG enter into)',
          '3. emphasise + tầm quan trọng (KHÔNG emphasise on)',
          '4. marry + ai đó (KHÔNG marry with)',
          '5. mention + điều gì (KHÔNG mention about)',
          '6. attend + cuộc họp/lớp (KHÔNG attend to/in)',
          '7. join + câu lạc bộ (KHÔNG join in với nghĩa gia nhập CLB)',
          '8. contact + ai đó (KHÔNG contact with)'
        ]
      },
      examples: [
        { en: 'We need to discuss the proposed changes to the fee.', vi: 'Chúng ta cần thảo luận những thay đổi đề xuất về mức phí. (Core G21)' },
        { en: 'The workshop starts at 9 a.m. on Monday in Room 204.', vi: 'Buổi hội thảo bắt đầu lúc 9 giờ sáng thứ Hai tại Phòng 204.' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G21): "During tomorrow\'s meeting, we need to ___ the proposed changes."',
          options: [
            'discuss about',
            'discuss',
            'discuss on'
          ],
          answer: 1,
          explain_vi: '"discuss" là ngoại động từ đi thẳng với tân ngữ ("discuss the changes"), tuyệt đối không thêm "about" hay "on".'
        },
        {
          q: 'Core Mock 2 (M2-G19): "When you ___ the examination room, please leave all devices in the lockers."',
          options: [
            'enter into',
            'enter',
            'enter to'
          ],
          answer: 1,
          explain_vi: '"enter" (bước vào không gian vật lý như phòng thi) đi thẳng với tân ngữ, không dùng "enter into".'
        }
      ]
    },
    {
      id: 'G1-09',
      tier: 1,
      cefr: 'A1-A2',
      short_label: 'So sánh & as...as',
      title_vi: 'So sánh Hơn, So sánh Nhất & as...as',
      formula: 'Ngắn: (far/much) + adj-er than / the adj-est  |  Dài: more/most + adj  |  Bằng/Kém: (not) as + adj + as',
      prereqs: ['G0-06'],
      unlocks_aptis: ['Speaking P3 (Khung so sánh 2 bức ảnh)', 'Core M2-G24'],
      vn_pitfall: 'Nhồi cả "more" và "-er" cùng lúc (*more faster), hoặc quên từ nhấn mạnh "far / much" trước so sánh hơn.',
      examples: [
        { en: 'The revised bus route is far faster than the previous one.', vi: 'Tuyến xe buýt mới nhanh hơn nhiều so với tuyến trước. (Core M2-G24)' },
        { en: 'Cycling is not as expensive as owning a motorbike.', vi: 'Đi xe đạp không tốn kém bằng việc sở hữu xe máy.' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G24): "The revised bus route is ___ than the previous one."',
          options: [
            'more faster',
            'far faster',
            'fastest'
          ],
          answer: 1,
          explain_vi: 'Không ghép "more + -er". Để nhấn mạnh mức độ hơn nhiều của tính từ ngắn "faster", dùng "far" hoặc "much": "far faster than".'
        },
        {
          q: 'Chọn câu so sánh 2 tranh Speaking P3 đúng chuẩn:',
          options: [
            'The countryside is much peacefuler than the city.',
            'The countryside is much more peaceful than the city.',
            'The countryside is more peaceful as the city.'
          ],
          answer: 1,
          explain_vi: '"peaceful" là tính từ 2 âm tiết dùng với "more peaceful than"; nhấn mạnh dùng "much more peaceful".'
        }
      ]
    },
    {
      id: 'G1-10',
      tier: 1,
      cefr: 'A1-A2',
      short_label: '12 Danh từ KĐĐ & Lượng từ',
      title_vi: '12 Danh từ Không đếm được & Lượng từ',
      formula: 'Không a/an, không -s, đi V(số ít)  |  Đếm được: many / (a) few  |  Không đếm được: much / (a) little',
      prereqs: ['G0-06'],
      unlocks_aptis: ['Core M1-G20, M2-G18, M2-G25, M3-G21', 'Writing P4 (tránh lỗi *advices, *informations)'],
      vn_pitfall: 'Đếm được hóa danh từ trừu tượng (*an advice, *new equipments, *many progress) và nhầm "little" (gần như không còn) với "a little" (có một chút).',
      reference_list: {
        title: '12 Danh từ Không Đếm Được Hay Bẫy Nhất Aptis (KHÔNG a/an, KHÔNG -s)',
        items: [
          'advice (lời khuyên) · information (thông tin) · equipment (thiết bị) · furniture (nội thất)',
          'progress (tiến bộ) · research (nghiên cứu) · traffic (giao thông) · luggage (hành lý)',
          'accommodation (chỗ ở) · news (tin tức — luôn chia V số ít!) · knowledge (kiến thức) · work (công việc)'
        ]
      },
      examples: [
        { en: 'My supervisor gave me some very useful advice.', vi: 'Người hướng dẫn đã cho tôi vài lời khuyên rất hữu ích. (Core G20)' },
        { en: 'There was very little time left after the reading section.', vi: 'Chỉ còn rất ít thời gian sau phần thi đọc. (Core M2-G25)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G20): "My supervisor gave me some very useful ___ on how to structure my formal email."',
          options: [
            'advices',
            'advice',
            'an advice'
          ],
          answer: 1,
          explain_vi: '"advice" là danh từ không đếm được: tuyệt đối không thêm "-s" và không dùng với "a/an" (muốn đếm dùng "a piece of advice").'
        },
        {
          q: 'Core Mock 2 (M2-G25): "There was very ___ time left after the reading section, so I checked quickly."',
          options: [
            'few',
            'little',
            'many'
          ],
          answer: 1,
          explain_vi: '"time" (thời gian) không đếm được nên loại "few/many"; kết hợp với "very ___" mang nghĩa quá ít ỏi → chọn "little".'
        }
      ]
    },

    // ---------------- TIER 2 (B1 · 10 nut) ----------------
    {
      id: 'G2-01',
      tier: 2,
      cefr: 'B1',
      short_label: 'HTHT TD · QKHT · used to',
      title_vi: 'HTHT Tiếp diễn / Quá khứ Hoàn thành / used to',
      formula: 'have been V-ing (kéo dài tới nay) · had + V3 (trước mốc QK) · used to V0 (thói quen cũ) ≠ be/get used to V-ing',
      prereqs: ['G1-06'],
      unlocks_aptis: ['Core M1-G03 & M1-G14', 'Speaking P4 (kể mạch chuyện có chiều sâu)'],
      vn_pitfall: 'Nhầm giữa "used to + V0" (đã từng làm) và "get/be used to + V-ing" (dần quen với việc gì — Core G14!).',
      examples: [
        { en: 'By the time the train arrived, passengers had been waiting for an hour.', vi: 'Lúc tàu đến, hành khách đã đứng đợi suốt gần một tiếng rồi. (Core G03)' },
        { en: 'It took Minh several weeks to get used to commuting in heavy traffic.', vi: 'Minh mất vài tuần mới quen được việc đi lại lúc kẹt xe. (Core G14)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G03): "By the time the train arrived, most passengers ___ for nearly an hour."',
          options: [
            'waited',
            'have waited',
            'had been waiting'
          ],
          answer: 2,
          explain_vi: '"By the time + Quá khứ đơn" đi với "for nearly an hour" nhấn mạnh quá trình kéo dài trước một mốc quá khứ → Quá khứ hoàn thành tiếp diễn "had been waiting".'
        },
        {
          q: 'Core Mock 1 (G14): "It took Minh several weeks to get used to ___ in heavy traffic."',
          options: [
            'commute',
            'commuting',
            'commuted'
          ],
          answer: 1,
          explain_vi: 'Cụm "be/get used to + V-ing/N" nghĩa là quen với việc gì ("to" ở đây là giới từ → "commuting").'
        }
      ]
    },
    {
      id: 'G2-02',
      tier: 2,
      cefr: 'B1',
      short_label: 'Bị động 6 thì + Modal',
      title_vi: 'Câu Bị động Cốt lõi (6 thì + Modal Passive)',
      formula: 'Chủ ngữ chịu tác động + be (chia theo thì: is/was/will be/are being/has been) + V3  |  Modal + be + V3',
      prereqs: ['G1-02', 'G1-03'],
      unlocks_aptis: ['Core M1-G04, M1-G05, M2-G04, M2-G05', 'Writing P4 Formal Email'],
      vn_pitfall: 'Tiếng Việt thường bỏ chữ "được/bị" khi chủ ngữ là vật (*The timetable published yesterday) khiến câu bị động biến thành chủ động sai hoàn toàn.',
      examples: [
        { en: 'All scholarship applications must be submitted before Friday.', vi: 'Tất cả hồ sơ học bổng phải được nộp trước thứ Sáu. (Core G05)' },
        { en: 'The autumn timetable was published on the portal two days ago.', vi: 'Thời khóa biểu mùa thu đã được đăng lên cổng thông tin 2 ngày trước. (Core M2-G04)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G05): "All scholarship applications must ___ to the admissions office before Friday."',
          options: [
            'submit',
            'be submitted',
            'have submitted'
          ],
          answer: 1,
          explain_vi: 'Chủ ngữ vật "applications" (hồ sơ) không tự nộp mà phải "được nộp" → sau Modal "must" dùng "be + V3" ("be submitted").'
        },
        {
          q: 'Core Mock 2 (M2-G05): "Several historic buildings in the town centre ___ at the moment."',
          options: [
            'are restoring',
            'are being restored',
            'have restored'
          ],
          answer: 1,
          explain_vi: 'Tòa nhà lịch sử "đang được trùng tu" ngay lúc này ("at the moment") → Bị động Hiện tại tiếp diễn "are being restored".'
        }
      ]
    },
    {
      id: 'G2-03',
      tier: 2,
      cefr: 'B1',
      short_label: 'Mệnh đề quan hệ',
      title_vi: 'Mệnh đề quan hệ (who / which / that / whose / where)',
      formula: 'who (người) · which (vật/cả câu sau dấu phẩy) · whose + N (sở hữu) · where (nơi chốn = in which)  |  Sau dấu phẩy CẤM "that"',
      prereqs: ['G0-04', 'G0-02'],
      unlocks_aptis: ['Core M1-G12, M1-G13, M2-G10, M2-G11', 'Writing P4 & Speaking P2–P4 (nối câu phức B1–B2)'],
      vn_pitfall: 'Dùng "that" sau dấu phẩy, dùng "who" thay cho "whose + N", hoặc lặp lại đại từ tân ngữ thừa (*the café where I met him there).',
      examples: [
        { en: 'The architect whose design won the award will give a lecture.', vi: 'Kiến trúc sư có thiết kế đoạt giải sẽ có bài thuyết trình. (Core G12)' },
        { en: 'The club cancelled the workshop, which disappointed many members.', vi: 'CLB đã hủy buổi workshop, điều này khiến nhiều thành viên thất vọng. (Core G13)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G12): "The architect ___ design won the national award will give a lecture."',
          options: [
            'who',
            'whose',
            'which'
          ],
          answer: 1,
          explain_vi: 'Sau chỗ trống là danh từ "design" thuộc sở hữu của "the architect" → dùng đại từ quan hệ sở hữu "whose".'
        },
        {
          q: 'Core Mock 1 (G13): "The club cancelled Saturday\'s workshop at short notice, ___ disappointed many regular members."',
          options: [
            'that',
            'what',
            'which'
          ],
          answer: 2,
          explain_vi: 'Đứng sau dấu phẩy để thay thế cho cả mệnh đề phía trước chỉ có thể dùng ", which" (cấm dùng "that" hay "what").'
        }
      ]
    },
    {
      id: 'G2-04',
      tier: 2,
      cefr: 'B1',
      short_label: 'Điều kiện 0–1–2 & Unless',
      title_vi: 'Câu điều kiện Loại 0–1–2 & Unless',
      formula: 'L0: If V1, V1 · L1: If/Unless + V1, will V0 · L2 (trái hiện tại): If V2/were, would/could V0',
      prereqs: ['G1-05'],
      unlocks_aptis: ['Core M1-G06 & M2-G06', 'Speaking P3–P4 & Writing P4 (nêu hệ quả đề xuất)'],
      vn_pitfall: 'Nhét "will" hoặc "would" vào trong mệnh đề "If" (*If I would have time...), hoặc dùng phủ định kép sau "Unless" (*Unless you don\'t study).',
      examples: [
        { en: 'If I had more free time during the week, I would join the club.', vi: 'Nếu trong tuần tôi có nhiều thời gian rảnh hơn, tôi đã tham gia CLB rồi. (Core G06)' },
        { en: 'Unless the coach arranges a match soon, the team will lose momentum.', vi: 'Trừ phi huấn luyện viên sớm sắp xếp trận đấu, đội sẽ mất đà. (Core M2-G06)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G06): "If I ___ more free time during the week, I would join the photography club."',
          options: [
            'have',
            'had',
            'would have'
          ],
          answer: 1,
          explain_vi: 'Câu điều kiện loại 2 (giả định trái hiện tại, vế chính "would join") chia Quá khứ đơn "had" trong vế If; không đặt "would" ở vế If.'
        },
        {
          q: 'Core Mock 2 (M2-G06): "Unless the coach ___ a replacement match soon, the team will lose momentum."',
          options: [
            'arranges',
            'doesn\'t arrange',
            'will arrange'
          ],
          answer: 0,
          explain_vi: '"Unless = If ... not" nên tự bản thân nó đã mang nghĩa phủ định — dùng động từ khẳng định thì Hiện tại đơn "arranges".'
        }
      ]
    },
    {
      id: 'G2-05',
      tier: 2,
      cefr: 'B1',
      short_label: 'Modals Nghĩa vụ & Suy đoán',
      title_vi: 'Modal Verbs: Nghĩa vụ & Suy đoán Hiện tại',
      formula: 'Nghĩa vụ: must / have to (bắt buộc) ≠ don\'t have to (không cần) ≠ mustn\'t (cấm)  |  Đoán: must / might / can\'t be',
      prereqs: ['G1-05'],
      unlocks_aptis: ['Core M1-G16, M2-G09', 'Speaking P2 (mục F đoán cảm xúc/bối cảnh)', 'Writing P4'],
      vn_pitfall: 'Nhầm "don\'t have to" (không cần thiết) với "mustn\'t" (bị cấm tuyệt đối), hoặc dùng "mustn\'t be" để đoán phủ định thay vì "can\'t be".',
      examples: [
        { en: 'You don\'t have to bring a printed ticket; a QR code is acceptable.', vi: 'Bạn không cần mang vé giấy; dùng mã QR hoàn toàn được chấp nhận. (Core M2-G09)' },
        { en: 'She looks very focused, so she might be preparing for an exam.', vi: 'Cô ấy trông rất tập trung, nên có lẽ đang ôn thi. (Speaking P2)' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G09): "You ___ bring a printed ticket; showing the QR code on your phone is acceptable."',
          options: [
            'mustn\'t',
            'don\'t have to',
            'couldn\'t'
          ],
          answer: 1,
          explain_vi: 'Mang vé giấy là "không cần thiết" (có mang cũng không sao) → "don\'t have to". Còn "mustn\'t" nghĩa là bị cấm.'
        },
        {
          q: 'Nhìn thấy đèn phòng tắt tối om lúc 11 giờ đêm, bạn đoán: "Chắc chắn họ không thể vẫn đang họp đâu":',
          options: [
            'They mustn\'t be having a meeting.',
            'They can\'t be having a meeting.',
            'They don\'t have to have a meeting.'
          ],
          answer: 1,
          explain_vi: 'Suy đoán phủ định chắc chắn ở hiện tại ("không thể nào") dùng "can\'t be", tuyệt đối không dùng "mustn\'t be".'
        }
      ]
    },
    {
      id: 'G2-06',
      tier: 2,
      cefr: 'B1',
      short_label: 'Verb Patterns toV/Ving/V0',
      title_vi: 'Verb Patterns (to V / V-ing / V0)',
      formula: 'Giới từ / enjoy / suggest / avoid / delay + V-ing  |  decide / hope / plan + to V  |  make / let / had better + V0',
      prereqs: ['G1-01', 'G1-08'],
      unlocks_aptis: ['TOP #1 Core Grammar (7+ câu trên 3 Mocks!)', 'Writing P4 (look forward to hearing from you)'],
      vn_pitfall: 'Dịch thẳng "đề nghị làm" → *suggest to do (sai!), "mong gặp" → *look forward to meet (quên "to" ở đây là giới từ!), "bắt làm" → *make students to work.',
      examples: [
        { en: 'I am looking forward to meeting my former classmates on Saturday.', vi: 'Tôi rất mong được gặp lại bạn cùng lớp vào thứ Bảy. (Core M2-G13)' },
        { en: 'The facilitator suggested dividing the task into three stages.', vi: 'Người hướng dẫn đề nghị chia nhiệm vụ thành ba bước. (Core M3-G25)' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G13): "I am really looking forward to ___ my former classmates at the reunion."',
          options: [
            'meet',
            'meeting',
            'met'
          ],
          answer: 1,
          explain_vi: 'Trong cụm "look forward to", "to" là giới từ nên động từ phía sau bắt buộc là V-ing ("meeting").'
        },
        {
          q: 'Core Mock 3 (M3-G25): "The workshop facilitator suggested ___ the complex case study into three stages."',
          options: [
            'to divide',
            'divide',
            'dividing'
          ],
          answer: 2,
          explain_vi: 'Sau "suggest" (khi không dùng mệnh đề that) luôn cộng trực tiếp V-ing ("suggested dividing"), không dùng "to divide".'
        }
      ]
    },
    {
      id: 'G2-07',
      tier: 2,
      cefr: 'B1',
      short_label: 'Câu tường thuật cơ bản',
      title_vi: 'Câu tường thuật cơ bản (Reported Speech)',
      formula: 'S + said / told O + (that) + S + V(lùi 1 thì)  |  asked O + if/whether/Wh- + S + V(KHÔNG đảo ngữ)',
      prereqs: ['G0-07', 'G1-03'],
      unlocks_aptis: ['Core M2-G22', 'Listening P3–P4 (người nói trích lời người khác)'],
      vn_pitfall: 'Giữ nguyên trật tự đảo ngữ trong câu hỏi tường thuật (*asked me where did I live / *asked me whether had I used).',
      examples: [
        { en: 'The librarian asked me whether I had used the catalogue before.', vi: 'Thủ thư hỏi tôi liệu tôi đã từng dùng danh mục tra cứu trước đó chưa. (Core M2-G22)' },
        { en: 'She told us that the club would open a new branch in May.', vi: 'Cô ấy nói với chúng tôi rằng CLB sẽ mở chi nhánh mới vào tháng Năm.' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G22): "The librarian asked me whether I ___ the reference catalogue before."',
          options: [
            'have used',
            'had used',
            'did use'
          ],
          answer: 1,
          explain_vi: 'Động từ tường thuật "asked" ở quá khứ + trải nghiệm "before" → lùi từ Hiện tại hoàn thành thành Quá khứ hoàn thành "had used", giữ trật tự S + V bình thường.'
        },
        {
          q: 'Chuyển câu hỏi trực tiếp "Where is the registration desk?" sang tường thuật:',
          options: [
            'He asked me where was the registration desk.',
            'He asked me where the registration desk was.',
            'He asked me where is it the registration desk.'
          ],
          answer: 1,
          explain_vi: 'Câu hỏi tường thuật trả động từ "was" về sau chủ ngữ ("where the registration desk was"), không đảo ngữ.'
        }
      ]
    },
    {
      id: 'G2-08',
      tier: 2,
      cefr: 'B1',
      short_label: 'Because/Of & Although/Despite',
      title_vi: 'Because / Because of & Although / Despite',
      formula: 'because / although / even though + MỆNH ĐỀ (S+V)  ≠  because of / due to / despite / in spite of + Cụm N / V-ing',
      prereqs: ['G0-02', 'G0-06'],
      unlocks_aptis: ['Core M1-G23, M2-G21', 'Reading P2 (Text Cohesion)', 'Speaking P1/P3 & Writing P3–P4'],
      vn_pitfall: 'Lỗi kép kiểu tiếng Việt (*Although it rained, but we went) và nhầm "Despite + S + V" thay vì "Despite + Cụm danh từ".',
      examples: [
        { en: 'Despite the heavy traffic this morning, all participants arrived on time.', vi: 'Mặc dù giao thông sáng nay ùn tắc, tất cả người tham dự đều đến đúng giờ. (Core G23)' },
        { en: 'The outdoor concert was cancelled because of the severe thunderstorm warning.', vi: 'Buổi hòa nhạc ngoài trời bị hủy vì cảnh báo giông bão nghiêm trọng. (Core M2-G21)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G23): "___ the heavy traffic this morning, all participants arrived before the briefing began."',
          options: [
            'Although',
            'Despite',
            'Even though'
          ],
          answer: 1,
          explain_vi: 'Sau chỗ trống là cụm danh từ "the heavy traffic" (không có động từ chính) → chọn giới từ nhượng bộ "Despite".'
        },
        {
          q: 'Chọn câu KHÔNG bị lỗi kép tiếng Việt:',
          options: [
            'Although the ticket was pricey, but the show was amazing.',
            'Although the ticket was pricey, the show was amazing.',
            'Despite the ticket was pricey, the show was amazing.'
          ],
          answer: 1,
          explain_vi: 'Đã dùng "Although" thì tuyệt đối KHÔNG thêm "but" ở mệnh đề sau; có "the ticket was pricey" (S+V) thì không dùng "Despite".'
        }
      ]
    },
    {
      id: 'G2-09',
      tier: 2,
      cefr: 'B1',
      short_label: 'Câu hỏi đuôi & Gián tiếp',
      title_vi: 'Câu hỏi đuôi (Question Tags) & Câu hỏi gián tiếp',
      formula: 'Hỏi đuôi: Mệnh đề (+) → đuôi (-) & ngược lại  |  Gián tiếp lịch sự: Could you tell me + Wh- + S + V?',
      prereqs: ['G0-07'],
      unlocks_aptis: ['Aptis Core nhóm câu Spoken / Register thật', 'Writing P4 Formal (hỏi thông tin lịch sự)'],
      vn_pitfall: 'Đảo ngữ ở vế sau câu hỏi lịch sự (*Could you tell me where is the room?) hoặc chia sai trợ động từ ở đuôi (*He finished, didn\'t he? vs *isn\'t it?).',
      examples: [
        { en: 'The library stays open until 9 p.m., doesn\'t it?', vi: 'Thư viện mở cửa tới 9 giờ tối, phải không?' },
        { en: 'Could you please let me know when the next course begins?', vi: 'Ông/bà vui lòng cho tôi biết khi nào khóa học tiếp theo bắt đầu được không?' }
      ],
      checks: [
        {
          q: 'Chọn phần hỏi đuôi đúng: "You haven\'t submitted the form yet, ___?"',
          options: [
            'do you',
            'have you',
            'haven\'t you'
          ],
          answer: 1,
          explain_vi: 'Vế trước là phủ định với "haven\'t", nên phần đuôi phải là khẳng định dùng đúng trợ động từ đó: "have you?".'
        },
        {
          q: 'Chọn câu hỏi lịch sự đúng cho email Formal Writing P4:',
          options: [
            'Could you tell me how much does the ticket cost?',
            'Could you tell me how much the ticket costs?',
            'Could you tell me how much costs the ticket?'
          ],
          answer: 1,
          explain_vi: 'Phần hỏi lịch sự đã nằm ở "Could you tell me", nên mệnh đề danh ngữ phía sau giữ trật tự S + V khẳng định: "the ticket costs".'
        }
      ]
    },
    {
      id: 'G2-10',
      tier: 2,
      cefr: 'B1',
      short_label: 'Hòa hợp Chủ–Vị nâng cao',
      title_vi: 'Hòa hợp Chủ–Vị nâng cao (SVA Traps)',
      formula: 'The number of N(s) + V(ít) ≠ A number of N(s) + V(nhiều)  |  Each/Every + V(ít)  |  Neither A nor B (theo B)  |  A, together with B (theo A)',
      prereqs: ['G1-10', 'G1-01'],
      unlocks_aptis: ['Core M1-G17, M1-G18, M2-G15, M2-G16, M3-G18, M3-G19 (6/75 câu Mocks!)'],
      vn_pitfall: 'Bị danh từ số nhiều đứng sát động từ đánh lừa (*Each of the microscopes ARE..., *The coach, with players, ARE...).',
      examples: [
        { en: 'The number of applicants for the winter session has increased.', vi: 'Số lượng ứng viên cho đợt thi mùa đông đã tăng lên. (Core G17)' },
        { en: 'The coach, together with twelve players, is travelling by train.', vi: 'Huấn luyện viên, cùng với 12 cầu thủ, sẽ đi tàu hỏa. (Core M3-G19)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G17): "The number of applicants for the winter exam session ___ increased sharply."',
          options: [
            'have',
            'has',
            'are'
          ],
          answer: 1,
          explain_vi: '"The number of + N số nhiều" mang nghĩa "con số" → luôn chia động từ số ít "has". (Ngược lại "A number of" = nhiều → chia số nhiều).'
        },
        {
          q: 'Core Mock 3 (M3-G19): "The coach, together with the twelve players, ___ travelling to Manchester tomorrow."',
          options: [
            'are',
            'is',
            'were'
          ],
          answer: 1,
          explain_vi: 'Cụm kẹp giữa 2 dấu phẩy "together with the twelve players" chỉ là thành phần phụ; chủ ngữ thật là "The coach" (số ít) → chia "is".'
        }
      ]
    },

    // ---------------- TIER 3 (B2 · 9 nut) ----------------
    {
      id: 'G3-01',
      tier: 3,
      cefr: 'B2',
      short_label: 'ĐK 3 · Mixed · Provided',
      title_vi: 'Điều kiện Loại 3, Hỗn hợp (Mixed) & Provided that',
      formula: 'L3 (trái QK): If had V3, would have V3  |  Mixed (QK → Nay): If had V3, would V0 (now)  |  Provided that + V1 (miễn là)',
      prereqs: ['G2-04', 'G2-01'],
      unlocks_aptis: ['Core M1-G07, M2-G07, M3-G07, M3-G08', 'Speaking P4 (bài học & tiếc nuối mục L)'],
      vn_pitfall: 'Thấy "If + had V3" liền máy móc chọn "would have V3" dù vế chính có chữ "right now / today" (Mixed Conditional M3-G07!).',
      examples: [
        { en: 'If Tuan had accepted the scholarship in 2024, he would be studying in Edinburgh right now.', vi: 'Nếu Tuấn nhận học bổng năm 2024 thì ngay lúc này anh ấy đang học ở Edinburgh rồi. (Core M3-G07)' },
        { en: 'Provided that you return the book on time, no fine will be charged.', vi: 'Miễn là bạn trả sách đúng hạn, sẽ không có tiền phạt nào bị tính. (Core M2-G07)' }
      ],
      checks: [
        {
          q: 'Core Mock 3 (M3-G07): "If Tuan had accepted the scholarship in 2024, he ___ studying in Edinburgh right now."',
          options: [
            'would have been',
            'would be',
            'will be'
          ],
          answer: 1,
          explain_vi: 'Điều kiện hỗn hợp (3+2): giả định trái quá khứ ("in 2024" → had accepted) nhưng kết quả ở hiện tại ("right now") → "would be".'
        },
        {
          q: 'Core Mock 1 (G07): "If you ___ me revise the speaking prompts yesterday, I could have felt more confident."',
          options: [
            'helped',
            'have helped',
            'had helped'
          ],
          answer: 2,
          explain_vi: 'Điều kiện loại 3 trái quá khứ hoàn toàn ("yesterday" + "could have felt") → vế If dùng Quá khứ hoàn thành "had helped".'
        }
      ]
    },
    {
      id: 'G3-02',
      tier: 3,
      cefr: 'B2',
      short_label: 'Past Modals (have V3)',
      title_vi: 'Past Modals (must / can\'t / might / should have V3)',
      formula: 'must have V3 (chắc hẳn đã) · can\'t have V3 (chắc chắn không thể đã) · should have V3 (đáng lẽ nên làm nhưng không làm)',
      prereqs: ['G2-05', 'G1-06'],
      unlocks_aptis: ['Core M2-G08', 'Speaking P2 & P4 (suy luận nguyên nhân & phản tư)'],
      vn_pitfall: 'Dùng "mustn\'t have V3" thay cho "can\'t have V3" khi suy đoán phủ định về quá khứ, hoặc nhầm nghĩa trách móc của "should have V3".',
      examples: [
        { en: 'David\'s umbrella is still by the door, so he can\'t have left the building yet.', vi: 'Cái ô của David vẫn ở cạnh cửa, nên anh ấy chắc chắn chưa thể rời tòa nhà được. (Core M2-G08)' },
        { en: 'I should have checked the train timetable earlier before leaving home.', vi: 'Đáng lẽ tôi nên kiểm tra lịch tàu sớm hơn trước khi ra khỏi nhà.' }
      ],
      checks: [
        {
          q: 'Core Mock 2 (M2-G08): "David\'s umbrella is still by the front door, so he ___ left the building yet."',
          options: [
            'mustn\'t have',
            'can\'t have',
            'shouldn\'t have'
          ],
          answer: 1,
          explain_vi: 'Suy luận logic phủ định chắc chắn về quá khứ ("ô còn đây → không thể đã rời đi") dùng "can\'t have + V3".'
        },
        {
          q: 'Chọn câu diễn tả sự hối tiếc "đáng lẽ mình nên mang theo áo khoác":',
          options: [
            'I must have brought a jacket.',
            'I should have brought a jacket.',
            'I would have brought a jacket.'
          ],
          answer: 1,
          explain_vi: '"should have + V3" diễn tả việc đáng lẽ nên làm trong quá khứ nhưng thực tế đã không làm.'
        }
      ]
    },
    {
      id: 'G3-03',
      tier: 3,
      cefr: 'B2',
      short_label: 'Đảo ngữ B2 (Not only/Hardly)',
      title_vi: 'Đảo ngữ B2 (Not only / Hardly / No sooner / Rarely)',
      formula: 'Từ phủ định/giới hạn đầu câu + Trợ động từ (did/have/had/should) + S + V  |  Hardly... when  |  No sooner... than',
      prereqs: ['G0-07', 'G2-01'],
      unlocks_aptis: ['Core M1-G08, M1-G09, M3-G01..M3-G04 (6/75 câu Mocks!)', 'Writing P4 Formal (1 câu nhấn mạnh B2)'],
      vn_pitfall: 'Đặt từ phủ định lên đầu câu nhưng quên đảo trợ động từ lên trước chủ ngữ (*Not only she finished), hoặc ghép nhầm cặp "Hardly... than" / "No sooner... when".',
      examples: [
        { en: 'Not only did she finish the presentation on time, but she also answered calmly.', vi: 'Cô ấy không chỉ hoàn thành bài thuyết trình đúng giờ mà còn trả lời rất bình tĩnh. (Core G08)' },
        { en: 'No sooner had the students entered the hall than the fire alarm rang.', vi: 'Sinh viên vừa mới bước vào giảng đường thì chuông báo cháy reo lên. (Core M3-G01)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G08): "Not only ___ the presentation on time, but she also answered every question calmly."',
          options: [
            'she finished',
            'did she finish',
            'she did finish'
          ],
          answer: 1,
          explain_vi: 'Khi "Not only" đứng đầu câu phải đảo trợ động từ "did" lên trước chủ ngữ "she", trả động từ chính về V0: "did she finish".'
        },
        {
          q: 'Core Mock 1 (G09): "Hardly ___ the museum doors when a sudden downpour started outside."',
          options: [
            'had we reached',
            'we had reached',
            'did we reached'
          ],
          answer: 0,
          explain_vi: 'Cặp đảo ngữ cố định: "Hardly + had + S + V3 + when + S + V2" → "had we reached".'
        }
      ]
    },
    {
      id: 'G3-04',
      tier: 3,
      cefr: 'B2',
      short_label: 'Phân từ & Rút gọn MĐQH',
      title_vi: 'Mệnh đề Phân từ & Rút gọn Quan hệ (V-ing / V3 / Having V3)',
      formula: 'Cùng chủ ngữ: Chủ động → V-ing · Bị động → V3/ed · Xong trước → Having + V3',
      prereqs: ['G2-02', 'G2-03'],
      unlocks_aptis: ['Core M3-G11, M3-G12', 'Reading P4 (đọc nhanh câu dài)', 'Writing P4 & Speaking P1/P2'],
      vn_pitfall: 'Nhầm chủ động vs bị động đầu câu (*Surprising by the applause — sai vì nghệ sĩ được/bị làm ngạc nhiên → Surprised!) hoặc lệch chủ ngữ giữa 2 vế.',
      examples: [
        { en: 'Surprised by the sudden applause, the young violinist paused briefly.', vi: 'Bất ngờ trước tràng pháo tay đột ngột, nghệ sĩ vĩ cầm trẻ dừng lại một chút. (Core M3-G11)' },
        { en: 'Having completed all preliminary experiments, the group drafted the report.', vi: 'Sau khi hoàn tất mọi thí nghiệm sơ bộ, nhóm bắt đầu soạn báo cáo. (Core M3-G12)' }
      ],
      checks: [
        {
          q: 'Core Mock 3 (M3-G11): "___ by the sudden applause, the young violinist paused briefly."',
          options: [
            'Surprising',
            'Surprised',
            'Having surprised'
          ],
          answer: 1,
          explain_vi: 'Nghệ sĩ "bị/được làm cho ngạc nhiên" bởi tiếng vỗ tay (có giới từ "by") → mang nghĩa bị động nên dùng Quá khứ phân từ "Surprised".'
        },
        {
          q: 'Core Mock 3 (M3-G12): "___ all the preliminary experiments, the research group began drafting the final report."',
          options: [
            'Completed',
            'Having completed',
            'To complete'
          ],
          answer: 1,
          explain_vi: 'Nhóm nghiên cứu chủ động hoàn thành thí nghiệm TRƯỚC khi viết báo cáo → dùng Phân từ hoàn thành "Having completed".'
        }
      ]
    },
    {
      id: 'G3-05',
      tier: 3,
      cefr: 'B2',
      short_label: 'Wish / Rather / Recommend V0',
      title_vi: 'Wish / Would rather / Recommend that + V0',
      formula: 'recommend/insist/essential that S + (be) V0  |  wish/would rather + S + V2 (hiện tại) / had V3 (quá khứ)',
      prereqs: ['G2-04', 'G2-07'],
      unlocks_aptis: ['Core M1-G10, M1-G11, M3-G05, M3-G06, M3-G09, M3-G10, M3-G16 (7/75 câu!)', 'Writing P4 Formal đề xuất CLB'],
      vn_pitfall: 'Chia "-s" hoặc "to V" sau "recommend that every candidate..." (*arrives / *to arrive — Core G10!), hoặc dùng thì hiện tại sau "would rather you...".',
      examples: [
        { en: 'The committee recommended that every candidate arrive 60 minutes early.', vi: 'Ủy ban khuyến nghị mỗi thí sinh có mặt sớm 60 phút. (Core G10)' },
        { en: 'I would rather you didn\'t use your mobile phone during the seminar.', vi: 'Tôi mong bạn không dùng điện thoại trong suốt buổi hội thảo. (Core M3-G16)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G10): "The committee recommended that every candidate ___ at the test centre 60 minutes early."',
          options: [
            'arriving',
            'arrive',
            'to arrive'
          ],
          answer: 1,
          explain_vi: 'Thể giả định (Subjunctive): sau "recommend/insist/suggest + that + S", động từ luôn để nguyên thể không "to" ("arrive"), bất kể chủ ngữ số ít.'
        },
        {
          q: 'Core Mock 1 (G11): "It is essential that the new policy ___ clearly to all club members."',
          options: [
            'be explained',
            'explaining',
            'will be explained'
          ],
          answer: 0,
          explain_vi: 'Bị động giả định: "It is essential/imperative that + S + (should) be + V3" → "be explained".'
        }
      ]
    },
    {
      id: 'G3-06',
      tier: 3,
      cefr: 'B2',
      short_label: 'Câu chẻ & So sánh kép',
      title_vi: 'Câu chẻ (It is/was... that) & So sánh kép (The more...)',
      formula: 'It is/was + [Thành phần nhấn mạnh] + that + ...  |  The + so sánh hơn + S + V, the + so sánh hơn + S + V',
      prereqs: ['G1-09', 'G2-03'],
      unlocks_aptis: ['Core M1-G25 & M3-G13', 'Speaking P3–P4 & Writing P4 (lập luận sắc nét)'],
      vn_pitfall: 'Quên "the" ở vế thứ hai của so sánh kép (*more confident thay vì *the more confident — Core G25!) hoặc dùng "the most" thay vì so sánh hơn.',
      examples: [
        { en: 'The more regularly you practise speaking, the more confident you will feel.', vi: 'Bạn càng luyện nói đều đặn, bạn sẽ càng cảm thấy tự tin hơn. (Core G25)' },
        { en: 'It was the lack of quiet study rooms that prompted students to petition.', vi: 'Chính việc thiếu phòng tự học yên tĩnh đã thúc đẩy sinh viên kiến nghị. (Core M3-G13)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G25): "The more regularly you practise speaking, ___ you will feel on exam day."',
          options: [
            'the more confident',
            'more confident',
            'the most confident'
          ],
          answer: 0,
          explain_vi: 'So sánh kép bắt buộc có "the + so sánh hơn" ở CẢ HAI vế → "the more confident".'
        },
        {
          q: 'Core Mock 3 (M3-G13): "___ the lack of quiet study rooms that prompted students to petition the library."',
          options: [
            'There was',
            'It was',
            'What was'
          ],
          answer: 1,
          explain_vi: 'Câu chẻ (Cleft Sentence) nhấn mạnh nguyên nhân luôn dùng cấu trúc "It is/was ... that ...".'
        }
      ]
    },
    {
      id: 'G3-07',
      tier: 3,
      cefr: 'B2',
      short_label: 'Bị động Nâng cao & Prep+Which',
      title_vi: 'Bị động Nâng cao & several of which',
      formula: 'is believed/reported + to V / to have been V3  |  N, several/most/none of + which (vật) / whom (người)',
      prereqs: ['G2-02', 'G2-03'],
      unlocks_aptis: ['Core M3-G14, M3-G15', 'Reading P4 (câu học thuật dài)'],
      vn_pitfall: 'Dùng "several of them" sau dấu phẩy khi không có liên từ "and" (*twelve essays, several of them examine... → sai Run-on Sentence!).',
      examples: [
        { en: 'The ancient manuscript is believed to have been written in the 13th century.', vi: 'Bản thảo cổ được cho là đã được viết vào thế kỷ 13. (Core M3-G14)' },
        { en: 'The anthology contains twelve essays, several of which examine urban architecture.', vi: 'Tuyển tập gồm 12 bài luận, vài bài trong số đó khảo sát kiến trúc đô thị. (Core M3-G15)' }
      ],
      checks: [
        {
          q: 'Core Mock 3 (M3-G15): "The anthology contains twelve essays, several of ___ examine urban architecture."',
          options: [
            'them',
            'that',
            'which'
          ],
          answer: 2,
          explain_vi: 'Sau dấu phẩy để nối 2 mệnh đề phải dùng đại từ quan hệ "which" ("several of which"); không dùng "them" hay "that" sau giới từ "of".'
        },
        {
          q: 'Core Mock 3 (M3-G14): "The ancient manuscript is believed ___ by monks in the thirteenth century."',
          options: [
            'to write',
            'to have been written',
            'that it wrote'
          ],
          answer: 1,
          explain_vi: 'Bị động tường thuật cho sự việc xảy ra trước hiện tại ("in the thirteenth century") dùng "to have been + V3".'
        }
      ]
    },
    {
      id: 'G3-08',
      tier: 3,
      cefr: 'B2',
      short_label: 'Linking & Register Writing',
      title_vi: 'Linking Devices & Register Formal ↔ Informal Writing',
      formula: 'Informal (40–50w): Hi Nam, / Best, / So, / But  ↔  Formal (120–150w): Dear Sir/Madam → Yours faithfully | Therefore / Furthermore / Notwithstanding',
      prereqs: ['G2-08'],
      unlocks_aptis: ['Core M3-G24', 'Writing P4 (khung đối xứng 4 slot chuẩn B2–C1)', 'Reading P2'],
      vn_pitfall: 'Lẫn văn phong trong Writing P4 (mở "Dear Sir or Madam" nhưng kết "Yours sincerely" — BT437!) hoặc viết câu cụt toàn "and/but".',
      examples: [
        { en: 'Notwithstanding the committee\'s reservations, the pilot programme received approval.', vi: 'Bất chấp những dè dặt của ủy ban, chương trình thí điểm vẫn được thông qua. (Core M3-G24)' },
        { en: 'Therefore, I would strongly recommend that a student discount be introduced.', vi: 'Do đó, tôi tha thiết đề xuất áp dụng mức giảm giá cho sinh viên. (Writing P4 Formal)' }
      ],
      checks: [
        {
          q: 'Core Mock 3 (M3-G24): "___ the committee\'s reservations, the pilot programme received unanimous approval."',
          options: [
            'Although',
            'Whereas',
            'Notwithstanding'
          ],
          answer: 2,
          explain_vi: 'Sau chỗ trống là cụm danh từ ("the committee\'s reservations") → dùng giới từ nhượng bộ trang trọng "Notwithstanding" (= Despite).'
        },
        {
          q: 'BT437 Writing P4: Nếu mở email Formal bằng "Dear Sir or Madam,", lời kết nào ĐÚNG chuẩn?',
          options: [
            'Yours sincerely,',
            'Yours faithfully,',
            'Best wishes,'
          ],
          answer: 1,
          explain_vi: 'Quy tắc vàng Writing P4: Không biết tên ("Dear Sir or Madam") → "Yours faithfully"; Biết tên ("Dear Mr Smith") → "Yours sincerely".'
        }
      ]
    },
    {
      id: 'G3-09',
      tier: 3,
      cefr: 'B2',
      short_label: 'Adj+Prep & Chiến thuật 30s',
      title_vi: 'Adj + Preposition Cố Định & Chiến Thuật Core 30s',
      formula: 'eligible for · responsible for · consistent with · keen on · aware of · proficient in  |  Chiến thuật 30s: Quét cấu trúc → Lọc SVA/Thì → Bẫy Prep',
      prereqs: ['G1-08', 'G2-10'],
      unlocks_aptis: ['Core M1-G22, M2-G20, M3-G23', 'Toàn bộ 25 câu Core Grammar (~30s/câu)'],
      vn_pitfall: 'Đoán bừa giới từ theo nghĩa tiếng Việt ("phù hợp với" → *eligible with thay vì "eligible for"!) hoặc mất quá 60s cho 1 câu Core.',
      reference_list: {
        title: 'Chiến thuật 30 giây Core Grammar & Cụm Adj + Prep Tần suất cao',
        items: [
          'Bước 1 (5s): Nhìn 3 đáp án trước để nhận dạng dạng câu (Thì? Bị động? Verb Pattern? SVA? Giới từ?).',
          'Bước 2 (15s): Khoanh vùng từ khóa quyết định ngay trước/sau chỗ trống (dấu phẩy, mốc thời gian, "by", "that").',
          'Bước 3 (10s): Loại ngay đáp án sai hình thái/bẫy dịch Việt–Anh; nếu bí quá 30s, chọn phương án sạch nhất và đi tiếp!',
          'Cụm hay thi: eligible FOR (đủ ĐK), responsible FOR (chịu trách nhiệm), consistent WITH (nhất quán với), proficient IN (thành thạo), keen ON, aware OF.'
        ]
      },
      examples: [
        { en: 'Students with a valid ID card are eligible for a 50% discount.', vi: 'Sinh viên có thẻ hợp lệ đủ điều kiện được giảm giá 50%. (Core G22)' },
        { en: 'The revised syllabus is designed to be consistent with CEFR benchmarks.', vi: 'Giáo trình mới được thiết kế để nhất quán hoàn toàn với chuẩn CEFR. (Core M3-G23)' }
      ],
      checks: [
        {
          q: 'Core Mock 1 (G22): "Students who hold a valid university ID card are eligible ___ a 50% discount."',
          options: [
            'with',
            'to',
            'for'
          ],
          answer: 2,
          explain_vi: 'Cụm tính từ cố định: "be eligible for sth" (đủ điều kiện hưởng cái gì).'
        },
        {
          q: 'Core Mock 3 (M3-G23): "The revised syllabus is designed to be fully consistent ___ international CEFR benchmarks."',
          options: [
            'to',
            'with',
            'for'
          ],
          answer: 1,
          explain_vi: 'Cụm tính từ cố định: "be consistent with sth" (nhất quán/phù hợp với).'
        }
      ]
    }
  ];

  // =========================================================================
  // 2. 10 THU KHONG CAN HOC SOM GIAI DOAN MAT GOC (ANTI-OVERLOAD SKIP LIST)
  // =========================================================================
  var skipList = [
    {
      id: 'SK-01',
      title_vi: 'Không học cùng lúc cả 12 thì trong tháng đầu',
      why_skip_vi: '6 thì cốt lõi (Tầng 1) chiếm hơn 85% giao tiếp và bài thi. Nhồi Future Perfect Continuous sớm gây rối trí.',
      focus_instead_vi: 'Nắm chắc 6 Thì Gốc trước; ở B2 chỉ cần nhớ dấu hiệu "By + mốc tương lai" cho nhóm thì hiếm.'
    },
    {
      id: 'SK-02',
      title_vi: 'Không học vẹt bảng 360 động từ bất quy tắc theo A–Z',
      why_skip_vi: 'Hơn 250 từ trong bảng dài hầu như không xuất hiện trong đề Aptis B2 hay giao tiếp hiện đại.',
      focus_instead_vi: 'Chỉ học 60 động từ bất quy tắc vàng chia theo 4 nhóm âm vần ở nút G1-03.'
    },
    {
      id: 'SK-03',
      title_vi: 'Không học hàng chục Phrasal Verbs rời theo 1 động từ gốc',
      why_skip_vi: 'Nhồi 30 cụm của "get/put/take" cùng lúc gây giao thoa ký ức, dễ lẫn nghĩa khi làm bài.',
      focus_instead_vi: 'Học Phrasal Verbs theo ngữ cảnh từng chủ đề từ vựng B1–B2 (trong Tab Sơ đồ Từ vựng).'
    },
    {
      id: 'SK-04',
      title_vi: 'Không luyện viết Đảo ngữ C2 cổ điển / văn chương',
      why_skip_vi: 'Các mẫu như "Little did he know", "Were I to...", "So + adj + be + S" cực hiếm khi cần viết trong Aptis.',
      focus_instead_vi: 'Chỉ học 4 mẫu đảo ngữ B2 ở G3-03: Not only, Hardly...when, No sooner...than, Seldom/Rarely.'
    },
    {
      id: 'SK-05',
      title_vi: 'Không học Bị động của các thì Hoàn thành Tiếp diễn & TLTD',
      why_skip_vi: 'Dạng "has been being done" hay "will be being done" hầu như không dùng trong tiếng Anh thực tế lẫn đề Aptis.',
      focus_instead_vi: 'Chỉ thành thạo 6 thì bị động cơ bản + Modal Passive (must/should be V3) ở G2-02.'
    },
    {
      id: 'SK-06',
      title_vi: 'Không học thuật ngữ ngữ pháp hàn lâm phức tạp',
      why_skip_vi: 'Thuật ngữ như "ergative verbs", "cataphora", "pseudo-cleft" làm người mất gốc sợ hãi mà không tăng điểm.',
      focus_instead_vi: 'Quy mọi quy tắc về câu hỏi 3 giây (Decision Stepper) và khung màu Shape-Code.'
    },
    {
      id: 'SK-07',
      title_vi: 'Không học Bàng thái cách cổ (Archaic Subjunctive)',
      why_skip_vi: 'Những câu kiểu "Be that as it may" hay "Suffice it to say" không phải chuẩn viết email Aptis.',
      focus_instead_vi: 'Chỉ thuộc 1 mẫu duy nhất: "recommend / suggest / essential + that + S + (be) V0" (G3-05).'
    },
    {
      id: 'SK-08',
      title_vi: 'Không học vẹt 15 ngoại lệ đổi trạng từ trong Câu tường thuật',
      why_skip_vi: 'Học thuộc "hither → thither" hay các ngoại lệ rườm rà tốn thời gian không cần thiết.',
      focus_instead_vi: 'Chỉ nhớ 3 bước: lùi 1 thì + đổi đại từ + giữ trật tự khẳng định S + V ở câu hỏi (G2-07).'
    },
    {
      id: 'SK-09',
      title_vi: 'Không học thuộc quy tắc 9 tính từ OSASCOMP đầy đủ',
      why_skip_vi: 'Thực tế Speaking/Writing B2 hiếm khi ghép quá 2 tính từ đứng trước một danh từ.',
      focus_instead_vi: 'Chỉ nhớ 1 luật: Quan điểm (Opinion) đứng trước Sự thật (Fact), ví dụ "a lovely small café".'
    },
    {
      id: 'SK-10',
      title_vi: 'Không nhồi 50 liên từ học thuật IELTS Task 2 hiếm gặp',
      why_skip_vi: 'Từ quá nặng như "heretofore", "inasmuch as", "vis-à-vis" dễ làm email CLB mất tự nhiên.',
      focus_instead_vi: 'Thành thạo 8–10 liên từ B2 sạch đẹp: However, Therefore, Whereas, Despite, In addition (G3-08).'
    }
  ];

  // =========================================================================
  // 3. LƯỚI 12 THÌ 2D (3 x 4) + 6 THÌ GỐC + 3 CONTRAST LENSES
  // =========================================================================
  var tenseGrid = {
    axes: {
      time: [
        { id: 'past', label_vi: 'QUÁ KHỨ (PAST)' },
        { id: 'present', label_vi: 'HIỆN TẠI (NOW)' },
        { id: 'future', label_vi: 'TƯƠNG LAI (FUTURE)' }
      ],
      aspect: [
        { id: 'simple', label_vi: '1. Đơn (Simple)', desc_vi: 'Chấm sự kiện / Thói quen' },
        { id: 'continuous', label_vi: '2. Tiếp diễn (Cont.)', desc_vi: 'Đang diễn ra tại mốc' },
        { id: 'perfect', label_vi: '3. Hoàn thành (Perf.)', desc_vi: 'Cầu nối trước → tới mốc' },
        { id: 'perfect_continuous', label_vi: '4. HT Tiếp diễn (P.Cont.)', desc_vi: 'Độ dài liên tục tới mốc' }
      ]
    },
    cells: [
      {
        id: 'past_simple',
        time: 'past',
        aspect: 'simple',
        core6: true,
        tier: 1,
        nodeId: 'G1-03',
        name_en: 'Past Simple',
        name_vi: 'Quá khứ đơn',
        formula: 'S + V2 / V-ed  (did + V0)',
        signals: ['yesterday', 'last week', '... ago', 'in 2020'],
        example_en: 'I saw my former teacher at the library yesterday.',
        example_vi: 'Tôi đã gặp giáo viên cũ ở thư viện hôm qua.',
        vn_tip: 'Sự việc đã chấm dứt hẳn trong quá khứ có mốc thời gian.',
        timelineSvgMeta: { anchorX: 25, startX: 25, endX: 25, glyph: 'dot', label: 'Chấm dứt hẳn ở QK' }
      },
      {
        id: 'present_simple',
        time: 'present',
        aspect: 'simple',
        core6: true,
        tier: 1,
        nodeId: 'G1-01',
        name_en: 'Present Simple',
        name_vi: 'Hiện tại đơn',
        formula: 'S + V0 / V-s/-es  (do/does)',
        signals: ['every day', 'usually', 'always', 'often'],
        example_en: 'The museum opens at 9 a.m. every day.',
        example_vi: 'Bảo tàng mở cửa lúc 9 giờ sáng mỗi ngày.',
        vn_tip: 'Thói quen lặp lại, sự thật chung, lịch trình cố định.',
        timelineSvgMeta: { anchorX: 50, startX: 25, endX: 75, glyph: 'multi_dot', label: 'Lặp lại QK · Nay · TL' }
      },
      {
        id: 'future_simple',
        time: 'future',
        aspect: 'simple',
        core6: true,
        tier: 1,
        nodeId: 'G1-05',
        name_en: 'Future Simple / Going to',
        name_vi: 'Tương lai (will / going to)',
        formula: 'S + will V0  |  am/is/are going to V0',
        signals: ['tomorrow', 'next week', 'soon', 'in 2027'],
        example_en: 'I am going to join the photography club next month.',
        example_vi: 'Tôi dự định tham gia câu lạc bộ nhiếp ảnh tháng tới.',
        vn_tip: 'will = quyết định tức thì/dự đoán; going to = kế hoạch/dấu hiệu.',
        timelineSvgMeta: { anchorX: 78, startX: 50, endX: 78, glyph: 'arrow_dot', label: 'Sẽ xảy ra sau Hiện tại' }
      },
      {
        id: 'past_continuous',
        time: 'past',
        aspect: 'continuous',
        core6: true,
        tier: 1,
        nodeId: 'G1-04',
        name_en: 'Past Continuous',
        name_vi: 'Quá khứ tiếp diễn',
        formula: 'S + was/were + V-ing',
        signals: ['while', 'when + V2', 'at 8 p.m. yesterday'],
        example_en: 'While he was repairing the projector, the power went out.',
        example_vi: 'Trong lúc anh ấy đang sửa máy chiếu, điện bỗng mất.',
        vn_tip: 'Hành động nền đang kéo dài thì bị sự việc khác cắt ngang.',
        timelineSvgMeta: { anchorX: 25, startX: 14, endX: 36, glyph: 'wave', label: 'Đang diễn ra tại mốc QK' }
      },
      {
        id: 'present_continuous',
        time: 'present',
        aspect: 'continuous',
        core6: true,
        tier: 1,
        nodeId: 'G1-02',
        name_en: 'Present Continuous',
        name_vi: 'Hiện tại tiếp diễn',
        formula: 'S + am/is/are + V-ing',
        signals: ['now', 'at the moment', 'in the photo', 'currently'],
        example_en: 'Two colleagues are discussing a report in the café.',
        example_vi: 'Hai đồng nghiệp đang thảo luận một báo cáo trong quán.',
        vn_tip: 'Đang diễn ra ngay lúc nói hoặc trong bức tranh (tránh State Verbs).',
        timelineSvgMeta: { anchorX: 50, startX: 38, endX: 62, glyph: 'wave', label: 'Đang diễn ra quanh NOW' }
      },
      {
        id: 'future_continuous',
        time: 'future',
        aspect: 'continuous',
        core6: false,
        tier: 3,
        nodeId: 'G1-05',
        name_en: 'Future Continuous',
        name_vi: 'Tương lai tiếp diễn',
        formula: 'S + will be + V-ing',
        signals: ['at this time tomorrow', 'at 9 a.m. next Monday'],
        example_en: 'At this time tomorrow, we will be flying to London.',
        example_vi: 'Vào giờ này ngày mai, chúng tôi sẽ đang bay tới London.',
        vn_tip: 'Ít ưu tiên ở A0–B1; chỉ nhận diện đang làm gì ở 1 giờ cụ thể tương lai.',
        timelineSvgMeta: { anchorX: 78, startX: 67, endX: 89, glyph: 'wave', label: 'Đang diễn ra tại mốc TL' }
      },
      {
        id: 'past_perfect',
        time: 'past',
        aspect: 'perfect',
        core6: false,
        tier: 2,
        nodeId: 'G2-01',
        name_en: 'Past Perfect',
        name_vi: 'Quá khứ hoàn thành',
        formula: 'S + had + V3',
        signals: ['before + V2', 'by the time + V2', 'already (trong QK)'],
        example_en: 'Before the meeting started, she had prepared all handouts.',
        example_vi: 'Trước khi cuộc họp bắt đầu, cô ấy đã chuẩn bị xong hết tài liệu.',
        vn_tip: 'Xảy ra TRƯỚC một hành động quá khứ đơn khác ("quá khứ của quá khứ").',
        timelineSvgMeta: { anchorX: 33, startX: 12, endX: 33, glyph: 'arc', label: 'Hoàn tất trước mốc QK' }
      },
      {
        id: 'present_perfect',
        time: 'present',
        aspect: 'perfect',
        core6: true,
        tier: 1,
        nodeId: 'G1-06',
        name_en: 'Present Perfect',
        name_vi: 'Hiện tại hoàn thành',
        formula: 'S + have/has + V3',
        signals: ['since', 'for', 'already', 'yet', 'so far', 'ever/never'],
        example_en: 'We have lived in this neighbourhood since 2020.',
        example_vi: 'Chúng tôi đã sống ở khu phố này từ năm 2020.',
        vn_tip: 'Cầu nối từ Quá khứ kéo kết quả/kinh nghiệm chạm tới Hiện tại.',
        timelineSvgMeta: { anchorX: 50, startX: 20, endX: 50, glyph: 'arc', label: 'Từ quá khứ kéo tới NOW' }
      },
      {
        id: 'future_perfect',
        time: 'future',
        aspect: 'perfect',
        core6: false,
        tier: 3,
        nodeId: 'G2-01',
        name_en: 'Future Perfect',
        name_vi: 'Tương lai hoàn thành',
        formula: 'S + will have + V3',
        signals: ['by next month', 'by 2028', 'by the end of'],
        example_en: 'By next Friday, we will have finished all mock tests.',
        example_vi: 'Trước thứ Sáu tới, chúng tôi sẽ đã hoàn thành mọi bài thi thử.',
        vn_tip: 'Chỉ nhận diện nhanh qua tín hiệu "By + mốc tương lai".',
        timelineSvgMeta: { anchorX: 84, startX: 55, endX: 84, glyph: 'arc', label: 'Hoàn tất trước mốc TL' }
      },
      {
        id: 'past_perfect_continuous',
        time: 'past',
        aspect: 'perfect_continuous',
        core6: false,
        tier: 2,
        nodeId: 'G2-01',
        name_en: 'Past Perfect Continuous',
        name_vi: 'Quá khứ HT tiếp diễn',
        formula: 'S + had been + V-ing',
        signals: ['by the time + V2 ... for + khoảng'],
        example_en: 'By the time the train arrived, they had been waiting for an hour.',
        example_vi: 'Lúc tàu tới, họ đã đứng đợi suốt một tiếng đồng hồ.',
        vn_tip: 'Nhấn mạnh độ dài liên tục kéo tới một mốc quá khứ (Core G03!).',
        timelineSvgMeta: { anchorX: 33, startX: 10, endX: 33, glyph: 'wave_arc', label: 'Liên tục cho tới mốc QK' }
      },
      {
        id: 'present_perfect_continuous',
        time: 'present',
        aspect: 'perfect_continuous',
        core6: false,
        tier: 2,
        nodeId: 'G2-01',
        name_en: 'Present Perfect Continuous',
        name_vi: 'HTHT tiếp diễn',
        formula: 'S + have/has been + V-ing',
        signals: ['for 2 hours', 'all morning', 'since 8 a.m.'],
        example_en: 'I have been studying English for two hours without a break.',
        example_vi: 'Tôi đã học tiếng Anh liên tục suốt hai tiếng không nghỉ.',
        vn_tip: 'Nhấn mạnh sự liên tục chưa dứt hoặc dấu hiệu mệt/kết quả còn nóng.',
        timelineSvgMeta: { anchorX: 50, startX: 20, endX: 50, glyph: 'wave_arc', label: 'Liên tục từ QK tới NOW' }
      },
      {
        id: 'future_perfect_continuous',
        time: 'future',
        aspect: 'perfect_continuous',
        core6: false,
        tier: 3,
        nodeId: 'G2-01',
        name_en: 'Future Perfect Continuous',
        name_vi: 'TLHT tiếp diễn',
        formula: 'S + will have been + V-ing',
        signals: ['by next September ... for 10 years'],
        example_en: 'By next September, the university will have been operating this lab for ten years.',
        example_vi: 'Tính tới tháng 9 tới, trường sẽ đã vận hành phòng lab này được 10 năm. (M2-G03)',
        vn_tip: 'Gặp cặp "By + mốc TL ... for + khoảng thời gian" → chọn ngay thì này.',
        timelineSvgMeta: { anchorX: 84, startX: 50, endX: 84, glyph: 'wave_arc', label: 'Liên tục tới mốc TL' }
      }
    ],
    contrastLenses: [
      {
        id: 'contrast_past_vs_pres_perf',
        title_vi: 'Past Simple vs Present Perfect',
        nodeIds: ['G1-03', 'G1-06'],
        left: {
          name: 'Past Simple (V2)',
          formula: 'S + V2 / V-ed',
          when_vi: 'Sự việc ĐÃ ĐÓNG LẠI ở quá khứ, không còn liên quan trực tiếp đến hiện tại.',
          example_en: 'I lived in Hanoi for five years (from 2015 to 2020).',
          example_vi: 'Tôi từng sống ở Hà Nội 5 năm (nay đã chuyển đi chỗ khác).',
          meta: { startX: 16, endX: 34, glyph: 'dot_closed' }
        },
        right: {
          name: 'Present Perfect (have/has V3)',
          formula: 'S + have/has + V3',
          when_vi: 'Sự việc MỞ TỪ QUÁ KHỨ KÉO TỚI HIỆN TẠI hoặc kết quả còn ở đây.',
          example_en: 'I have lived in Hanoi for five years (and I still live here).',
          example_vi: 'Tôi đã sống ở Hà Nội được 5 năm rồi (và hiện nay vẫn đang ở).',
          meta: { startX: 22, endX: 50, glyph: 'arc_now' }
        },
        key_diff_vi: 'Nếu câu có mốc chết như "yesterday, last year, in 2020" → BẮT BUỘC Past Simple. Nếu có "since, for (vẫn còn), so far, already, yet" → Present Perfect.'
      },
      {
        id: 'contrast_pres_simple_vs_cont',
        title_vi: 'Present Simple vs Present Continuous',
        nodeIds: ['G1-01', 'G1-02'],
        left: {
          name: 'Present Simple (V1 / V-s)',
          formula: 'S + V0 / V-s/-es',
          when_vi: 'Thói quen lặp đi lặp lại hằng ngày, sự thật bền vững, hoặc động từ trạng thái (know, prefer).',
          example_en: 'She works in a bank and prefers quiet evenings.',
          example_vi: 'Cô ấy làm việc ở ngân hàng (lâu dài) và thích buổi tối yên tĩnh.',
          meta: { startX: 25, endX: 75, glyph: 'multi_dot' }
        },
        right: {
          name: 'Present Continuous (am/is/are V-ing)',
          formula: 'S + am/is/are + V-ing',
          when_vi: 'Đang diễn ra NGAY LÚC NÓI, trong bức tranh, hoặc tình huống tạm thời tuần/tháng này.',
          example_en: 'This week, she is working from home while the office is renovated.',
          example_vi: 'Tuần này cô ấy đang làm việc tại nhà (tạm thời) trong lúc văn phòng sửa chữa.',
          meta: { startX: 40, endX: 60, glyph: 'wave' }
        },
        key_diff_vi: 'Lâu dài / thói quen → Simple. Tạm thời / đang diễn ra trước mắt → Continuous (cẩn thận không thêm -ing vào State Verbs!).'
      },
      {
        id: 'contrast_will_vs_going_to',
        title_vi: 'Will vs Be going to',
        nodeIds: ['G1-05'],
        left: {
          name: 'will + V0',
          formula: 'S + will + V0',
          when_vi: 'Quyết định NẢY RA NGAY LÚC NÓI (chưa tính trước), lời hứa, hoặc dự đoán theo cảm nghĩ ("I think...").',
          example_en: 'Oh, the printer is out of paper! I\'ll get a new pack right now.',
          example_vi: 'Ồ máy in hết giấy rồi! Để tôi đi lấy xấp mới ngay nhé. (vừa mới biết)',
          meta: { startX: 50, endX: 72, glyph: 'instant_arrow' }
        },
        right: {
          name: 'be going to + V0',
          formula: 'S + am/is/are going to + V0',
          when_vi: 'Dự định ĐÃ LÊN KẾ HOẠCH TỪ TRƯỚC hoặc có DẤU HIỆU RÕ RÀNG trước mắt.',
          example_en: 'We are going to launch a free workshop next month as planned.',
          example_vi: 'Chúng tôi dự định mở buổi hội thảo miễn phí vào tháng tới như kế hoạch.',
          meta: { startX: 35, endX: 82, glyph: 'planned_arrow' }
        },
        key_diff_vi: 'Chưa chuẩn bị (nảy ra tức thì / lời hứa) → will. Đã lên kế hoạch từ trước hoặc thấy bằng chứng rõ → be going to.'
      }
    ]
  };

  // =========================================================================
  // 4. 5 CHUỖI SENTENCE ALCHEMY & BẢNG GHÉP EPI (A1 -> B2)
  // =========================================================================
  var alchemyChains = [
    {
      id: 'alc_sp1_are',
      title_vi: '1. Speaking P1 (Khung A–R–E): Sở thích & Thói quen',
      aptis_frame: 'Speaking Part 1 · 30s/câu · A–R–E (§259)',
      target_tab: 'speaking',
      summary_vi: 'Nâng cấp từ câu 3 từ ("I like music") thành câu B2 tự nhiên có lý do & ví dụ trong 30 giây.',
      levels: [
        {
          cefr: 'A1',
          label_vi: 'Khung S–V–O cơ bản (3 từ)',
          en: 'I like music.',
          vi: 'Tôi thích âm nhạc.',
          added_part: 'I like music.',
          added_vi: 'Bắt đầu với đúng 1 Chủ ngữ + 1 Động từ chính + 1 Tân ngữ (G0-02).',
          nodeIds: ['G0-02', 'G1-01']
        },
        {
          cefr: 'A2',
          label_vi: '+ V-ing cụ thể & Trạng ngữ thời gian',
          en: 'I really enjoy listening to acoustic music in the evening.',
          vi: 'Tôi rất thích nghe nhạc acoustic vào buổi tối.',
          added_part: 'really enjoy listening to acoustic ... in the evening',
          added_vi: 'Đổi "like" thành "really enjoy + V-ing" (G2-06) và thêm loại nhạc + thời điểm cụ thể (G0-06, G1-08).',
          nodeIds: ['G0-06', 'G1-08', 'G2-06']
        },
        {
          cefr: 'B1',
          label_vi: '+ Lý do (Reason) & Ví dụ thực tế (A–R–E)',
          en: 'I really enjoy listening to acoustic music in the evening because it helps me unwind after a busy day.',
          vi: 'Tôi rất thích nghe nhạc acoustic vào buổi tối vì nó giúp tôi thư giãn sau một ngày bận rộn.',
          added_part: 'because it helps me unwind after a busy day',
          added_vi: 'Lấp trọn chữ R (Reason) bằng mệnh đề "because" (G2-08) kèm động từ "help + O + V0".',
          nodeIds: ['G2-08']
        },
        {
          cefr: 'B2',
          label_vi: '+ Cụm phân từ mở đầu & MĐQH (, which)',
          en: 'Having worked long hours in front of a screen, I really enjoy listening to acoustic music in the evening, which helps me unwind and sleep much better.',
          vi: 'Sau nhiều giờ làm việc trước màn hình, tôi rất thích nghe nhạc acoustic vào buổi tối, điều này giúp tôi thư giãn và ngủ ngon hơn hẳn.',
          added_part: 'Having worked long hours in front of a screen, ... , which helps me unwind and sleep much better',
          added_vi: 'Thêm Phân từ hoàn thành "Having worked..." (G3-04) và mệnh đề quan hệ nối cả câu ", which" (G2-03).',
          nodeIds: ['G3-04', 'G2-03']
        }
      ],
      // 3 x 3 x 3 = 27 câu đúng 100%
      slots: [
        {
          colTitle_vi: '1. Answer (Mở ý A1–B1)',
          role: 'S',
          items: [
            { id: 's1', en: 'In my free time, I really enjoy reading short novels', vi: 'Lúc rảnh tôi rất thích đọc tiểu thuyết ngắn', cue: 'In free time, enjoy reading...' },
            { id: 's2', en: 'At weekends, I usually spend an hour cycling around the park', vi: 'Cuối tuần tôi thường đạp xe quanh công viên 1 tiếng', cue: 'At weekends, spend hour cycling...' },
            { id: 's3', en: 'After work, I love listening to calm podcasts', vi: 'Sau giờ làm tôi thích nghe podcast nhẹ nhàng', cue: 'After work, love listening podcasts' }
          ]
        },
        {
          colTitle_vi: '2. Reason (Lý do với because)',
          role: 'CONJ',
          items: [
            { id: 'r1', en: 'because it helps me clear my mind after a stressful day,', vi: 'vì nó giúp tôi giải tỏa đầu óc sau ngày căng thẳng,', cue: 'because -> clear mind / stressful' },
            { id: 'r2', en: 'as it allows me to stay active without spending too much money,', vi: 'vì nó giúp tôi năng động mà không tốn quá nhiều tiền,', cue: 'as -> stay active / low cost' },
            { id: 'r3', en: 'since this simple habit boosts my energy and concentration,', vi: 'bởi thói quen đơn giản này tăng năng lượng và sự tập trung,', cue: 'since -> boosts energy' }
          ]
        },
        {
          colTitle_vi: '3. Example / Extension (, which)',
          role: 'ADJ',
          items: [
            { id: 'e1', en: 'which is a great way for me to recharge for the next morning.', vi: 'điều này là cách tuyệt vời để tôi nạp lại năng lượng cho sáng hôm sau.', cue: ', which -> recharge / next morning' },
            { id: 'e2', en: 'especially when I can share that relaxing moment with close friends.', vi: 'nhất là khi tôi có thể chia sẻ khoảnh khắc thư giãn đó cùng bạn thân.', cue: 'especially -> share / close friends' },
            { id: 'e3', en: 'and I have kept doing this almost every week for two years.', vi: 'và tôi đã duy trì thói quen này gần như mỗi tuần suốt 2 năm qua.', cue: 'and -> kept doing / 2 years' }
          ]
        }
      ]
    },
    {
      id: 'alc_sp2_ppabf',
      title_vi: '2. Speaking P2 (Khung P–P–A–B–F): Tả tranh & Suy đoán',
      aptis_frame: 'Speaking Part 2 · 45s · Khung 5 điểm P–P–A–B–F (§259)',
      target_tab: 'speaking',
      summary_vi: 'Ghép 5 yếu tố Vị trí · Người · Hành động · Bối cảnh · Cảm xúc/Suy đoán mà không bí chữ.',
      levels: [
        {
          cefr: 'A1',
          label_vi: 'Câu đơn nhận diện người & vật',
          en: 'A woman reads a book.',
          vi: 'Một người phụ nữ đọc một cuốn sách.',
          added_part: 'A woman reads a book.',
          added_vi: 'Xác định nhân vật chính và hành động cơ bản.',
          nodeIds: ['G0-02', 'G0-06']
        },
        {
          cefr: 'A2',
          label_vi: '+ There is + V-ing + Vị trí trong ảnh',
          en: 'In the photo, there is a young woman reading a book in a cosy café.',
          vi: 'Trong bức ảnh có một phụ nữ trẻ đang đọc sách trong một quán cà phê ấm cúng.',
          added_part: 'In the photo, there is ... reading ... in a cosy café',
          added_vi: 'Áp dụng "there is" (G0-05), rút gọn "reading" (G1-02) và giới từ nơi chốn (G1-08).',
          nodeIds: ['G0-05', 'G1-02', 'G1-08']
        },
        {
          cefr: 'B1',
          label_vi: '+ MĐQH + Suy đoán hiện tại (might be)',
          en: 'In the foreground, there is a young woman who is absorbed in a thick book, so she might be preparing for an important exam.',
          vi: 'Ở tiền cảnh có một phụ nữ trẻ đang chăm chú đọc cuốn sách dày, nên có thể cô ấy đang ôn thi.',
          added_part: 'who is absorbed in ... so she might be preparing for an important exam',
          added_vi: 'Nâng lên mệnh đề quan hệ "who is..." (G2-03) và suy đoán "might be V-ing" (G2-05).',
          nodeIds: ['G2-03', 'G2-05']
        },
        {
          cefr: 'B2',
          label_vi: '+ Cụm phân từ + Suy đoán chắc chắn (must be)',
          en: 'Sitting quietly by a sunlit window in a cosy café, a young woman is deeply absorbed in her textbook, which suggests she must be preparing for a demanding exam.',
          vi: 'Ngồi lặng lẽ bên khung cửa đầy nắng trong quán cà phê ấm áp, một cô gái trẻ đang say sưa với giáo trình, cho thấy hẳn cô ấy đang chuẩn bị cho kỳ thi căng thẳng.',
          added_part: 'Sitting quietly by a sunlit window ... which suggests she must be',
          added_vi: 'Mở đầu bằng cụm phân từ chủ động "Sitting quietly..." (G3-04) + suy đoán cao độ "must be" (G2-05).',
          nodeIds: ['G3-04', 'G2-05', 'G2-03']
        }
      ],
      slots: [
        {
          colTitle_vi: '1. Position + Person (Vị trí & Người)',
          role: 'S',
          items: [
            { id: 'p1', en: 'In the foreground of the photo, there is a young student', vi: 'Ở tiền cảnh bức ảnh, có một sinh viên trẻ', cue: 'In foreground -> young student' },
            { id: 'p2', en: 'In the centre of the picture, there are two office colleagues', vi: 'Ở chính giữa ảnh, có hai đồng nghiệp văn phòng', cue: 'In centre -> two colleagues' },
            { id: 'p3', en: 'On the right side of the frame, there is an elderly man', vi: 'Ở bên phải khung hình, có một bác lớn tuổi', cue: 'On right -> elderly man' }
          ]
        },
        {
          colTitle_vi: '2. Action + Background (Đang làm gì ở đâu)',
          role: 'V',
          items: [
            { id: 'a1', en: 'wearing casual clothes and looking carefully at a laptop screen in a bright café,', vi: 'mặc đồ thường ngày và nhìn chăm chú vào màn hình laptop trong quán sáng sủa,', cue: 'wearing casual / looking laptop / café' },
            { id: 'a2', en: 'discussing some printed notes together around a tidy wooden table,', vi: 'đang cùng nhau thảo luận mấy tờ ghi chú quanh chiếc bàn gỗ gọn gàng,', cue: 'discussing notes / wooden table' },
            { id: 'a3', en: 'smiling warmly while holding a notebook outdoors in a sunny park,', vi: 'đang mỉm cười thân thiện khi cầm sổ tay ngoài công viên đầy nắng,', cue: 'smiling / holding notebook / park' }
          ]
        },
        {
          colTitle_vi: '3. Feeling / Guess (Cảm xúc & Suy đoán)',
          role: 'ADJ',
          items: [
            { id: 'f1', en: 'so they seem completely relaxed and might be working on a creative project.', vi: 'nên trông hoàn toàn thư thái và có lẽ đang làm một dự án sáng tạo.', cue: 'seem relaxed / might be...' },
            { id: 'f2', en: 'which suggests it must be a productive weekend afternoon for everyone.', vi: 'điều này cho thấy hẳn đó là một buổi chiều cuối tuần hiệu quả.', cue: 'which suggests -> must be...' },
            { id: 'f3', en: 'and the peaceful atmosphere makes the scene feel very welcoming.', vi: 'và bầu không khí yên bình khiến khung cảnh trở nên thật gần gũi.', cue: 'peaceful atmosphere -> welcoming' }
          ]
        }
      ]
    },
    {
      id: 'alc_sp3_compare',
      title_vi: '3. Speaking P3 (Compare & O–R–E–R): So sánh 2 tranh & Chọn phía',
      aptis_frame: 'Speaking Part 3 · 45s · So sánh trực tiếp + Chọn 1 phía (§259)',
      target_tab: 'speaking',
      summary_vi: 'Tránh tả rời từng tranh; gộp vào 1 câu đối chiếu bằng whereas/more...than/the more..., the more....',
      levels: [
        {
          cefr: 'A1',
          label_vi: '2 câu đơn tách rời',
          en: 'The city is noisy. The countryside is quiet.',
          vi: 'Thành phố thì ồn ào. Nông thôn thì yên tĩnh.',
          added_part: 'The city is noisy. The countryside is quiet.',
          added_vi: 'Câu đơn đủ To Be + Tính từ (G0-03).',
          nodeIds: ['G0-03']
        },
        {
          cefr: 'A2',
          label_vi: '+ So sánh hơn (much noisier than)',
          en: 'The city is much noisier than the countryside, which is much quieter.',
          vi: 'Thành phố ồn ào hơn nhiều so với vùng nông thôn vốn yên tĩnh hơn hẳn.',
          added_part: 'much noisier than ... which is much quieter',
          added_vi: 'Nối 2 ý bằng so sánh hơn nhấn mạnh "much noisier than" (G1-09).',
          nodeIds: ['G1-09']
        },
        {
          cefr: 'B1',
          label_vi: '+ Nhượng bộ (Although) & Điều kiện',
          en: 'Although the city offers more job opportunities, living in the countryside is far more peaceful if you want to reduce stress.',
          vi: 'Dù thành phố đem lại nhiều cơ hội việc làm hơn, sống ở nông thôn yên bình hơn nhiều nếu bạn muốn giảm căng thẳng.',
          added_part: 'Although ... offers more ... if you want to reduce stress',
          added_vi: 'Ghép cặp đối lập "Although" (G2-08) và câu điều kiện loại 1/0 (G2-04).',
          nodeIds: ['G2-08', 'G2-04']
        },
        {
          cefr: 'B2',
          label_vi: '+ Liên từ tương phản Whereas & So sánh kép',
          en: 'Whereas bustling cities provide convenient services, the quieter the environment is, the easier it becomes to maintain a healthy work-life balance.',
          vi: 'Trong khi các thành phố nhộn nhịp cung cấp dịch vụ tiện lợi, môi trường càng yên tĩnh thì việc giữ cân bằng công việc–cuộc sống càng trở nên dễ dàng hơn.',
          added_part: 'Whereas ... the quieter the environment is, the easier it becomes',
          added_vi: 'Dùng liên từ đối chiếu B2 "Whereas" (G3-08) + So sánh kép "The quieter..., the easier..." (G3-06).',
          nodeIds: ['G3-08', 'G3-06']
        }
      ],
      slots: [
        {
          colTitle_vi: '1. Điểm giống chung (Both photos...)',
          role: 'S',
          items: [
            { id: 'c1', en: 'Both pictures illustrate popular leisure activities', vi: 'Cả hai bức ảnh đều minh họa những hoạt động giải trí phổ biến', cue: 'Both illustrate leisure...' },
            { id: 'c2', en: 'While both scenes show ways to travel or relax,', vi: 'Trong khi cả hai cảnh đều cho thấy cách di chuyển hoặc thư giãn,', cue: 'While both show...' },
            { id: 'c3', en: 'At first glance, both photos highlight everyday lifestyles', vi: 'Thoạt nhìn, cả hai ảnh đều làm nổi bật lối sống thường ngày', cue: 'Both highlight lifestyles' }
          ]
        },
        {
          colTitle_vi: '2. Đối chiếu trực tiếp (whereas / unlike)',
          role: 'CONJ',
          items: [
            { id: 'd1', en: 'that keep people active, whereas the first option is far more affordable for students', vi: 'giúp mọi người năng động, trong khi lựa chọn đầu hợp túi tiền sinh viên hơn nhiều', cue: 'whereas 1st -> more affordable' },
            { id: 'd2', en: 'yet the outdoor setting appears much healthier than staying indoors all day', vi: 'nhưng bối cảnh ngoài trời trông lành mạnh hơn nhiều so với ở trong nhà cả ngày', cue: 'yet outdoor -> healthier than' },
            { id: 'd3', en: 'although the second activity requires stronger teamwork and careful planning', vi: 'dù hoạt động thứ hai đòi hỏi tinh thần đồng đội và sự chuẩn bị kỹ hơn', cue: 'although 2nd -> teamwork' }
          ]
        },
        {
          colTitle_vi: '3. Chốt 1 phía (O–R–E–R)',
          role: 'ADV',
          items: [
            { id: 'o1', en: '; therefore, I would definitely choose the first option to save both time and energy.', vi: '; do đó tôi chắc chắn sẽ chọn phương án đầu để tiết kiệm cả thời gian lẫn sức lực.', cue: '; therefore -> choose 1st' },
            { id: 'o2', en: '; personally, I prefer the second choice because it helps build lasting friendships.', vi: '; cá nhân tôi thích lựa chọn thứ hai hơn vì nó giúp xây dựng tình bạn bền chặt.', cue: '; personally -> prefer 2nd' },
            { id: 'o3', en: '; overall, the first setting suits beginners much better in the long run.', vi: '; nhìn chung khung cảnh đầu tiên phù hợp với người mới bắt đầu hơn về lâu dài.', cue: '; overall -> suits beginners' }
          ]
        }
      ]
    },
    {
      id: 'alc_sp4_wwwfrl',
      title_vi: '4. Speaking P4 (Khung W–W–W–F–R–L): Kể kỷ niệm & Bài học',
      aptis_frame: 'Speaking Part 4 · 2 phút · W–W–W–F–R–L (§259)',
      target_tab: 'speaking',
      summary_vi: 'Chuyển mượt từ Quá khứ đơn sang Quá khứ hoàn thành, Câu điều kiện 3 và Bài học phản tư.',
      levels: [
        {
          cefr: 'A1',
          label_vi: 'Câu kể đơn Quá khứ',
          en: 'Last year I waited for a late train.',
          vi: 'Năm ngoái tôi đã đợi một chuyến tàu bị trễ.',
          added_part: 'Last year I waited for a late train.',
          added_vi: 'Xác định mốc thời gian + sự kiện quá khứ (G1-03).',
          nodeIds: ['G1-03']
        },
        {
          cefr: 'A2',
          label_vi: '+ Bối cảnh QK Tiếp diễn & Cảm xúc',
          en: 'Last autumn, I was travelling to visit my cousin when the train was delayed for two hours, so I felt really frustrated.',
          vi: 'Mùa thu năm ngoái, tôi đang đi thăm em họ thì tàu bị hoãn 2 tiếng, nên tôi cảm thấy rất bực bội.',
          added_part: 'was travelling ... when the train was delayed ... felt really frustrated',
          added_vi: 'Dựng bối cảnh bằng "was travelling" (G1-04), bị động "was delayed" (G2-02) và tính từ -ed chỉ cảm xúc.',
          nodeIds: ['G1-04', 'G2-02']
        },
        {
          cefr: 'B1',
          label_vi: '+ Quá khứ Hoàn thành & Bài học (Lesson)',
          en: 'Last autumn, I had already bought a non-refundable ticket when the train was delayed for two hours; initially I felt frustrated, yet that wait taught me to stay calm.',
          vi: 'Mùa thu năm ngoái, tôi đã lỡ mua vé không hoàn tiền trước khi tàu bị hoãn 2 tiếng; ban đầu tôi rất bực, nhưng sự chờ đợi đó đã dạy tôi cách giữ bình tĩnh.',
          added_part: 'had already bought ... taught me to stay calm',
          added_vi: 'Dùng "had already bought" (G2-01) cho việc trước đó + liên từ tương phản "yet" (G2-08).',
          nodeIds: ['G2-01', 'G2-08']
        },
        {
          cefr: 'B2',
          label_vi: '+ Đảo ngữ nhẹ / Điều kiện 3 phản tư (mục L)',
          en: 'Had I known about the weather alert earlier, I would have taken an earlier coach; nevertheless, looking back, that unexpected delay taught me how valuable patience can be.',
          vi: 'Giá như tôi biết trước cảnh báo thời tiết, tôi đã bắt chuyến xe sớm hơn rồi; dẫu vậy, nhìn lại thì sự trì hoãn bất ngờ đó đã dạy tôi sự kiên nhẫn quý giá nhường nào.',
          added_part: 'Had I known ... I would have taken ...; nevertheless, looking back',
          added_vi: 'Chốt bài học (L) bằng Điều kiện loại 3 (G3-01) và chuyển ý trang trọng "nevertheless".',
          nodeIds: ['G3-01', 'G3-03', 'G3-08']
        }
      ],
      slots: [
        {
          colTitle_vi: '1. W1+W2 (Khi nào, ở đâu, với ai)',
          role: 'ADV',
          items: [
            { id: 'w1', en: 'About six months ago, I was visiting a historic museum with my best friend', vi: 'Khoảng 6 tháng trước, tôi đang đi thăm một bảo tàng lịch sử với bạn thân', cue: '6 months ago -> museum / best friend' },
            { id: 'w2', en: 'Last November, I was volunteering at a local community centre', vi: 'Tháng 11 năm ngoái, tôi đang làm tình nguyện tại trung tâm cộng đồng', cue: 'Last Nov -> volunteering / community centre' },
            { id: 'w3', en: 'Two years ago, I was waiting at a busy station before an interview', vi: 'Hai năm trước, tôi đang đợi ở ga đông đúc trước một buổi phỏng vấn', cue: '2 years ago -> station / interview' }
          ]
        },
        {
          colTitle_vi: '2. W3+F (Chuyện xảy ra & Cảm xúc)',
          role: 'V',
          items: [
            { id: 'x1', en: 'when an unexpected rainstorm broke out, which made us feel anxious at first,', vi: 'thì một cơn mưa giông bất ngờ ập xuống, khiến chúng tôi lúc đầu khá lo lắng,', cue: 'rainstorm -> anxious at first' },
            { id: 'x2', en: 'when I received a message saying I had won a small scholarship, and I felt overjoyed,', vi: 'thì tôi nhận tin báo mình vừa giành học bổng nhỏ, và tôi vui sướng vỡ òa,', cue: 'message won scholarship -> overjoyed' },
            { id: 'x3', en: 'when we realised the main event had been postponed, leaving everyone slightly disappointed,', vi: 'thì chúng tôi nhận ra sự kiện chính đã bị hoãn, khiến ai nấy hơi thất vọng,', cue: 'event postponed -> disappointed' }
          ]
        },
        {
          colTitle_vi: '3. R+L (Vì sao nhớ mãi & Bài học)',
          role: 'ADJ',
          items: [
            { id: 'l1', en: 'but looking back, that unforgettable experience taught me to always prepare a backup plan.', vi: 'nhưng nhìn lại, trải nghiệm khó quên ấy đã dạy tôi luôn phải chuẩn bị kế hoạch dự phòng.', cue: 'looking back -> backup plan' },
            { id: 'l2', en: 'and that moment remains memorable because it proved that consistent effort really pays off.', vi: 'và khoảnh khắc đó mãi đáng nhớ vì nó chứng minh nỗ lực bền bỉ luôn được đền đáp.', cue: 'memorable -> consistent effort' },
            { id: 'l3', en: 'so even today, whenever I face a sudden problem, I remind myself to stay calm and flexible.', vi: 'nên tới tận hôm nay, mỗi khi gặp sự cố đột xuất, tôi luôn nhắc mình bình tĩnh và linh hoạt.', cue: 'even today -> calm & flexible' }
          ]
        }
      ]
    },
    {
      id: 'alc_wr4_club',
      title_vi: '5. Writing P3/P4 (Club Email): Phản hồi & Đề xuất trang trọng',
      aptis_frame: 'Writing Part 3–4 · Email CLB Formal (120–150w) (§258)',
      target_tab: 'writing',
      summary_vi: 'Biến lời phàn nàn cụt thành đoạn email Formal B2 lịch sự, đúng chuẩn Bàng thái cách & Bị động.',
      levels: [
        {
          cefr: 'A1',
          label_vi: 'Ý phàn nàn đơn giản',
          en: 'The fee is high. I do not like it. Please lower it.',
          vi: 'Phí cao quá. Tôi không thích điều này. Xin hãy giảm giá.',
          added_part: 'The fee is high. I do not like it. Please lower it.',
          added_vi: 'Diễn đạt được ý chính nhưng rời rạc và thiếu tính thuyết phục trang trọng.',
          nodeIds: ['G0-03', 'G0-07']
        },
        {
          cefr: 'A2',
          label_vi: '+ So sánh mức độ & Hy vọng tương lai',
          en: 'The new membership fee is too expensive for students, so I hope the club will reduce it.',
          vi: 'Mức phí hội viên mới quá đắt đối với sinh viên, nên tôi hy vọng câu lạc bộ sẽ giảm bớt.',
          added_part: 'too expensive for students, so I hope the club will reduce it',
          added_vi: 'Gộp thành câu ghép mạch lạc bằng "so" và "will reduce" (G1-05).',
          nodeIds: ['G1-05', 'G1-09']
        },
        {
          cefr: 'B1',
          label_vi: '+ Thấu hiểu (Although) & Đề xuất (Unless + Passive)',
          en: 'Although I appreciate the new facilities, the proposed fee increase might discourage regular members unless a student discount is offered.',
          vi: 'Dù tôi trân trọng cơ sở vật chất mới, mức tăng phí đề xuất có thể làm nản lòng thành viên quen nếu không có ưu đãi sinh viên.',
          added_part: 'Although I appreciate ... might discourage ... unless a student discount is offered',
          added_vi: 'Cân bằng 2 chiều bằng "Although" (G2-08) + "might" (G2-05) + "unless + bị động" (G2-04, G2-02).',
          nodeIds: ['G2-08', 'G2-05', 'G2-04', 'G2-02']
        },
        {
          cefr: 'B2',
          label_vi: '+ Despite V-ing, Therefore & Subjunctive Passive',
          en: 'Despite appreciating the club\'s recent upgrades, I am concerned that the steep fee increase could alienate loyal members; therefore, I would strongly recommend that a tiered discount be introduced for students.',
          vi: 'Mặc dù ghi nhận các nâng cấp gần đây của CLB, tôi lo ngại việc tăng phí mạnh có thể khiến thành viên gắn bó nản lòng; vì vậy, tôi thiết tha đề xuất áp dụng mức giảm giá phân bậc cho sinh viên.',
          added_part: 'Despite appreciating ...; therefore, I would strongly recommend that ... be introduced',
          added_vi: 'Chốt trọn bộ B2: "Despite + V-ing" (G2-08), "; therefore," (G3-08) và Subjunctive Passive "recommend that ... be introduced" (G3-05).',
          nodeIds: ['G3-08', 'G3-05', 'G2-02']
        }
      ],
      slots: [
        {
          colTitle_vi: '1. Thấu hiểu (Despite / While)',
          role: 'CONJ',
          items: [
            { id: 'm1', en: 'Although I understand the rising costs of maintaining the club,', vi: 'Mặc dù tôi hiểu chi phí duy trì CLB đang tăng lên,', cue: 'Although understand rising costs' },
            { id: 'm2', en: 'Despite appreciating the recent improvements to our facilities,', vi: 'Mặc dù trân trọng những cải thiện gần đây về cơ sở vật chất,', cue: 'Despite appreciating improvements' },
            { id: 'm3', en: 'While the committee\'s goal to upgrade the equipment is admirable,', vi: 'Trong khi mục tiêu nâng cấp thiết bị của ban quản lý rất đáng khen,', cue: 'While goal to upgrade...' }
          ]
        },
        {
          colTitle_vi: '2. Lo ngại tác động (Impact)',
          role: 'V',
          items: [
            { id: 'i1', en: 'I am concerned that a 50% fee increase might discourage young learners;', vi: 'tôi e ngại việc tăng phí 50% có thể làm người học trẻ nản lòng;', cue: 'concerned 50% fee -> discourage' },
            { id: 'i2', en: 'I worry that cancelling weekend talks could reduce overall attendance;', vi: 'tôi lo rằng việc hủy các buổi chia sẻ cuối tuần sẽ làm giảm lượng tham gia;', cue: 'worry cancelling -> reduce attendance' },
            { id: 'i3', en: 'I fear that charging full admission may create a barrier for families;', vi: 'tôi lo ngại việc thu đủ phí vào cửa sẽ tạo rào cản cho các gia đình;', cue: 'fear charging -> barrier families' }
          ]
        },
        {
          colTitle_vi: '3. Giải pháp B2 (recommend that...)',
          role: 'ADJ',
          items: [
            { id: 'g1', en: 'therefore, I would strongly recommend that a student discount be introduced.', vi: 'do đó, tôi tha thiết đề xuất áp dụng chế độ giảm giá cho sinh viên.', cue: 'therefore -> recommend discount be introduced' },
            { id: 'g2', en: 'consequently, it is essential that the committee consider community fundraising events.', vi: 'vì vậy, việc ban quản lý cân nhắc tổ chức sự kiện gây quỹ cộng đồng là rất cần thiết.', cue: 'consequently -> essential consider fundraising' },
            { id: 'g3', en: 'thus, I suggest offering one free entry day each month for local residents.', vi: 'do vậy, tôi đề xuất tổ chức một ngày vào cửa miễn phí mỗi tháng cho cư dân địa phương.', cue: 'thus -> suggest offering free day' }
          ]
        }
      ]
    }
  ];

  // =========================================================================
  // 5. 12 CA PHẪU THUẬT LỖI VIỆT–ANH KINH ĐIỂN (VI-EN SURGERIES)
  // =========================================================================
  var viEnSurgeries = [
    {
      id: 'SURG-01',
      nodeId: 'G0-03',
      title_vi: 'Quên mạo từ / To Be giới thiệu bản thân',
      vi_thought: 'Cô ấy là sinh viên tại một trường đại học địa phương.',
      broken_en: 'She is student at a local university.',
      tokens: ['She', 'is', 'student', 'at', 'a', 'local', 'university.'],
      wrong_idx: 2,
      wrong_span: 'student',
      correct_en: 'She is a student at a local university.',
      options: [
        'Đổi "student" → "a student"',
        'Bỏ chữ "is" đi',
        'Đổi "at" → "in"'
      ],
      answer: 0,
      explain_vi: 'Danh từ đếm được số ít ("student") không bao giờ đứng trần trong tiếng Anh; bắt buộc có mạo từ "a".',
      core_ref: null
    },
    {
      id: 'SURG-02',
      nodeId: 'G0-03',
      title_vi: 'Thiếu To Be trước Tính từ',
      vi_thought: 'Hôm nay cô ấy rất bận rộn.',
      broken_en: 'She very busy today with her project.',
      tokens: ['She', 'very', 'busy', 'today', 'with', 'her', 'project.'],
      wrong_idx: 1,
      wrong_span: 'very',
      correct_en: 'She is very busy today with her project.',
      options: [
        'Chèn "is" vào trước "very busy"',
        'Đổi "busy" → "busily"',
        'Thêm "-s" vào "busy"'
      ],
      answer: 0,
      explain_vi: 'Tiếng Việt nối thẳng "Cô ấy rất bận", nhưng tiếng Anh BẮT BUỘC có động từ nối "is" trước tính từ "busy".',
      core_ref: null
    },
    {
      id: 'SURG-03',
      nodeId: 'G0-01',
      title_vi: 'Dùng "very" bổ nghĩa thẳng cho Động từ (*I very like)',
      vi_thought: 'Tôi rất thích nghe nhạc vào buổi tối.',
      broken_en: 'I very like listening to music in the evening.',
      tokens: ['I', 'very', 'like', 'listening', 'to', 'music', 'in', 'the', 'evening.'],
      wrong_idx: 1,
      wrong_span: 'very',
      correct_en: 'I really like listening to music in the evening.',
      options: [
        'Đổi "very" → "really" (hoặc đẩy "very much" ra cuối)',
        'Đổi "like" → "liking"',
        'Thêm "am" trước "very"'
      ],
      answer: 0,
      explain_vi: '"very" chỉ đi trước Tính từ/Trạng từ ("very good"), KHÔNG đứng trước động từ thường; phải dùng "really like" hoặc "like ... very much".',
      core_ref: null
    },
    {
      id: 'SURG-04',
      nodeId: 'G2-06',
      title_vi: 'Nhét "to V" sau "suggest" (*suggest to divide)',
      vi_thought: 'Giảng viên đề nghị chia bài tập thành ba phần.',
      broken_en: 'The facilitator suggested to divide the study into three parts.',
      tokens: ['The', 'facilitator', 'suggested', 'to divide', 'the', 'study', 'into', 'three', 'parts.'],
      wrong_idx: 3,
      wrong_span: 'to divide',
      correct_en: 'The facilitator suggested dividing the study into three parts.',
      options: [
        'Đổi "to divide" → "dividing"',
        'Đổi "to divide" → "divide"',
        'Đổi "suggested" → "suggests to"'
      ],
      answer: 0,
      explain_vi: 'Sau "suggest / enjoy / delay / spend time" bắt buộc dùng V-ing ("dividing"), tuyệt đối không dùng "to V".',
      core_ref: 'Core M3-G25'
    },
    {
      id: 'SURG-05',
      nodeId: 'G2-06',
      title_vi: 'Thêm "to" sau cấu trúc sai khiến (*make me to cry)',
      vi_thought: 'Bộ phim buồn đó khiến tôi bật khóc.',
      broken_en: 'That sad movie made me to cry at the end.',
      tokens: ['That', 'sad', 'movie', 'made', 'me', 'to cry', 'at', 'the', 'end.'],
      wrong_idx: 5,
      wrong_span: 'to cry',
      correct_en: 'That sad movie made me cry at the end.',
      options: [
        'Bỏ "to", đổi thành V0 "cry"',
        'Đổi "to cry" → "crying"',
        'Đổi "made" → "forced" mà giữ nguyên câu'
      ],
      answer: 0,
      explain_vi: 'Cấu trúc "make / let + O + V0 (nguyên thể KHÔNG to)" → "made me cry", "make students work" (Core M2-G23).',
      core_ref: 'Core M2-G23'
    },
    {
      id: 'SURG-06',
      nodeId: 'G1-08',
      title_vi: 'Thừa giới từ "about" sau ngoại động từ (*discuss about)',
      vi_thought: 'Chúng ta cần thảo luận về kế hoạch mới.',
      broken_en: 'We need to discuss about the new club plan tomorrow.',
      tokens: ['We', 'need', 'to', 'discuss', 'about', 'the', 'new', 'club', 'plan', 'tomorrow.'],
      wrong_idx: 4,
      wrong_span: 'about',
      correct_en: 'We need to discuss the new club plan tomorrow.',
      options: [
        'Cắt bỏ chữ "about"',
        'Đổi "about" → "on"',
        'Đổi "discuss" → "discussing"'
      ],
      answer: 0,
      explain_vi: '"discuss", "enter", "emphasise", "marry", "mention", "attend" đi thẳng với tân ngữ, CẤM thêm giới từ.',
      core_ref: 'Core M1-G21'
    },
    {
      id: 'SURG-07',
      nodeId: 'G1-10',
      title_vi: 'Đếm được hóa danh từ trừu tượng (*an advice)',
      vi_thought: 'Thầy giáo đã cho tôi một lời khuyên hữu ích.',
      broken_en: 'My teacher gave me an useful advice before the exam.',
      tokens: ['My', 'teacher', 'gave', 'me', 'an', 'useful', 'advice', 'before', 'the', 'exam.'],
      wrong_idx: 4,
      wrong_span: 'an',
      correct_en: 'My teacher gave me some useful advice before the exam.',
      options: [
        'Đổi "an" → "some" (hoặc "a piece of")',
        'Đổi "advice" → "advices"',
        'Đổi "an" → "a"'
      ],
      answer: 0,
      explain_vi: '"advice, information, equipment, progress" là danh từ KHÔNG đếm được: không dùng "a/an" và không thêm "-s".',
      core_ref: 'Core M1-G20'
    },
    {
      id: 'SURG-08',
      nodeId: 'G2-08',
      title_vi: 'Dùng cặp liên từ đôi (*Although... but...)',
      vi_thought: 'Tuy trời mưa to nhưng chúng tôi vẫn đi bộ tới lớp.',
      broken_en: 'Although it rained heavily, but we still walked to class.',
      tokens: ['Although', 'it', 'rained', 'heavily,', 'but', 'we', 'still', 'walked', 'to', 'class.'],
      wrong_idx: 4,
      wrong_span: 'but',
      correct_en: 'Although it rained heavily, we still walked to class.',
      options: [
        'Cắt bỏ chữ "but"',
        'Đổi "Although" → "Despite"',
        'Đổi "but" → "so"'
      ],
      answer: 0,
      explain_vi: 'Trong một câu chỉ được dùng MỘT từ nối nhượng bộ: có "Although" thì bỏ "but"; muốn giữ "but" thì bỏ "Although".',
      core_ref: 'Core M1-G23'
    },
    {
      id: 'SURG-09',
      nodeId: 'G3-04',
      title_vi: 'Nhầm Tính từ cảm xúc *bored vs boring',
      vi_thought: 'Tôi cảm thấy rất chán trong buổi nói chuyện dài đó.',
      broken_en: 'I felt very boring during that long lecture.',
      tokens: ['I', 'felt', 'very', 'boring', 'during', 'that', 'long', 'lecture.'],
      wrong_idx: 3,
      wrong_span: 'boring',
      correct_en: 'I felt very bored during that long lecture.',
      options: [
        'Đổi "boring" → "bored"',
        'Đổi "felt" → "was feel"',
        'Đổi "during" → "while"'
      ],
      answer: 0,
      explain_vi: 'V-ed ("bored") diễn tả cảm giác BỊ/ĐƯỢC tác động của con người; V-ing ("boring") diễn tả bản chất gây ra sự chán của sự vật/bài giảng.',
      core_ref: 'Core M3-G11'
    },
    {
      id: 'SURG-10',
      nodeId: 'G0-05',
      title_vi: 'Dùng "Have" thay "There are" (*In my city has...)',
      vi_thought: 'Ở thành phố của tôi có rất nhiều quán cà phê nhỏ.',
      broken_en: 'In my hometown has many cosy coffee shops.',
      tokens: ['In', 'my', 'hometown', 'has', 'many', 'cosy', 'coffee', 'shops.'],
      wrong_idx: 3,
      wrong_span: 'has',
      correct_en: 'There are many cosy coffee shops in my hometown.',
      options: [
        'Dùng "There are many cosy coffee shops in my hometown."',
        'Đổi "has" → "have"',
        'Đổi "In" → "At"'
      ],
      answer: 0,
      explain_vi: 'Tiếng Anh không cho cụm giới từ "In my hometown" làm chủ ngữ cho "has"; khi nói "ở đâu có cái gì" phải dùng "There is / There are".',
      core_ref: null
    },
    {
      id: 'SURG-11',
      nodeId: 'G2-09',
      title_vi: 'Đảo ngữ sai trong Câu hỏi gián tiếp (*where is the station)',
      vi_thought: 'Bạn có thể chỉ cho tôi nhà ga ở đâu không?',
      broken_en: 'Could you tell me where is the nearest train station?',
      tokens: ['Could', 'you', 'tell', 'me', 'where', 'is', 'the', 'nearest', 'train', 'station?'],
      wrong_idx: 5,
      wrong_span: 'is',
      correct_en: 'Could you tell me where the nearest train station is?',
      options: [
        'Chuyển "is" ra cuối câu sau "train station"',
        'Đổi "Could" → "Can"',
        'Thêm "does" trước "the nearest"'
      ],
      answer: 0,
      explain_vi: 'Sau phần mở lịch sự "Could you tell me", mệnh đề phụ trở về trật tự câu kể S + V ("where the nearest train station is").',
      core_ref: null
    },
    {
      id: 'SURG-12',
      nodeId: 'G2-02',
      title_vi: 'Chủ ngữ vật dùng Chủ động thay Bị động (*timetable published)',
      vi_thought: 'Thời khóa biểu mới đã được đăng hai ngày trước.',
      broken_en: 'The autumn timetable published on the website two days ago.',
      tokens: ['The', 'autumn', 'timetable', 'published', 'on', 'the', 'website', 'two', 'days', 'ago.'],
      wrong_idx: 3,
      wrong_span: 'published',
      correct_en: 'The autumn timetable was published on the website two days ago.',
      options: [
        'Đổi "published" → "was published"',
        'Đổi "published" → "has published"',
        'Đổi "two days ago" → "since two days"'
      ],
      answer: 0,
      explain_vi: 'Thời khóa biểu (vật) không tự đăng được mà "được đăng" trong quá khứ ("two days ago") → Bị động Quá khứ đơn "was published".',
      core_ref: 'Core M2-G04'
    }
  ];

  // =========================================================================
  // 6. 4 BỘ CÂY QUYẾT ĐỊNH 3 GIÂY TƯƠNG TÁC (DECISION STEPPERS)
  // =========================================================================
  var decisionSteppers = [
    {
      id: 'step_verb_patterns',
      title_vi: '1. Chọn to V / V-ing / V0 trong 3 giây',
      subtitle_vi: 'Giải quyết dạng câu #1 tần suất cao nhất đề Aptis Core (7/75 câu)',
      nodeIds: ['G2-06'],
      rootId: 'vp_q1',
      nodes: {
        vp_q1: {
          question_vi: 'Chỗ trống có đứng ngay sau GIỚI TỪ (in, on, of, without, look forward to, be/get used to) hoặc làm CHỦ NGỮ không?',
          hint_vi: 'Cẩn thận bẫy "to" là giới từ trong look forward to / get used to / object to!',
          choices: [
            {
              label_vi: 'CÓ (Sau giới từ / làm chủ ngữ)',
              result: {
                badge: 'V-ing',
                title_vi: 'Chọn ngay V-ing (Danh động từ)',
                formula: 'Prep / look forward to / get used to + V-ing',
                explain_vi: 'Sau mọi giới từ và cụm "look forward to / be used to", động từ luôn ở dạng V-ing.',
                example_en: 'I am looking forward to meeting my classmates. (Core M2-G13)',
                example_vi: 'Tôi rất mong được gặp các bạn cùng lớp.',
                nodeId: 'G2-06'
              }
            },
            { label_vi: 'KHÔNG', next: 'vp_q2' }
          ]
        },
        vp_q2: {
          question_vi: 'Đứng trước chỗ trống có phải Modal (can/must/should), "had better", "would rather", hoặc "make / let + Tân ngữ"?',
          hint_vi: 'Nhóm động từ sai khiến & khuyên răn bắt buộc trả về nguyên thể trần.',
          choices: [
            {
              label_vi: 'CÓ (Modal / had better / make + O)',
              result: {
                badge: 'V0 (Nguyên mẫu không to)',
                title_vi: 'Chọn ngay V0 (Không to, không -ing)',
                formula: 'had better / make + O / let + O / modal + V0',
                explain_vi: 'Những cấu trúc này cấm tuyệt đối "to" hoặc "-ing" theo sau.',
                example_en: 'You had better check your word count. / Strict deadlines make students work. (M1-G16, M2-G23)',
                example_vi: 'Bạn nên kiểm tra số từ. / Hạn chót khiến sinh viên phải làm việc.',
                nodeId: 'G2-06'
              }
            },
            { label_vi: 'KHÔNG', next: 'vp_q3' }
          ]
        },
        vp_q3: {
          question_vi: 'Động từ phía trước là động từ ĐỔI NGHĨA (remember / forget / regret / stop / try) hay thuộc nhóm động từ thường?',
          hint_vi: 'Nhớ việc PHẢI LÀM → to V; Nhớ việc ĐÃ LÀM → V-ing.',
          choices: [
            {
              label_vi: 'Nhóm ĐỔI NGHĨA (remember/regret/stop)',
              result: {
                badge: 'to V (tương lai) ↔ V-ing (đã qua)',
                title_vi: 'Xét xem việc đó sắp làm hay đã làm xong',
                formula: 'remember/regret + to V (sắp làm / tiếc phải báo)  ≠  + V-ing (đã làm rồi)',
                explain_vi: 'Ví dụ: "Please remember to switch off the lights" (nhắc việc phải làm → to V) vs "regret to inform" (tiếc phải thông báo).',
                example_en: 'Please remember to switch off the lights. (Core M2-G14)',
                example_vi: 'Vui lòng nhớ tắt đèn trước khi khóa cửa.',
                nodeId: 'G2-06'
              }
            },
            {
              label_vi: 'Động từ thường (enjoy, suggest, delay vs decide, hope, plan)',
              result: {
                badge: 'V-ing (thói/né) ↔ to V (kế hoạch)',
                title_vi: 'Nhóm cảm xúc/tránh né + V-ing · Nhóm dự định/sau Adj + to V',
                formula: 'enjoy / avoid / delay / suggest / mind / can\'t help + V-ing  |  decide / hope / plan / happy + to V',
                explain_vi: 'Các động từ đề xuất/né tránh (suggest, delay, can\'t help) cộng V-ing; kế hoạch/ý định (decide, agree, hope) cộng to V.',
                example_en: 'They decided to delay introducing the code. (Core M2-G12)',
                example_vi: 'Họ quyết định hoãn việc áp dụng quy định mới.',
                nodeId: 'G2-06'
              }
            }
          ]
        }
      }
    },
    {
      id: 'step_articles',
      title_vi: '2. Chọn Mạo từ a / an / the / Ø trong 3 giây',
      subtitle_vi: 'Chặn đứng lỗi rơi mạo từ và lỗi *by the bus của người Việt',
      nodeIds: ['G1-07'],
      rootId: 'art_q1',
      nodes: {
        art_q1: {
          question_vi: 'Danh từ có nằm trong cụm cố định KHÔNG mạo từ: "by bus/train", "at home/school/work", "have breakfast", "play football"?',
          hint_vi: 'Phương tiện sau "by" hoặc tên môn thể thao không bao giờ có a/the.',
          choices: [
            {
              label_vi: 'CÓ (Cụm cố định không mạo từ)',
              result: {
                badge: 'Ø (Không mạo từ)',
                title_vi: 'Để trống Ø — Tuyệt đối không thêm a/the',
                formula: 'by + phương tiện (by bus) · play + thể thao · at home/work',
                explain_vi: 'Đừng dịch theo thói quen "bằng cái xe buýt". Phương tiện sau "by" luôn bỏ mạo từ.',
                example_en: 'Most commuters prefer travelling by bus. (Core G19)',
                example_vi: 'Phần lớn người đi làm thích đi bằng xe buýt.',
                nodeId: 'G1-07'
              }
            },
            { label_vi: 'KHÔNG', next: 'art_q2' }
          ]
        },
        art_q2: {
          question_vi: 'Cả người nói và người nghe ĐÃ BIẾT RÕ đối tượng nào, hoặc là Nhạc cụ (violin/piano), So sánh nhất, Duy nhất, Nước số nhiều (Netherlands/UK)?',
          hint_vi: 'Nhạc cụ luôn có "the" (play the violin), khác với thể thao (play football).',
          choices: [
            {
              label_vi: 'CÓ (Đã xác định / Nhạc cụ / Nước số nhiều)',
              result: {
                badge: 'THE',
                title_vi: 'Dùng mạo từ xác định THE',
                formula: 'the + [Nhắc lại / Duy nhất / So sánh nhất / Nhạc cụ / Nước số nhiều]',
                explain_vi: 'Nhớ 2 điểm hay thi Core: "play the violin" (nhạc cụ) và "in the Netherlands / the UK" (quốc gia số nhiều).',
                example_en: 'She plays the violin. / Field research in the Netherlands. (Core M2-G17, M3-G20)',
                example_vi: 'Em ấy chơi vĩ cầm. / Nghiên cứu ở Hà Lan.',
                nodeId: 'G1-07'
              }
            },
            { label_vi: 'KHÔNG (Nói chung hoặc nhắc lần đầu)', next: 'art_q3' }
          ]
        },
        art_q3: {
          question_vi: 'Danh từ phía sau có ĐẾM ĐƯỢC SỐ ÍT (1 cái/1 người) không?',
          hint_vi: 'Kiểm tra ngay xem có phải nhóm 12 từ không đếm được (advice, equipment, progress) hoặc số nhiều không!',
          choices: [
            {
              label_vi: 'KHÔNG (Số nhiều hoặc Không đếm được)',
              result: {
                badge: 'Ø (hoặc some)',
                title_vi: 'Dùng Ø — Không được dùng a/an',
                formula: 'Ø + Danh từ số nhiều nói chung / Danh từ không đếm được (advice, progress)',
                explain_vi: 'Danh từ không đếm được như "advice, equipment, progress" không bao giờ đi sau "a/an".',
                example_en: 'The professor praised the remarkable progress. (Core M3-G21)',
                example_vi: 'Giáo sư khen ngợi sự tiến bộ vượt bậc.',
                nodeId: 'G1-10'
              }
            },
            {
              label_vi: 'CÓ (Đếm được số ít — 1 đối tượng bất kỳ)',
              result: {
                badge: 'A / AN',
                title_vi: 'BẮT BUỘC dùng A (phụ âm đầu) hoặc AN (âm nguyên âm /a,e,i,o,u/)',
                formula: 'an + âm nguyên âm (an hour, an email)  |  a + âm phụ âm (a university, a student)',
                explain_vi: 'Xét theo ÂM ĐỌC chứ không phải chữ cái: "hour" đọc /aʊə/ → "an hour"; "university" đọc /juː.../ → "a university".',
                example_en: 'She is a student at a local university.',
                example_vi: 'Cô ấy là sinh viên tại một trường đại học địa phương.',
                nodeId: 'G1-07'
              }
            }
          ]
        }
      }
    },
    {
      id: 'step_modals',
      title_vi: '3. Chọn Modal Verbs (Nghĩa vụ vs Suy đoán)',
      subtitle_vi: 'Phân biệt chính xác don\'t have to ≠ mustn\'t & Suy đoán Quá khứ have V3',
      nodeIds: ['G2-05', 'G3-02'],
      rootId: 'mod_q1',
      nodes: {
        mod_q1: {
          question_vi: 'Câu đang nói về NGHĨA VỤ / LỜI KHUYÊN (bắt buộc, không cần, bị cấm) hay SUY ĐOÁN LOGIC (chắc hẳn, có thể, không thể)?',
          choices: [
            { label_vi: 'Nghĩa vụ / Cấm đoán / Lời khuyên', next: 'mod_obligation' },
            { label_vi: 'Suy đoán logic (Đoán thật hay không)', next: 'mod_deduction' }
          ]
        },
        mod_obligation: {
          question_vi: 'Mức độ yêu cầu là gì?',
          choices: [
            {
              label_vi: 'KHÔNG CẦN THIẾT (làm cũng được, không làm cũng không sao)',
              result: {
                badge: 'don\'t have to / needn\'t + V0',
                title_vi: 'Không cần thiết (Khác hoàn toàn với bị cấm!)',
                formula: 'S + don\'t / doesn\'t have to + V0',
                explain_vi: 'Người Việt hay chọn nhầm "mustn\'t" khi đọc câu này. Nếu có lựa chọn khác thay thế → "don\'t have to".',
                example_en: 'You don\'t have to bring a printed ticket; a QR code is acceptable. (Core M2-G09)',
                example_vi: 'Bạn không cần mang vé in; mã QR là chấp nhận được rồi.',
                nodeId: 'G2-05'
              }
            },
            {
              label_vi: 'BỊ CẤM TUYỆT ĐỐI hoặc BẮT BUỘC',
              result: {
                badge: 'mustn\'t (Cấm) · must/have to (Bắt buộc)',
                title_vi: 'Quy định nghiêm ngặt',
                formula: 'mustn\'t + V0 (cấm)  |  must / have to + V0 (bắt buộc)',
                explain_vi: '"mustn\'t" chỉ dùng để CẤM làm điều sai quy định, không dùng để chỉ việc không cần thiết.',
                example_en: 'Candidates mustn\'t take phones into the exam room.',
                example_vi: 'Thí sinh tuyệt đối không được mang điện thoại vào phòng thi.',
                nodeId: 'G2-05'
              }
            },
            {
              label_vi: 'LỜI KHUYÊN (Hiện tại: nên · Quá khứ: đáng lẽ nên làm)',
              result: {
                badge: 'should + V0  |  should have + V3',
                title_vi: 'Khuyên bảo (Hiện tại) & Tiếc nuối (Quá khứ)',
                formula: 'should / had better + V0 (nên)  |  should have + V3 (đáng lẽ nên)',
                explain_vi: 'Ở Speaking P4, dùng "should have + V3" khi kể lại sai lầm đã qua rất ăn điểm.',
                example_en: 'I should have checked the bus timetable earlier.',
                example_vi: 'Đáng lẽ tôi nên kiểm tra lịch xe buýt sớm hơn.',
                nodeId: 'G3-02'
              }
            }
          ]
        },
        mod_deduction: {
          question_vi: 'Bạn đang suy đoán về HIỆN TẠI hay về việc ĐÃ XẢY RA TRONG QUÁ KHỨ?',
          choices: [
            {
              label_vi: 'Suy đoán HIỆN TẠI (trong tranh / ngay lúc này)',
              result: {
                badge: 'must / might / can\'t + V0 (hoặc be V-ing)',
                title_vi: 'Chắc 95%: must · Có thể 50%: might/could · Không thể 0%: can\'t',
                formula: 'S + must / might / may / could / can\'t + be (+ V-ing / Adj)',
                explain_vi: 'Suy đoán phủ định luôn dùng "can\'t be", tuyệt đối không dùng "mustn\'t be".',
                example_en: 'She is holding heavy books, so she might be heading to the library.',
                example_vi: 'Cô ấy đang ôm sách nặng nên có lẽ đang đi tới thư viện.',
                nodeId: 'G2-05'
              }
            },
            {
              label_vi: 'Suy đoán QUÁ KHỨ (có bằng chứng còn lại)',
              result: {
                badge: 'must / might / can\'t + have + V3',
                title_vi: 'Past Modals: Ghép "have + V3" sau động từ khuyết thiếu',
                formula: 'must have V3 (chắc đã) · might have V3 (có thể đã) · can\'t have V3 (chắc chắn chưa/không thể đã)',
                explain_vi: 'Bằng chứng hiện tại chỉ ra việc quá khứ không thể đã xảy ra → "can\'t have + V3" (không dùng "mustn\'t have").',
                example_en: 'His umbrella is still here, so he can\'t have left yet. (Core M2-G08)',
                example_vi: 'Ô của anh ấy vẫn ở đây nên chắc chắn anh ấy chưa rời đi.',
                nodeId: 'G3-02'
              }
            }
          ]
        }
      }
    },
    {
      id: 'step_conditionals',
      title_vi: '4. Chọn Câu Điều Kiện 0–1–2–3–Mixed trong 3 giây',
      subtitle_vi: 'Xác định nhanh sự thật, khả thi, hay giả định trái hiện tại/quá khứ',
      nodeIds: ['G2-04', 'G3-01'],
      rootId: 'cond_q1',
      nodes: {
        cond_q1: {
          question_vi: 'Điều kiện trong câu là CÓ THỂ XẢY RA (thực tế) hay TRÁI THỰC TẾ (giả định)?',
          choices: [
            {
              label_vi: 'CÓ THẬT / KHẢ THI (Quy luật hoặc Tương lai)',
              result: {
                badge: 'Loại 0 hoặc Loại 1',
                title_vi: 'Loại 0 (luôn đúng): If V1, V1  ·  Loại 1 (tương lai): If/Unless/Provided + V1, will V0',
                formula: 'If / Unless / Provided that + S + V1, S + will/can + V0',
                explain_vi: 'Gặp "Unless" (= If... not) hoặc "Provided that" (= miễn là) ở câu tương lai → chia Hiện tại đơn ở mệnh đề điều kiện.',
                example_en: 'Provided that you return the book on time, no fine will be charged. (Core M2-G07)',
                example_vi: 'Miễn là bạn trả sách đúng hạn, không có khoản phạt nào được tính.',
                nodeId: 'G2-04'
              }
            },
            { label_vi: 'TRÁI THỰC TẾ (Giả định / Tiếc nuối)', next: 'cond_q2' }
          ]
        },
        cond_q2: {
          question_vi: 'Mệnh đề IF đang giả định trái với HIỆN TẠI hay trái với QUÁ KHỨ?',
          choices: [
            {
              label_vi: 'Trái HIỆN TẠI (ước gì lúc này...)',
              result: {
                badge: 'Loại 2 (Second Conditional)',
                title_vi: 'If + V2 / were, S + would / could + V0',
                formula: 'If + S + V2/were, S + would/could + V0',
                explain_vi: 'Không đặt "would" vào trong vế If! Ví dụ: "If I had more time now, I would join".',
                example_en: 'If I had more free time during the week, I would join the club. (Core G06)',
                example_vi: 'Nếu trong tuần có thêm thời gian rảnh, tôi sẽ tham gia CLB.',
                nodeId: 'G2-04'
              }
            },
            { label_vi: 'Trái QUÁ KHỨ (If + had V3)', next: 'cond_q3' }
          ]
        },
        cond_q3: {
          question_vi: 'KẾT QUẢ của giả định quá khứ đó nằm ở QUÁ KHỨ luôn hay kéo tới HIỆN TẠI ("now / right now / today")?',
          choices: [
            {
              label_vi: 'Kết quả cũng ở QUÁ KHỨ',
              result: {
                badge: 'Loại 3 (Third Conditional)',
                title_vi: 'If + had + V3 (hoặc Đảo ngữ Had + S + V3), would/could have + V3',
                formula: 'If + S + had V3, S + would/could have + V3',
                explain_vi: 'Cả nguyên nhân lẫn kết quả đều đã khép lại trong quá khứ.',
                example_en: 'If you had helped me yesterday, I could have felt more confident. (Core G07)',
                example_vi: 'Giá như hôm qua bạn giúp tôi, tôi đã có thể tự tin hơn rồi.',
                nodeId: 'G3-01'
              }
            },
            {
              label_vi: 'Kết quả ở HIỆN TẠI (có chữ now / right now)',
              result: {
                badge: 'Mixed Conditional (3 + 2)',
                title_vi: 'If + had + V3 (QK), S + would + V0 / be V-ing (now)',
                formula: 'If + S + had V3, S + would + V0 (right now)',
                explain_vi: 'Bẫy rất hay ra ở Core Mock 3 (M3-G07): thấy "right now" ở vế chính thì KHÔNG dùng "would have been", phải dùng "would be"!',
                example_en: 'If Tuan had accepted the scholarship in 2024, he would be studying in Edinburgh right now. (M3-G07)',
                example_vi: 'Nếu Tuấn nhận học bổng năm 2024 thì ngay lúc này anh ấy đang học ở Edinburgh.',
                nodeId: 'G3-01'
              }
            }
          ]
        }
      }
    }
  ];

  // =========================================================================
  // XUẤT MODULE DỮ LIỆU RA NAMESPACE CHUNG
  // =========================================================================
  window.APTIS.data.grammar = {
    version: '4.0',
    tiers: [
      { id: 0, cefr: 'A0', label: 'Tầng 0 (A0 · Tuần 1–2)', title: 'Sinh tồn Câu Đơn S–V–O', color: '#475569' },
      { id: 1, cefr: 'A1-A2', label: 'Tầng 1 (A1–A2 · Tuần 3–6)', title: '6 Thì Cốt Lõi & Xương Sống', color: '#0284c7' },
      { id: 2, cefr: 'B1', label: 'Tầng 2 (B1 · Tuần 7–11)', title: 'Câu Phức & 4 Kỹ Năng', color: '#7c3aed' },
      { id: 3, cefr: 'B2', label: 'Tầng 3 (B2 · Tuần 12–16)', title: 'Vũ Khí B2 Core & Speaking/Writing', color: '#059669' }
    ],
    nodes: nodes,
    skipList: skipList,
    tenseGrid: tenseGrid,
    alchemyChains: alchemyChains,
    viEnSurgeries: viEnSurgeries,
    decisionSteppers: decisionSteppers
  };
})();
