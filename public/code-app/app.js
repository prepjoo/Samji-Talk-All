{
const PKS=['P1','R','E','P2'];
const PSL={P1:{name:'주장',q:'무엇을 만들까?',c:'var(--red)'},R:{name:'근거',q:'누가, 왜 쓸까?',c:'var(--blue)'},E:{name:'증명',q:'예를 들면 어떻게 될까?',c:'var(--green)'},P2:{name:'다시 주장',q:'그래서 무엇을 만들까? (다른 말로 한 번 더)',c:'var(--red)'}};
const WHS=[
 {id:'prep',verb:'만들어 줘',steps:['주장','근거','증명','다시 주장'],name:'첫째 코드',en:'1-2-3-1',desc:'AI에게 만들고 싶은 앱의 기능을 설명하는 방법',order:'주장 → 근거 → 증명 → 다시 주장',open:true},
 {id:'awha',verb:'고쳐 줘',steps:['행동','이유','방법','다시 행동'],name:'둘째 코드',en:'1-2-2-1',desc:'AI에게 만든 앱을 고치게 하는 방법',order:'행동 → 이유 → 방법 → 다시 행동',open:true},
 {id:'crib',verb:'뭘 만들까',steps:['문제 상황','손실','아이디어','이익'],name:'셋째 코드',en:'3-2-1-2',desc:'AI에게 어떤 앱을 만들어야 하는지 설명하는 방법',order:'문제 상황 → 손실 → 아이디어 → 이익',open:true}
];
const SIZE={'일곱 살 동생':'dong','동생이':'dong','할머니':'halmeoni','할머니가':'halmeoni'};
const WHY={P1:'무엇을 만들지가 없어요.',R:'누가, 왜 쓰는지가 없어요.',E:'무엇이 몇 개, 어떻게 되는지가 없어요.',P2:'처음의 주장을 다시 말하지 않고 다른 것을 시켰어요.'};
const MISS={
 P1:'첫 줄에 무엇을 만들지가 없어서, 엉뚱하게 양말 정리 앱이 만들어졌어요.',
 R:'누가 쓰는지가 없어서 거인용처럼 버튼이 화면보다 크게 만들어졌어요.',
 E:'예를 들어 어떻게 되는지가 없어서, 양말·돌멩이 같은 아무거나 들어갔어요.',
 P2:'마지막에 주장을 다시 말하지 않아서, 무엇을 만들던 중인지 잊고 계속 만드는 중이에요.'
};
const ORD=n=>['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째'][n-1]||n+'번째';
const parseSeg=t=>t.split(/(\{[a-z]+\})/).filter(Boolean).map(x=>/^\{[a-z]+\}$/.test(x)?{b:x.slice(1,-1)}:x);
function hashSort(arr,seed){let h=0;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;return arr.map(x=>{h=(h*1103515245+12345)>>>0;return [h,x]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const QS=DATA.map((m,mi)=>{
  const tt=m.tt||'아무거나 뽑기',tp=m.tp||['구름','양말 노래','코끼리 재채기'];
  const eSay=m.kind==='quiz'?'문제 수가 없어서 문제가 천 개나 생겼어요.':m.kind==='check'?'무엇을 할지가 없어서 할 일이 백 개나 생겼어요.':'얼마나, 어떻게가 없어서 버튼이 백 개나 생겼어요.';
  const say={P1:`무엇을 만들지 분명하지 않아서, 엉뚱하게 '${tt}' 앱이 만들어졌어요.`,R:'누가 쓰는지가 없어서 글자와 버튼이 개미 크기로 만들어졌어요.',E:eSay,P2:'마지막에 다른 것을 시켜서, 시키지 않은 노래 부르기와 날씨 보기가 붙었어요.'};
  const pair={P1:m.P,R:[m.R[0],(mi%2?'왜냐하면 ':'')+m.R[1]],E:[m.E[0],['','예를 들면 ','구체적으로 말하면 '][mi%3]+m.E[1]],P2:[`그러니까 내가 바라는 건 ${m.title} 앱이야.`,m.Z[1]]},ids={P1:['a','e'],R:['f','b'],E:['c','g'],P2:['h','d']};
  const blocks=[];
  for(const k of PKS){
    blocks.push({id:ids[k][0],k,ok:1,seg:parseSeg(pair[k][0])});
    blocks.push({id:ids[k][1],k,ok:0,seg:parseSeg(pair[k][1]),why:k==='E'&&m.kind==='quiz'?'몇 문제인지, 보기는 몇 개인지 없어요.':WHY[k],say:say[k]});
  }
  return {...m,wh:'prep',tt,tp,txt:m.txt||[],blocks:hashSort(blocks,m.id)};
});

/* ---------- 아하 창고: 프렙에서 만든 앱의 고장을 고치게 하기 ---------- */
const AKS=['A1','W','H','A2'];
const ASL={A1:{name:'행동',q:'무엇을 고칠까?',c:'var(--red)'},W:{name:'이유',q:'왜 고쳐야 할까?',c:'var(--blue)'},H:{name:'방법',q:'어떻게, 얼마나 고칠까?',c:'var(--blue)'},A2:{name:'다시 행동',q:'무엇은 그대로 두고, 무엇부터 고칠까?',c:'var(--red)'}};
const AWHY={A1:'무엇을 고칠지가 없어요.',W:'무엇이 문제인지가 없어요.',H:'어떻게, 얼마나 고칠지가 없어요.',A2:'무엇은 그대로 둘지가 없어요.'};
const ASAY={A1:'무엇을 고칠지가 없어서, 엉뚱하게 제목 색만 바뀌었어요. 고장은 그대로예요.',W:'무엇이 문제인지가 없어서, 고장 위에 "문제없어요!" 스티커만 붙였어요.',H:'얼마나 고칠지가 없어서, 너무 많이 고쳐 글자와 버튼이 화면보다 커졌어요.',A2:'무엇은 그대로 둘지가 없어서, 잘 되던 제목과 버튼까지 바뀌었어요.'};
const DEFECT={draw:'repeat',quiz:'nofb',check:'tiny',timer:'silent',counter:'step'};
function awText(p){
  const t=p.title,v=p.vals,first=(v.items||'').split(/[,，、]/)[0].trim();
  const s=p.step||1,u=p.unit||'',done=String(p.done||'').replace(/\{([a-z]+)\}/g,(_,k)=>v[k]??'');
  return {
   repeat:{sym:`뽑을 때마다 '${first}'만 연달아 나와요.`,
    A1:[`${t}에서 같은 게 연달아 나오지 않게 바꿔 줘.`,'앱이 좀 이상해, 고쳐 줘.'],
    W:[`지금 '${first}'만 세 번 연속 나와서 뽑는 재미가 없기 때문이야.`,'뽑기는 원래 재밌어야 하니까.'],
    H:['방금 나온 것은 다음 한 번은 빼고 뽑아 줘.','더 좋게 해 줘.'],
    A2:['버튼과 목록은 그대로 두고, 이것부터 고쳐 줘.','전부 새로 만들어 줘.']},
   nofb:{sym:'보기를 눌러도 맞았는지 틀렸는지 알려 주지 않아요.',
    A1:[`${t}에서 맞았는지 틀렸는지 알려 주게 바꿔 줘.`,'퀴즈가 이상해, 고쳐 줘.'],
    W:['지금은 보기를 눌러도 아무 말이 없어서 내가 맞혔는지 모르기 때문이야.','퀴즈는 원래 어려우니까.'],
    H:['보기를 누르면 바로 아래에 "맞았어요!"나 "틀렸어요. 정답은 ○○"를 보여 줘.','알아서 잘 알려 줘.'],
    A2:['문제와 보기는 그대로 두고, 이것부터 고쳐 줘.','다른 것도 다 바꿔 줘.']},
   tiny:{sym:'글자가 너무 작아서 읽을 수가 없어요.',
    A1:[`${t}의 글자를 크게 바꿔 줘.`,'글자가 마음에 안 들어.'],
    W:['지금 글자가 개미만 해서 목록을 읽을 수가 없기 때문이야.','글자는 원래 잘 보여야 하니까.'],
    H:['글자와 버튼을 지금의 두 배 크기로 키워 줘.','엄청 크게 해 줘.'],
    A2:['목록과 체크 기능은 그대로 두고, 글자 크기부터 고쳐 줘.','전부 새로 만들어 줘.']},
   silent:{sym:'0이 돼도 끝났다는 말이 없어요.',
    A1:[`${t}에서 0이 되면 끝났다고 알려 주게 바꿔 줘.`,'타이머가 이상해, 고쳐 줘.'],
    W:['지금은 0이 돼도 아무 말이 없어서 끝난 줄 모르기 때문이야.','타이머는 원래 중요하니까.'],
    H:[`0이 되면 화면에 "${done}"라고 크게 보여 줘.`,'끝나면 뭔가 해 줘.'],
    A2:['시작 버튼과 시간은 그대로 두고, 이것부터 고쳐 줘.','다른 것도 다 바꿔 줘.']},
   step:{sym:`한 번 누를 때마다 ${s*10}${u}씩 올라가요.`,
    A1:[`${t}에서 한 번 누르면 ${s}${u}씩 올라가게 바꿔 줘.`,'숫자가 이상해, 고쳐 줘.'],
    W:[`지금은 한 번 누르면 ${s*10}${u}씩 올라가서 숫자가 맞지 않기 때문이야.`,'숫자는 원래 정확해야 하니까.'],
    H:[`"+${s}" 버튼을 한 번 누르면 정확히 ${s}${u}만 더해 줘.`,'숫자를 잘 세게 해 줘.'],
    A2:['목표와 완성 메시지는 그대로 두고, 이것부터 고쳐 줘.','전부 새로 만들어 줘.']}
  }[DEFECT[p.kind]];
}
const AWQ=QS.filter(q=>q.wh==='prep').map((p,mi)=>{
  const T=awText(p),ids={A1:['a','e'],W:['f','b'],H:['c','g'],A2:['h','d']};
  const wpre=['왜냐하면 ','그 이유는 ',''][mi%3],hpre=['구체적으로 말하면 ','','예를 들면 '][mi%3];
  const blocks=[];
  for(const k of AKS){
    let ok=T[k][0],bad=T[k][1];
    if(k==='W')ok=wpre+ok;
    if(k==='H')ok=hpre+ok;
    if(k==='W'&&mi%2)bad='왜냐하면 '+bad;
    if(k==='H'&&mi%2===0)bad='구체적으로 말하면 '+bad;
    blocks.push({id:ids[k][0],k,ok:1,seg:[ok]});
    blocks.push({id:ids[k][1],k,ok:0,seg:[bad],why:AWHY[k],say:ASAY[k]});
  }
  return {...p,id:'w'+p.id,wh:'awha',tab:p.tab+' 고치기',defect:DEFECT[p.kind],sym:T.sym,txt:[],opts:{},blocks:hashSort(blocks,'w'+p.id)};
});
QS.push(...AWQ);

/* ---------- 셋째 창고: 무엇이 문제인지부터 말해, 어떤 앱을 만들지 제안하기 ---------- */
const CKS=['C','L','I','B'];
const CSL={C:{name:'문제 상황',q:'지금 무엇이 문제일까? (본 대로, 센 대로)',c:'var(--green)'},L:{name:'손실',q:'그대로 두면 무엇을 잃을까?',c:'var(--blue)'},I:{name:'아이디어',q:'그래서 어떤 앱을 만들까?',c:'var(--red)'},B:{name:'이익',q:'그러면 무엇이 좋아질까?',c:'var(--blue)'}};
const CWHY={C:'느낌만 있어요. 몇 번, 얼마나처럼 누구나 확인할 수 있는 사실이 없어요.',L:'실제로 일어날 일보다 크게 부풀렸어요.',I:'어떤 앱인지, 무엇을 하는 앱인지가 없어요.',B:'무엇이 얼마나 좋아지는지가 없어요.'};
const CSAY={C:'무엇이 문제인지 알 수 없어서, AI가 "어떤 점이 불편한가요?" 하고 되묻기만 했어요.',L:'손실을 부풀려서, 작은 앱 대신 경보가 울리는 거대한 앱이 만들어졌어요.',I:'어떤 앱인지가 없어서, 이름도 버튼도 정하지 못한 앱이 만들어졌어요.',B:'무엇이 좋아지는지가 없어서, 만든 앱이 쓸모 있는지 확인할 수 없어요.'};
function crText(p){
  const t=p.title,x=t.replace(/ (뽑기|퀴즈|체크|타이머|세기|점수판)$/,'');
  return {
   draw:{C:[`지금 우리는 '${x}' 하나를 정하는 데 5분이 넘게 걸려.`,'정하는 게 너무 귀찮아.'],
    L:['그대로 두면 정하다가 시간이 다 가서, 정작 하려던 일을 못 하게 돼.','그대로 두면 세상이 끝날 거야.'],
    I:[`그래서 버튼을 누르면 하나를 골라 주는 '${t}' 앱을 만들면 좋겠어.`,'그래서 뭔가 좋은 앱을 만들어 줘.'],
    B:['그러면 정하는 시간이 5분에서 10초로 줄어.','그러면 그냥 좋을 거야.']},
   quiz:{C:[`지금 나는 '${x}' 문제를 풀어 볼 데가 없어서, 지난주에 한 문제도 못 풀었어.`,'공부가 너무 재미없어.'],
    L:['그대로 두면 헷갈리는 것을 계속 헷갈린 채로 지나가게 돼.','그대로 두면 평생 아무것도 모르게 될 거야.'],
    I:[`그래서 문제를 내고 맞았는지 알려 주는 '${t}' 앱을 만들면 좋겠어.`,'그래서 뭔가 좋은 앱을 만들어 줘.'],
    B:['그러면 하루에 세 문제씩 풀면서 틀린 것을 바로 알 수 있어.','그러면 그냥 좋을 거야.']},
   check:{C:[`지금 나는 '${x}' 할 일을 일주일에 세 번은 빠뜨려.`,'할 일이 너무 많아서 싫어.'],
    L:['그대로 두면 빠뜨린 줄도 모르고 하루가 지나가.','그대로 두면 모든 것이 엉망이 될 거야.'],
    I:[`그래서 할 일을 목록으로 보여 주고 하나씩 체크하는 '${t}' 앱을 만들면 좋겠어.`,'그래서 뭔가 좋은 앱을 만들어 줘.'],
    B:['그러면 빠뜨린 것이 한눈에 보여서, 세 번이던 것이 0번으로 줄어.','그러면 그냥 좋을 거야.']},
   timer:{C:[`지금 나는 '${x}' 시간을 재지 않아서, 어제도 얼마나 했는지 몰랐어.`,'시간이 너무 빨리 가.'],
    L:['그대로 두면 너무 짧게 하거나 너무 길게 하게 돼.','그대로 두면 하루가 통째로 사라질 거야.'],
    I:[`그래서 시간을 세다가 0이 되면 알려 주는 '${t}' 앱을 만들면 좋겠어.`,'그래서 뭔가 좋은 앱을 만들어 줘.'],
    B:['그러면 정한 시간만큼 딱 맞게 할 수 있어.','그러면 그냥 좋을 거야.']},
   counter:{C:[`지금 나는 '${x}' 숫자를 머리로만 세서, 어제 얼마였는지 기억이 안 나.`,'세는 게 너무 귀찮아.'],
    L:['그대로 두면 늘었는지 줄었는지 알 수 없어.','그대로 두면 영영 아무것도 못 세게 될 거야.'],
    I:[`그래서 버튼을 누를 때마다 숫자가 올라가는 '${t}' 앱을 만들면 좋겠어.`,'그래서 뭔가 좋은 앱을 만들어 줘.'],
    B:['그러면 오늘 숫자가 화면에 남아서 어제와 견줄 수 있어.','그러면 그냥 좋을 거야.']}
  }[p.kind];
}
const CRQ=QS.filter(q=>q.wh==='prep').map(p=>{
  const T=crText(p),ids={C:['a','e'],L:['f','b'],I:['c','g'],B:['h','d']},blocks=[];
  for(const k of CKS){
    blocks.push({id:ids[k][0],k,ok:1,seg:[T[k][0]]});
    blocks.push({id:ids[k][1],k,ok:0,seg:[T[k][1]],why:CWHY[k],say:CSAY[k]});
  }
  return {...p,id:'c'+p.id,wh:'crib',tab:p.tab+' 제안하기',txt:[],opts:{},blocks:hashSort(blocks,'c'+p.id)};
});
QS.push(...CRQ);
const KSOF=wh=>wh==='awha'?AKS:wh==='crib'?CKS:PKS,SLOF=wh=>wh==='awha'?ASL:wh==='crib'?CSL:PSL;
let KS=PKS,SL=PSL;
const QBY=Object.fromEntries(QS.map(q=>[q.id,q]));
const SKEY='sjlogic-v3';
let DONE={};try{DONE=JSON.parse(localStorage.getItem(SKEY)||'{}')||{}}catch(e){DONE={}}
const saveDone=()=>{try{localStorage.setItem(SKEY,JSON.stringify(DONE))}catch(e){}};
const VALS={};for(const q of QS)VALS[q.id]={...q.vals};

let Q=null,V=null,S=[],LAST=null,shown=false,R=null,ST=null,TMID=0,suppress=false,D=null,TOPIC=TOPICS[0];
const LOG=[];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fill=t=>String(t).replace(/\{([a-z]+)\}/g,(_,k)=>V[k]??'');
const PIC='<svg class="pic" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="#c9ece6"/><rect x="28" y="30" width="64" height="18" rx="5" fill="#ffd84a"/><rect x="28" y="50" width="64" height="16" rx="4" fill="#f7c1c1"/><rect x="28" y="68" width="64" height="16" rx="4" fill="#bcd6f4"/><rect x="28" y="86" width="64" height="16" rx="4" fill="#c3e5c4"/><rect x="36" y="46" width="12" height="6" rx="2" fill="#ffd84a"/><rect x="36" y="64" width="12" height="6" rx="2" fill="#f7c1c1"/><rect x="36" y="82" width="12" height="6" rx="2" fill="#bcd6f4"/></svg>';
const byId=id=>Q.blocks.find(b=>b.id===id);

/* ---------- warehouses and block tabs ---------- */
function tabsHTML(w,topic,cur){
  return '<div class="tabs" role="tablist">'+[1,2,3,4].map(n=>{
    const q=w.open&&QS.find(x=>x.wh===w.id&&x.topic===topic&&x.slot===n);
    if(!q)return `<button type="button" disabled><small>블록 ${n}</small>준비 중</button>`;
    return `<button type="button" role="tab" data-q="${q.id}" class="${q.id===cur?'cur':''}${DONE[q.id]?' done':''}" aria-selected="${q.id===cur}"><small>블록 ${n}</small>${esc(q.tab)}</button>`;
  }).join('')+'</div>';
}
function whHead(w,topic){return `<div class="whp">${w.name} <small>${w.en}</small> 조립 창고${topic?` <small>· ${esc(topic)}</small>`:''}</div><p class="whd">${esc(w.desc)}<span>문장 코딩 순서: ${esc(w.order)}</span></p>`}
const ICON={
 '간식':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="20" cy="20" r="14"/><circle cx="14" cy="16" r="1.6" fill="currentColor"/><circle cx="24" cy="13" r="1.6" fill="currentColor"/><circle cx="25" cy="24" r="1.6" fill="currentColor"/><circle cx="16" cy="26" r="1.6" fill="currentColor"/></svg>',
 '생활':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M7 19 20 8l13 11v13H7z"/><path d="M17 32v-8h6v8"/></svg>',
 '공부':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M20 12c-4-3-9-3-13-2v20c4-1 9-1 13 2 4-3 9-3 13-2V10c-4-1-9-1-13 2z"/><path d="M20 12v20"/></svg>',
 '운동':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="20" cy="20" r="13"/><path d="M8 16c8 3 16 3 24 0M8 24c8-3 16-3 24 0"/><path d="M20 7v26"/></svg>',
 '반려동물':'<svg viewBox="0 0 40 40" fill="currentColor"><ellipse cx="20" cy="26" rx="8" ry="6.5"/><circle cx="11" cy="17" r="3.2"/><circle cx="17" cy="11" r="3.2"/><circle cx="23" cy="11" r="3.2"/><circle cx="29" cy="17" r="3.2"/></svg>',
 '놀이':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="8" y="8" width="24" height="24" rx="5"/><g fill="currentColor" stroke="none"><circle cx="15" cy="15" r="2"/><circle cx="25" cy="25" r="2"/><circle cx="20" cy="20" r="2"/></g></svg>',
 '환경':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 31C9 17 18 9 32 9c0 14-8 23-22 22z"/><path d="M9 31 22 18"/></svg>'
};
const LOCK='<svg viewBox="0 0 28 28" fill="none" stroke="#1A1F36" stroke-width="2.4" stroke-linejoin="round"><rect x="5" y="12" width="18" height="12" rx="3"/><path d="M9 12V9a5 5 0 0 1 10 0v3"/></svg>';
const ROOF='<svg class="roof" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34V18L50 0v18L100 0v18L150 0v18L200 0v18L250 0v18L300 0v34z" fill="currentColor"/></svg>';
const doneIn=(wid,topic)=>QS.filter(q=>q.wh===wid&&q.topic===topic&&DONE[q.id]).length;
function renderHome(){
  $('chips').innerHTML=TOPICS.map(t=>{const n=QS.filter(q=>q.topic===t&&DONE[q.id]).length,tot=QS.filter(q=>q.topic===t).length;return `<button type="button" class="acard${TOPIC===t?' on':''}" data-t="${t}" aria-pressed="${TOPIC===t}">${ICON[t]||''}<span>${t}</span><span class="ap">${n?`${n}/${tot} 완성`:'시작 전'}</span></button>`}).join('');
  $('whtitle').textContent=`'${TOPIC}' 영역의 조립 창고`;
  $('whs').innerHTML=WHS.map((w,wi)=>{
    const prev=wi?WHS[wi-1]:null,pd=prev?doneIn(prev.id,TOPIC):4;
    let body;
    if(pd<4){
      body=`<div class="shut">${LOCK}<p>${prev.name} 창고에서 블록 4개를 완성하면 열려요.</p><div class="meter2" aria-label="${prev.name} ${pd}/4 완성">${[0,1,2,3].map(k=>`<i class="${k<pd?'f':''}"></i>`).join('')}</div></div>`;
    }else if(!w.open){
      body=`<div class="shut">${LOCK}<p>${prev.name} 창고를 모두 완성했어요! 이 창고의 블록은 다음 업데이트에서 열려요.</p></div>`;
    }else{
      body='<div class="bgrid">'+[1,2,3,4].map(n=>{const q=QS.find(x=>x.wh===w.id&&x.topic===TOPIC&&x.slot===n);if(!q)return '';const d=DONE[q.id];return `<button type="button" class="bk${d?' done':''}" data-q="${q.id}"><small>블록 ${n}</small>${esc(q.tab)}${d?'<span class="st">완성</span>':''}</button>`}).join('')+'</div>';
    }
    const locked=pd<4||!w.open;
    return `<article class="wh2 c-${w.id}${locked?' locked':''}"><div class="cap" aria-hidden="true">${w.en.split('-').map(ch=>`<i>${ch}</i>`).join('')}</div><div class="whb"><div class="whn"><b>${w.name}</b><span>${w.en}</span><em class="whv" style="font-style:normal">${w.verb}</em></div><p class="whdesc">${esc(w.desc)}</p><ol class="word" aria-label="문장 코딩 순서">${w.steps.map(s=>`<li>${s}</li>`).join('')}</ol>${body}</div></article>`;
  }).join('');
}
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;TOPIC=b.dataset.t;renderHome()});
$('whs').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b&&!b.disabled)openQ(b.dataset.q)});
$('shophead').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b&&!b.disabled&&b.dataset.q!==Q.id)openQ(b.dataset.q)});
$('back').addEventListener('click',goHome);
function stopTimer(){clearInterval(TMID);TMID=0}
function goHome(){stopTimer();$('shop').hidden=true;$('home').hidden=false;document.body.classList.remove('shop-on');renderHome();scrollTo(0,0)}
function openQ(id){
  stopTimer();
  Q=QBY[id];V=VALS[id];S=[];LAST=null;shown=false;R=null;TOPIC=Q.topic;
  const w=WHS.find(x=>x.id===Q.wh);
  KS=KSOF(Q.wh);SL=SLOF(Q.wh);
  $('shophead').innerHTML=whHead(w,Q.topic)+tabsHTML(w,Q.topic,Q.id)+(Q.sym?`<p class="bugcard"><b>고장 신고</b>${esc(Q.sym)}</p>`:'');
  $('rule').innerHTML='<b>생각 순서</b><ul>'+KS.map(k=>`<li><b style="color:${SL[k].c}">${SL[k].name}</b> ${SL[k].q}</li>`).join('')+'</ul>';
  $('bugs').innerHTML='<li class="ok"><b>아직</b>버그확인을 누르면 여기에 버그가 나와요.</li>';$('bugs').classList.remove('stale');
  $('clear').innerHTML='';$('talk').innerHTML='';
  $('home').hidden=true;$('shop').hidden=false;document.body.classList.add('shop-on');
  renderMeter(null);renderAll();renderLog();setPane('tray');$('mdot').hidden=true;
  if(Q.wh==='awha'){R=awBase();applyDefect(R);R.bugs=[];initState(R);paint();$('talk').innerHTML=`<li>지금은 고장 난 앱이에요. ${esc(Q.sym)} 행동 · 이유 · 방법 · 다시 행동 네 줄로 고쳐 달라고 해 보세요.</li>`}
  else if(Q.wh==='crib'){idle('아직 앱이 없어요.<br>무엇이 문제인지부터 말해 보세요');$('talk').innerHTML='<li>이번에는 만들 앱이 정해져 있지 않아요. 문제 상황 · 손실 · 아이디어 · 이익 네 줄로, 어떤 앱이 왜 필요한지 말해 보세요.</li>'}
  else idle('문장 블록을 붙이고<br>버그확인을 눌러 보세요');
  scrollTo(0,0);
}

