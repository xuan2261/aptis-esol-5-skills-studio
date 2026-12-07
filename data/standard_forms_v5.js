/* Aptis ESOL 5-Skills Master Studio v5.0 — Standard Forms & 12 Universal Ideas (window.APTIS.data.standardForms) */
(function(global){
"use strict";
var APTIS=(global.APTIS=global.APTIS||{});
APTIS.data=APTIS.data||{};
function countW(s){var m=String(s).match(/[A-Za-z0-9'’-]+/g);return m?m.length:0;}
function sl(k,l,kd,p,g,d){var o={key:k,labelVi:l,kind:kd,required:true};if(p)o.placeholder=p;if(g)o.slotGrammar=g;if(d)o.defaultIdeas=d;return o;}
function mkSegs(spec){var rm={F:"frame",L:"linker",A:"anchor"};return spec.split("|").map(function(tok){if(tok==="B")return{t:"\n\n",r:"break"};if(tok.charAt(0)==="@"){var p=tok.slice(1).split(":");return p[1]?{t:"["+p[0]+"]",r:"slot",slotKey:p[0],slotGrammar:p[1]}:{t:"["+p[0]+"]",r:"slot",slotKey:p[0]};}var i=tok.indexOf(":");return{t:tok.slice(i+1),r:rm[tok.slice(0,i)]||"frame"};});}
var rubricGuards={maxShellRatio:0.35,minCustomWordRatio:0.65,minTopicAnchors:2,formalBanRegex:"\\b(I['’]m|I['’]ve|I['’]d|I['’]ll|don['’]t|doesn['’]t|didn['’]t|can['’]t|couldn['’]t|won['’]t|wouldn['’]t|shouldn['’]t|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|it['’]s|that['’]s|there['’]s|let['’]s|hey|cheers|gonna|wanna|awesome|super|guys|stuff|kids)\\b|!",informalBanRegex:"\\b(Dear Sir|Dear Madam|Yours faithfully|Yours sincerely|hereby|pursuant|furthermore|nevertheless|subsequently|regrettable)\\b",p4PhotoTrapRegex:"\\b(in the picture|in this picture|the photo shows|in the photo|in this photo|in the background|in the foreground|I can see in this photo|this photograph)\\b",salutationSignoffPairs:{"Dear Club Manager":"Yours faithfully","Dear Sir or Madam":"Yours faithfully","Dear Sir/Madam":"Yours faithfully","Dear Mr/Ms <Name>":"Yours sincerely"},usToUkMap:{organize:"organise",organization:"organisation",organized:"organised",organizing:"organising",program:"programme",color:"colour",favor:"favour",center:"centre",neighbor:"neighbour",apologize:"apologise",traveling:"travelling",realize:"realise",recognize:"recognise",behavior:"behaviour",analyze:"analyse",minimize:"minimise",prioritize:"prioritise",emphasize:"emphasise"}};
var coreFunctions11=[
{id:"fn_01",labelVi:"Mở chuyện",b2:"I would like to tell you about a time...",c1:"I would like to share a memorable occasion when..."},
{id:"fn_02",labelVi:"Mốc thời gian",b2:"..., which happened about [six months] ago.",c1:"..., which took place around [six months] ago."},
{id:"fn_03",labelVi:"Bước ngoặt",b2:"However, we decided to...",c1:"Rather than panicking, we agreed to..."},
{id:"fn_04",labelVi:"Cảm xúc",b2:"Looking back, I felt genuinely [proud/relieved].",c1:"Looking back, I felt deeply [grateful/fulfilled]."},
{id:"fn_05",labelVi:"Lý do nhớ",b2:"It is one of the most memorable experiences I have ever had.",c1:"The experience still stands out vividly in my mind."},
{id:"fn_06",labelVi:"Bài học",b2:"All in all, this taught me a valuable lesson about...",c1:"All in all, it taught me a lasting lesson about..."},
{id:"fn_07",labelVi:"Quan điểm",b2:"From my perspective, I firmly believe...",c1:"On balance, I would argue that..."},
{id:"fn_08",labelVi:"Lý do chính",b2:"One major reason is that...",c1:"The primary reason lies in the fact that..."},
{id:"fn_09",labelVi:"Ví dụ",b2:"For example / For instance,...",c1:"Specifically,... / Take, for instance,..."},
{id:"fn_10",labelVi:"Kết quả",b2:"As a result,... / That's why...",c1:"Consequently,... / Ultimately,..."},
{id:"fn_11",labelVi:"Nhượng bộ",b2:"Although [A], [B].",c1:"While I acknowledge that [A], [B]."}
];
function mkIdea(id,tVi,tEn,tags,p12,pC1,ipa,sp10,wfB2,wfC1,wInf,crB2,crC1,vpB2,vpC1,fg,fa){return{id:id,titleVi:tVi,titleEn:tEn,tags:tags,phrasesB1B2:p12,phrasesC1:pC1,ipaHighlights:ipa,speaking10s:sp10,writingFormalB2:wfB2,writingFormalC1:wfC1,writingInformal:wInf,clauseReasonB2:crB2,clauseReasonC1:crC1,verbPhraseB2:vpB2,verbPhraseC1:vpC1,fitGood:fg,fitAvoid:fa};}
var ideaBank=[
mkIdea("idea_01","Tiết kiệm thời gian","Saving Time",["time","schedule","online"],["save valuable time","cut travel time"],["time-efficient","minimise travel"],{schedule:"/ˈʃedjuːl/"},
"This approach saves a huge amount of time every week, so busy people focus on key tasks.",
"This plan saves members valuable time and makes regular attendance realistic for busy workers.",
"Adopting this approach reduces time commitments, making attendance feasible for busy members.",
"It’ll save us loads of time during busy weeks!",
"it helps members save valuable time every week","streamlined scheduling frees vital hours for busy routines",
"save busy members valuable time every week","streamline scheduling and cut unnecessary time commitments",
"Giao thông, lịch, online, vội.","Tránh đề nghệ thuật thuần."),
mkIdea("idea_02","Tiết kiệm chi phí","Cost-Effectiveness",["cost","budget","fees"],["cost-effective","modest budget"],["lower financial barriers","equitable access"],{budget:"/ˈbʌdʒɪt/"},
"It is much more affordable, which allows students and young people to join without financial stress.",
"This option is far more affordable and helps students on modest budgets participate.",
"Selecting a cost-effective plan lowers financial barriers across every budget.",
"It’s way cheaper and budget-friendly for students!",
"an affordable option lets students join comfortably","modest expenses remove financial barriers and ensure fair access",
"offer a lower-cost option for budget-conscious members","lower financial barriers and ensure equitable access",
"Phí CLB, sách đắt, thiết bị, SV.","Tránh nếu đề miễn phí."),
mkIdea("idea_03","Sức khỏe & Giảm stress","Health & Stress Relief",["health","stress","fitness"],["clear my mind","reduce stress"],["mental well-being","restorative outlet"],{stress:"/stres/"},
"Doing this regularly helps people clear their minds, reduce stress, and stay healthy physically and mentally.",
"Regular participation reduces stress after work and supports general well-being.",
"Consistent engagement provides a vital outlet enhancing physical vitality and well-being.",
"It’s awesome for clearing my head after work!",
"regular sessions help members reduce daily stress","consistent participation offers a restorative outlet for well-being",
"create a calm routine reducing daily stress","provide a restorative outlet supporting long-term well-being",
"Thể thao, đi bộ, nấu ăn, nhạc.","Tránh đề hành chính."),
mkIdea("idea_04","Kết nối cộng đồng","Community & Connection",["community","friends","teamwork"],["like-minded people","welcoming"],["foster connection","inclusive spirit"],{community:"/kəˈmjuːnəti/"},
"It is a wonderful way to meet friendly people and build a stronger sense of local community.",
"This activity encourages varied members to connect in a welcoming community atmosphere.",
"An interactive format fosters genuine connection across ages, strengthening inclusive spirit.",
"It’s such a fun way to meet friendly people!",
"shared activities help members meet friendly people","collaborative sessions foster social connection across age groups",
"build a welcoming space connecting members across ages","foster genuine social connection and inclusive spirit",
"Đa số 23 CLB, teamwork, sự kiện.","Tránh đề học một mình."),
mkIdea("idea_05","Tiện lợi & Linh hoạt","Convenience & Flexibility",["flexible","schedule","hybrid"],["flexible schedule","fit around work"],["accommodate routines","hybrid option"],{flexible:"/ˈfleksəbəl/"},
"Having a flexible schedule is convenient because people can fit the activity easily around work and study.",
"Offering a flexible schedule or online option makes the programme convenient for members.",
"Introducing greater flexibility, such as a hybrid option, accommodates diverse routines cleanly.",
"Having a flexible slot is super handy around work!",
"a flexible schedule helps members fit sessions around work","greater flexibility accommodates diverse routines for busy workers",
"offer a flexible schedule or hybrid option for members","introduce a hybrid alternative for diverse member routines",
"Dời lịch, online/trực tiếp, gần nhà.","Tránh đề không nhắc lịch."),
mkIdea("idea_06","Bảo vệ môi trường","Environmental Care",["environment","green","nature"],["cut down waste","eco-friendly"],["environmental footprint","sustainability"],{waste:"/weɪst/"},
"Small daily habits like this cut down waste, protect nature, and raise awareness about environmental care.",
"This initiative reduces waste and encourages practical action protecting our local environment.",
"Championing eco-friendly habits minimises our footprint while inspiring lasting sustainability.",
"It’s a simple way to cut waste and help nature!",
"practical green habits reduce waste and protect natural spaces","eco-friendly initiatives minimise waste and inspire sustainability",
"cut down waste and promote eco-friendly habits","minimise our environmental footprint and encourage sustainability",
"Thiên nhiên, vườn, món chay, tái chế.","Không ép Nhạc/Phim."),
mkIdea("idea_07","Phát triển kỹ năng mới","Practical Skill Growth",["skills","hands-on","confidence"],["practical skills","gain confidence"],["transferable skills","lasting value"],{skill:"/skɪl/"},
"Taking part gives people a chance to learn practical skills and gain confidence in everyday life.",
"Hands-on sessions let members build practical skills applicable to studies and careers.",
"A workshop format equips participants with transferable skills delivering lasting career value.",
"We’ll pick up real-life skills instead of watching!",
"interactive sessions help members build practical skills","hands-on practice equips learners with transferable career skills",
"teach practical skills giving members daily confidence","equip participants with transferable skills beyond one event",
"Nấu ăn, công nghệ, ngôn ngữ, tranh biện.","Tránh đề thụ động."),
mkIdea("idea_08","Cân bằng công việc – cuộc sống","Work-Life Balance",["balance","work","weekend"],["switch off","work-life balance"],["weekday commitments","club loyalty"],{balance:"/ˈbæləns/"},
"Making time for a hobby helps people switch off from work and keep healthy work-life balance.",
"Thoughtful scheduling helps working members keep a healthy balance between duties and leisure.",
"Respecting weekday commitments sustains healthy work-life balance and strengthens club loyalty.",
"Having this at weekends helps me switch off!",
"sensible timings let working members switch off from pressure","respecting weekday commitments preserves work-life balance",
"respect weekday hours and protect work-life balance","accommodate weekday commitments and sustain club loyalty",
"Đổi giờ tối T6 / 9.30 p.m. / chiều T2–T6.","Tránh tranh trẻ nhỏ."),
mkIdea("idea_09","Tiếp cận kiến thức nhanh","Fast Access to Knowledge",["knowledge","guides","books"],["reliable resources","catch up fast"],["democratise learning","concise guides"],{knowledge:"/ˈnɒlɪdʒ/"},
"Using reliable resources gives everyone quick access to knowledge and helps beginners learn topics faster.",
"Sharing clear materials beforehand gives members quick access to key knowledge and confidence.",
"Providing accessible digital guides democratises learning, helping newcomers grasp concepts swiftly.",
"Quick online guides make it way easier for beginners!",
"clear guides give members quick access to knowledge","accessible digital materials help newcomers grasp concepts swiftly",
"share simple learning guides so beginners catch up","circulate concise digital guides that democratise learning",
"Sách, bảo tàng, khoa học, công nghệ.","Tránh đề thể chất thuần."),
mkIdea("idea_10","Gắn kết gia đình","Family Bonding",["family","parents","weekend"],["family bonds","quality time"],["family-friendly plans","generational gaps"],{family:"/ˈfæməli/"},
"Spending relaxed time together strengthens family bonds and helps different generations understand each other.",
"Family-friendly timing lets members enjoy club events without losing valuable family hours.",
"Designing family-friendly plans bridges generational gaps and protects shared time with relatives.",
"It leaves plenty of free time for family!",
"daytime schedules protect valuable weekend family hours","family-friendly planning bridges generational gaps nicely",
"choose family-friendly timings preserving weekend hours","adopt family-friendly plans respecting shared weekend time",
"Tranh gia đình, sống cùng nhà, cuối tuần.","Tránh đề công sở thuần."),
mkIdea("idea_11","Tạo kỷ niệm đáng nhớ","Lasting Memories",["memories","art","trip"],["lasting memories","look back"],["emotional attachment","loyal supporters"],{memory:"/ˈmeməri/"},
"Experiences like this create warm, lasting memories that bring a smile whenever people look back.",
"Shared creative events leave a positive impression and encourage ongoing member involvement.",
"Meaningful experiences cultivate lasting attachment, turning casual visitors into committed supporters.",
"Events like this create memories we’ll smile about!",
"shared creative moments leave a warm lasting impression","meaningful experiences cultivate attachment and loyalty",
"create memorable shared moments keeping members keen","cultivate meaningful experiences and lasting club loyalty",
"P4 kể chuyện, nghệ thuật, bảo tàng, quà.","Tránh khiếu nại phí."),
mkIdea("idea_12","Giải quyết quá tải / Bất tiện","Reducing Overcrowding",["crowds","venue","groups"],["prevent overcrowding","run smoothly"],["alleviate congestion","stagger slots"],{crowd:"/kraʊd/"},
"Planning smaller groups prevents overcrowding, avoids waiting, and makes the experience smoother.",
"Splitting sessions or picking an accessible venue prevents overcrowding and practical inconvenience.",
"Staggering slots or choosing an accessible venue alleviates congestion and friction early.",
"Smaller slots stop overcrowding and save a headache!",
"smaller groups prevent overcrowding and practical delays","staggered slots alleviate congestion and remove friction early",
"split sessions into smaller groups preventing delays","stagger attendance slots to alleviate congestion smoothly",
"Địa điểm xa, giờ muộn, lớp đông.","Tránh đề thiếu hội viên.")
];
var ideaById={};
for(var ii=0;ii<ideaBank.length;ii++)ideaById[ideaBank[ii].id]=ideaBank[ii];
function resolveIdea(idea,g,reg,tk){
if(g==="clauseReason")return tk==="C1"?idea.clauseReasonC1:idea.clauseReasonB2;
if(g==="verbPhrase")return tk==="C1"?idea.verbPhraseC1:idea.verbPhraseB2;
if(g==="speaking10s")return idea.speaking10s;
if(g==="informalSentence")return idea.writingInformal;
if(reg==="formal")return tk==="C1"?idea.writingFormalC1:idea.writingFormalB2;
if(reg==="informal")return idea.writingInformal;
return idea.speaking10s;
}
function mkTier(spec,slots,reg,tk,ov,notes){
var segs=mkSegs(spec),sMap={},fixed="",sample="";
for(var i=0;i<slots.length;i++)sMap[slots[i].key]=slots[i];
for(var j=0;j<segs.length;j++){var sg=segs[j];if(sg.r!=="slot"){if(sg.r!=="break")fixed+=sg.t;sample+=sg.t;}else{var sd=sMap[sg.slotKey];if(ov&&ov[sg.slotKey]!==undefined)sample+=ov[sg.slotKey];else if(sd.kind==="idea")sample+=resolveIdea(ideaById[sd.defaultIdeas[0]],sg.slotGrammar,reg,tk);else sample+=sd.placeholder||"";}}
return{shellRatio:Math.round((countW(fixed)/Math.max(1,countW(sample)))*100)/100,segments:segs,filledSample:sample,upgradeNotesVi:notes};
}
function mkForm(id,skill,part,subType,titleVi,ref,reg,limits,slots,b2Spec,b2Ov,b2Notes,c1Spec,c1Ov,c1Notes){
var tiers={B2:mkTier(b2Spec,slots,reg,"B2",b2Ov,b2Notes)};
if(c1Spec)tiers.C1=mkTier(c1Spec,slots,reg,"C1",c1Ov,c1Notes);
return{id:id,skill:skill,part:part,subType:subType,titleVi:titleVi,frameworkRef:ref,register:reg,limits:limits,slots:slots,tiers:tiers};
}

var forms=[
mkForm("S1_GENERAL","speaking","P1","personal_info","Speaking P1 · A–R–E §259","§259 A–R–E","spoken",
{minWords:45,maxWords:65,greenMinWords:50,greenMaxWords:62,examSeconds:30,safeSpeakSeconds:[24,29]},
[sl("TOPIC_ANSWER","Trả lời (A)","topic","I really enjoy cycling in my free time"),sl("TIME_CONDITION","Thời điểm","topic","quiet Sunday mornings"),sl("IDEA_REASON","Lý do (Ý)","idea",null,"clauseReason",["idea_03","idea_08","idea_01"]),sl("PAST_EXAMPLE","Ví dụ (E)","detail","last Sunday I cycled along the river for an hour with a close friend, and I felt remarkably refreshed afterwards")],
"L:Actually, |@TOPIC_ANSWER|L:, especially on |@TIME_CONDITION|A:. |F:The main reason is that |@IDEA_REASON:clauseReason|A:. |L:For example, |@PAST_EXAMPLE|A:.",null,["Nhịp 3 câu đúng 26–28s.","Đủ A → R → E."],
"L:To be honest, |@TOPIC_ANSWER|L: whenever |@TIME_CONDITION|A:. |F:What appeals most is that |@IDEA_REASON:clauseReason|A:. |L:Just recently, |@PAST_EXAMPLE|A:.",{TOPIC_ANSWER:"I am quite keen on cycling"},["To be honest + whenever.","What appeals most is that."]),

mkForm("S2_Q1_PEOPLE","speaking","P2","describe_people","Speaking P2 · Q1 Có Người","§137 P–P–A–B–F","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("PLACE","Địa điểm","topic","a bright, modern living room with warm natural lighting"),sl("PEOPLE_ACTION","Người & Hành động","topic","a father and his young son sitting side by side on a comfortable sofa, absorbed in playing a video game together"),sl("BACKGROUND","Hậu cảnh","detail","there is a neat wooden bookshelf filled with colourful books and a small green potted plant"),sl("FEELING_SPECULATION","Cảm xúc & Suy đoán","detail","very happy, and I suppose they are enjoying quality family time together on a relaxed Sunday afternoon")],
"F:The picture appears to show |@PLACE|A:. |F:I can see |@PEOPLE_ACTION|A:. |L:In the background, |@BACKGROUND|A:. |F:Judging by their expressions, they seem |@FEELING_SPECULATION|A:.",null,["5 bước P–P–A–B–F ~39s.","Giữ Judging by... ăn điểm B2."],
"F:This photograph seems captured inside |@PLACE|A:. |L:In the foreground, we see |@PEOPLE_ACTION|A:. |L:Behind them, |@BACKGROUND|A:. |F:Judging by their posture, they appear genuinely |@FEELING_SPECULATION|A:.",null,["In the foreground / Behind them.","Dừng gọn trước 45s."]),

mkForm("S2_Q1_NO_PEOPLE","speaking","P2","describe_scene","Speaking P2 · Q1 Không Người","§269 P–L–F–A","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("PLACE","Bối cảnh","topic","a peaceful urban park bathed in crisp spring morning light"),sl("FEATURE_1","Chủ thể 1","topic","a wide winding stone path"),sl("DETAIL_1","Bao quanh 1","detail","tall green trees, neat bushes, and sturdy wooden benches"),sl("FEATURE_2","Chủ thể 2","detail","a calm reflective lake behind"),sl("DETAIL_2","Bao quanh 2","detail","colourful flowerbeds, soft grass, and small walking bridges"),sl("ATMOSPHERE_PURPOSE","3 Tính từ + Công dụng","detail","clean, calm, and restorative, serving as a welcome peaceful escape from city traffic for local families and morning walkers")],
"F:This photo shows |@PLACE|F:, with no people visible. |L:In the centre, |@FEATURE_1|F: is lined with |@DETAIL_1|A:. |L:Beside it, |@FEATURE_2|F: is surrounded by |@DETAIL_2|A:. |L:Overall, it looks |@ATMOSPHERE_PURPOSE|A:.",null,["Bị động §269 với vỏ ~27%.","3 tính từ + công dụng đủ ~77w."],
"F:This scene appears photographed in |@PLACE|A:. |L:Noticeably, |@FEATURE_1|F: is lined with |@DETAIL_1|L:, while |@FEATURE_2|F: is surrounded by |@DETAIL_2|A:. |F:The setting feels remarkably |@ATMOSPHERE_PURPOSE|A:.",null,["Gộp 2 câu bằng while cho C1.","Dùng tranquil, restorative."]),

mkForm("S2_Q2_EXPERIENCE","speaking","P2","past_experience","Speaking P2 · Q2 Trải Nghiệm","Context–Action–Result","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("EVENT_TIME","Sự việc & Thời gian","topic","about two months ago when I played board games with my younger brother during a rainy afternoon"),sl("CONTEXT_DETAIL","Thói quen","topic","we are both busy with study and work, so we rarely sit together without checking our phones"),sl("FEELING_REASON","Cảm xúc + Lý do","detail","genuinely refreshed because we laughed nonstop and enjoyed friendly competition across the whole evening"),sl("IDEA_LESSON","Bài học (Ý 10s)","idea",null,"speaking10s",["idea_10","idea_11","idea_03"])],
"L:Actually, I had a similar experience |@EVENT_TIME|A:. |L:Normally, |@CONTEXT_DETAIL|A:. |F:At that time, I felt |@FEELING_REASON|A:. |F:Looking back, it stayed with me. |@IDEA_LESSON:speaking10s",null,["Tương phản Normally vs At that time.","Chốt 1 câu Ý 10s sau dấu chấm."],
"L:Actually, this recalls a vivid occasion |@EVENT_TIME|A:. |L:Ordinarily, |@CONTEXT_DETAIL|A:. |F:Looking back, I felt deeply |@FEELING_REASON|A:. |F:That moment reinforced a lasting insight. |@IDEA_LESSON:speaking10s",null,["recalls a vivid occasion + Ordinarily.","genuinely refreshed + lasting insight."]),

mkForm("S2_Q3_OPINION","speaking","P2","opinion_followup","Speaking P2 · Q3 Quan Điểm","§259 O–R–E–R","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("OPINION_STANCE","Quan điểm chính","topic","shared leisure hobbies help parents and children bridge generational gaps and build stronger daily communication"),sl("IDEA_REASON","Lý do (Ý 10s)","idea",null,"speaking10s",["idea_10","idea_04","idea_03"]),sl("CONCRETE_EXAMPLE","Ví dụ thực tế","topic","when a father joins his child’s favourite game at home, the child immediately feels respected and heard"),sl("RESULT_BALANCE","Kết quả + Giới hạn","detail","they discuss daily school challenges openly, provided parents maintain sensible screen-time boundaries")],
"L:From my perspective, I believe |@OPINION_STANCE|A:. |F:One clear reason stands out. |@IDEA_REASON:speaking10s|A: |L:For instance, |@CONCRETE_EXAMPLE|A:. |L:As a result, |@RESULT_BALANCE|A:.",null,["Đủ 4 nhịp O–R–E–R rõ chủ vị.","Thêm provided... giúp cân bằng."],
"L:From my perspective, I think that |@OPINION_STANCE|A:. |F:One compelling factor deserves note. |@IDEA_REASON:speaking10s|A: |L:Specifically, |@CONCRETE_EXAMPLE|A:. |L:Consequently, |@RESULT_BALANCE|A:.",null,["Specifically / Consequently chuẩn C1.","One compelling factor chuyển mượt."]),

mkForm("S3_Q1_COMPARE","speaking","P3","compare_two","Speaking P3 · Q1 So Sánh 2 Tranh","§125 Chung–Khác–Không khí","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("COMMON_THEME","Điểm chung 2 tranh","topic","people commuting to work through busy urban streets during morning rush hours"),sl("CONTRAST_AXIS","Trục khác biệt","topic","the mode of transport and surrounding atmosphere"),sl("DETAIL_A","Chi tiết Tranh 1","detail","several riders weave closely on motorbikes wearing helmets along a crowded, energetic, fast-paced city street"),sl("DETAIL_B","Chi tiết Tranh 2","detail","one solitary commuter sits calmly inside a climate-controlled car on a broad avenue, looking noticeably quieter and far more comfortable despite heavy traffic")],
"F:Both pictures show |@COMMON_THEME|A:. |L:However, the main difference is |@CONTRAST_AXIS|A:. |L:In the first picture, |@DETAIL_A|A:. |L:Whereas in the second picture, |@DETAIL_B|A:.",null,["Nêu điểm chung ngay câu 1.","So sánh bằng Whereas + so sánh hơn."],
"F:Both photographs depict |@COMMON_THEME|L:, yet |@CONTRAST_AXIS|F: contrast sharply. |L:In the first image, |@DETAIL_A|A:. |L:By contrast, the second scene shows |@DETAIL_B|A:.",null,["depict + contrast sharply + By contrast.","Cụm phân từ giàu sắc thái."]),

mkForm("S3_Q2_EXPLAIN","speaking","P3","explain_pros_cons","Speaking P3 · Q2 Giải Thích Ưu–Nhược","§125 Point–Reason–Example","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("OPTION_A","Phương án A","topic","motorbikes"),sl("OPTION_B","Phương án B","topic","private cars"),sl("IDEA_REASON_A","Lý do chọn A","idea",null,"clauseReason",["idea_01","idea_02","idea_05"]),sl("PROOF_A","Bằng chứng A","detail","a motorbike uses modest fuel, squeezes effortlessly into tight urban parking bays near busy offices, weaves past stationary queues, and cuts daily commuting delays sharply"),sl("CONTRAST_B","Lợi thế của B","detail","reliable climate comfort, spacious family luggage room, and stronger personal safety during heavy storms, which explains why parents understandably prefer them for longer weekend journeys")],
"F:Many people choose |@OPTION_A|L: because |@IDEA_REASON_A:clauseReason|A:. |L:For example, |@PROOF_A|A:. |L:On the other hand, |@OPTION_B|F: can offer |@CONTRAST_B|A:.",null,["can offer dùng cho cả số ít/nhiều.","Cân bằng A vs B trong ~38s."],
"F:Many people gravitate towards |@OPTION_A|L: mainly because |@IDEA_REASON_A:clauseReason|A:. |L:Specifically, |@PROOF_A|A:. |L:Conversely, |@OPTION_B|F: can provide |@CONTRAST_B|A:.",null,["gravitate towards + Conversely chuẩn C1.","3 động từ song song (uses, squeezes, cuts)."]),

mkForm("S3_Q3_PERSONALISE","speaking","P3","pick_one_side","Speaking P3 · Q3 Chốt-Một-Phía","§269 Chốt 1 phía → 2 Ý","spoken",
{minWords:70,maxWords:95,greenMinWords:78,greenMaxWords:92,examSeconds:45,safeSpeakSeconds:[37,44]},
[sl("CHOSEN_OPTION","Lựa chọn chốt","topic","travelling by motorbike"),sl("CONTEXT","Bối cảnh cá nhân","topic","everyday commuting across a crowded city like mine"),sl("IDEA_1","Ý vạn năng 1","idea",null,"clauseReason",["idea_01","idea_05","idea_02"]),sl("IDEA_2","Ý vạn năng 2","idea",null,"clauseReason",["idea_02","idea_08","idea_12"]),sl("OTHER_CONCESSION","Nhượng bộ + Hạn chế kia","detail","cars clearly provide welcome shelter and comfort during heavy rainstorms, steep fuel bills, costly urban parking fees, and chronic traffic congestion far outweigh those perks on busy daily errands")],
"L:Personally, I believe |@CHOSEN_OPTION|F: works better for |@CONTEXT|A:. |L:First, |@IDEA_1:clauseReason|A:. |L:Second, |@IDEA_2:clauseReason|A:. |L:Although |@OTHER_CONCESSION|A:. |L:Therefore, I prefer |@CHOSEN_OPTION|A:.",null,["Chọn dứt khoát 1 phía từ đầu đến cuối.","First / Second / Although / Therefore."],
"L:Personally, I firmly favour |@CHOSEN_OPTION|A: in |@CONTEXT|A:. |L:First and foremost, |@IDEA_1:clauseReason|A:. |L:Furthermore, |@IDEA_2:clauseReason|A:. |L:While |@OTHER_CONCESSION|A:. |L:Consequently, I choose |@CHOSEN_OPTION|A:.",null,["First and foremost → Furthermore → While → Consequently.","Cân nhắc 2 mặt rồi chốt 1 phía."]),

mkForm("S4_STORY","speaking","P4","long_turn_story","Speaking P4 · Kể Chuyện 3 Câu","§269 Vỏ PRO 120s","spoken",
{minWords:205,maxWords:255,greenMinWords:220,greenMaxWords:245,examSeconds:120,safeSpeakSeconds:[106,118]},
[sl("KHE_1_TOPIC","Khe 1: Chủ đề Câu 1","topic","I collaborated with a team to organise a small community charity book fair"),sl("KHE_2_TIME","Khe 2: Mốc thời gian","topic","about six months ago"),sl("STORY_CONTEXT","Bối cảnh (Ai/Ở đâu)","detail","Four close friends from our local youth club gathered inside the community centre hall with barely two short weeks to collect donated books, set up sturdy display tables, design bright posters, and invite neighbouring families"),sl("CHALLENGE","Khó khăn nảy sinh","detail","everyone faced clashing college classes, overlapping errands, unclear task ownership, and rising pressure as the opening weekend approached fast"),sl("TURNING_POINT_SOLUTION","Bước ngoặt & Kết quả","detail","we sat down for one focused evening meeting, wrote a simple shared checklist, and divided duties by strength—I ran social posts while teammates handled stalls and local donors—so over two hundred neighbours visited smoothly and raised funds for schoolchildren"),sl("FEELING_REASON","Câu 2: Cảm xúc","idea",null,"clauseReason",["idea_04","idea_11","idea_01"]),sl("Q3_OPINION","Câu 3: Quan điểm","topic","people achieve far stronger results working together in an organised team on demanding community initiatives than working alone"),sl("Q3_IDEA_COUNTER","Câu 3: Ý 10s","idea",null,"speaking10s",["idea_04","idea_07","idea_12"]),sl("KHE_3_LESSON","Khe 3: Bài học","detail","transparent communication, patience, and mutual trust")],
"F:I would like to tell you about a time |@KHE_1_TOPIC|L:, which happened |@KHE_2_TIME|F:. Honestly, it is one of the most memorable experiences I have ever had. |@STORY_CONTEXT|A:. |L:At first, |@CHALLENGE|A:. |L:However, |@TURNING_POINT_SOLUTION|A:. |F:Looking back, I felt genuinely relieved because |@FEELING_REASON:clauseReason|A:. |L:As for the wider question, I believe |@Q3_OPINION|A:. |@Q3_IDEA_COUNTER:speaking10s|A: |L:All in all, this taught me a valuable lesson about |@KHE_3_LESSON|F:, and I will carry it forward.",null,["Đủ 5 mốc Vỏ PRO §269, vỏ ~26%.","Cấm tả tranh Speaking P4."],
"F:I would like to share a memorable occasion when |@KHE_1_TOPIC|L:, which took place |@KHE_2_TIME|F:. Honestly, it remains one of the most rewarding experiences I remember vividly. |@STORY_CONTEXT|A:. |L:Initially, |@CHALLENGE|A:. |L:Rather than panicking, |@TURNING_POINT_SOLUTION|A:. |F:Looking back, I felt deeply grateful because |@FEELING_REASON:clauseReason|A:. |L:Turning to the broader question, I would argue |@Q3_OPINION|A:. |@Q3_IDEA_COUNTER:speaking10s|A: |L:All in all, this taught me a lasting lesson about |@KHE_3_LESSON|F:, which remains truly meaningful.",null,["Initially / Rather than panicking / Turning to...","remains vividly / I would argue."]),

mkForm("S4_OPINION","speaking","P4","long_turn_opinion","Speaking P4 · Quan Điểm Thuần","O–R–E–R 120s","spoken",
{minWords:205,maxWords:255,greenMinWords:220,greenMaxWords:245,examSeconds:120,safeSpeakSeconds:[106,118]},
[sl("TOPIC_QUESTION","Chủ đề tranh luận","topic","whether modern digital technology genuinely improves the quality of our everyday lives across generations"),sl("MAIN_STANCE","Lập trường + Điều kiện","topic","digital tools bring far more long-term practical advantages than everyday drawbacks when users cultivate intentional habits and sensible daily screen limits"),sl("IDEA_1","Luận điểm 1 (Ý 10s)","idea",null,"speaking10s",["idea_01","idea_05","idea_09"]),sl("EXAMPLE_1","Ví dụ + Hệ quả 1","detail","people can pay household utility bills, attend interactive remote seminars, order weekly groceries, compare local shop prices, and coordinate group schedules from one mobile phone in minutes instead of standing in long queues, leaving precious evening hours for regular exercise and relaxed family meals"),sl("IDEA_2","Luận điểm 2 (Ý 10s)","idea",null,"speaking10s",["idea_09","idea_07","idea_04"]),sl("COUNTER_REBUTTAL","Phản biện + Giải pháp","detail","spending excessive hours scrolling through social media feeds can disturb sleep quality, increase daily stress, and weaken face-to-face family conversation, yet this problem stems from personal habits rather than devices themselves; setting clear daily phone limits and muting alerts after work prevents most risks"),sl("FUTURE_SUMMARY","Kết luận tương lai","detail","mindful personal discipline transforms modern digital tools into a lasting force for genuine human progress, daily productivity, and healthy social connection")],
"F:I would like to share my thoughts on |@TOPIC_QUESTION|A:. |L:Overall, I believe |@MAIN_STANCE|A:. |F:First, there is a major advantage. |@IDEA_1:speaking10s|A: |L:For example, |@EXAMPLE_1|A:. |F:Second, another clear point matters. |@IDEA_2:speaking10s|A: |L:Of course, some downsides exist. |@COUNTER_REBUTTAL|A:. |L:All in all, |@FUTURE_SUMMARY|A:.",null,["Dùng cho đề Part 4 quan điểm thuần.","First → Second → Of course → All in all ~110s."],
"F:I would like to offer my perspective on |@TOPIC_QUESTION|A:. |L:On balance, I firmly maintain that |@MAIN_STANCE|A:. |F:To begin with, daily efficiency stands out clearly. |@IDEA_1:speaking10s|A: |L:Specifically, |@EXAMPLE_1|A:. |F:Furthermore, wider opportunity matters equally. |@IDEA_2:speaking10s|A: |L:Admittedly, valid concerns remain. |@COUNTER_REBUTTAL|A:. |L:Ultimately, |@FUTURE_SUMMARY|A:.",null,["On balance → To begin with → Furthermore.","Cân bằng ưu điểm và phản biện ~110s."]),

mkForm("W1_SHORT","writing","P1","short_form_fill","Writing P1 · 5 Câu Ngắn (1–5 Từ)","§237 Luật 5-Không","neutral",
{minWords:1,maxWords:5,greenMinWords:1,greenMaxWords:5,examSeconds:180},
[sl("SHORT_ANSWER","Đáp án 1–5 từ","topic","On Saturday afternoons")],
"@SHORT_ANSWER",null,["Trả lời 1–5 từ, CẤM viết câu dài > 5 từ.","Viết hoa tên riêng, không SMS (u, r)."],null,null,null),

mkForm("W2_GOLD2","writing","P2","short_text_2_sentences","Writing P2 · Khung Vàng 2 Câu","§258 Câu 1 + Câu 2","neutral",
{minWords:20,maxWords:30,greenMinWords:22,greenMaxWords:29,examSeconds:300},
[sl("GOAL_TOPIC","Mục tiêu (V0)","topic","improve my practical English skills and meet friendly local people"),sl("HABIT_DETAIL","Thói quen","topic","read short stories, practise speaking clearly, and join weekend workshops")],
"F:I joined this club to |@GOAL_TOPIC|A:. |L:Usually, I |@HABIT_DETAIL|A:.",null,["Vỏ 7 từ (~26%), chừa 18–22 từ sát đề.","Giữ bài trong Vùng Xanh 22–29 từ."],
"F:I joined mainly to |@GOAL_TOPIC|A:. |L:Normally, I |@HABIT_DETAIL|A:.",{GOAL_TOPIC:"sharpen my practical English skills and connect with like-minded members",HABIT_DETAIL:"enjoy weekend workshops combining creative topics with lively group discussion"},["P2 trần B1, bản C1 rèn collocation sạch.","Gọn trong 26–28 từ dưới trần 30w."]),

mkForm("W3_CHAT_FEEL","writing","P3","club_chat_feel","Writing P3 · Chat Cảm Xúc (30–40w)","§258 Thân mật + Lý do","informal",
{minWords:30,maxWords:40,greenMinWords:32,greenMaxWords:39,examSeconds:240},
[sl("TOPIC_FEEL","Chủ đề CLB","topic","joining weekend club workshops"),sl("REASON_CLAUSE","Lý do (Ý · S+V)","idea",null,"clauseReason",["idea_03","idea_04","idea_05"]),sl("PERSONAL_DETAIL","1 Chi tiết cá nhân","topic","last Saturday I met two friendly members and learned useful tips, which really lifted my mood")],
"F:I really love |@TOPIC_FEEL|L: because |@REASON_CLAUSE:clauseReason|A:. |L:For example, |@PERSONAL_DETAIL|A:!",null,["Đủ Lý do + Ví dụ trong 32–38w.","Không viết quá 40w vì P3 có 3 câu."],
"F:I’m really into |@TOPIC_FEEL|L: since |@REASON_CLAUSE:clauseReason|A:. |L:Just recently, |@PERSONAL_DETAIL|A:!",{PERSONAL_DETAIL:"chatting with fellow members sparked fresh ideas and left me feeling inspired"},["I’m really into + since tự nhiên.","Gọn sắc trong dải 32–38 từ."]),

mkForm("W3_CHAT_CHOICE","writing","P3","club_chat_choice","Writing P3 · Chat Chọn A–B (30–40w)","§258 Chốt A hơn B","informal",
{minWords:30,maxWords:40,greenMinWords:32,greenMaxWords:39,examSeconds:240},
[sl("OPTION_A","Phương án chọn","topic","the morning workshop"),sl("OPTION_B","Phương án kia","topic","the evening slot"),sl("IDEA_REASON","Lý do (Ý · S+V)","idea",null,"clauseReason",["idea_05","idea_08","idea_01"]),sl("EXTRA_DETAIL","Ý thêm","detail","finishing before lunch leaves generous free time with my family later")],
"F:I’d definitely pick |@OPTION_A|L: over |@OPTION_B|L: because |@IDEA_REASON:clauseReason|A:. |L:Also, |@EXTRA_DETAIL|A:!",null,["I’d definitely pick... over... chốt thẳng.","Kiểm tra chặt 32–39w."],
"F:I’m leaning towards |@OPTION_A|L: over |@OPTION_B|L: as |@IDEA_REASON:clauseReason|A:. |L:Better yet, |@EXTRA_DETAIL|A:!",{EXTRA_DETAIL:"wrapping up by midday keeps whole afternoons open for family"},["I’m leaning towards + Better yet.","Giữ 2 câu ngắn dưới 40 từ."]),

mkForm("W4A_FRIEND","writing","P4a","informal_friend_email","Writing P4a · Email Bạn (40–50w)","§258 Hi + Tin CLB + Best","informal",
{minWords:40,maxWords:50,greenMinWords:42,greenMaxWords:49,examSeconds:600},
[sl("FRIEND","Tên bạn","meta","Anna"),sl("OPENER_TOPIC","Tin CLB / 2 phương án","topic","our club moved the weekend workshop into a Friday evening slot"),sl("PROBLEM_OR_VIEW","Cảm xúc / Lý do","topic","I’m really upset since I finish work late on Fridays"),sl("IDEA_OR_SUGGESTION","Ý thân mật","idea",null,"informalSentence",["idea_05","idea_08","idea_04"]),sl("NAME","Tên ngắn","meta","Minh")],
"L:Hi |@FRIEND|A:,|B|F:Did you hear |@OPENER_TOPIC|A:? |L:Actually, |@PROBLEM_OR_VIEW|A:. |@IDEA_OR_SUGGESTION:informalSentence|A: |F:What do you think?|B|L:Best,\n|@NAME",null,["Đúng Register Informal (Hi, I’m, Best,).","Vỏ 10 từ (~23%), toàn bài ~44w."],
"L:Hi |@FRIEND|A:,|B|F:Have you seen |@OPENER_TOPIC|A:? |L:Honestly, |@PROBLEM_OR_VIEW|A:. |@IDEA_OR_SUGGESTION:informalSentence|A: |F:Are you backing this too?|B|L:Cheers,\n|@NAME",{OPENER_TOPIC:"our club shifted the workshop into a late Friday slot",PROBLEM_OR_VIEW:"that’s really frustrating since I’m stuck working late then"},["Honestly / Are you backing this too? / Cheers.","Giữ 42–49w không chạm 50w."]),

mkForm("W4B_OBJECT","writing","P4b","polite_objection","Writing P4b · Form 1 Phản Đối","§258 · BT437 Formal","formal",
{minWords:120,maxWords:150,greenMinWords:128,greenMaxWords:147,examSeconds:1200},
[sl("CLUB_CHANGE","Thay đổi CLB","topic","our annual club exhibition has been moved from Saturday morning into a Friday evening slot"),sl("CONSTRAINT","Thừa nhận lý do","topic","main gallery availability can be difficult to manage during busy weekends"),sl("PERSONAL_IMPACT","Ảnh hưởng cá nhân","detail","late weekday work shifts regularly prevent me from attending Friday sessions, and several loyal members face this exact same scheduling difficulty"),sl("IDEA_1","Lý do tiếc (S+V)","idea",null,"clauseReason",["idea_05","idea_08","idea_04"]),sl("SOLUTION_1","Giải pháp 1 (V0)","detail","offer a second afternoon viewing session on Saturday for daytime attendees"),sl("SOLUTION_2","Giải pháp 2 (V0)","idea",null,"verbPhrase",["idea_05","idea_12","idea_09"]),sl("SURVEY_NOTE","Đề nghị khảo sát","detail","conducting a brief online poll across all active club members before finalising next month’s official timetable would accurately reflect everyone’s practical availability, welcome constructive member suggestions, and strengthen turnout across every age group"),sl("FULL_NAME","Họ Tên","meta","Minh Nguyen")],
"L:Dear Club Manager,|B|F:Regarding |@CLUB_CHANGE|A:, |L:although |@CONSTRAINT|F:, I worry about members.|B|L:Personally, |@PERSONAL_IMPACT|A:. |F:This is disappointing because |@IDEA_1:clauseReason|A:.|B|F:Could we |@SOLUTION_1|A:? |L:Another option is to |@SOLUTION_2:verbPhrase|A:. |L:Furthermore, |@SURVEY_NOTE|A:.|B|F:I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["Vỏ ~21% (29w), 0 viết tắt, Dear Club Manager ↔ Yours faithfully.","IDEA_1 + SOLUTION_2 tách sạch ngữ pháp."],
"L:Dear Club Manager,|B|F:I write regarding |@CLUB_CHANGE|A:. |L:While appreciating |@CONSTRAINT|F:, this may exclude attendees.|B|L:In my case, |@PERSONAL_IMPACT|A:. |F:This feels regrettable since |@IDEA_1:clauseReason|A:.|B|F:Might we |@SOLUTION_1|A:? |L:Alternatively, we could |@SOLUTION_2:verbPhrase|A:. |L:Additionally, |@SURVEY_NOTE|A:.|B|F:I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["While appreciating / Might we làm mềm C1.","Tổng ~145w nằm chắc vùng Xanh."]),

mkForm("W4B_PROPOSE","writing","P4b","solution_proposal","Writing P4b · Form 2 Đề Xuất","§258 · 4 Đoạn Formal","formal",
{minWords:120,maxWords:150,greenMinWords:128,greenMaxWords:147,examSeconds:1200},
[sl("CLUB_GOAL","Mục tiêu nâng cấp","topic","make next month’s club programme much more accessible and engaging for members"),sl("POSITIVE_NOTE","Ghi nhận BTC","topic","the committee’s continuous efforts to keep weekly club sessions fresh"),sl("PROPOSAL_1","Đề xuất 1 (V0)","detail","organise a beginner-friendly workshop focused on everyday practical skills rather than costly equipment"),sl("IDEA_1","Lợi ích 1 (V0)","idea",null,"verbPhrase",["idea_02","idea_07","idea_04"]),sl("ENHANCEMENT_1","Bổ trợ 1","detail","pairing experienced volunteers with newcomers right at the start would build a warmer atmosphere"),sl("PROPOSAL_2","Đề xuất 2 (V0)","detail","share a concise digital preparation guide ahead of each meeting"),sl("IDEA_2","Lợi ích 2 (S+V)","idea",null,"clauseReason",["idea_09","idea_05","idea_12"]),sl("OUTCOME_NOTE","Chốt tác động","detail","keeping instructions welcoming, clear, and practically structured across every session will ensure upcoming monthly club meetings remain truly productive and enjoyable for both newcomers and regular attendees"),sl("FULL_NAME","Họ Tên","meta","Minh Nguyen")],
"L:Dear Club Manager,|B|F:I am writing with ideas to |@CLUB_GOAL|A:. |F:I appreciate |@POSITIVE_NOTE|F: and offer two suggestions.|B|L:First, we could |@PROPOSAL_1|A:. |F:This would |@IDEA_1:verbPhrase|A:. |L:In addition, |@ENHANCEMENT_1|A:.|B|L:Second, we could |@PROPOSAL_2|L: because |@IDEA_2:clauseReason|A:. |L:Overall, |@OUTCOME_NOTE|A:.|B|F:I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["Vỏ ~25% (35w), 100% BrE, 0 viết tắt.","IDEA_1 & IDEA_2 ghép sạch ngữ pháp."],
"L:Dear Club Manager,|B|F:I am writing to propose ways to |@CLUB_GOAL|A:. |L:While valuing |@POSITIVE_NOTE|F:, I suggest two improvements.|B|L:Firstly, the committee could |@PROPOSAL_1|A:. |F:Doing so would |@IDEA_1:verbPhrase|A:. |L:Moreover, |@ENHANCEMENT_1|A:.|B|L:Secondly, we might |@PROPOSAL_2|L: since |@IDEA_2:clauseReason|A:. |L:Ultimately, |@OUTCOME_NOTE|A:.|B|F:I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["While valuing + Doing so would + Moreover/Ultimately.","Ý C1 nâng mượt lập luận ~140w."]),

mkForm("W4B_CHOOSE","writing","P4b","choose_one_of_two","Writing P4b · Form 3 Chọn 1/2","§240 Chốt chọn → 2 Lý do","formal",
{minWords:120,maxWords:150,greenMinWords:128,greenMaxWords:147,examSeconds:1200},
[sl("TWO_OPTIONS_CONTEXT","Bối cảnh 2 phương án","topic","the two proposed plans for next month’s club event"),sl("CHOSEN_OPTION","Phương án chọn","topic","Plan B, the local park clean-up and photography event"),sl("OTHER_OPTION","Phương án kia","topic","Plan A"),sl("IDEA_1","Lý do 1 (S+V)","idea",null,"clauseReason",["idea_06","idea_02","idea_05"]),sl("SUPPORT_DETAIL","Chi tiết bảo vệ","detail","hosting the activity nearby cuts travel time and motivates young residents to protect local green spaces"),sl("IDEA_2","Lý do 2 (Câu)","idea",null,"sentence",["idea_04","idea_07","idea_02"]),sl("CON_OTHER","Công nhận + Hạn chế","detail","exciting, it may feel too costly and tiring for younger or busy members"),sl("BRIDGE_COMPROMISE","Tích hợp phương án kia","detail","include a brief ten-minute highlight from the other plan inside our upcoming autumn programme so every member feels warmly included"),sl("FULL_NAME","Họ Tên","meta","Minh Nguyen")],
"L:Dear Club Manager,|B|F:I am writing regarding |@TWO_OPTIONS_CONTEXT|A:. |F:I support |@CHOSEN_OPTION|L: over |@OTHER_OPTION|A:.|B|F:First, this suits members because |@IDEA_1:clauseReason|A:. |L:Specifically, |@SUPPORT_DETAIL|A:. |@IDEA_2:sentence|B|L:Although |@OTHER_OPTION|F: sounds |@CON_OTHER|A:. |L:However, we could |@BRIDGE_COMPROMISE|A:.|B|F:Thank you for considering my view. I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["Đủ 3 bước §240.","Cấm Although... but...; vỏ ~27%."],
"L:Dear Club Manager,|B|F:I am writing regarding the consultation on |@TWO_OPTIONS_CONTEXT|A:. |F:Having weighed both proposals, I favour |@CHOSEN_OPTION|L: over |@OTHER_OPTION|A:.|B|F:Firstly, this works best since |@IDEA_1:clauseReason|A:. |L:In practice, |@SUPPORT_DETAIL|A:. |@IDEA_2:sentence|B|L:While |@OTHER_OPTION|F: appears |@CON_OTHER|A:. |L:Nevertheless, we could |@BRIDGE_COMPROMISE|A:.|B|F:I look forward to your reply.|B|L:Yours faithfully,\n|@FULL_NAME",null,["Having weighed both proposals + I favour.","Cặp C1 While... Nevertheless..."])
];

var slotKeysByForm={W4B_OBJECT:["CLUB_CHANGE","CONSTRAINT","PERSONAL_IMPACT","SOLUTION_1"],W4B_PROPOSE:["CLUB_GOAL","POSITIVE_NOTE","PROPOSAL_1","ENHANCEMENT_1","PROPOSAL_2"],W4B_CHOOSE:["TWO_OPTIONS_CONTEXT","CHOSEN_OPTION","OTHER_OPTION","SUPPORT_DETAIL","CON_OTHER"]};
function cb(idx,name,fid,ideas,vals){var ds={},keys=slotKeysByForm[fid];for(var i=0;i<keys.length;i++)ds[keys[i]]=vals[i];return{clubIndex:idx,clubName:name,recommendedFormId:fid,recommendedIdeas:ideas,defaultSlots:ds};}

var clubFormMap=[
cb(0,"Photography Club","W4B_OBJECT",["idea_05","idea_08","idea_04"],["our club exhibition moving from Saturday morning into a Friday evening slot","gallery availability is tight on busy weekends","late weekday shifts prevent me attending Friday evenings, and loyal working members face this barrier","offer a Saturday afternoon viewing slot"]),
cb(1,"Walking Club","W4B_PROPOSE",["idea_03","idea_04","idea_12"],["make our hill walk inclusive for all fitness levels","the committee’s efforts planning scenic monthly routes","split the walk into a gentle valley loop and steeper summit trail","experienced pace leaders at the back support newcomers well","publish route maps and rest stops early"]),
cb(2,"Gardening Club","W4B_PROPOSE",["idea_02","idea_06","idea_04"],["keep our garden thriving without piped water next month","the committee’s timely notice about green spaces","install rainwater barrels and spread natural mulch around dry flowerbeds","grouping thirsty plants in shaded corners cuts daily evaporation","organise a shared watering rota using recycled bottles"]),
cb(3,"Cooking Club","W4B_OBJECT",["idea_07","idea_05","idea_09"],["cancelling two cooking classes without replacement while our tutor is away","finding a replacement chef at short notice is challenging","members paid monthly dues and rely on weekly practice to build kitchen confidence","invite a senior member to lead a recipe swap"]),
cb(4,"Home Living Club","W4B_OBJECT",["idea_05","idea_09","idea_12"],["moving the housing workshop online instead of using our community centre","hall hire fees rise during autumn weeks","older neighbours lack reliable home broadband and feel anxious joining live video calls alone","keep one small viewing room alongside the stream"]),
cb(5,"Music Club","W4B_OBJECT",["idea_08","idea_12","idea_05"],["starting the next club concert at 9.30 p.m., two hours later than planned","sound checks and musicians take extra preparation time","local buses stop before midnight, making late journeys unsafe and costly for students","move the opening curtain earlier to 8.00 p.m."]),
cb(6,"Language Course","W4B_OBJECT",["idea_07","idea_04","idea_09"],["replacing live conversation practice with extra written grammar worksheets in class","accurate grammar supports clear formal writing","learners enrolled specifically to overcome speaking hesitation through steady weekly dialogue with classmates and teachers","keep half of every lesson for guided pair speaking"]),
cb(7,"Technology Club","W4B_PROPOSE",["idea_02","idea_07","idea_09"],["focus next month’s workshop more on everyday digital skills","the club’s ambition showcasing modern devices and tools","devote half the workshop to phone privacy, cloud backups, and online scam safety","live demonstrations with free mobile apps fit every budget","circulate a clear one-page troubleshooting checklist afterwards"]),
cb(8,"Science Club","W4B_PROPOSE",["idea_09","idea_04","idea_07"],["turn next week’s cancelled talk into an engaging interactive evening","the committee’s quick work preparing backup documentary plans","run five-minute member talks explaining everyday science breakthroughs clearly","pairing a brief documentary clip with a lively quiz sparks debate","collect questions online so our speaker replies by video"]),
cb(9,"Fitness Club","W4B_OBJECT",["idea_03","idea_04","idea_12"],["removing beginner classes and offering only advanced sessions next month","studio hours and qualified instructors are tightly stretched","newcomers like me risk muscle strain or discouragement if pushed straight into intense routines without steady guidance","keep two supportive beginner classes each week"]),
cb(10,"Food Club","W4B_OBJECT",["idea_03","idea_06","idea_04"],["serving only one fixed meat menu at the festival without vegetarian choices","one set menu simplifies kitchen work for crowds","vegetarian members and guests with dietary rules would attend hungry and feel excluded from dinner","add one seasonal plant-based main dish using local produce"]),
cb(11,"Museum Club","W4B_OBJECT",["idea_09","idea_11","idea_01"],["shortening the museum visit to one hour and removing the guided tour","weekend timetables and guide fees limit longer tours","without lively stories from a trained guide, visitors miss valuable historical context behind exhibits","extend the visit thirty minutes inside the main wing"]),
cb(12,"Book Club","W4B_PROPOSE",["idea_02","idea_09","idea_04"],["build a more affordable and varied reading list for discussions","the group’s enthusiasm for fresh releases and literary debate","rotate pricey new hardbacks with paperbacks and public library picks","a voluntary book-swap shelf cuts personal costs immediately","announce each upcoming novel four weeks early"]),
cb(13,"Film Club","W4B_OBJECT",["idea_08","idea_05","idea_03"],["running all upcoming film screenings exclusively on weekday afternoons","daytime cinema room hire rates are noticeably lower","full-time office workers and university students cannot leave daytime jobs or classes for afternoon screenings","schedule one monthly screening on Friday evening or Sunday"]),
cb(14,"Community Workshops Club","W4B_OBJECT",["idea_02","idea_04","idea_07"],["charging an extra fee for every workshop, even for current annual members","rising craft material and room costs pressure club funds","loyal attendees already pay yearly dues and would sharply cut attendance across weekly workshops","include two free workshops quarterly inside membership"]),
cb(15,"Social Club","W4B_OBJECT",["idea_01","idea_12","idea_05"],["moving the social event outside town without a nearby bus stop","suburban venues cost less with larger gardens","members without cars cannot reach the distant site easily or return safely after evening events","keep the gathering at a central venue near bus routes"]),
cb(16,"Beautiful Houses Club","W4B_PROPOSE",["idea_02","idea_06","idea_10"],["include practical budget-friendly design ideas alongside luxury displays","the organiser’s eye for architecture and classic interiors","add a corner on small-space storage and DIY upcycling","inviting a local designer to share lighting tips attracts renters","compile a short guide listing local second-hand craft shops"]),
cb(17,"Debate Club","W4B_PROPOSE",["idea_07","idea_04","idea_09"],["attract young members by showing how welcoming debating is","the committee’s initiative refreshing our student outreach campaign","highlight speaking confidence and critical thinking for study and careers","short beginner rounds with warm feedback remove stage fright fast","promote casual evenings around relatable student topics"]),
cb(18,"Fashion Club","W4B_CHOOSE",["idea_07","idea_02","idea_04"],["two event options: a live runway show or styling workshop","the interactive styling workshop with Q&A on timeless outfits","the live runway show","practical wardrobe advice helps all ages dress confidently using existing pieces","glamorous, it benefits few models while spectators watch"]),
cb(19,"Car Club","W4B_CHOOSE",["idea_01","idea_07","idea_12"],["volunteer driver and co-pilot roles for our mountain road trip","the co-pilot passenger role handling navigation and trip logistics","the volunteer driver role","my route mapping and timing keeps the convoy punctual","vital, mountain climbs suit veteran drivers while I handle logistics"]),
cb(20,"Nature Club","W4B_CHOOSE",["idea_06","idea_05","idea_02"],["Plan A camping trip or Plan B park clean-up and photo contest","Plan B, the local park clean-up and nature photography contest","Plan A","local action lets young people see visible gains in nearby parks","exciting, camping needs pricey gear and full weekends"]),
cb(21,"Art Club","W4B_PROPOSE",["idea_04","idea_07","idea_11"],["design an inspiring open meeting with our local artist across ages","the committee’s vision welcoming young and senior creators","choose a theme bridging traditional ink with digital art","a live joint sketching demo sparks dialogue across ages","host relaxed mixed-age pair critiques over tea afterwards"]),
cb(22,"Language Club","W4B_CHOOSE",["idea_07","idea_04","idea_09"],["the club’s new speaking series on everyday communication","volunteering as a guest speaker sharing practical learning routines","simply recommending the series passively","concrete speaking habits and flashcards build learner confidence fast","helpful for outreach, active mentoring offers richer guidance"])
];

function sp(idx,title,p4,ideas,k1,k2,ctx,chg,sol,q3,k3){return{setIndex:idx,setTitle:title,p4Topic:p4,recommendedFormId:"S4_STORY",recommendedIdeas:ideas,defaultSlots:{KHE_1_TOPIC:k1,KHE_2_TIME:k2,STORY_CONTEXT:ctx,CHALLENGE:chg,TURNING_POINT_SOLUTION:sol,Q3_OPINION:q3,KHE_3_LESSON:k3}};}
var speakingSetMap=[
sp(0,"01 · Helping someone","A time you helped someone",["idea_04","idea_11","idea_10"],"I helped my neighbour paint her flat","four months ago","My elderly neighbour moved in alone with twenty boxes","our narrow corridor made lifting shelves hard alone","my brother helped lift safely before sunset","helping turns cold cities into warm communities","kindness in daily acts"),
sp(1,"02 · Impolite person","Meeting an impolite person",["idea_12","idea_03","idea_04"],"I stayed calm when a shopper yelled","five months ago","A queue waited while a student scanned vouchers","an impatient customer shouted loudly at the worker","I reassured the cashier and eased the queue","public courtesy protects dignity during busy moments","staying calm under pressure"),
sp(2,"03 · Unable to buy","Unable to buy something",["idea_02","idea_11","idea_08"],"I wanted a pricey camera before a trek","eight months ago","My friends planned a three-day highland sunrise hike","it cost two months of travel wages","I borrowed my cousin’s camera and captured crisp shots","shared experiences bring joy without debt","smart budgeting and gratitude"),
sp(3,"04 · Tutoring peer","A time you helped someone",["idea_09","idea_04","idea_07"],"I tutored a classmate before English exams","seven months ago","He missed two weeks with flu before finals","he memorised lists instead of writing drills","we practised simple checklists and passed well","peer study pairs build helpful school habits","patient sharing"),
sp(4,"05 · Expensive item","Buying an expensive item",["idea_01","idea_07","idea_02"],"I bought a light laptop for study","nearly a year ago","My old computer froze during seminars","spending my savings at once felt risky","I compared three models and chose durability","costly items pay off when usefulness lasts","research before spending"),
sp(5,"06 · Receiving gift","Receiving a gift",["idea_10","idea_11","idea_04"],"I got a handmade album from my sister","three months ago","Our family met for dinner after autumn shifts","everyone felt too tired to visit shops","she printed twenty photos with warm notes","handmade gifts hold richer meaning than pricey items","thoughtful effort over price"),
sp(6,"07 · Family support","Being supported by others",["idea_10","idea_04","idea_03"],"my sister supported me during interview week","five months ago","I prepared two presentations alongside evening chores","exhaustion hit hard before my final interview","she cooked dinner and ran mock questions","cooperation thrives when families share daily burdens","leaning on family"),
sp(7,"08 · Trail challenge","Overcoming a challenge",["idea_03","idea_07","idea_11"],"I finished a steep hike in heavy rain","six months ago","Two friends joined an early valley walk","cold wind and mud tempted us back","we wore waterproofs and reached the summit","breaking hurdles into steps builds resilience","patience under difficulty"),
sp(8,"09 · Very busy","A time you were very busy",["idea_08","idea_01","idea_03"],"I balanced office deadlines with evening revision","four months ago","A quarterly report landed beside my mock","constant alerts and multitasking scattered my focus","I picked three priorities and muted alerts","fewer hours with proper rest improve focus","protecting focus and rest"),
sp(9,"10 · Achieving goal","Working hard for a goal",["idea_07","idea_09","idea_03"],"I trained three months for my B2 mock","two months ago","At first I paused and forgot linkers","staying consistent after shifts felt very hard","I recorded two timed answers every morning","daily habits and feedback beat cramming","consistent daily practice"),
sp(10,"11 · Artwork visit","Seeing an impressive artwork",["idea_11","idea_04","idea_07"],"I saw a ceramic mural at our museum","five months ago","Two friends visited the cultural wing Saturday","crowds hid stories inside hundreds of tiles","a volunteer guide explained the river history","creativity grows when schools teach active observation","curiosity and pride"),
sp(11,"12 · Extreme sport","Trying an extreme sport",["idea_03","idea_07","idea_11"],"I tried indoor rock climbing with harnesses","six months ago","My cousin invited us to a gym","height fear froze my arms halfway up","the coach guided my steps to the bell","supervised adventure sports safely build confidence","trusting coaching over fear"),
sp(12,"13 · Many choices","Having many choices",["idea_01","idea_05","idea_07"],"I chose one class among twelve workshops","seven months ago","Our centre listed photography, coding, and speaking","comparing schedules nightly caused decision fatigue","I filtered by goals and picked speaking","clear criteria narrow choices and save hours","clear criteria beat fatigue"),
sp(13,"14 · Team book swap","Working with other people",["idea_04","idea_07","idea_01"],"I joined four volunteers on a book swap","six months ago","Our club had two weeks collecting books","overlapping roles slowed flyer printing early on","we split tasks and welcomed two hundred visitors","teams succeed when roles stay clear","clear roles and trust"),
sp(14,"15 · Unwilling duty","Doing something unwillingly",["idea_07","idea_08","idea_12"],"I woke early sorting old office archives","four months ago","Our team faced an audit needing indexes","sorting dusty folders at seven felt tedious","I grouped files by month and finished early","routine duties build tidy habits for future work","turning tasks into order"),
sp(15,"16 · Good book","Reading a good book",["idea_09","idea_03","idea_11"],"I read a habit book on a train","three months ago","A colleague lent it before a trip","phone scrolling kept me from finishing chapters","I muted alerts and read twenty pages nightly","books build deeper focus than television programmes","daily reading shapes minds"),
sp(16,"17 · In a hurry","Being in a hurry",["idea_01","idea_12","idea_08"],"I rushed across town for an early coach","five months ago","A power cut silenced my phone alarm","rush-hour traffic made missing the bus likely","I packed fast and caught a taxi","calm night prep prevents rushed mornings","preparing bags early"),
sp(17,"18 · Good news","Receiving good news",["idea_10","idea_11","idea_04"],"I heard my brother won a scholarship","six months ago","Our family waited all week for results","fierce competition made him worry all week","we phoned relatives and celebrated at dinner","sharing good news deepens family pride","sharing joy multiplies effort"),
sp(18,"19 · Public speech","Speaking in public",["idea_07","idea_04","idea_09"],"I gave a welcome speech at a fair","five months ago","Forty parents and students filled town hall","my hands felt cold beside the mic","I breathed slowly and followed three points","people dread speaking from fear of judgment","brief notes beat memorising"),
sp(19,"20 · New place","Visiting a new place",["idea_11","idea_03","idea_09"],"I visited a fishing village first time","four months ago","Two friends caught a train seeking air","rain clouds threatened our harbour walk","we sheltered inside a café until sunset","new places widen perspective and respect","flexibility rescues travel"),
sp(20,"21 · Hard choice","Making a difficult decision",["idea_08","idea_07","idea_01"],"I refused overtime to finish my certificate","five months ago","My manager offered shifts before my exam","refusing cash felt risky with high rent","I prioritised growth and passed my exam","wise choices weigh long-term goals over cash","prioritising long-term growth"),
sp(21,"22 · Tech solution","Technology solving a problem",["idea_01","idea_05","idea_09"],"I used a shared map for our trip","three months ago","Six relatives planned a national park weekend","long chats buried train times under stickers","one pinned itinerary kept everyone calm","simple purposeful tools beat noisy notifications","simple tools prevent confusion"),
sp(22,"23 · Scenic bus","Memorable bus journey",["idea_02","idea_06","idea_12"],"I took a scenic bus home for holiday","four months ago","Holiday traffic made driving tiring and pricey","the coach paused briefly for bridge repairs","I watched sunrise and arrived completely rested","reliable timetables shift commuters onto buses","patient travel saves stress"),
sp(23,"24 · Team campaign","Working in a team project",["idea_04","idea_07","idea_01"],"I joined colleagues on a clean-water campaign","six months ago","We had ten days designing school posters","clashing tastes slowed drafts before deadlines","we merged best sketches and won support","diverse team skills catch solo blind spots","listening turns friction into quality")
];

APTIS.data.standardForms={version:"5.0",wpmDefault:125,rubricGuards:rubricGuards,coreFunctions11:coreFunctions11,forms:forms,ideaBank:ideaBank,clubFormMap:clubFormMap,speakingSetMap:speakingSetMap};
})(typeof window!=="undefined"?window:globalThis);
