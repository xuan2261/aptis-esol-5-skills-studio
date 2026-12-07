/* Aptis ESOL 5-Skills Master Studio v5.1 — Playbook Extensions (S3: 56->10 Story Map, S1: Custom Key Full, S2: 5-Step Reverse Wizard) */
(function(global){
  "use strict";
  var APTIS=(global.APTIS=global.APTIS||{});
  APTIS.data=APTIS.data||{};
  APTIS.modules=APTIS.modules||{};

  var ROTE_RE=/(^|\b)(câu\s*)?\d+\s*[:.\-]?\s*[ABCD](\b|$)/i;
  var BARE_RE=/^[A-Da-d1-4][\.\)\s]*$/;
  var DATA_URI_RE=/data:(?:image|audio)\//i;
  var CTRL_RE=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
  var SIG_RE=/\b(actually|instead|however|although|unfortunately|originally|despite|since|first|later|eventually|today|therefore|not only|rarely|eliminated|completely|never|yet|whereas|while|consequently)\b/gi;
  var CAPS={DECKS:20,ITEMS:60,TOTAL:500,BYTES:204800,STR:280};
  var CAUSES={sound:["🔊 Âm/Nối âm","ipa:cs_bridge"],vocab:["📚 Từ mới","voc:collocation"],trap:["🪤 Bẫy đề",""],speed:["⚡ Tốc độ","ipa:stress"]};

  var S51={
    stId:"all",stQ:"",mode:"paste",ckTitle:"",ckType:"core_trigger",pasteIn:"",csvIn:"",jsonIn:"",ckErr:[],
    dkId:null,_pDk:null,ckPM:"flashcard",rcO:[],rcP:0,rcF:false,rcR:0,mcqK:"",mcqR:null,mcqP:null,
    rvPt:"all",rvId:null,rvSt:1,b1O:{},b1P:{},b5O:{},b5P:{},rvC:{},rvRem:20,rvT:null
  };

  function E(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
  function N(s){var v=String(s==null?"":s).toLowerCase().trim();if(v.normalize)try{v=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}return v.replace(/đ/g,"d").replace(/\s+/g," ");}
  function cln(s,m){var v=String(s==null?"":s).replace(CTRL_RE,"").trim();return m&&v.length>m?v.slice(0,m):v;}
  function fy(a){var o=(a||[]).slice(),i,j,t;for(i=o.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=o[i];o[i]=o[j];o[j]=t;}return o;}
  function byId(a,id){for(var i=0;i<(a||[]).length;i++)if(a[i]&&a[i].id===id)return a[i];return null;}
  function hi(t,sigs){
    var r=String(t==null?"":t),ts=(Array.isArray(sigs)?sigs:[]).map(function(x){return String(x||"").trim();}).filter(Boolean).sort(function(a,b){return b.length-a.length;});
    var re=ts.length?new RegExp(ts.map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|"),"gi"):SIG_RE,o="",l=0,m,h=0;
    re.lastIndex=0;
    while((m=re.exec(r))!==null){if(!m[0]){re.lastIndex++;continue;}o+=E(r.slice(l,m.index))+'<mark class="pb-sig">'+E(m[0])+"</mark>";l=m.index+m[0].length;h++;}
    return h?o+E(r.slice(l)):(ts.length?hi(r,null):E(r));
  }

  function D(c,b,ex){return"<div"+(c?' class="'+c+'"':"")+(ex||"")+">"+b+"</div>";}
  function R(b,ex){return D("pb-line-row pb-mb8",b,ex);}
  function LN(k,b,ex){return D("pb-lint-item is-"+k+" pb-mb8",b,ex);}
  function G(c,t){return'<span class="badge badge-'+c+'">'+t+"</span>";}
  function B(c,a,v,l,d,ia){return'<button type="button" class="btn '+c+'" data-v51a="'+a+'"'+(v!=null?' data-v51v="'+E(v)+'"':"")+(ia!=null?' data-v51i="'+E(ia)+'"':"")+(d?" disabled":"")+">"+l+"</button>";}
  function P(arr,act,a){return D("pb-pills",arr.map(function(x){return'<button type="button" class="pb-pill'+(act===x[0]?" is-active":"")+'" data-v51a="'+a+'" data-v51v="'+E(x[0])+'">'+E(x[1])+"</button>";}).join(""));}
  function FX(l,r){return'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;"><div style="min-width:0;flex:1 1 200px;">'+l+"</div>"+(r||"")+"</div>";}
  function OPT(os,a,pk,ans,dis,sel){
    return D("pb-opt-list",os.map(function(o,i){
      var s=pk===o,c="pb-opt-btn"+(pk!=null?(sel?(s?" is-correct":""):(o===ans?" is-correct":s?" is-wrong":"")):"");
      return'<button type="button" class="'+c+'"'+(sel&&s?' style="border-color:var(--primary,#1d4ed8);background:#eff6ff;color:#1e3a8a;"':"")+' data-v51a="'+a+'" data-v51v="'+i+'"'+(dis?" disabled":"")+">"+G(sel&&s?"blue":"slate",i+1)+"<span>"+E(o)+"</span></button>";
    }).join(""));
  }

  function stGet(){try{if(APTIS.store&&APTIS.store.get)return APTIS.store.get()||{};}catch(e){}return global.MEMORY_STORE||{};}
  function putBr(k,v){return APTIS.store&&APTIS.store.replaceBranch?APTIS.store.replaceBranch(k,v):null;}
  function getCk(arg){var ck=arg&&typeof arg==="object"&&!Array.isArray(arg)?arg:stGet().customKeys;return!ck||typeof ck!=="object"||Array.isArray(ck)?{updatedAt:0,decks:[]}:{updatedAt:ck.updatedAt||0,decks:Array.isArray(ck.decks)?ck.decks.slice():[]};}
  function getBm(){
    var b=stGet().bookmarks;
    return!b||typeof b!=="object"||Array.isArray(b)?{pins:Array.isArray(b)?b.slice():[],cram72h:{},examDayChecks:{},reverseDone:{}}:{pins:Array.isArray(b.pins)?b.pins.slice():[],cram72h:Object.assign({},b.cram72h||{}),examDayChecks:Object.assign({},b.examDayChecks||{}),reverseDone:Object.assign({},b.reverseDone||{})};
  }
  function pinB(c){var p=getBm().pins.indexOf(c)!==-1;return'<button type="button" class="btn btn-xs pb-pin-btn'+(p?" is-pinned":"")+'" data-v51a="pin" data-v51v="'+E(c)+'" aria-pressed="'+(p?"true":"false")+'">'+(p?"⭐":"☆")+"</button>";}
  function fBdg(c){var s;try{s=APTIS.fsrs&&APTIS.fsrs.getState?APTIS.fsrs.getState(c):null;}catch(e){}return!s||!s.reps?G("slate","🆕 Mới"):s.status==="bleeding"?G("red","🔴 Yếu"):(s.status==="due"||s.status==="decaying")?G("amber","🟡 Ôn"):G("green","✅ Vững");}
  function fBar(c,a){
    return D("pb-actions pb-mt8",'<span class="pb-sub" style="margin:0;font-weight:700;">FSRS:</span>'+
      [[1,"1 Quên","#fca5a5;#991b1b"],[2,"2 Khó","#fcd34d;#92400e"],[3,"3 Tốt","#6ee7b7;#065f46"],[4,"4 Dễ","#93c5fd;#1e3a8a"]].map(function(x){
        var q=x[2].split(";");return'<button type="button" class="btn btn-xs" style="border-color:'+q[0]+";color:"+q[1]+';" data-v51a="'+a+'" data-v51v="'+E(c)+'" data-v51i="'+x[0]+'">'+x[1]+"</button>";
      }).join(""));
  }
  function toast(m){try{if(global.showToast){global.showToast(m);return;}var el=global.document&&global.document.getElementById("studio-toast");if(el){el.textContent=m;el.classList.add("show");setTimeout(function(){el.classList.remove("show");},3000);}}catch(e){}}
  function spk(t,r){var c=String(t||"").trim();if(!c)return false;try{if(APTIS.audio&&APTIS.audio.speakBrE)return APTIS.audio.speakBrE(c,{rate:r||0.92});}catch(e){}return false;}
  function navDeep(c){if(!c)return false;try{if(APTIS.modules.hub&&APTIS.modules.hub.navigateToNode&&APTIS.modules.hub.navigateToNode(c))return true;var ns=String(c).split(":")[0].toLowerCase();if(global.switchTab)global.switchTab(ns==="gram"?"grammar":ns==="voc"?"vocab":ns==="trap"?"listening":ns);}catch(e){}return false;}
  function nLbl(c){var p=String(c||"").split(":"),n=p[0].toLowerCase(),r=p[1]||c;return n==="ipa"?(r==="cs_bridge"?"Nối âm BrE":r==="stress"?"Trọng âm":"IPA "+r.replace(/^pair_/,"")):n==="voc"?(r==="collocation"?"Collocation":r):n==="trap"?"Bẫy "+r:c;}
  function v51D(){return(APTIS.data&&APTIS.data.playbookV51)||{};}
  function stArr(){return Array.isArray(v51D().storyMap56)?v51D().storyMap56:[];}
  function rvArr(){return Array.isArray(v51D().reverseUnits)?v51D().reverseUnits:[];}
  function curRev(){return byId(rvArr(),S51.rvId);}

  // === S3: 56 PROMPTS -> 10 MASTER STORIES ===
  function fltSt(ss){
    var tks=N(S51.stQ).split(" ").filter(Boolean),out=[],totP=0;
    (ss||[]).forEach(function(st){
      if(S51.stId!=="all"&&st.id!==S51.stId)return;
      var ps=Array.isArray(st.coveredPrompts)?st.coveredPrompts:[],sH=N([st.id,st.titleVi,st.titleEn,st.corePlotVi,st.whoWhereWhen,st.turningPoint,st.lesson,(st.keywords6||[]).join(" ")].join(" "));
      var hit=!tks.length||tks.every(function(k){return sH.indexOf(k)!==-1;});
      var pH=!tks.length?ps:ps.filter(function(p){var x=N([p.pid,p.en,p.vi,p.twistTipVi].join(" "));return tks.every(function(k){return x.indexOf(k)!==-1;});});
      if(!tks.length||hit||pH.length){var sh=tks.length&&pH.length?pH:ps;totP+=sh.length;out.push({st:st,ps:sh,flt:!!(tks.length&&pH.length&&pH.length<ps.length),tot:ps.length});}
    });
    return{list:out,totP:totP};
  }
  function renderStRes(ss){
    var r=fltSt(ss);
    if(!r.list.length)return D("pb-card",'Không khớp "<b>'+E(S51.stQ)+'</b>".');
    return r.list.map(function(x){
      var st=x.st,kws=(st.keywords6||[]).map(function(w){return G("blue",E(w));}).join(" ");
      var hks=[["B2","green",st.sampleHookB2],["C1","purple",st.sampleHookC1]].map(function(k){return k[2]?R(FX(G(k[1],k[0])+" "+E(k[2]),B("btn-xs","spk",k[2],"🔊"))):"";}).join("");
      var psH=x.ps.map(function(p){return R(FX("<b>"+G("slate",E(p.pid||"P4"))+" "+E(p.en||"")+"</b>"+(p.vi?D("pb-sub",E(p.vi)):"")+(p.twistTipVi?'<div class="pb-exception" style="margin:4px 0 0;">🎯 <b>Neo:</b> '+E(p.twistTipVi)+"</div>":""),B("btn-primary btn-xs pb-btn","applyst",st.id,"📋 Nạp S4_STORY",false,p.pid||"")));}).join("");
      return'<article class="pb-card pb-mb12">'+D("pb-card-head",'<div><h3 class="pb-card-title">'+G("purple",E(st.id))+" "+E(st.titleVi||"")+"</h3>"+(st.titleEn?D("pb-sub",E(st.titleEn)):"")+"</div>"+G("slate",(x.flt?x.ps.length+"/"+x.tot:x.tot)+" đề"))+R("<b>🎬 Cốt lõi:</b> "+E(st.corePlotVi||""))+(kws?D("pb-actions pb-mb8",'<span class="pb-sub" style="margin:0;font-weight:700;">📝 6 từ:</span>'+kws):"")+hks+psH+"</article>";
    }).join("");
  }
  function renderStoryMap56Html(){
    var ss=stArr();
    if(!ss.length)return D("pb-card","Chưa có dữ liệu 56→10 truyện.",' id="pb-v51-storymap-wrap"');
    var tot=ss.reduce(function(a,s){return a+((s.coveredPrompts&&s.coveredPrompts.length)||0);},0),res=fltSt(ss);
    var pl=[["all","Tất cả ("+ss.length+")"]].concat(ss.map(function(s,i){return[s.id,(i+1)+". "+String(s.titleVi||s.id).slice(0,15)];}));
    return'<div id="pb-v51-storymap-wrap" style="min-width:0;max-width:100%;">'+D("pb-card pb-mb12",D("pb-card-head",'<div><h3 class="pb-card-title">🗺️ 56 Đề → 10 Truyện P4</h3><p class="pb-sub">Tìm đề không dấu → <b>📋 Nạp S4_STORY</b>.</p></div><span id="pb-v51-st-count" class="badge badge-blue">'+res.totP+"/"+tot+" đề · "+res.list.length+"/"+ss.length+" truyện</span>")+D("pb-actions pb-mb8",'<input id="pb-v51-st-search" class="pb-input" style="flex:1 1 200px;min-width:0;" type="search" value="'+E(S51.stQ)+'" placeholder="Tìm đề (museum, holiday, công nghệ...)" aria-label="Tìm 56 đề">'+(S51.stQ?B("btn-sm pb-btn","stclr","","✕"):""))+P(pl,S51.stId,"stpill"))+D("",renderStRes(ss),' id="pb-v51-st-results"')+"</div>";
  }

  // === S1: RFC-4180 CSV + SHAPE + STRICT MCQ + CUSTOM KEY FULL ===
  function parseCsvRfc4180(rawText){
    var raw=String(rawText==null?"":rawText).replace(/^\uFEFF/,"");
    if(!raw.trim())return{delimiter:",",headerSkipped:false,rows:[]};
    var cnt={",":0,"\t":0,";":0},inQ=false,ln=0,i,c,n;
    for(i=0;i<raw.length&&ln<5;i++){c=raw.charAt(i);if(c==='"'){if(inQ&&raw.charAt(i+1)==='"')i++;else inQ=!inQ;}else if(!inQ){if(c==="\n")ln++;else if(cnt[c]!==undefined)cnt[c]++;}}
    var d=cnt["\t"]>0&&cnt["\t"]>=cnt[","]&&cnt["\t"]>=cnt[";"]?"\t":(cnt[";"]>0&&cnt[";"]>=cnt[","]?";":",");
    var rows=[],row=[],f="";inQ=false;i=0;
    while(i<raw.length){
      c=raw.charAt(i);n=raw.charAt(i+1);
      if(inQ){if(c==='"'){if(n==='"'){f+='"';i+=2;continue;}inQ=false;i++;continue;}if(c==="\r"&&n==="\n"){f+="\n";i+=2;continue;}f+=c;i++;continue;}
      if(c==='"'&&!f.trim()){f="";inQ=true;i++;continue;}
      if(c===d){row.push(f.trim());f="";i++;continue;}
      if(c==="\r"||c==="\n"){row.push(f.trim());if(row.some(Boolean))rows.push(row);row=[];f="";i+=(c==="\r"&&n==="\n")?2:1;continue;}
      f+=c;i++;
    }
    if(f.length||row.length){row.push(f.trim());if(row.some(Boolean))rows.push(row);}
    var sk=false;
    if(rows.length&&rows[0].length>=2){
      var c0=N(rows[0][0]),c1=N(rows[0][1]),c2=N(rows[0][2]||"");
      var qH=/^(q|question|questions|cau hoi|prompt|stem|context|ngu canh|front|mat truoc)$/.test(c0),aH=/^(a|ans|answer|answers|correct answer|dap an|key|meaning|nghia|back|mat sau)$/.test(c1),tH=/^(m|tip|tips|meo|note|notes|explain|explanation|trap|bay|ghi chu)$/.test(c2);
      if((qH&&aH)||(qH&&tH)||(aH&&tH)){rows.shift();sk=true;}
    }
    return{delimiter:d,headerSkipped:sk,rows:rows};
  }

  function classifyAnswerShape(ans){
    var s=String(ans==null?"":ans).trim();
    if(!s)return"phrase_sentence";
    var w=s.split(/\s+/).filter(Boolean);
    if(/^(?:the\s+)?(?:man|woman|both(?:\s+speakers)?|neither|(?:speaker|person)\s*[a-d1-4])$/i.test(s))return"speaker_stance";
    if(/\b\d{1,2}\s*:\s*\d{2}\b|\b\d{1,2}(?:[:.]\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|o'clock)\b/i.test(s)||/^(?:19|20)\d{2}$/.test(s)||(w.length<=6&&(/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\b/i.test(s)||/\b(?:january|february|march|april|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/i.test(s)||/\bMay\b/.test(s)||/\b\d{1,2}(?:st|nd|rd|th)\b/i.test(s)||/\b(?:today|tomorrow|yesterday|tonight|midnight|noon|weekend|weekdays?)\b/i.test(s)||/(?:\b\d+|next|last|every|this|at|on|in)\s+(?:morning|afternoon|evening|night|week|month|year|day|hours?|minutes?)\b/i.test(s))))return"time_date";
    if(((/[£$€¥₫%]|\b(?:vnd|usd|gbp|eur|pounds?|dollars?|pence|cents?)\b/i.test(s)||/\d[\d.,]*\s*đ\b/i.test(s))&&/\d/.test(s))||/^[+-]?\d[\d.,]*\s*%?$/.test(s)||(w.length<=3&&/\d/.test(s)))return"price_number";
    return w.length===1&&/^[A-Za-z]+(?:[-'’][A-Za-z]+)*$/.test(s)?"single_word":"phrase_sentence";
  }

  function buildStrictMcq(deckItems,ci){
    var ans=String((ci&&ci.a)||"").trim(),sh=classifyAnswerShape(ans),seen={},pool=[];
    seen[ans.toLowerCase()]=true;
    (deckItems||[]).forEach(function(it){
      if(!it||!it.a)return;
      var c=String(it.a).trim(),k=c.toLowerCase();
      if(c&&!seen[k]&&classifyAnswerShape(c)===sh){seen[k]=true;pool.push(c);}
    });
    if(pool.length<3)return{ok:false,mode:"flashcard",shape:sh,available:pool.length+1,options:[],reason:"Nhóm đáp án này là deck hỗn hợp hoặc chưa đủ 4 đáp án cùng loại — tự động chuyển về Flashcard Active Recall để chống nhiễu rác"};
    return{ok:true,mode:"mcq",shape:sh,available:pool.length+1,options:fy([ans].concat(fy(pool).slice(0,3))),reason:""};
  }

  function lintRows(rows,pfx){
    var items=[],errs=[];
    rows.forEach(function(r,idx){
      var no=idx+1,q=cln(r.q,0),a=cln(r.a,0),m=cln(r.m,0),t=cln(r.t,0),raw=[q,a,m,t].concat(Array.isArray(r.d)?r.d:[]).join(" ");
      if(DATA_URI_RE.test(raw)){errs.push(pfx+no+": Cấm data URI.");return;}
      if(!q||!a){errs.push(pfx+no+(ROTE_RE.test(raw)?': Chặn key ("'+raw.slice(0,28)+'")!':": Thiếu Q/A."));return;}
      if(ROTE_RE.test(a)||BARE_RE.test(a)||ROTE_RE.test(q)){errs.push(pfx+no+': Chặn key chữ cái ("'+a.slice(0,28)+'")!');return;}
      var cd=[];if(Array.isArray(r.d))r.d.slice(0,6).forEach(function(v){var s=cln(v,CAPS.STR);if(s&&!DATA_URI_RE.test(s)&&!ROTE_RE.test(s)&&!BARE_RE.test(s))cd.push(s);});
      items.push({iid:"i"+(items.length+1),q:q.slice(0,CAPS.STR),a:a.slice(0,CAPS.STR),m:m.slice(0,CAPS.STR),t:t.slice(0,CAPS.STR),d:cd,roteWarn:false});
    });
    return{items:items,errs:errs};
  }

  function ckFail(e){S51.ckErr=Array.isArray(e)?e.slice(0,8):[e];return false;}
  function rstCk(id){S51.dkId=id;S51.rcO=[];S51.rcP=0;S51.rcF=false;S51.mcqK="";S51.mcqP=null;}
  function saveCustomDecks(){
    var md=S51.mode,errs=[],out=[],now=Date.now(),dT=cln(S51.ckTitle,100),dTp=cln(S51.ckType||"core_trigger",40)||"core_trigger";
    if(DATA_URI_RE.test(dT))return ckFail("Tên chứa data URI.");
    if(md==="paste"||md==="csv"){
      if(!dT)return ckFail("Nhập Tên bộ Key.");
      var rows=md==="paste"?String(S51.pasteIn||"").split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean).map(function(l){var p=l.split("|").map(function(x){return x.trim();});return{q:p[0]||"",a:p[1]||"",m:p[2]||"",t:p[3]||"",d:[]};}):parseCsvRfc4180(S51.csvIn).rows.map(function(c){return{q:c[0]||"",a:c[1]||"",m:c[2]||"",t:c[3]||"",d:[]};});
      if(!rows.length)return ckFail("Chưa có dữ liệu hợp lệ.");
      var lnt=lintRows(rows,md==="csv"?"CSV #":"Dòng #");
      if(lnt.errs.length)return ckFail(lnt.errs);
      if(lnt.items.length>CAPS.ITEMS)return ckFail("Vượt 60 thẻ/bộ ("+lnt.items.length+").");
      out.push({deckId:"dk_"+now,title:dT,type:dTp,createdAt:now,items:lnt.items});
    }else{
      var rJ=String(S51.jsonIn||"").trim();
      if(!rJ)return ckFail("Chọn .json hoặc dán JSON.");
      if(DATA_URI_RE.test(rJ))return ckFail("JSON chứa data URI.");
      var obj;try{obj=JSON.parse(rJ);}catch(e){return ckFail("JSON lỗi: "+(e&&e.message?e.message:""));}
      var rDk=[];
      if(obj&&typeof obj==="object"&&!Array.isArray(obj)){
        if(obj.format!==undefined&&obj.format!=="aptis_custom_key_deck_v1")return ckFail('Cần format "aptis_custom_key_deck_v1".');
        rDk=obj.deck&&typeof obj.deck==="object"?[obj.deck]:(Array.isArray(obj.decks)?obj.decks:(Array.isArray(obj.items)?[obj]:[]));
      }else if(Array.isArray(obj))rDk=obj.length&&obj[0]&&Array.isArray(obj[0].items)?obj:[{title:dT,type:dTp,items:obj}];
      if(!rDk.length)return ckFail("JSON thiếu deck/items.");
      rDk.forEach(function(dk,di){
        if(!dk||typeof dk!=="object"){errs.push("Deck #"+(di+1)+" lỗi.");return;}
        var t=cln(dk.title||dT,100),tp=cln(dk.type||dTp,40)||"core_trigger",ri=Array.isArray(dk.items)?dk.items:[];
        if(!t||DATA_URI_RE.test(t)){errs.push("Deck #"+(di+1)+": thiếu title.");return;}
        if(!ri.length||ri.length>CAPS.ITEMS){errs.push(t+": cần 1–60 thẻ.");return;}
        var jl=lintRows(ri.map(function(it){return!it||typeof it!=="object"?{q:"",a:""}:{q:it.q!=null?it.q:it.question,a:it.a!=null?it.a:it.answer,m:it.m!=null?it.m:(it.tip!=null?it.tip:it.note),t:it.t||"",d:Array.isArray(it.d)?it.d:[]};}),t+" #");
        if(jl.errs.length){errs=errs.concat(jl.errs);return;}
        out.push({deckId:"dk_"+now+(rDk.length>1?"_"+di:""),title:t,type:tp,createdAt:typeof dk.createdAt==="number"&&isFinite(dk.createdAt)?dk.createdAt:(Date.parse(dk.createdAt||"")||now),items:jl.items});
      });
      if(errs.length)return ckFail(errs);
    }
    var cur=getCk().decks,cT=cur.reduce(function(a,d){return a+((d.items&&d.items.length)||0);},0),aT=out.reduce(function(a,d){return a+d.items.length;},0);
    if(cur.length+out.length>CAPS.DECKS)return ckFail("Vượt 20 bộ Deck.");
    if(cT+aT>CAPS.TOTAL)return ckFail("Vượt 500 thẻ tổng.");
    var nxt={updatedAt:now,decks:out.concat(cur)};
    if(JSON.stringify(nxt).length>CAPS.BYTES)return ckFail("Vượt 200 KB.");
    var rs=putBr("customKeys",nxt);
    if(rs&&rs.ok===false)return ckFail("Bộ nhớ đầy (QuotaExceededError).");
    S51.ckErr=[];S51.ckTitle="";S51[md==="paste"?"pasteIn":md==="csv"?"csvIn":"jsonIn"]="";rstCk(out[0].deckId);
    toast("✅ Đã lưu "+out.length+" bộ ("+aT+" thẻ)!");return true;
  }

  function exportDeckJson(deckId){
    var dk=getCk().decks.filter(function(d){return d.deckId===deckId;})[0];
    if(!dk||!global.document||typeof Blob==="undefined")return false;
    var payload={format:"aptis_custom_key_deck_v1",exportedAt:new Date().toISOString(),deck:{deckId:dk.deckId,title:dk.title,type:dk.type||"core_trigger",createdAt:dk.createdAt,items:(dk.items||[]).map(function(it){return{iid:it.iid,q:it.q,a:it.a,m:it.m||"",t:it.t||"",d:Array.isArray(it.d)?it.d:[]};})}};
    var slug=N(dk.title||dk.deckId).replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")||"deck";
    try{
      var u=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"})),a=global.document.createElement("a");
      a.href=u;a.download="aptis_key_"+slug.slice(0,36)+".json";global.document.body.appendChild(a);a.click();global.document.body.removeChild(a);
      setTimeout(function(){try{URL.revokeObjectURL(u);}catch(e){}},9000);
      toast("📤 Đã xuất "+a.download);return true;
    }catch(e){toast("Không xuất được JSON.");return false;}
  }

  function renderCustomFullHtml(ckArg,actDk){
    var ck=getCk(ckArg),pid=actDk&&actDk.deckId?actDk.deckId:null;
    if(pid&&pid!==S51._pDk){S51._pDk=pid;rstCk(pid);}else if(!pid&&S51._pDk)S51._pDk=null;
    var tid=S51.dkId||pid,curDk=tid?ck.decks.filter(function(d){return d.deckId===tid;})[0]||null:null;
    var tot=ck.decks.reduce(function(a,d){return a+((d.items&&d.items.length)||0);},0);
    var mtr=APTIS.store&&APTIS.store.getStorageMeter?APTIS.store.getStorageMeter():{customKeysBytes:JSON.stringify(ck).length,customKeysCap:CAPS.BYTES};
    var cap=mtr.customKeysCap||CAPS.BYTES,pct=Math.min(100,Math.round((mtr.customKeysBytes/Math.max(1,cap))*100)),md=S51.mode;
    var mc={
      paste:["","","pb-v51-paste-text","1 dòng/thẻ: <code>Q | A | Mẹo</code>",S51.pasteIn,"Câu hỏi | Đáp án | Mẹo",B("btn-sm pb-btn","cksmp","","📋 Ví dụ"),"💾 Lưu"],
      csv:["pb-v51-csv-file",".csv,.tsv,.txt","pb-v51-csv-text","CSV/TSV (RFC-4180, tự bỏ header)",S51.csvIn,"question,answer,tip",B("btn-sm pb-btn","csvsmp","","📋 Mẫu CSV"),"💾 Nhập CSV"],
      json:["pb-v51-json-file",".json,application/json","pb-v51-json-text","JSON (<code>aptis_custom_key_deck_v1</code>)",S51.jsonIn,'{"format":"aptis_custom_key_deck_v1","deck":{...}}',"","💾 Nhập JSON"]
    }[md]||[];

    var h='<div id="pb-v51-custom-wrap" style="min-width:0;max-width:100%;">'+
      D("pb-card pb-mb12",D("pb-card-head",'<div><h3 class="pb-card-title">📥 Custom Key Full</h3><p class="pb-sub">Paste · CSV/TSV · JSON · Strict MCQ</p></div>'+G("slate",(mtr.customKeysBytes/1024).toFixed(1)+"/"+Math.round(cap/1024)+" KB · "+ck.decks.length+"/20 bộ · "+tot+"/500 thẻ"))+
      D("pb-meter-track",'<div class="pb-meter-fill'+(pct>85?" is-danger":pct>65?" is-warn":"")+'" style="width:'+pct+'%;"></div>')+
      D("pb-toolbar pb-mt8",P([["paste","📋 Dán (|)"],["csv","📊 CSV/TSV"],["json","📦 .json"]],md,"ckmode"))+
      D("pb-grid-2",D("",'<label for="pb-v51-ck-title" class="pb-sub"><b>Tên bộ Key</b></label><input id="pb-v51-ck-title" class="pb-input" type="text" maxlength="100" value="'+E(S51.ckTitle)+'" placeholder="Bộ Key mới...">')+D("",'<label for="pb-v51-ck-type" class="pb-sub"><b>Loại</b></label><select id="pb-v51-ck-type" class="pb-select">'+[["core_trigger","Core"],["listen_signal","Listening"],["r2_chain","R2"],["r3_matrix","R3"],["r4_heading","R4"]].map(function(o){return'<option value="'+o[0]+'"'+(S51.ckType===o[0]?" selected":"")+">"+o[1]+"</option>";}).join("")+"</select>"))+
      (mc[0]?D("pb-mt8",'<label for="'+mc[0]+'" class="pb-sub"><b>Chọn tệp</b></label><input type="file" id="'+mc[0]+'" class="pb-input" style="padding:6px;" accept="'+mc[1]+'">'):"")+
      D("pb-mt8",'<label for="'+mc[2]+'" class="pb-sub"><b>'+mc[3]+'</b></label><textarea id="'+mc[2]+'" class="pb-textarea" placeholder="'+E(mc[5])+'">'+E(mc[4])+"</textarea>")+
      D("pb-actions pb-mt8",mc[6]+B("btn-primary btn-sm pb-btn","cksave","",mc[7]))+
      (S51.ckErr.length?LN("err pb-mt8",'<b>🚫 Lỗi kiểm định:</b><ul style="margin:4px 0 0 18px;padding:0;">'+S51.ckErr.map(function(e){return"<li>"+E(e)+"</li>";}).join("")+"</ul>",' role="alert"'):""));

    if(ck.decks.length){
      h+=D("pb-grid-2 pb-mb12",ck.decks.map(function(dk){
        var age=Math.floor((Date.now()-Number(dk.createdAt||Date.now()))/86400000);
        return D("pb-card"+(curDk&&curDk.deckId===dk.deckId?" is-flash":""),D("pb-card-head","<b>"+E(dk.title)+"</b>"+G("blue",((dk.items&&dk.items.length)||0)+" thẻ"))+D("pb-sub pb-mb8",E(dk.type||"")+" · "+new Date(Number(dk.createdAt)||Date.now()).toLocaleDateString("vi-VN"))+(age>30?LN("warn","⚠️ Key &gt; 30 ngày ("+age+"d)!"):"")+D("pb-actions",B("btn-primary btn-xs pb-btn","ckplay",dk.deckId,"🃏 Luyện tập")+B("btn-xs pb-btn","ckexp",dk.deckId,"📤 Xuất .json")+B("btn-xs pb-btn","ckdel",dk.deckId,"🗑️ Xóa")));
      }).join(""));
    }

    if(curDk&&curDk.items&&curDk.items.length){
      if(S51.rcO.length!==curDk.items.length){S51.rcO=fy(curDk.items.map(function(_,i){return i;}));S51.rcP=0;S51.rcF=false;}
      var pos=Math.max(0,Math.min(S51.rcO.length-1,S51.rcP));S51.rcP=pos;
      var ci=curDk.items[S51.rcO[pos]];
      if(ci){
        var cid="ckey:"+curDk.deckId+"_"+ci.iid,shFl=S51.ckPM!=="mcq",body="";
        if(S51.ckPM==="mcq"){
          var mk=curDk.deckId+"|"+ci.iid+"|"+S51.rcR;
          if(S51.mcqK!==mk||!S51.mcqR){S51.mcqK=mk;S51.mcqR=buildStrictMcq(curDk.items,ci);S51.mcqP=null;}
          if(!S51.mcqR.ok){shFl=true;body+=LN("warn","🛡️ <b>"+E(S51.mcqR.shape)+" ("+S51.mcqR.available+"/4):</b> "+E(S51.mcqR.reason),' role="status"');}
          else{
            body+=D("pb-sub pb-mb8","Shape: <code>"+E(S51.mcqR.shape)+"</code>")+OPT(S51.mcqR.options,"ckmcqopt",S51.mcqP,ci.a,S51.mcqP!==null,false);
            if(S51.mcqP!==null)body+=LN((S51.mcqP===ci.a?"ok":"err")+" pb-mt8","<b>"+(S51.mcqP===ci.a?"✓ Đúng!":"✕ Chuẩn:")+"</b> "+E(ci.a))+(ci.m?D("pb-exception pb-mt8","💡 "+hi(ci.m,null)):"")+fBar(cid,"ckfsrs");
          }
        }
        if(shFl)body+=!S51.rcF?B("btn-primary btn-sm pb-btn","ckflip","","👁️ Lật đáp án &amp; mẹo"):LN("ok","<b>✅ Đáp án:</b> "+E(ci.a))+(ci.m?D("pb-exception","💡 "+hi(ci.m,null)):"")+fBar(cid,"ckfsrs");
        h+=D("pb-card",D("pb-card-head",G("purple","🃏 "+E(curDk.title)+" ("+(pos+1)+"/"+curDk.items.length+")")+D("pb-actions",fBdg(cid)+pinB(cid)))+D("pb-toolbar",P([["flashcard","🃏 Flashcard Active Recall"],["mcq","⚡ MCQ Đồng dạng (Strict)"]],S51.ckPM,"ckpmode"))+R(hi(ci.q,null),' style="font-size:15px;font-weight:700;padding:12px;"')+body+D("pb-actions pb-mt8",B("btn-sm pb-btn","cknav",-1,"← Trước")+B("btn-sm pb-btn","cknav",1,"Tiếp →")+B("btn-sm pb-btn","ckshuf","","🔀 Xáo")),' data-pb-item-id="'+E(cid)+'"');
      }
    }
    return h+"</div>";
  }

  // === S2: 5-STEP LISTENING REVERSE WIZARD ===
  function clrRvT(){if(S51.rvT){clearInterval(S51.rvT);S51.rvT=null;}}
  function start20s(u){
    clrRvT();if(!u||S51.rvSt!==5||S51.b5P[u.id]!==undefined)return;
    S51.rvRem=20;
    S51.rvT=setInterval(function(){
      var el=global.document&&global.document.getElementById("pb-v51-rv-clk");
      if(!el||S51.rvSt!==5||S51.b5P[u.id]!==undefined){clrRvT();return;}
      S51.rvRem=Math.max(0,S51.rvRem-1);el.textContent="⏱️ "+S51.rvRem+"s";
      el.classList.toggle("badge-amber",S51.rvRem<=8&&S51.rvRem>3);el.classList.toggle("badge-red",S51.rvRem<=3);
      if(S51.rvRem<=0)clrRvT();
    },1000);
  }
  function rvOpts(m,u){if(!m[u.id]&&Array.isArray(u.options))m[u.id]=fy(u.options);return m[u.id]||[];}
  function rvAud(rs){return D("pb-actions pb-mb8",rs.map(function(r,i){return B((i?"":"btn-primary ")+"btn-xs pb-btn","rvplay",r[0],r[1]);}).join("")+B("btn-xs pb-btn","rvstop","","⏹️ Dừng"));}
  function recErr(u,ck){
    var cf=CAUSES[ck];if(!cf)return;
    var node=cf[1]||u.trapNode||"trap:L2";S51.rvC[u.id]=ck;
    var st=APTIS.store;if(!st||!st.get||!st.patchBranch)return;
    var ek="rev_"+String(u.id).replace(/[^a-zA-Z0-9_]/g,"_"),eg=Object.assign({},st.get().errorGraph||{}),pv=eg[ek],b1=S51.b1P[u.id];
    eg[ek]={id:ek,tab:"listening",mock:Number(u.mockIdx)||0,qid:u.id,part:u.part,topic:"Học Ngược "+u.part,stem:String(u.question||u.titleVi||"").slice(0,220),userAnswer:b1!==undefined?String(b1):"(Chưa chọn B1)",correctAnswer:String(u.answer||""),explain_vi:String(u.explainVi||"").slice(0,240),cause:ck,nodes:[node],wrong:(pv?Number(pv.wrong)||0:0)+1,heal:0,st:"bleeding",ts:st.todayDay?st.todayDay():Math.floor(Date.now()/86400000)};
    st.patchBranch("errorGraph",eg);
    if(APTIS.modules.hub){if(APTIS.modules.hub.renderGraveyard)APTIS.modules.hub.renderGraveyard();if(APTIS.modules.hub.renderAutopilotHero)APTIS.modules.hub.renderAutopilotHero();}
    toast("Đã ghi '"+cf[0]+"' vào Sổ Lỗi!");
  }

  function renderReverseWizardHtml(){
    var us=rvArr();
    if(!us.length)return D("pb-card","Chưa có dữ liệu Học Ngược.",' id="pb-v51-rev-wrap"');
    var dn=getBm().reverseDone||{},dc=us.filter(function(u){return!!dn[u.id];}).length,vis=us.filter(function(u){return S51.rvPt==="all"||u.part===S51.rvPt;});
    if(!vis.length){S51.rvPt="all";vis=us;}
    var u=byId(vis,S51.rvId)||vis[0];S51.rvId=u.id;
    var step=Math.max(1,Math.min(5,S51.rvSt||1));S51.rvSt=step;
    var pc={all:us.length,L1:0,L2:0,L3:0,L4:0};us.forEach(function(x){if(pc[x.part]!==undefined)pc[x.part]++;});

    var hdr=D("pb-card pb-mb12",D("pb-card-head",'<div><h3 class="pb-card-title">🔁 Listening Học Ngược 5 Bước (§260)</h3><p class="pb-sub">Nghe chay → Mổ chữ → Gắn lỗi → Tắt chữ → Chốt 20s.</p></div>'+G(dc>=us.length?"green":"blue",dc+"/"+us.length+" đã hoàn thành"))+
      D("pb-toolbar",P([["all","Tất cả ("+pc.all+")"],["L1","P1 ("+pc.L1+")"],["L2","P2 ("+pc.L2+")"],["L3","P3 ("+pc.L3+")"],["L4","P4 ("+pc.L4+")"]],S51.rvPt,"rvpart"))+
      P(vis.map(function(x,i){return[x.id,(dn[x.id]?"✅ ":"")+x.part+" · "+String(x.titleVi||("Bài "+(i+1))).slice(0,16)];}),u.id,"rvunit"));

    var body="",scr=(step===2||step===3)?R((step===2?"<b>📜 Transcript:</b><br>":"")+hi(u.script||"",u.pivotSignals),' style="font-size:13.5px;line-height:1.6;"'):"";
    if(step===1){
      body=LN("warn pb-mt8","🎧 <b>B1 — Nghe Chay 1.0x (Ẩn 100% Transcript):</b> Chọn đáp án tạm.")+rvAud([["1","🔊 Nghe Chay (1.0x)"]])+'<p style="font-size:14px;font-weight:700;margin:0 0 8px;">'+E(u.question)+"</p>"+OPT(rvOpts(S51.b1O,u),"rvb1pick",S51.b1P[u.id],u.answer,false,true);
    }else if(step===2){
      var cs=Array.isArray(u.connectedSpeechFocus)?u.connectedSpeechFocus:[],dl=["ipa:cs_bridge"];
      if(u.trapNode&&dl.indexOf(u.trapNode)===-1)dl.push(u.trapNode);
      (u.linkNodes||[]).forEach(function(n){if(n&&dl.indexOf(n)===-1&&dl.length<4)dl.push(n);});
      body=D("pb-mt8",rvAud([["0.75","🐢 0.75x"],["0.85","🐢 0.85x"],["1","🔊 1.0x"]])+scr+(cs.length?D("pb-grid-2 pb-mb8",cs.map(function(c){return D("pb-decode-chip",D("pb-card-head","<b>"+E(c.phrase||"")+"</b>"+B("btn-xs","spk",c.phrase||"","🔊"),' style="margin-bottom:2px;"')+(c.ipa?D("",E(c.ipa),' style="color:var(--primary-dark,#1e3a8a);font-family:var(--mono,monospace);"'):"")+D("pb-sub",E(c.noteVi||"")));}).join("")):"")+D("pb-actions pb-mb8",dl.map(function(n){return B("btn-xs","deep",n,"🔗 "+E(nLbl(n)));}).join("")));
    }else if(step===3){
      var curC=S51.rvC[u.id]||"",selNode=curC&&(CAUSES[curC][1]||u.trapNode||"trap:L2");
      body=D("pb-mt8",rvAud([["0.85","🐢 0.85x"],["1","🔊 1.0x"]])+scr+D("pb-reflex-box pb-mb8",'<div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">🩹 Gắn lỗi (<code>errorGraph</code> · 🔴 Bleeding):</div>'+D("pb-actions",Object.keys(CAUSES).map(function(k){return'<button type="button" class="cause-tag-btn pb-btn'+(curC===k?" is-selected":"")+'" data-v51a="rvcause" data-v51v="'+k+'">'+CAUSES[k][0]+"</button>";}).join(""))+(selNode?LN("ok pb-mt8",FX("<b>"+E(CAUSES[curC][0])+"</b> → <code>"+E(selNode)+"</code>",B("btn-primary btn-xs","deep",selNode,"🛠️ Vá gốc →"))):"")));
    }else if(step===4){
      body=LN("ok pb-mt8","🙈 <b>B4 — Tắt Transcript 100%:</b> Nghe kiểm tra 1.0x.")+rvAud([["1","🔊 Nghe Kiểm Tra (1.0x)"]])+R("<em>"+E(u.question)+"</em>");
    }else{
      var b5P=S51.b5P[u.id],b1P=S51.b1P[u.id],resH="";
      if(b5P!==undefined){
        var b1Ok=b1P===u.answer,b5Ok=b5P===u.answer,msg=b5Ok?(b1P===undefined?"✅ Chốt chuẩn B5!":b1Ok?"🏆 Vững 2/2!":"🎉 Bứt phá: B1 ✕ → B5 ✓!"):"🔍 Xem giải thích & nghe lại B2.";
        resH=LN(b5Ok?"ok":"err","<b>"+E(msg)+"</b>"+D("pb-mt8","<b>B1:</b> "+E(b1P!==undefined?b1P:"Chưa chọn")+(b1P!==undefined?(b1Ok?" ✓":" ✕"):"")+" · <b>B5:</b> "+E(b5P)+(b5Ok?" ✓":" ✕")+" · <b>Chuẩn:</b> "+E(u.answer)))+D("pb-exception","💡 "+E(u.explainVi||""))+fBar(u.id,"rvfsrs");
      }
      body=D("pb-reflex-box pb-mb8 pb-mt8",D("pb-card-head",'<b>⏱️ B5 — Chốt Xuôi 20s</b>'+D("pb-actions",'<span id="pb-v51-rv-clk" class="badge badge-'+(S51.rvRem<=3?"red":S51.rvRem<=8?"amber":"blue")+'">⏱️ '+S51.rvRem+"s</span>"+(b5P===undefined?B("btn-xs","rvb5rst","","↺ 20s"):"")),' style="margin-bottom:6px;"')+'<p style="font-size:14px;font-weight:700;margin:0 0 8px;">'+E(u.question)+"</p>"+OPT(rvOpts(S51.b5O,u),"rvb5pick",b5P,u.answer,b5P!==undefined,false))+resH;
    }

    var nxLbl=["","","Bước 2: Mở Transcript →","Bước 3: Khớp & Gắn Lỗi →","Bước 4: Tắt Transcript →","Bước 5: Chốt 20s →"];
    var foot=D("pb-actions pb-mt8",(step>1?B("btn-sm pb-btn","rvstep",step-1,"← B"+(step-1)):"")+(step<5?B("btn-primary btn-sm pb-btn","rvstep",step+1,nxLbl[step+1]):B("btn-primary btn-sm pb-btn","rvnext","","Bài tiếp →")));
    var card=D("pb-card",D("pb-card-head","<div>"+D("pb-actions",G("blue",E(u.part))+(dn[u.id]?G("green","✅ Xong"):"")+fBdg(u.id))+'<h3 class="pb-card-title pb-mt8">'+E(u.titleVi||u.id)+"</h3></div>"+pinB(u.id))+P([["1","B1 Nghe"],["2","B2 Transcript"],["3","B3 Lỗi"],["4","B4 Tắt Chữ"],["5","B5 20s"]],String(step),"rvstep")+body+foot,' data-pb-item-id="'+E(u.id)+'"');
    return'<div id="pb-v51-rev-wrap" style="min-width:0;max-width:100%;">'+hdr+card+"</div>";
  }

  // === SEARCH, OPEN & BIND ===
  function getExtraSearchIndex(){
    var out=[];
    stArr().forEach(function(st){
      var ps=Array.isArray(st.coveredPrompts)?st.coveredPrompts:[],l2=st.corePlotVi||"",l3=(st.keywords6||[]).join(" · ");
      out.push({canonId:"form:S4_STORY:B2",kind:"form",skill:"speaking",skills:["speaking"],badge:"🗺️ P4 Story · "+st.id,title:(st.titleVi||st.id)+" ("+ps.length+" đề)",line2:l2,line3:l3,ttsText:st.sampleHookB2||"",_normTitle:N((st.titleVi||"")+" "+(st.titleEn||"")),_normAll:N(["speaking p4 56 de 10 truyen",st.id,st.titleVi,st.titleEn,l2,l3,ps.map(function(p){return[p.pid,p.en,p.vi,p.twistTipVi].join(" ");}).join(" ")].join(" "))});
    });
    rvArr().forEach(function(u){
      var l2=u.question||"",l3=(u.pivotSignals||[]).join(", ")+(u.explainVi?" · "+u.explainVi:"");
      out.push({canonId:u.id,kind:"key",skill:"listening",skills:["listening"],badge:"🔁 Học Ngược "+(u.part||""),title:u.titleVi||u.id,line2:l2,line3:l3,ttsText:u.question||"",_normTitle:N("listening hoc nguoc "+(u.part||"")+" "+(u.titleVi||"")),_normAll:N([u.id,"listening hoc nguoc 5 buoc",u.part,u.titleVi,l2,l3].join(" "))});
    });
    return out;
  }

  function rf(k){
    var cfg=[["pb-v51-storymap-wrap",renderStoryMap56Html],["pb-v51-custom-wrap",renderCustomFullHtml],["pb-v51-rev-wrap",renderReverseWizardHtml]][k];
    var pb=APTIS.modules&&APTIS.modules.playbook,d=global.document;
    if(pb&&typeof pb.refresh==="function"&&d&&d.querySelector('[data-pb-built="1"]')){pb.refresh();return;}
    var w=d&&d.getElementById(cfg[0]);
    if(w&&w.parentNode){var t=d.createElement("div");t.innerHTML=cfg[1]();if(t.firstChild)w.parentNode.replaceChild(t.firstChild,w);}
  }
  function doFsrs(v,el,k){var g=parseInt(el.getAttribute("data-v51i"),10)||3;try{if(APTIS.fsrs&&APTIS.fsrs.review)APTIS.fsrs.review(v,g);}catch(e){}toast("✓ FSRS mức "+g+".");rf(k);}

  function openReverseUnit(uid){
    var t=String(uid||"").trim(),m=byId(rvArr(),t)||byId(rvArr(),"key:"+t);
    if(!m)return false;
    clrRvT();S51.rvPt="all";S51.rvId=m.id;S51.rvSt=1;
    delete S51.b1P[m.id];delete S51.b5P[m.id];delete S51.b5O[m.id];S51.b1O[m.id]=fy(m.options||[]);
    if(global.document&&global.document.getElementById("pb-v51-rev-wrap"))rf(2);
    return true;
  }

  var ACT51={
    stpill:function(v){S51.stId=v||"all";rf(0);},
    stclr:function(){S51.stQ="";rf(0);},
    applyst:function(v,el){
      var st=byId(stArr(),v);if(!st)return;
      var pid=el&&el.getAttribute("data-v51i"),pr=(st.coveredPrompts||[]).filter(function(p){return p.pid===pid;})[0]||(st.coveredPrompts||[])[0]||null;
      var pb=APTIS.modules&&APTIS.modules.playbook;
      if(pb&&typeof pb.applyStoryToForm==="function")pb.applyStoryToForm(st.defaultSlots||{},pr);
      else if(pb&&typeof pb.openItem==="function"){pb.openItem("form:S4_STORY:B2");toast("📋 Đã mở S4_STORY.");}
    },
    spk:function(v){spk(v,0.92);},
    pin:function(v){var bm=getBm(),i=bm.pins.indexOf(v);if(i!==-1){bm.pins.splice(i,1);toast("Đã bỏ ghim.");}else{if(bm.pins.length>=80){toast("Tối đa 80 ghim.");return;}bm.pins.unshift(v);toast("⭐ Đã ghim!");}putBr("bookmarks",bm);rf(1);},
    deep:navDeep,
    ckmode:function(v){S51.mode=v;S51.ckErr=[];rf(1);},
    cksmp:function(){var sm=(APTIS.data&&APTIS.data.digitizedKeys&&APTIS.data.digitizedKeys.customKeySample)||{};S51.ckTitle=sm.title||"Ví dụ Key";S51.pasteIn=sm.text||"";S51.ckErr=[];rf(1);},
    csvsmp:function(){S51.ckTitle=S51.ckTitle||"Mẫu CSV";S51.csvIn='question,answer,tip\n"Hẹn khám (Tue, actually Wed)",Wednesday at 2:15,"Bẫy đổi ý"\n"Hạn nộp tháng sau",14th November,"Soi -teen"';S51.ckErr=[];rf(1);},
    cksave:function(){saveCustomDecks();rf(1);},
    ckplay:function(v){rstCk(v);rf(1);},
    ckexp:exportDeckJson,
    ckdel:function(v){putBr("customKeys",{updatedAt:Date.now(),decks:getCk().decks.filter(function(d){return d.deckId!==v;})});if(APTIS.store&&APTIS.store.purgeOrphanCkeyCards)APTIS.store.purgeOrphanCkeyCards(v);if(S51.dkId===v){S51._pDk=null;rstCk(null);}toast("🗑️ Đã xóa Deck.");rf(1);},
    ckpmode:function(v){S51.ckPM=v==="mcq"?"mcq":"flashcard";S51.mcqP=null;rf(1);},
    ckflip:function(){S51.rcF=true;rf(1);},
    cknav:function(v){var l=Math.max(1,S51.rcO.length);S51.rcP=(S51.rcP+(parseInt(v,10)||1)+l)%l;S51.rcF=false;S51.mcqK="";S51.mcqP=null;rf(1);},
    ckshuf:function(){S51.rcRnd++;rstCk(S51.dkId);rf(1);},
    ckmcqopt:function(v){if(!S51.mcqR||!S51.mcqR.ok||S51.mcqP!==null)return;var o=S51.mcqR.options[parseInt(v,10)];if(o!==undefined){S51.mcqP=o;rf(1);}},
    ckfsrs:function(v,el){doFsrs(v,el,1);},
    rvpart:function(v){clrRvT();S51.rvPt=v||"all";S51.rvSt=1;rf(2);},
    rvunit:function(v){clrRvT();S51.rvId=v;S51.rvSt=1;rf(2);},
    rvstep:function(v){clrRvT();var s=Math.max(1,Math.min(5,parseInt(v,10)||1));S51.rvSt=s;var u=curRev()||rvArr()[0];if(u&&s===5&&!S51.b5O[u.id])S51.b5O[u.id]=fy(u.options||[]);rf(2);if(u&&s===5)start20s(u);},
    rvplay:function(v){var u=curRev();if(u){try{if(APTIS.audio&&APTIS.audio.playSegment){APTIS.audio.playSegment({src:u.audioSrc,start:u.clipStart,end:u.clipEnd,rate:parseFloat(v)||1,fallbackText:u.question});return;}}catch(e){}spk(u.question,parseFloat(v)||0.92);}},
    rvstop:function(){try{if(APTIS.audio&&APTIS.audio.stopAll)APTIS.audio.stopAll();}catch(e){}},
    rvb1pick:function(v){var u=curRev();if(!u)return;var o=rvOpts(S51.b1O,u)[parseInt(v,10)];if(o!==undefined){S51.b1P[u.id]=o;rf(2);}},
    rvcause:function(v){var u=curRev();if(u){recErr(u,v);rf(2);}},
    rvb5rst:function(){var u=curRev();if(u){S51.rvRem=20;rf(2);start20s(u);}},
    rvb5pick:function(v){var u=curRev();if(!u||S51.b5P[u.id]!==undefined)return;var o=rvOpts(S51.b5O,u)[parseInt(v,10)];if(o!==undefined){clrRvT();S51.b5P[u.id]=o;var bm=getBm();bm.reverseDone[u.id]=true;putBr("bookmarks",bm);rf(2);}},
    rvfsrs:function(v,el){doFsrs(v,el,2);},
    rvnext:function(){clrRvT();var vis=rvArr().filter(function(u){return S51.rvPt==="all"||u.part===S51.rvPt;});if(!vis.length)return;var idx=-1,i;for(i=0;i<vis.length;i++)if(vis[i].id===S51.rvId){idx=i;break;}S51.rvId=vis[(idx+1)%vis.length].id;S51.rvSt=1;rf(2);}
  };

  var INP_MAP={"pb-v51-ck-title":"ckTitle","pb-v51-paste-text":"pasteIn","pb-v51-csv-text":"csvIn","pb-v51-json-text":"jsonIn"};
  function bindEvents(rootEl){
    var doc=global.document,root=rootEl||(doc&&(doc.getElementById("pb-main-body")||doc.getElementById("playbook-studio-root")));
    if(!root||root.dataset.pbV51Bound==="1")return false;
    root.dataset.pbV51Bound="1";
    root.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-v51a]");if(t&&ACT51[t.getAttribute("data-v51a")])ACT51[t.getAttribute("data-v51a")](t.getAttribute("data-v51v"),t);});
    root.addEventListener("input",function(e){
      var t=e.target;if(!t)return;
      if(t.id==="pb-v51-st-search"){
        S51.stQ=t.value;
        var st=stArr(),rH=doc&&doc.getElementById("pb-v51-st-results"),cb=doc&&doc.getElementById("pb-v51-st-count");
        if(rH){rH.innerHTML=renderStRes(st);if(cb){var r=fltSt(st),tot=st.reduce(function(a,s){return a+((s.coveredPrompts&&s.coveredPrompts.length)||0);},0);cb.textContent=r.totP+"/"+tot+" đề · "+r.list.length+"/"+st.length+" truyện";}}else rf(0);
      }else if(INP_MAP[t.id])S51[INP_MAP[t.id]]=t.value;
    });
    root.addEventListener("change",function(e){
      var t=e.target;if(!t)return;
      if(t.id==="pb-v51-ck-type")S51.ckType=t.value;
      else if(t.id==="pb-v51-csv-file"||t.id==="pb-v51-json-file"){
        var f=t.files&&t.files[0];if(!f||typeof global.FileReader!=="function")return;
        if(f.size>512*1024){S51.ckErr=["Tệp > 512 KB."];rf(1);return;}
        var isCsv=t.id==="pb-v51-csv-file",rd=new global.FileReader();
        rd.onload=function(){var txt=String(rd.result||"");if(isCsv){S51.csvIn=txt;if(!S51.ckTitle)S51.ckTitle=String(f.name||"").replace(/\.(csv|tsv|txt)$/i,"").slice(0,100);}else S51.jsonIn=txt;S51.ckErr=[];rf(1);};
        rd.onerror=function(){S51.ckErr=["Không đọc được tệp."];rf(1);};
        rd.readAsText(f,"UTF-8");
      }
    });
    return true;
  }

  APTIS.modules.playbookV51={
    renderStoryMap56Html:renderStoryMap56Html,renderCustomFullHtml:renderCustomFullHtml,renderReverseWizardHtml:renderReverseWizardHtml,
    bindEvents:bindEvents,openReverseUnit:openReverseUnit,getExtraSearchIndex:getExtraSearchIndex,
    parseCsvRfc4180:parseCsvRfc4180,classifyAnswerShape:classifyAnswerShape,buildStrictMcq:buildStrictMcq
  };
})(typeof window!=="undefined"?window:globalThis);