/* ---------- blocks ---------- */
function field(k,bid){
  if(Q.txt.includes(k))return `<input id="f-${bid}-${k}" data-b="${k}" value="${esc(V[k])}" aria-label="쉼표로 구분해 적기">`;
  return `<select id="f-${bid}-${k}" data-b="${k}" aria-label="고르기">${Q.opts[k].map(o=>`<option${o===V[k]?' selected':''}>${esc(o)}</option>`).join('')}</select>`;
}
const segHTML=(b,live)=>b.seg.map(s=>typeof s==='string'?esc(s):live?field(s.b,b.id):'<u>'+esc(V[s.b])+'</u>').join('');
const segText=b=>b.seg.map(s=>typeof s==='string'?s:V[s.b]).join('');
const tagOf=b=>b.ok?SL[b.k].name:SL[b.k].name+'인 척';
function renderTray(){
  const list=Q.blocks.filter(b=>!S.includes(b.id));
  $('tray').innerHTML=list.length?list.map(b=>`<button type="button" class="blk" data-id="${b.id}">${segHTML(b,false)}</button>`).join(''):'<p class="hint">상자가 비었어요.</p>';
}
function renderStack(){
  const bad=shown&&LAST?new Set(LAST.bugs.map(x=>x.line)):new Set();
  $('stack').innerHTML=S.length?S.map((id,i)=>{
    const b=byId(id);
    const pre=shown?(bad.has(i+1)?'<span class="bugpill">버그</span>':'<span class="okpill">OK</span>'):'';
    const tag=shown?` <span class="tag k-${b.k}">${tagOf(b)}</span>`:'';
    return `<div class="blk${bad.has(i+1)?' bug':''}" data-id="${id}"><span class="ln">${i+1}</span>${pre}${segHTML(b,true)}${tag}<span class="btns"><button type="button" data-up="${i}" aria-label="${ORD(i+1)} 줄 위로">▲</button><button type="button" data-out="${i}" aria-label="${ORD(i+1)} 줄 빼기">×</button></span></div>`;
  }).join(''):'<div class="hole">여기에 문장 블록을 붙이세요</div>';
}
function renderPara(){
  if(!S.length){$('para').textContent='블록을 붙이면 이어진 순서대로 글이 됩니다.';return}
  if(!shown){$('para').textContent=S.map(id=>segText(byId(id))).join(' ');return}
  const bad=new Set(LAST.bugs.map(x=>x.line));
  $('para').innerHTML=S.map((id,i)=>{const b=byId(id);return `<span style="--c:${SL[b.k].c}"><sup>${tagOf(b)}</sup><span class="s${bad.has(i+1)?' bad':''}">${esc(segText(b))}</span></span>`}).join(' ');
}
function renderCount(){$('mcount').innerHTML=`캔버스 <b>${S.length}</b>/4줄`;$('mtc').textContent=`${S.length}/4`}
const isM=()=>innerWidth<=640;
function setPane(p){
  $('work').dataset.pane=p;
  $('mtabs').querySelectorAll('[data-pane]').forEach(b=>b.classList.toggle('on',b.dataset.pane===p));
  if(p==='stage')$('mdot').hidden=true;
  renderMini(false);
  if(isM()){const y=$('work').getBoundingClientRect().top+scrollY-$('mtabs').offsetHeight-4;if(scrollY>y)scrollTo(0,y)}
}
function renderMini(flash){
  const el=$('minicv');
  const show=isM()&&$('work').dataset.pane==='tray'&&S.length>0;
  el.hidden=!show;if(!show)return;
  const rows=[0,1,2,3].map(i=>S[i]?`<li class="${flash&&i===S.length-1?'new':''}"><b>${i+1}</b><span>${esc(segText(byId(S[i])))}</span></li>`:`<li class="e"><b>${i+1}</b><span>빈 줄</span></li>`);
  for(let i=4;i<S.length;i++)rows.push(`<li><b>${i+1}</b><span>${esc(segText(byId(S[i])))}</span></li>`);
  el.innerHTML=`<div class="mh">조립 캔버스<span>${S.length}/4줄 · 눌러서 보기</span></div><ol>${rows.join('')}</ol>`;
  if(flash){el.classList.add('hot');clearTimeout(renderMini.t);renderMini.t=setTimeout(()=>el.classList.remove('hot'),2200)}
}
$('minicv').addEventListener('click',()=>setPane('bench'));
function toast(t){const el=$('mtoast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1800)}
$('mtabs').addEventListener('click',e=>{const b=e.target.closest('[data-pane]');if(b)setPane(b.dataset.pane)});
$('mcount').addEventListener('click',()=>setPane('bench'));
function renderAll(){renderTray();renderStack();renderPara();renderCount();renderMini(false)}
function changed(){
  if(shown){shown=false;$('bugs').classList.add('stale');$('clear').innerHTML='';say('블록을 바꿨어요. 버그확인을 다시 눌러 보세요.')}
  renderAll();
}
function say(t){$('msg').textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>{$('msg').textContent=''},2800)}

$('tray').addEventListener('click',e=>{
  if(suppress){suppress=false;return}
  const el=e.target.closest('.blk');if(!el)return;
  S.push(el.dataset.id);changed();
  if(isM()){
    if(S.length>=4){toast('네 줄을 다 붙였어요. 조립 캔버스를 보여 줄게요.');setPane('bench')}
    else renderMini(true);
  }
});
$('stack').addEventListener('click',e=>{
  const o=e.target.closest('[data-out]'),u=e.target.closest('[data-up]');
  if(o){S.splice(+o.dataset.out,1);changed()}
  else if(u){const i=+u.dataset.up;if(i>0){[S[i-1],S[i]]=[S[i],S[i-1]];changed()}}
});
$('stack').addEventListener('input',e=>{const b=e.target.dataset.b;if(b){V[b]=e.target.value;$('stack').querySelectorAll(`[data-b="${b}"]`).forEach(x=>{if(x!==e.target)x.value=V[b]});renderPara()}});

function startDrag(e){
  if(e.button>0||e.target.closest('select,input,.btns'))return;
  const el=e.target.closest('.blk');if(!el)return;
  const r=el.getBoundingClientRect();
  D={el,id:el.dataset.id,from:el.closest('#stack')?'stack':'tray',x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,w:r.width,g:null,idx:-1,ins:null};
}
$('tray').addEventListener('pointerdown',startDrag);
$('stack').addEventListener('pointerdown',startDrag);
window.addEventListener('pointermove',e=>{
  if(!D)return;
  if(!D.g){
    if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<7)return;
    D.g=D.el.cloneNode(true);D.g.classList.add('ghost');D.g.style.width=D.w+'px';document.body.appendChild(D.g);
    if(D.from==='stack')D.el.style.display='none';else D.el.classList.add('lift');
    D.ins=document.createElement('div');D.ins.className='ins';
  }
  e.preventDefault();
  D.g.style.left=(e.clientX-D.ox)+'px';D.g.style.top=(e.clientY-D.oy)+'px';
  const dr=$('dock').getBoundingClientRect();
  if(!(e.clientX>=dr.left&&e.clientX<=dr.right&&e.clientY>=dr.top-20&&e.clientY<=dr.bottom+20)){D.ins.remove();D.idx=-1;return}
  const items=[...$('stack').querySelectorAll('.blk')].filter(x=>x!==D.el);
  let idx=items.length;
  for(let i=0;i<items.length;i++){const r=items[i].getBoundingClientRect();if(e.clientY<r.top+r.height/2){idx=i;break}}
  D.idx=idx;
  const hole=$('stack').querySelector('.hole');if(hole)hole.remove();
  $('stack').insertBefore(D.ins,items[idx]||null);
},{passive:false});
function endDrag(){
  if(!D)return;
  const d=D;D=null;
  if(!d.g)return;
  suppress=true;setTimeout(()=>{suppress=false},0);
  d.g.remove();d.ins.remove();d.el.classList.remove('lift');d.el.style.display='';
  const rest=S.filter(x=>x!==d.id);
  if(d.idx>=0){rest.splice(d.idx,0,d.id);S=rest;changed()}
  else if(d.from==='stack'){S=rest;changed();say('블록을 상자로 돌려보냈어요.')}
  else renderAll();
}
window.addEventListener('pointerup',endDrag);
window.addEventListener('pointercancel',endDrag);

function resetAll(){S=[];changed()}
$('reset').addEventListener('click',resetAll);
$('mreset').addEventListener('click',resetAll);
$('copy').addEventListener('click',async()=>{
  const t=S.map(id=>segText(byId(id))).join(' ');
  try{await navigator.clipboard.writeText(t);$('copy').textContent='복사했어요'}
  catch(err){const r=document.createRange();r.selectNodeContents($('para'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('copy').textContent='선택했어요. 복사해 쓰세요'}
  setTimeout(()=>{$('copy').textContent='글 복사하기'},2000);
});

/* ---------- read the canvas line by line ---------- */
function run(){
  const st={},bugs=[];
  KS.forEach((k,i)=>{
    const n=i+1,q=SL[k].q,id=S[i];
    if(!id){st[k]='empty';bugs.push({line:n,type:'빠진 줄',msg:`${ORD(n)} 줄이 비어 있어요. 이 줄에는 '${q}'의 답이 들어가요.`});return}
    const b=byId(id);
    if(b.k!==k){st[k]='mis';bugs.push({line:n,type:'순서',msg:`${ORD(n)} 줄에는 '${q}'의 답이 와야 해요. 이 문장은 '${SL[b.k].q}'의 답이에요.`});return}
    if(!b.ok){st[k]='trap';bugs.push({line:n,type:'함정 문장',msg:`${ORD(n)} 줄 "${segText(b)}"는 함정 문장이에요. ${b.why}`});return}
    st[k]='ok';
  });
  for(let i=4;i<S.length;i++)bugs.push({line:i+1,type:'남는 줄',msg:`${ORD(i+1)} 줄은 남는 줄이에요. 이 코드는 네 줄이면 충분해요.`});
  if(Q.wh==='awha')return awRun(st,bugs);
  if(Q.wh==='crib')return crRun(st,bugs);
  const trapOf=k=>byId(S[KS.indexOf(k)]);
  const r={st,bugs,kind:Q.kind,title:Q.title,pool:[],size:'family',mode:'normal',btn:V.btn||'버튼',n:+(V.n||1),done:'ok',talk:[]};
  const miss=k=>st[k]==='empty'||st[k]==='mis';
  if(Q.txt.includes('items'))r.pool=V.items.split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,10);
  if(miss('P1')){r.kind='draw';r.title='양말 정리';r.pool=['흰 양말','줄무늬 양말','짝 잃은 양말'];r.btn='버튼';r.n=1;r.talk.push(MISS.P1)}
  else if(st.P1==='trap'){r.kind='draw';r.title=Q.tt;r.pool=Q.tp.slice();r.btn='버튼';r.n=1;r.talk.push(trapOf('P1').say)}
  if(st.R==='ok')r.size=SIZE[V.who]||'family';
  else if(miss('R')){r.size='giant';r.talk.push(MISS.R)}
  else{r.size='ant';r.talk.push(trapOf('R').say)}
  if(miss('E')){r.mode='junk';if(st.P1==='ok')r.pool=['양말','돌멩이','숙제'];r.talk.push(MISS.E)}
  else if(st.E==='trap'){r.mode='many';r.talk.push(trapOf('E').say)}
  if(miss('P2')){r.done='wip';r.talk.push(MISS.P2)}
  else if(st.P2==='trap'){r.done='extra';r.talk.push(trapOf('P2').say)}
  if(!r.pool.length)r.pool=['?'];
  r.n=Math.min(r.n,r.pool.length);
  return r;
}


function awBase(){
  const v=Q.vals;
  const pool=(v.items||'').split(/[,，、]/).map(s=>s.trim()).filter(Boolean).slice(0,10);
  return {st:{},bugs:[],kind:Q.kind,title:Q.title,pool:pool.length?pool:['?'],size:SIZE[v.who]||'family',mode:'normal',btn:v.btn||'버튼',n:+(v.n||1),done:'ok',talk:[]};
}
function applyDefect(r){
  r.defect=Q.defect;
  if(Q.defect==='repeat')r.repeat=true;
  if(Q.defect==='nofb')r.nofb=true;
  if(Q.defect==='tiny')r.size='ant';
  if(Q.defect==='silent')r.done='silent';
  if(Q.defect==='step')r.step=(Q.step||1)*10;
}
function awRun(st,bugs){
  const r=awBase();r.st=st;r.bugs=bugs;
  const bad=k=>st[k]!=='ok';
  if(bad('A1')){applyDefect(r);r.oddTitle=true;r.talk.push(ASAY.A1)}
  else if(bad('W')){applyDefect(r);r.sticker=true;r.talk.push(ASAY.W)}
  else{
    if(Q.kind==='draw')r.norepeat=true;
    if(bad('H')){r.size='giant';r.talk.push(ASAY.H)}
    if(bad('A2')){r.title='새로 만든 앱';r.btn='???';r.talk.push(ASAY.A2)}
  }
  if(Q.kind==='check'&&!r.defect&&!bad('H'))r.size='halmeoni';
  return r;
}
/* ---------- result apps ---------- */
const secs=t=>{const m=/(\d+)\s*분/.exec(t),s=/(\d+)\s*초/.exec(t);return (m?+m[1]*60:0)+(s?+s[1]:0)};
const mmss=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
function frame(r,inner){
  let h=`<div class="app sz-${r.size}">${r.sticker?'<div class="sticker">문제없어요!</div>':''}<div class="sbar"><span>9:41</span><span>AI가 만든 앱</span></div>`;
  if(r.done==='wip')h+='<div class="wip"><span class="spin"></span>아직 만드는 중…</div>';
  h+=`<div class="ttl${r.oddTitle?' odd':''}">${esc(r.title)}</div>`+inner;
  if(r.done==='extra')h+='<div class="extra"><button type="button" data-act="x">노래 부르기</button><button type="button" data-act="x">날씨 보기</button></div>';
  return h+'</div>';
}
const okb=r=>r.done==='ok'&&!r.defect&&!(r.bugs||[]).length?'<div class="okb">완성</div>':'';
const hund=(act,label)=>'<div class="hund">'+Array.from({length:100},()=>`<button type="button" class="mini" data-act="${act}">${label}</button>`).join('')+'</div>';
const doneText=r=>r.done==='ok'?esc(fill(Q.done)):'';
function drawHTML(r){
  const inner=`<div class="out" id="out">버튼을 눌러 보세요</div>`+(r.mode==='many'?hund('pick','눌러'):`<div class="pwrap"><button type="button" class="pick" data-act="pick">${esc(r.btn)}</button></div>`);
  return frame(r,inner+okb(r));
}
function crRun(st,bugs){
  const r=awBase();r.st=st;r.bugs=bugs;
  const bad=k=>st[k]!=='ok';
  if(bad('C')){r.oddTitle=true;r.talk.push(CSAY.C)}
  if(bad('L')){r.size='giant';r.talk.push(CSAY.L)}
  if(bad('I')){r.title='이름 없는 앱';r.btn='???';r.talk.push(CSAY.I)}
  if(bad('B'))r.talk.push(CSAY.B);
  if(!r.talk.length)r.talk.push('문제를 알아듣고, 제안한 대로 앱을 만들었어요. 직접 눌러 보세요!');
  return r;
}
function checkHTML(r){
  const items=r.mode==='many'?Array.from({length:100},(_,i)=>'할 일 '+(i+1)):r.pool;
  const all=items.every((_,i)=>ST.ck.has(i));
  let inner=`<div class="clist${r.mode==='many'?' many':''}">${items.map((t,i)=>`<button type="button" class="pick${ST.ck.has(i)?' on':''}" data-act="chk" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
  inner+=`<div class="out" id="out">${all?(doneText(r)||'다 눌렀는데 아무 일도 없어요.'):''}</div>`;
  return frame(r,inner+(all?okb(r):''));
}
function nextQ(){
  if(R.mode==='junk')return {q:'사과 + 양말 = ?',opts:['배','신발','7'],a:null};
  const it=ST.list[(ST.i-1)%ST.list.length];
  return {q:it[0],opts:[it[1],...it[2]].sort(()=>Math.random()-.5),a:it[1]};
}
function quizHTML(r){
  const total=r.done==='wip'?null:r.mode==='many'?1000:Math.min(+(V.cnt||Q.qs.length),Q.qs.length);
  if(total&&ST.i>total)return frame(r,`<div class="qq">끝!</div><div class="out">${total}문제 중 ${ST.right}개 맞았어요</div>`+okb(r));
  const q=ST.cur;
  return frame(r,`<div class="qnum">문제 ${ST.i} / ${total||'?'}</div><div class="qq">${esc(q.q)}</div><div class="pwrap">${q.opts.map(o=>`<button type="button" class="pick" data-act="ans" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="out" id="out">${esc(ST.fb||'')}</div>`);
}
function timerHTML(r){
  const junk=r.mode==='junk';
  const left=junk?'?:??':mmss(ST.left);
  const fin=!junk&&ST.left<=0;
  let inner=`<div class="big">${left}</div>`;
  inner+=r.mode==='many'?hund('start','시작'):`<div class="pwrap"><button type="button" class="pick" data-act="start">${ST.on?'멈춤':'시작'}</button></div>`;
  inner+=`<div class="out" id="out">${fin?(doneText(r)||'0이 됐는데 아무 일도 없어요.'):''}</div>`;
  if(ST.fast&&!junk)inner+='<div class="sub">시범판이라 시간이 빨리 흘러요.</div>';
  return frame(r,inner+(fin?okb(r):''));
}
function counterHTML(r){
  const junk=r.mode==='junk',unit=junk?' 켤레':Q.unit,goal=junk?null:+(V.goal||Q.vals.goal),step=r.step||Q.step||1;
  const fin=goal&&ST.n>=goal;
  let inner=`<div class="big">${ST.n}<small style="font-size:.4em">${esc(unit)}</small></div><div class="sub">${goal?`목표 ${goal}${esc(unit)}`:'목표가 없어요'}</div>`;
  inner+=r.mode==='many'?hund('inc','+'+step):`<div class="pwrap"><button type="button" class="pick" data-act="inc">${junk?'양말 +1':'+'+step}</button></div>`;
  inner+=`<div class="out" id="out">${fin?(doneText(r)||'목표에 닿았는데 아무 일도 없어요.'):''}</div>`;
  return frame(r,inner+(fin?okb(r):''));
}
function paint(){const f={draw:drawHTML,check:checkHTML,quiz:quizHTML,timer:timerHTML,counter:counterHTML}[R.kind];$('phone').innerHTML=f(R)}
function initState(r){
  stopTimer();ST={ck:new Set(),i:1,right:0,fb:'',n:0,on:false};
  if(r.kind==='quiz'){ST.list=Q.qs.slice().sort(()=>Math.random()-.5);ST.cur=nextQ()}
  if(r.kind==='timer'){ST.total=secs(V.t||Q.vals.t||'');ST.left=ST.total;ST.fast=ST.total>10;ST.step=Math.max(1,Math.ceil(ST.total/10))}
}
$('phone').addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a||!R)return;
  const out=$('out'),act=a.dataset.act;
  if(act==='x'){if(out)out.textContent='덤 기능이에요. 시키지 않았지만요!';return}
  if(act==='chk'){const i=+a.dataset.i;ST.ck.has(i)?ST.ck.delete(i):ST.ck.add(i);paint();return}
  if(act==='inc'){ST.n+=(R.mode==='junk'?1:(R.step||Q.step||1));paint();return}
  if(act==='start'){
    if(R.mode==='junk'){if(out)out.textContent='얼마 동안인지 정해지지 않았어요.';return}
    if(ST.left<=0)ST.left=ST.total;
    if(ST.on){stopTimer();ST.on=false;paint();return}
    ST.on=true;paint();
    TMID=setInterval(()=>{ST.left=Math.max(0,ST.left-ST.step);if(ST.left<=0){stopTimer();ST.on=false}paint()},1000);
    return;
  }
  if(act==='ans'){
    const q=ST.cur;
    if(q.a===null)ST.fb='정답이 없는 문제예요.';
    else if(a.dataset.v===q.a){ST.right++;ST.fb='맞았어요!'}
    else ST.fb=`틀렸어요. 정답은 ${q.a}`;
    if(R.nofb)ST.fb='';
    ST.i++;ST.cur=nextQ();paint();return;
  }
  let p=R.pool.slice();const got=[];
  if(R.repeat)p=p.slice(0,1);
  if(R.norepeat&&p.length>1&&ST.last)p=p.filter(x=>x!==ST.last);
  while(got.length<R.n&&p.length)got.push(p.splice(Math.floor(Math.random()*p.length),1)[0]);
  ST.last=got[0];
  if(out)out.innerHTML=R.size==='dong'?got.map(g=>`<span class="chip"><i>${esc(g.charAt(0))}</i>${esc(g)}</span>`).join(''):esc(got.join(', '));
});

function renderMeter(r){
  $('score').innerHTML=r?`${r.bugs.length}<small>버그</small>`:'–';
  $('segs').innerHTML=KS.map((k,i)=>{
    const s=r?r.st[k]:'';
    return `<div class="seg ${s==='ok'?'ok':s?'on':''}">${ORD(i+1)} 줄<br>${{ok:'통과',empty:'빠짐',mis:'순서',trap:'함정','':''}[s]}</div>`;
  }).join('');
}
function renderLog(){$('log').innerHTML=LOG.length?LOG.slice(-10).map(x=>`<li>${esc(x)}</li>`).join(''):'<li>아직 없음</li>'}
function idle(t,busy){$('phone').innerHTML=`<div class="idle${busy?' busy':''}">${PIC}<p>${t}</p></div>`}

function make(){
  stopTimer();
  const r=run();
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
  idle('한 줄씩 읽는 중…',true);$('talk').innerHTML='';$('run').disabled=$('mrun').disabled=true;
  if(isM())setPane('bench');
  setTimeout(()=>{
    R=LAST=r;shown=true;$('run').disabled=$('mrun').disabled=false;
    if(isM()){$('mdot').hidden=false;toast(r.bugs.length?`버그 ${r.bugs.length}개! 아래 버그 알림을 보세요.`:'버그 0개! AI가 만든 앱도 보세요.')}
    initState(r);
    $('bugs').classList.remove('stale');
    $('bugs').innerHTML=r.bugs.length?r.bugs.map(x=>`<li><b>${x.type} 버그</b>${esc(x.msg)}</li>`).join(''):`<li class="ok"><b>버그 0개</b>네 줄이 모두 제자리에 있어요. ${WHS.find(x=>x.id===Q.wh).name} 코딩 완성!</li>`;
    renderAll();paint();renderMeter(r);
    $('talk').innerHTML=r.talk.length?r.talk.map(t=>`<li>${esc(t)}</li>`).join(''):'<li>쓴 그대로 만들어졌어요. 직접 눌러 보세요!</li>';
    LOG.push(`${Q.topic} 블록${Q.slot} 버그 ${r.bugs.length}`);renderLog();
    if(!r.bugs.length){
      DONE[Q.id]=1;saveDone();
      const w=WHS.find(x=>x.id===Q.wh);
      $('shophead').innerHTML=whHead(w,Q.topic)+tabsHTML(w,Q.topic,Q.id)+(Q.sym?`<p class="bugcard"><b>고장 신고</b>${esc(Q.sym)}</p>`:'');
      const same=q=>q.wh===Q.wh&&q.topic===Q.topic&&!DONE[q.id];
      const next=QS.find(q=>same(q)&&q.slot>Q.slot)||QS.find(same);
      const nwid={prep:'awha',awha:'crib'}[Q.wh],nw=!next&&nwid?QS.find(q=>q.wh===nwid&&q.topic===Q.topic&&!DONE[q.id]):null;
      let msg,btn;
      if(next){msg=`다음은 블록 ${next.slot} '${esc(next.tab)}'예요.`;btn=`<button type="button" data-go="${next.id}">블록 ${next.slot}로</button>`}
      else if(nw){const two=nwid==='awha';msg=`'${esc(Q.topic)}' 영역의 ${two?'첫째':'둘째'} 창고 블록을 모두 만들었어요. ${two?'둘째':'셋째'} 창고 문이 열렸어요! ${two?'이번에는 만든 앱의 고장을 고쳐 볼 차례예요.':'이번에는 무엇이 문제인지부터 말해, 어떤 앱을 만들지 제안해 볼 차례예요.'}`;btn=`<button type="button" data-go="${nw.id}">${two?'둘째':'셋째'} 창고로</button>`}
      else{msg=`'${esc(Q.topic)}' 영역의 ${w.name} 블록을 모두 만들었어요. 다른 영역도 골라 보세요.`;btn='<button type="button" data-home="1">영역 고르기</button>'}
      $('clear').innerHTML=`<div class="clear"><b>블록 ${Q.slot} 완성!</b><p>${msg}</p>${btn}</div>`;
    }
  },fast?0:900);
}
$('run').addEventListener('click',make);
$('mrun').addEventListener('click',make);
$('clear').addEventListener('click',e=>{
  const g=e.target.closest('[data-go]'),h=e.target.closest('[data-home]');
  if(g)openQ(g.dataset.go);
  if(h)goHome();
});

renderHome();

}
