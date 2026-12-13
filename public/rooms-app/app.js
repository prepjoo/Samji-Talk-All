/* 창업자의 방 · 삼지작법으로 창업자처럼 말하기 (옛 창업자 사이트를 통합앱으로 옮긴 것)
   서버 없는 정적 사이트. 원고는 data.js(tools/build.py 가 만듦), 기록은 localStorage 'b3-v1'. */
(function () {
'use strict';
var D = window.B3DATA, app = document.getElementById('app');
var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

var FORMS = {
  prep: { ko: '프렙', en: 'PREP', say: '믿게 하는 말', ask: '“왜 그렇게 생각해?”', use: '내 생각이 옳다고 말할 때', scale: '사실과 생각', pans: ['사실', '생각'], panNote: ['누가 확인해도 같은 것', '사람마다 다를 수 있는 것'], icon: 'ogong', mate: '손오공', flow: '주장 → 근거 → 증명 → 다시 주장',
    cells: { elem: ['주장', '근거', '증명', '다시 주장'], ms: ['주장', '근거', '증명', '다시 주장'] }, starts: ['나는', '왜냐하면', '예를 들면', '그래서'],
    check: { elem: '내 증명 칸에 누가 확인해도 같은 사실이 있어요', ms: '증명 칸에 누가 확인해도 같은 사실이 있다' } },
  aha: { ko: '아하', en: 'AWHA', say: '움직이게 하는 말', ask: '“그래서 나는 뭘 하면 돼?”', use: '상대에게 할 일을 권할 때', scale: '이해와 행동', pans: ['이해', '행동'], panNote: ['듣는 사람이 알게 되는 것', '듣는 사람이 하게 되는 것'], icon: 'palgye', mate: '저팔계', flow: '행동 → 이유 → 방법 → 다시 행동',
    cells: { elem: ['행동', '이유', '방법', '다시 행동'], ms: ['행동', '이유', '방법', '다시 행동'] }, starts: ['', '왜냐하면', '이렇게 하면', '그러니'],
    check: { elem: '내 마지막 칸에 언제, 무엇을 할지 있어요', ms: '마지막 칸에 시점과 첫걸음이 있다' } },
  crib: { ko: '크립', en: 'CRIB', say: '귀 기울이게 하는 말', ask: '“그게 왜 문제야?”', use: '문제를 찾아서 알릴 때', scale: '손실과 이익', pans: ['손실', '이익'], panNote: ['그대로 두면 잃는 것', '바꾸면 얻는 것'], icon: 'ojeong', mate: '사오정', flow: '문제 상황 → 손실 → 아이디어 → 이익',
    cells: { elem: ['문제 상황', '손실', '아이디어', '이익'], ms: ['문제 상황', '손실', '아이디어', '이익'] }, starts: ['지금', '그대로 두면', '그래서', '그러면'],
    check: { elem: '내 손실 칸에 듣는 사람이 잃는 것이 있어요', ms: '손실 칸에 듣는 사람이 잃는 것이 사실 그대로 있다' } }
};
var LV = { elem: { ko: '초급', act: '고르고 말하기' }, ms: { ko: '중급', act: '반박에 답하기' } };
var STEPS = [['read', '읽기'], ['find', '찾고 견주기'], ['weigh', '균형체크'], ['speak', '말하기'], ['keep', '남기기']], NS = STEPS.length;
function doneN(st) { var n = 0; STEPS.forEach(function (x) { if (st && st.done && st.done[x[0]]) n++; }); return n; }
var NUM = ['①', '②', '③', '④'];

/* ---------- 기록 ---------- */
var S; try { S = JSON.parse(localStorage.getItem('b3-v1')) || {}; } catch (e) { S = {}; }
S.rooms = S.rooms || {}; S.growth = S.growth || {}; S.practice = S.practice || {};
var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem('b3-v1', JSON.stringify(S)); } catch (e) {} }, 250); }
function rs(id) { var r = S.rooms[id]; if (!r) { r = S.rooms[id] = {}; } r.done = r.done || {}; return r; }
function gp(o, path) { var p = path.split('.'); for (var i = 0; i < p.length; i++) { if (o == null) return ''; o = o[p[i]]; } return o == null ? '' : o; }
function sp(o, path, v) { var p = path.split('.'); for (var i = 0; i < p.length - 1; i++) { if (o[p[i]] == null || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; } o[p[p.length - 1]] = v; }
var CUR = null; // 지금 열린 방 id
function ta(k, ph, rows) { return '<textarea data-k="' + k + '" rows="' + (rows || 2) + '" placeholder="' + h(ph || '') + '">' + h(gp(rs(CUR), k)) + '</textarea>'; }
function fld(label, k, ph, rows) { var id = 'f-' + k.replace(/\./g, '-'); return '<div class="field"><label for="' + id + '">' + label + '</label>' + ta(k, ph, rows).replace('<textarea ', '<textarea id="' + id + '" ') + '</div>'; }

/* ---------- 조각 ---------- */
var PR = window.B3PRACTICE, PMAP = {};
[PR, PR.ms].forEach(function (src) { ['blocks', 'pick', 'fill', 'rebut'].forEach(function (k) { for (var fm in (src[k] || {})) src[k][fm].forEach(function (q) { q.form = fm; q.kind = k; PMAP[q.id] = q; }); }); });
function lvsw(base, lv) { return '<div class="lvsw" role="group" aria-label="단계 고르기">' + ['elem', 'ms'].map(function (x) { return '<a class="lv-' + x + (x === lv ? ' on' : '') + '" href="' + base + (x === 'ms' ? '/ms' : '') + '"' + (x === lv ? ' aria-current="true"' : '') + '>' + LV[x].ko + '</a>'; }).join('') + '</div>'; }
function ghead(label, i, n) { return '<div class="eb"><span class="ebt">' + label + '</span>' + (n ? '<span class="ebn">' + (i + 1) + ' / ' + n + '</span>' : '') + '</div>'; }
function pst(id) { return S.practice[id] = S.practice[id] || {}; }
function pcur(key, n) { var c = S.practice.cur = S.practice.cur || {}; return (c[key] || 0) % n; }
function subhead(cls, crumb, title, lead, tabs, extra) {
  return '<div class="sub ' + cls + '"><div class="wrap"><nav class="crumb" aria-label="지금 있는 곳"><a href="#/">처음</a><span aria-hidden="true">/</span>' + crumb + '</nav><div class="subin"><div class="subt"><h1>' + title + '</h1><p>' + lead + '</p></div>' + (extra || '') + '</div>' +
    (tabs ? '<div class="subtabs" role="navigation" aria-label="이 화면 안에서 가기">' + tabs.map(function (t) { return t[2] ? '<a href="' + t[0] + '"' + (t[2] === 'on' ? ' class="on" aria-current="page"' : '') + '>' + t[1] + '</a>' : '<button type="button" data-act="jump" data-to="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' : '') + '</div></div>';
}
function okbar(t) { return '<div class="okbar" role="status"><b>OK</b><span>' + t + '</span></div>'; }
function badbar(t) { return '<div class="badbar" role="status">' + t + '</div>'; }
function monk(t) { return '<div class="say"><img src="img/samjang_icon.png" alt=""><div><b>삼장법사</b><br>' + t + '</div></div>'; }
function won(t) { return '<div class="say won"><img src="img/wonhyo_icon.png" alt=""><div><b>원효대사</b><br>' + t + '</div></div>'; }
function roomCard(r, where) {
  var f = FORMS[r.form], st = S.rooms[r.id], n = doneN(st);
  return '<a class="card rc ' + r.form + '" href="#/room/' + r.id + '"><div class="nm">' + h(r.name) + '</div><div class="tt">' + h(r.title) + '</div>' +
    '<div class="rcf">' + (where === 'lib' ? '<span class="fc">' + f.ko + '</span><span>' + LV[r.level].ko + '</span>' : '<span>' + h(r.company) + '</span>') + (n ? '<span class="rcp">' + (n >= NS ? '도장 받음' : n + ' / ' + NS) + '</span>' : '') + '</div></a>';
}
function bookForm() {
  return '<form class="inline" data-form="book"><div class="field"><label for="bk-lv">단계</label><select id="bk-lv" name="lv"><option value="elem">초급</option><option value="ms">중급</option></select></div>' +
    '<div class="field"><label for="bk-pg">쪽 번호</label><input id="bk-pg" name="pg" type="number" inputmode="numeric" min="1" max="200" placeholder="예: 19" required></div>' +
    '<button class="btn" type="submit">이어 하기</button></form><p class="small mute" id="bk-msg" role="status" style="margin-top:10px"></p>';
}
function lookup(lv, pg) {
  var off = ['read', 'read', 'read', 'find', 'find', 'find', 'weigh', 'speak', 'speak', 'keep'];
  for (var i = 0; i < D.order.length; i++) { var r = D.rooms[D.order[i]]; if (r.level === lv && r.page && pg >= r.page && pg < r.page + 10) return '#/room/' + r.id + '/' + off[pg - r.page]; }
  return null;
}

/* ---------- 저울 체험 ---------- */
var DEMOS = [
  { form: 'prep', said: '“우리 반 급식은 맛없어.”', L: ['', '반찬이 사흘째 같았다.'], R: ['맛없다.', '맛없다.'], before: '“그건 네 생각이지.”', after: '“사흘째였구나. 그건 몰랐네.”', m0: '사실 접시가 비었네. 듣는 사람은 생각만 듣고 넘길 걸세.', m1: '두 접시가 다 찼네. 생각은 주장 칸에, 사실은 증명 칸에 놓으면 프렙이 된다네.' },
  { form: 'aha', said: '“강아지랑 산책하면 기분이 좋아진대요. 강아지를 키우면 좋겠어요.”', L: ['강아지와 산책하면 기분이 좋아진다.', '강아지와 산책하면 기분이 좋아진다.'], R: ['', '이번 토요일 아침 10시에 동물 보호소에 같이 가 주세요.'], before: '“그렇구나, 알았어.”', after: '“토요일 10시? 좋아, 같이 가 보자.”', m0: '알아듣기는 했지만 할 일이 없네. 말이 이해에서 멈췄다네.', m1: '무엇을, 언제 할지가 올라갔네. 이제 사람이 움직인다네.' },
  { form: 'crib', said: '“쓰레기통을 큰 걸로 바꿔 주세요.”', L: ['', '쓰레기통이 점심마다 넘쳐서 청소가 날마다 10분씩 늦게 끝나요.'], R: ['', '큰 통으로 바꾸면 청소가 제시간에 끝나요.'], before: '“지금 것도 괜찮은데?”', after: '“10분씩이나? 그럼 바꿔 보자.”', m0: '두 접시가 모두 비었네. 듣는 사람은 이것이 왜 문제인지 모른다네.', m1: '잃는 것으로 귀를 열고, 얻는 것으로 마음을 움직였네. 잃는 것은 사실 그대로만 말하시게.' }
];
var demoOn = {};
function demo(i) {
  var d = DEMOS[i], f = FORMS[d.form], on = demoOn[i] ? 1 : 0;
  return '<div class="blk pgame ' + d.form + '">' + ghead(f.scale + ' 균형체크') + '<div class="sit"><h3>' + d.said + '</h3></div>' +
    '<div class="pans">' + panBox(f, 0, d.L[on]) + panBox(f, 1, d.R[on]) + '</div><p class="cap">' + f.pans[0] + '은 ' + f.panNote[0] + ', ' + f.pans[1] + '은 ' + f.panNote[1] + '.</p><div class="hear"><b>듣는 사람</b>' + (on ? d.after : d.before) + '</div>' + monk(on ? d.m1 : d.m0) +
    '<div class="row"><button class="btn sm" data-act="demo" data-i="' + i + '" data-v="1"' + (on ? ' disabled' : '') + '>빈 접시 채우기</button><button class="btn ghost sm" data-act="demo" data-i="' + i + '" data-v="0">처음으로</button></div></div>';
}

/* ---------- 홈 ---------- */
var STEPDESC = { elem: ['내 생각을 먼저 적고 장면을 읽어요', '블록으로 네 칸을 찾고, 삼장법사의 네 칸과 견주어요', '균형체크로 살피고, 고른 것과 버린 것을 봐요', '내 아이디어를 네 칸으로 30초 말해요', '경험카드에 남겨 다음에 꺼내 써요'],
  ms: ['내 선택지를 스스로 만들고 거절의 장면을 읽는다', '네 칸과 반론을 찾고, 삼장법사의 네 칸과 견준다', '균형체크로 살피고 반론을 올린다', '가장 센 반론을 고르고 1분 말한 뒤 30초로 답한다', '반박 카드에 짐작한 반론과 받은 질문을 남긴다'] };
function door(lv, q, what, meta) {
  return '<a class="door lv-' + lv + '" href="#/' + lv + '"><span class="dk">' + LV[lv].ko + '</span><span class="dq">' + q + '</span><span class="dw">' + what + '</span><span class="dm">' + meta + '</span><span class="dgo">' + LV[lv].ko + ' 시작하기 →</span></a>';
}
function home() {
  var last = lastRoom();
  return '<div class="wrap hero"><div class="txt"><div class="kick">삼지작법으로 창업자처럼 말하기</div><h1>답은 AI가 씁니다.<br>“그래서요?”에는<br>누가 답합니까?</h1>' +
    '<p>자료 조사와 과제는 AI로 5분이면 끝납니다. 그런데 마주 앉아 생각을 물으면 묵묵부답입니다. <b>창업자의 방</b>에서는 답을 찾지 않습니다. 삼지작법으로 내 생각을 내 말로 만드는 연습을 합니다.</p>' +
    '<div class="cta">' + (last ? '<a class="btn" href="#/room/' + last.id + '">' + h(last.short) + '의 방 이어 하기</a>' : '') + '<a class="btn' + (last ? ' ghost' : '') + '" href="#doors">창업자처럼 말하기</a></div></div>' +
    '<div class="pic"><img class="solo" src="img/samjang.png" alt="양팔저울을 든 삼장법사"></div></div>' +
    '<section class="wrap sec" id="doors"><h2>창업자처럼 말하기</h2><p class="lead">세상을 바꾼 창업자도 처음에는 한 사람 앞에서 자기 생각을 말해야 했습니다. 그 장면을 읽고, 같은 코드로 내 생각을 말해 봅니다.</p><div class="doors">' +
    door('elem', '“왜 그렇게 생각해?”', '둘 중 하나를 고르는 건 쉽습니다. 까닭을 대는 순간부터가 말하기입니다. 고르고, 까닭을 붙여, 30초로 말합니다.', '초등 고학년부터 · 창업자 ' + D.order.filter(function (id) { return D.rooms[id].level === 'elem'; }).length + '명') +
    door('ms', '“그건 아니지 않아?”', '준비한 말은 누구나 합니다. 준비하지 않은 질문 앞에서 말이 갈립니다. 가장 센 반론을 미리 불러 놓고 30초로 답합니다.', '중·고등학생부터 · 창업자 ' + D.order.filter(function (id) { return D.rooms[id].level === 'ms'; }).length + '명 (1부)') + '</div></section>' +
    '<section class="wrap sec"><div class="strip s5"><a href="#/library"><b>서재</b><span>창업자의 방을 한곳에서 찾습니다</span></a><a href="#/scale"><b>균형체크 연습</b><span>말에서 빈 쪽을 찾는 연습</span></a><a href="#/factory"><b>논리공장</b><span>문장 블록으로 말을 조립하는 연습</span></a><a href="#/record"><b>내 기록</b><span>내 카드와 도장, 성장표</span></a><a href="#/guide"><b>부모·선생님</b><span>함께 읽는 법과 책을 펴기 전에</span></a></div></section>';
}
function levelPage(lv) {
  var ms = lv === 'ms', rooms = D.order.map(function (id) { return D.rooms[id]; }).filter(function (r) { return r.level === lv; }), last = lastRoom();
  var head = ms ? ['중급 · 반박에 답하기', '“그건 아니지 않아?”<br>진짜 말하기는<br>여기서 시작된다', '발표를 잘 마쳤는데 한 친구가 손을 든다. 그 한마디에 말이 멈춘다. 중급은 창업자가 반대와 거절을 받은 장면을 읽고, 내 주장에 올 가장 센 반론에 답하는 연습을 한다.']
    : ['초급 · 고르고 말하기', '30초면 돼요.<br>고르고, 까닭을 붙여,<br>내 말로', '세상을 바꾼 창업자도 처음에는 한 사람 앞에서 자기 생각을 말해야 했어요. 그 장면을 네 칸으로 읽고, 내 아이디어를 30초로 말해 봐요.'];
  var forms = ['prep', 'aha', 'crib'].map(function (k) { var f = FORMS[k], list = rooms.filter(function (r) { return r.form === k; });
    return '<div class="fsec ' + k + '"><div class="fhead"><img src="img/' + f.icon + '_icon.png" alt=""><div><div class="fn">' + f.ko + '</div><div class="fq">' + f.ask + '</div></div></div>' +
      (list.length ? '<div class="grid" style="margin-top:14px">' + list.map(function (r) { return roomCard(r); }).join('') + '</div>' : '<p class="small mute" style="margin-top:10px">이 코드의 ' + LV[lv].ko + ' 방은 준비 중' + (ms ? '이다.' : '이에요.') + '</p>') + '</div>'; }).join('');
  var q = ms ? '“그건 아니지 않아?”' : '“왜 그렇게 생각해?”', go = last && last.level === lv ? last : rooms[0];
  var extra = '<a class="subgo" href="#/room/' + go.id + '"><span>' + (go === last ? '이어 하기' : '처음이라면') + '</span><b>' + h(go.short) + '의 방</b><i>' + h(go.title) + '</i><em>들어가기 →</em></a>';
  return subhead('lv-' + lv, '<b>' + LV[lv].ko + '</b>', '<span class="lvb">' + LV[lv].ko + '</span>' + q + (ms ? '에 답한다' : '에 답해요'), head[2],
      [['rooms', '방 고르기'], ['walk', '다섯 걸음'], ['#/book', '책에서 왔어요', 'link'], ['#/guide', '책을 펴기 전에', 'link']], extra) +
    '<section class="wrap sec lv-' + lv + '" id="rooms" style="padding-top:36px"><h2>창업자처럼 말하기</h2><p class="lead">' + (ms ? '듣는 사람이 속으로 묻는 질문에 따라 코드가 달라진다. 방 하나를 골라 들어간다.' : '듣는 사람이 속으로 묻는 질문에 따라 말하는 순서가 달라져요. 방 하나를 골라 들어가요.') + '</p>' + forms + '</section>' +
    '<section class="wrap sec lv-' + lv + '" id="walk"><h2>창업자 한 명, 다섯 걸음</h2>' + (ms ? '<div class="duo2">' + monk('나는 묻고 저울에 달 터이니, 반대쪽 접시는 원효대사께 맡기겠네.') + won('나는 답을 주지 않네. 자네의 주장을 거울에 비춰 볼 뿐일세.') + '</div>' : '') + '<ol class="walk">' + STEPDESC[lv].map(function (t, i) { return '<li><b>' + STEPS[i][1] + '</b><span>' + t + '</span></li>'; }).join('') + '</ol></section>' +
    '<section class="wrap sec"><div class="strip"><a href="#/scale' + (ms ? '/ms' : '') + '"><b>균형체크 연습</b><span>' + (ms ? '반대쪽 접시에 답을 올리는 연습' : '방에 들어가기 전에 균형체크부터') + '</span></a><a href="#/factory' + (ms ? '/ms' : '') + '"><b>논리공장</b><span>' + (ms ? '네 칸과 반론에 답하는 한 칸 조립' : '블록으로 네 칸 조립하기') + '</span></a><a href="#/' + (ms ? 'elem' : 'ms') + '"><b>' + (ms ? '초급으로' : '중급으로') + '</b><span>' + (ms ? '“왜 그렇게 생각해?”에 답하기' : '“그건 아니지 않아?”에 답하기') + '</span></a></div></section>';
}
function lastRoom() { var best = null, t = 0; for (var id in S.rooms) { var r = S.rooms[id]; if (D.rooms[id] && r.at > t && doneN(r) < NS) { t = r.at; best = D.rooms[id]; } } return best; }
function nextStep(id) { var d = rs(id).done; for (var i = 0; i < NS; i++) if (!d[STEPS[i][0]]) return STEPS[i][0]; return 'keep'; }

/* ---------- 서재 ---------- */
var LF = { form: 'all', lv: 'all', q: '' };
function library() {
  var forms = [['all', '전체'], ['prep', '프렙'], ['aha', '아하'], ['crib', '크립']], lvs = [['all', '전체'], ['elem', '초급'], ['ms', '중급']];
  var q = LF.q.trim().toLowerCase(), hit = function (s) { return !q || s.toLowerCase().indexOf(q) >= 0; };
  var open = D.order.map(function (id) { return D.rooms[id]; }).filter(function (r) { return (LF.form === 'all' || r.form === LF.form) && (LF.lv === 'all' || r.level === LF.lv) && hit(r.name + r.company + r.title); });
  var wait = D.roster.filter(function (r) { return (LF.form === 'all' || r.form === LF.form) && hit(r.name + r.co + r.title); });
  var pills = function (list, key) { return list.map(function (x) { return '<button class="pill" data-act="lf" data-key="' + key + '" data-v="' + x[0] + '" aria-pressed="' + (LF[key] === x[0]) + '">' + x[1] + '</button>'; }).join(''); };
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">창업자 서재</h1><p class="lead" style="font-size:17px">처음으로 설명해야 했던 사람들의 장면입니다. 창업자 본인의 말이 기록으로 확인된 방만 열고, 나머지는 ‘조사 중’으로 둡니다.</p>' +
    '<div class="row" style="margin-top:22px;gap:10px 22px"><div class="row"><b class="small">코드</b>' + pills(forms, 'form') + '</div><div class="row"><b class="small">단계</b>' + pills(lvs, 'lv') + '</div></div>' +
    '<div class="field" style="max-width:340px;margin-top:14px"><label for="lq">이름·회사로 찾기</label><input id="lq" type="text" data-lq value="' + h(LF.q) + '" placeholder="예: 교보문고"></div>' +
    '<p class="small mute" role="status" style="margin-top:14px">열린 방 ' + open.length + '개' + (wait.length ? ' · 조사 중 ' + wait.length + '명' : '') + '</p>' +
    (open.length ? '<div class="grid" style="margin-top:12px">' + open.map(function (r) { return roomCard(r, 'lib'); }).join('') + '</div>' : '<p style="margin-top:12px">조건에 맞는 열린 방이 없습니다.</p>') + '</section>' +
    (wait.length ? '<section class="waitband"><div class="wrap"><h2>조사 중인 창업자</h2><p class="lead" style="font-size:15px">아직 방이 열리지 않았습니다. 제목은 가안이며, 본인의 발언으로 확인한 뒤에 이야기를 싣습니다.</p><div class="grid" style="margin-top:14px">' +
      wait.map(function (r) { var f = FORMS[r.form]; return '<div class="card rc wait ' + (r.form || '') + '"><div class="nm">' + h(r.name) + '</div><div class="tt">' + h(r.title) + '</div><div class="rcf"><span class="fc">' + (f ? f.ko : '코드 미정') + '</span><span>조사 중</span></div></div>'; }).join('') + '</div></div></section>' : '');
}

/* ---------- 방 ---------- */
function room(id, step) {
  var r = D.rooms[id]; if (!r) return notFound();
  CUR = id; var st = rs(id); st.at = Date.now(); save();
  var f = FORMS[r.form], ms = r.level === 'ms', C = f.cells[r.level], si = 0;
  STEPS.forEach(function (s, i) { if (s[0] === step) si = i; });
  var T = function (a, b) { return ms ? b : a; };
  var firstSay = st.pre && (st.pre.pick || st.pre.why) ? h((st.pre.pick ? st.pre.pick + ' ' : '') + (st.pre.why ? T('왜냐하면 ', '왜냐하면 ') + st.pre.why : '')) : '';
  var side = '<aside class="side"><div class="card ' + r.form + '" style="padding:18px"><div class="small fc" style="font-weight:700">' + f.ko + ' · ' + h(r.company) + ' · ' + h(r.year) + '년</div><div class="nm">' + h(r.name) + '</div><div class="tt">' + h(r.title) + '</div><div class="sb">' + h(r.sub) + (r.page ? ' · ' + LV[r.level].ko + ' 책 ' + r.page + '~' + (r.page + 9) + '쪽' : '') + '</div><div><a class="tag lv-' + r.level + '" href="#/' + r.level + '">' + LV[r.level].ko + ' · ' + LV[r.level].act + '</a></div></div>' +
    '<nav class="steps ' + r.form + '" aria-label="다섯 단계">' + STEPS.map(function (s, i) { return '<a href="#/room/' + id + '/' + s[0] + '"' + (i === si ? ' class="on" aria-current="step"' : '') + '><span>' + (i + 1) + ' ' + s[1] + '</span><span class="d">' + (st.done[s[0]] ? '마침' : '') + '</span></a>'; }).join('') + '</nav>' +
    (firstSay && si > 0 ? '<div class="first"><b>처음 내 말</b><div>“' + firstSay + '”</div></div>' : '') + '</aside>';
  var body = [stepRead, stepFind, stepWeigh, stepSpeak, stepKeep][si](r, st, f, C, ms, T);
  var prev = si > 0 ? '<a class="btn ghost" href="#/room/' + id + '/' + STEPS[si - 1][0] + '">← ' + si + ' ' + STEPS[si - 1][1] + '</a>' : '<a class="btn ghost" href="#/' + r.level + '">← ' + LV[r.level].ko + '</a>';
  var next = si < NS - 1 ? '<a class="btn" data-done="' + STEPS[si][0] + '" href="#/room/' + id + '/' + STEPS[si + 1][0] + '">' + (si + 2) + ' ' + STEPS[si + 1][1] + T('로 가요', '로') + ' →</a>' : '<a class="btn" data-done="keep" href="#/record">저장하고 도장 받기</a>';
  return '<div class="wrap"><nav class="crumb in" aria-label="지금 있는 곳"><a href="#/">처음</a><span aria-hidden="true">/</span><a href="#/' + r.level + '">' + LV[r.level].ko + '</a><span aria-hidden="true">/</span><b>' + h(r.short) + '의 방</b></nav></div><div class="wrap room ' + r.form + '">' + side + '<div class="main">' + body + '<div class="navrow">' + prev + '<span class="small mute">적은 것은 자동으로 이 기기에 남습니다</span>' + next + '</div>' +
    '<div class="src">이야기 출처: ' + r.src.map(function (s) { return '<a href="' + h(s[1]) + '" target="_blank" rel="noopener">' + h(s[0]) + '</a>'; }).join(' · ') + '<br>견주기의 밑줄은 삼장법사가 교육용으로 고친 곳이며, 창업자가 실제로 한 말이 아닙니다.</div></div></div>';
}
function stepRead(r, st, f, C, ms, T) {
  var pre;
  if (ms) {
    pre = '<p>' + h(r.pre.q) + '</p><p class="small mute">보기는 주지 않는다. 내 선택지를 직접 만든다.</p>' + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 내 선택지', 'pre.opts.' + i, '', 1); }).join('') + fld('나는 무엇을 고르는가', 'pre.pick', '예: 나는 ②번을 고른다.', 1) + fld('왜냐하면', 'pre.why', '');
  } else if (r.pre && r.pre.options.length) {
    var pick = gp(st, 'pre.pick');
    pre = '<p>' + h(r.pre.q) + '</p><p class="small mute">정답은 없어요. 떠오르는 대로 한두 줄이면 돼요.</p><div class="radio" role="radiogroup" aria-label="내 선택">' + r.pre.options.map(function (o, i) { return '<label><input type="radio" name="prepick" data-k="pre.pick" value="' + h(o) + '"' + (pick === o ? ' checked' : '') + '>' + h(o) + '</label>'; }).join('') + '</div>' + fld('나는 이렇게 생각해. 왜냐하면', 'pre.why', '');
  } else {
    pre = '<p>제목 “' + h(r.title) + '”을 보고 떠오르는 내 생각을 먼저 적어요. 정답은 없어요.</p>' + fld('나는 이렇게 생각해. 왜냐하면', 'pre.why', '');
  }
  return '<div><div class="small mute">' + h(r.company) + ' · ' + h(r.year) + '년 · ' + h(r.country) + (r.field ? ' · ' + h(r.field) : '') + '</div><h1>' + h(r.title) + '</h1><p class="lead">' + h(r.oneliner) + '</p></div>' +
    (FROM_BOOK === r.id ? '<div class="blk tint arrive"><h2>책에서 오는 길이군요. 어디까지 했어요?</h2><div class="row">' +
      '<a class="btn sm" href="#/room/' + r.id + '/speak">다 했어요 · 바로 말하기로</a>' +
      '<a class="btn ghost sm" href="/dance/' + ({ prep: 'first', aha: 'second', crib: 'third' }[r.form] || 'first') + '">몸풀기 · 워드댄싱 한 판</a></div>' +
      '<p class="small mute">아직이면 아래에서 같이 읽어요.</p></div>' : '') +
    '<div class="blk tint"><h2>읽기 전에</h2>' + pre + '</div>' +
    (r.words.length ? '<div class="words"><b class="fc">미리 알아 두기</b>　' + r.words.map(function (w) { return '<b>' + h(w[0]) + '</b> ' + h(w[1]); }).join(' · ') + '</div>' : '') +
    '<div class="story">' + r.story.map(function (s, i) { return '<div class="scene"><h3>' + (i + 1) + '. ' + h(s.title) + '</h3><p>' + s.text + '</p></div>'; }).join('') + '</div>' +
    (ms ? '<div class="blk wonb won"><h2>반대쪽 접시 · 받은 반론과 대답</h2><div class="scroll" style="border:0;padding:0;background:transparent"><table><tr><th>반론</th><th>누가</th><th>내놓은 것</th><th>답한 칸</th></tr>' + r.rebuts.map(function (b) { return '<tr><td>' + h(b[0]) + '</td><td>' + h(b[1]) + '</td><td>' + h(b[2]) + '</td><td>' + h(b[3]) + '</td></tr>'; }).join('') + '</table></div></div>' : '') +
    (r.timeline.length ? '<div><b>한눈에 보는 이야기</b><div class="tl" style="margin-top:14px">' + r.timeline.map(function (t) { return '<div><b>' + h(t[0]) + '</b>' + h(t[1]) + '</div>'; }).join('') + '</div></div>' : '') +
    (r.know ? '<div class="blk tint"><h2 class="fc">지식 상자 · ' + h(r.know[0]) + '</h2><p style="font-size:15px">' + h(r.know[1]) + '</p></div>' : '') +
    (r.talk.length ? '<div class="blk"><h2 style="color:var(--aha)">' + T('함께 이야기해요', '함께 이야기하자') + '</h2><ul style="margin:0;padding-left:20px;font-size:15px">' + r.talk.map(function (t) { return '<li>' + h(t) + '</li>'; }).join('') + '</ul></div>' : '');
}
function pool(r) { // 블록 여덟 개(맞는 문장 넷 + 함정 넷)를 방마다 같은 순서로 섞는다
  var a = []; r.blocks.forEach(function (b) { a.push({ t: b.right, cell: b.cell, trap: false }); if (b.trap) a.push({ t: b.trap, cell: b.cell, trap: true, why: b.why }); });
  var seed = 0; for (var i = 0; i < r.id.length; i++) seed = (seed * 31 + r.id.charCodeAt(i)) % 9973;
  for (var j = a.length - 1; j > 0; j--) { seed = (seed * 137 + 11) % 9973; var k = seed % (j + 1), x = a[j]; a[j] = a[k]; a[k] = x; }
  return a;
}
function blockGame(r, st, C, nav) {
  var P = pool(r), nTrap = r.blocks.filter(function (b) { return b.trap; }).length, inRoom = !!D.rooms[r.id], slot = st.blk || C.map(function () { return null; }), used = {}, allOk = true;
  slot.forEach(function (v) { if (v != null) used[v] = 1; });
  var slots = C.map(function (c, i) { var v = slot[i], it = v != null ? P[v] : null, cls = '', note = '';
    if (st.blkChecked) { if (!it) { cls = ' bad'; note = '빈칸이에요. 빠진 줄도 버그예요.'; } else if (it.trap) { cls = ' bad'; note = '함정 문장이에요. ' + it.why; } else if (it.cell !== i) { cls = ' bad'; note = '맞는 문장이지만 이 칸의 질문에 답하지 않아요. 순서를 바꿔 보세요.'; } else { cls = ' ok'; note = ''; } }
    if (!it || it.trap || it.cell !== i) allOk = false;
    return '<div class="slot' + cls + '"><span class="n">' + c + '</span>' + (it ? '<button class="chip in" data-act="unblk" data-p="' + r.id + '" data-i="' + i + '" aria-label="' + c + ' 칸에서 빼기">' + h(it.t) + '</button>' : '<span class="emp">블록을 눌러 넣어요</span>') + (cls === ' ok' ? '<span class="okm">OK</span>' : '') + (note ? '<span class="note">' + h(note) + '</span>' : '') + '</div>'; }).join('');
  var chips = P.map(function (it, i) { return used[i] ? '' : '<button class="chip" data-act="blk" data-p="' + r.id + '" data-i="' + i + '">' + h(it.t) + '</button>'; }).join('');
  var f = FORMS[r.form], head = inRoom ? '<h2>블록으로 네 칸 조립하기</h2>' + monk('블록을 누르면 빈칸에 차례로 들어간다네. 칸에 들어간 블록을 누르면 다시 빠지지. 함정 블록 ' + ['', '하나가', '둘이', '셋이', '넷이'][nTrap] + ' 섞여 있으니 잘 살피시게.')
    : ghead(f.ko + ' · ' + f.ask, nav.i, nav.n) + '<div class="sit"><h3>' + h(r.sit) + '</h3><p>' + h(r.desc) + '</p>' + (r.rebut ? '<p class="reb"><b>받은 반론</b>“' + h(r.rebut) + '”</p>' : '') + '</div><p class="cap">블록을 누르면 빈칸에 차례로 들어' + (r.rebut ? '간다' : '가요') + '. 함정 블록 ' + nTrap + '개.</p>';
  var result = !st.blkChecked ? '' : allOk ? okbar(inRoom ? '버그가 없어요. 네 칸을 다 찾았어요. 아래에서 삼장법사의 네 칸과 견주어 봐요.' : '버그가 없어요. 네 칸이 제자리에 놓였어요. 소리 내어 이어서 읽어 보세요.') : badbar('빨간 점선이 고칠 곳이에요. 블록을 눌러 빼고 다시 넣어 봐요.');
  return { html: '<div class="blk ' + (r.form || '') + (inRoom ? '' : ' pgame') + '" id="g-' + r.id + '">' + head +
    '<div class="slots">' + slots + '</div><div class="pool" aria-label="블록 상자">' + (chips || '<span class="small mute">블록을 모두 썼어요</span>') + '</div>' + result +
    '<div class="row"><button class="btn sm" data-act="blkcheck" data-p="' + r.id + '">버그 확인</button><button class="btn ghost sm" data-act="blkreset" data-p="' + r.id + '">다시 하기</button>' + (inRoom ? '<a class="btn ghost sm" href="#/room/' + r.id + '/read">이야기 다시 보기</a>' : '<button class="btn ghost sm" data-act="pnext" data-key="' + nav.key + '" data-n="' + nav.n + '">다른 블록</button>') + '</div></div>', ok: allOk, mine: slot.map(function (v) { return v != null ? P[v].t : ''; }) };
}
function stepFind(r, st, f, C, ms, T) {
  var partA, mine;
  if (!ms && r.blocks && r.blocks.length === 4) { var g = blockGame(r, st, C); partA = g.html; mine = g.mine; }
  else {
    partA = '<div class="blk">' + r.qs.map(function (q, i) { return '<div class="q"><div class="h"><span class="no">' + (i + 1) + '</span><span>' + h(q[0]) + '</span><span class="tag">' + C[i] + '</span></div><div class="hint">도움말 · ' + h(q[1]) + '</div>' + ta('find.' + i, q[2] ? q[2] + ' …' : '') + '</div>'; }).join('') + '</div>' +
      (ms ? '<div class="blk wonb won"><div class="q"><div class="h"><span class="no">5</span><span>' + h(r.rebutQ[0]) + '</span></div><div class="hint">도움말 · ' + h(r.rebutQ[1]) + '</div>' + ta('find.4', '', 3) + '</div></div>' : '');
    mine = [0, 1, 2, 3].map(function (i) { return gp(st, 'find.' + i); });
  }
  var top = '<div><h1>' + T('네 칸을 찾고 견주기', '네 칸과 반론을 찾고 견주기') + '</h1><p class="lead">' + T('먼저 내 힘으로 ' + f.ko + ' 네 칸을 찾아요. 그다음 삼장법사가 다듬은 네 칸과 나란히 놓아 봐요. 똑같지 않아도 괜찮아요.', '먼저 내 힘으로 ' + f.ko + ' 네 칸과 받은 반론을 찾는다. 그다음 삼장법사가 다듬은 네 칸과 견준다. 어디가 다르고 왜 다른지를 찾는 것이 목표다.') + '</p></div>';
  if (!st.shown) return top + partA + '<div class="blk tint"><p style="font-size:15.5px">' + T('다 찾았으면 삼장법사의 네 칸을 열어 견주어 봐요. 먼저 열면 찾는 재미가 없어요.', '다 적었으면 삼장법사의 네 칸을 열어 견준다. 먼저 열면 찾는 의미가 없다.') + '</p><div><button class="btn" data-act="show">삼장법사의 네 칸 열기</button></div></div>';
  var cells = r.cells.map(function (c, i) { return '<div class="cell"><span class="n">' + C[i] + '</span><span class="t">' + c + '</span>' + (mine[i] ? '<span class="mine"><b class="small">내가 찾은 것</b>　' + h(mine[i]) + '</span>' : '') + '</div>'; }).join('');
  var redo = C.map(function (c, i) { return fld(c, 'redo.' + i, f.starts[i] ? f.starts[i] + ' …' : ''); }).join('') + (ms ? '<div class="won" style="display:flex;flex-direction:column;gap:12px">' + fld('<span style="color:var(--won)">예상 반론</span>', 'redo.4', '“그건 아니지 않아?” 다음에 올 말') + fld('<span style="color:var(--won)">반론에 답</span>', 'redo.5', '') + '</div>' : '');
  var first = (gp(st, 'pre.pick') || gp(st, 'pre.why')) ? '<div class="first"><b>처음 내 말</b><div>“' + h((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()) + '”</div></div>' : '';
  return top + partA +
    '<div class="blk"><h2 class="fc">' + h(r.short) + '의 말을 삼장법사가 다듬은 네 칸</h2><div class="cells">' + cells + '</div><p class="small" style="color:#5C3608"><u>밑줄</u>은 삼장법사가 교육용으로 고친 곳' + T('이에요. 창업자가 실제로 한 말이 아니에요.', '이다. 창업자가 실제로 한 말이 아니다.') + '</p></div>' +
    '<div class="ba"><div><b>실제로 한 일</b>' + h(r.real) + '</div><div class="af"><b>삼장법사가 고친 곳</b>' + h(r.fixed) + '</div></div>' +
    '<div class="blk"><h2>' + T('내 생각, 네 칸으로 다시 말하기', '내 생각, 네 칸과 한 칸으로 다시 말하기') + '</h2>' + first + redo + '</div>' +
    (r.more ? '<div class="blk tint"><h2 style="color:var(--aha)">한 걸음 더</h2><p style="font-size:15px">' + h(r.more) + '</p>' + ta('more', '') + '</div>' : '') +
    (r.game ? '<div class="blk"><h2 class="fc">놀이 · ' + h(r.game[0]) + '</h2><p style="font-size:15px">' + h(r.game[1]) + '</p></div>' : '');
}
function stepWeigh(r, st, f, C, ms, T) {
  var pick = st.sift || {}, nL = 0, nR = 0;
  var rows = r.sift.map(function (s, i) { if (pick[i] === 'L') nL++; if (pick[i] === 'R') nR++; return '<div class="sift"><div class="t">' + NUM[i] + ' ' + h(s.text) + '</div><div class="b">' + [['L', f.pans[0]], ['R', f.pans[1]]].map(function (b) { return '<button class="pill" data-act="sift" data-i="' + i + '" data-v="' + b[0] + '" aria-pressed="' + (pick[i] === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
  var ansL = '', ansR = ''; r.sift.forEach(function (s, i) { if (s.left) ansL += NUM[i]; else ansR += NUM[i]; });
  var done = nL + nR === 4;
  var ch = r.choose, qn = ms ? [h(r.short) + '의 고른 길과 버린 길은 무엇인가?', '고른 길 때문에 잃은 것, 버린 길을 골랐다면 잃었을 것은 무엇인가? 그 손실은 사실인가, 짐작인가?'] : [h(r.short) + '의 고른 길과 버린 길은 무엇인가요?', '버린 길을 골랐다면 누가 무엇을 잃었을까요?', '나라면 어떤 기준으로 고르겠어요?'];
  return '<div><h1>' + T('균형체크', '균형체크와 반론') + '</h1><p class="lead">' + T('저울은 점수를 매기지 않아요. 말 속에 엉겨 붙은 것을 갈라내요. 네 문장을 알맞은 접시에 올려 봐요.', '네 문장을 ' + f.scale + ' 저울에 달고, 저울 옆 반대쪽 접시에 받은 반론을 올린다. 저울은 점수를 매기지 않는다.') + '</p></div>' +
    (r.monk ? monk(h(r.monk)) : '') +
    '<div class="blk"><div class="row" style="justify-content:space-between"><h2>' + f.scale + ' 균형체크</h2><span class="small" style="font-weight:700" role="status">' + f.pans[0] + ' ' + nL + ' · ' + f.pans[1] + ' ' + nR + ' · 남은 문장 ' + (4 - nL - nR) + '</span></div><p class="small mute">' + f.pans[0] + ': ' + f.panNote[0] + ' / ' + f.pans[1] + ': ' + f.panNote[1] + '</p>' + rows +
    (done ? '<div class="ans"><b>책의 답과 견주기.</b> 책은 ' + f.pans[0] + ' ' + ansL + ', ' + f.pans[1] + ' ' + ansR + '로 두었' + T('어요', '다') + '. ' + h(r.siftNote || '') + ' ' + T('내 답과 다르면 왜 다른지 이야기해 보세요.', '내 답이 다르면 왜 다른지 따져 보자.') + '</div>' : '') + '</div>' +
    (ms ? '<div class="blk wonb won">' + won(h(r.wonhyo[0])) + '<p style="background:#fff;border-radius:12px;padding:12px 14px;font-size:15.5px"><b style="color:var(--won)">받은 반론</b>　' + h(r.rebuts[0][0]) + '</p>' + fld('이 반론은 사실인가, 생각인가', 'pan3.0', '') + fld('대답, 그리고 그 대답은 반론에 닿았는가', 'pan3.1', '') + '</div>' : '') +
    '<div class="blk"><h2 style="color:var(--aha)">고른 것과 버린 것</h2>' + qn.map(function (q, i) { return fld(q, 'chq.' + i, ''); }).join('') +
    '<div><button class="btn ghost sm" data-act="reveal">' + (st.reveal ? '답 접기' : '책의 답 보기') + '</button></div>' +
    (st.reveal ? '<div class="ans"><b>고른 길</b> ‘' + h(ch.chosen) + '’ · <b>버린 길</b> ‘' + h(ch.dropped) + '’<br>' + h(ch.why) + ' ' + h(ch.loss || '') + '</div>' : '') + '</div>';
}
function stepSpeak(r, st, f, C, ms, T) {
  var one, cellsIn = C.map(function (c, i) { return fld(c, 'speak.cells.' + i, f.starts[i] ? f.starts[i] + ' …' : ''); }).join('');
  if (ms) {
    one = '<div class="blk"><h2>첫째, 내 주장을 먼저 한 줄로 세운다</h2><p class="small">인공지능에게 묻기 전에 내 주장을 먼저 정한다. 내 생각이 먼저 있어야 받은 반론을 고르고 버릴 기준이 생긴다.</p>' + fld('내 주장', 'speak.idea', '') + '</div>' +
      '<div class="blk wonb won">' + won(h(r.wonhyo[1])) + '<h2>둘째, 반론 세 가지를 받는다</h2><p class="small">예시: “‘우리 학교 도서관은 점심시간에도 열어야 한다’는 주장에 나올 수 있는 반론 세 가지를 알려 줘.” 받은 반론도 사실인지 따져 본다. 만 13세 미만이면 보호자와 함께 묻는다.</p>' + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 반론', 'speak.ai.' + i, '', 1); }).join('') +
      '<h2>셋째, 가장 센 반론 하나를 고른다</h2>' + fld('가장 센 반론', 'speak.pick', '', 1) + fld('고른 까닭 (듣는 사람이 실제로 걱정하는 것인가? 사실에 기댄 반론인가?)', 'speak.drop', '') + '</div>' +
      '<div class="blk"><h2>넷째, ' + f.ko + ' 네 칸에 반론에 답하는 한 칸을 더한다</h2>' + cellsIn + '<div class="won">' + fld('<span style="color:var(--won)">반론에 답</span>', 'speak.cells.4', '') + '</div><div class="row"><button class="btn ghost sm" data-act="copy">내 글 복사하기</button><span class="small mute" id="copy-msg" role="status"></span></div></div>';
  } else {
    one = '<div class="blk"><h2>첫째, 아이디어를 골라요</h2><p class="small">먼저 내 아이디어를 한 줄 적어요. 그다음 인공지능에게 아이디어 세 가지를 물어 내 것과 견주고, 넷 가운데 하나를 골라요. 묻기 전에 ‘무엇을 하려고 묻는지’를 먼저 정해요. 인공지능 서비스는 대부분 만 13세가 넘어야 혼자 쓸 수 있으니 어른과 함께 물어보세요.</p>' + fld('내 아이디어', 'speak.idea', '') + [0, 1, 2].map(function (i) { return fld(NUM[i] + ' 인공지능의 아이디어', 'speak.ai.' + i, '', 1); }).join('') + fld('고른 것', 'speak.pick', '', 1) + fld('버린 것과 그 까닭', 'speak.drop', '') + '</div>' +
      monk('인공지능은 아이디어를 여러 개 주지만, 무엇을 고를지는 알려 주지 않는다네. 고르는 기준이 곧 자네 생각일세.') +
      '<div class="blk"><h2>둘째, ' + f.ko + ' 네 칸으로 써요</h2>' + cellsIn + '<div class="row"><button class="btn ghost sm" data-act="copy">내 글 복사하기</button><span class="small mute" id="copy-msg" role="status"></span></div></div>';
  }
  var chk = '<label style="display:flex;gap:10px;align-items:center;font-size:15px;font-weight:500;min-height:44px"><input type="checkbox" data-k="speak.chk"' + (gp(st, 'speak.chk') ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--navy)"><span><b>' + f.scale + ' 균형체크</b> · ' + f.check[r.level] + '</span></label>';
  var sec = ms ? 60 : 30;
  var say = '<div class="blk tint"><h2>' + T('셋째, 소리 내어 말하고 들어 봐요', '다섯째, 1분 말하고 30초로 답한다') + '</h2>' + chk + '<p style="font-size:15px">' + T('가족이나 친구 한 명에게 네 칸을 차례로 말해요. 처음에는 천천히, 두 번째에는 30초 안에.', '친구나 선생님, 가족 한 명 앞에서 1분 동안 말한다. 들은 사람은 원효대사가 되어 “그건 아니지 않아?”로 시작하는 질문을 하나 던지고, 말한 사람은 30초 안에 답한다.') + '</p>' +
    '<div class="row"><span class="timer" id="timer" role="timer" aria-live="off">' + fmt(sec) + '</span><button class="btn sm" data-act="timer" data-sec="' + sec + '">' + sec + '초 재기</button>' + (ms ? '<button class="btn ghost sm" data-act="timer" data-sec="30">답하기 30초</button>' : '') + '<button class="btn ghost sm" data-act="timer" data-sec="0">멈춤</button></div>' +
    '<div class="row"><button class="btn sm" data-act="rec" data-sec="' + sec + '" id="rec-btn">말하며 녹음하기</button><span class="small mute" id="rec-msg" role="status">녹음은 서버로 보내지 않고, 이 화면을 떠나면 사라집니다.</span></div><div id="rec-list" style="display:flex;flex-direction:column;gap:8px"></div>' +
    '<p class="small"><b>들은 사람에게 물어' + T('보세요', '보자') + '.</b> ' + (ms ? '“내 주장이 무엇인지 바로 알았어?” “증명을 듣고 믿음이 갔어?” “내 답이 네 반론에 닿았어?”' : '“내 말에서 무엇이 가장 잘 들렸어?” “더 알고 싶은 것은 뭐야?” “그래서 너는 무엇을 하고 싶어졌어?”') + '</p>' +
    (ms ? fld('받은 질문', 'speak.q', '') + fld('내 30초 답', 'speak.a', '') : fld('크리에이터처럼 · 많은 사람에게 내놓는다면 첫 문장은?', 'speak.first', '')) + '</div>';
  return '<div><h1>' + T('내 아이디어 말하기', '내 주장 세우고 반론 받기') + '</h1><p class="lead">' + T('이번에는 내 차례예요. 글은 인공지능이 대신 써 줄 수 있어도, 마주 앉아 하는 말은 내가 해야 해요.', '이번에는 내 차례다. 반론은 인공지능이 대신 만들어 줄 수 있어도, 고르고 답하는 일은 내가 한다.') + '</p></div>' + one + say;
}
function stepKeep(r, st, f, C, ms, T) {
  var before = ((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()), after = [0, 1, 2, 3, 4, 5].map(function (i) { return gp(st, 'redo.' + i); }).filter(Boolean).join(' ');
  var mine = [0, 1, 2, 3, 4].map(function (i) { return gp(st, 'speak.cells.' + i); }).filter(Boolean).join(' ');
  var card = ms ? '<div class="blk wonb won"><h2>나의 반박 카드 · ' + h(r.short) + '처럼 답하기</h2>' + fld('내 주장', 'card.a', gp(st, 'speak.idea')) + fld('짐작한 가장 센 반론', 'card.b', gp(st, 'speak.pick')) + fld('내가 준비한 답', 'card.c', gp(st, 'speak.cells.4')) + fld('실제로 받은 질문', 'card.d', gp(st, 'speak.q')) + fld('내 답과 상대의 반응', 'card.e', '') + fld('다음에 고칠 점', 'card.f', '') + '</div>'
    : '<div class="blk"><h2 class="fc">나의 경험카드 · ' + h(r.short) + '처럼 말하기</h2>' + fld('고른 것과 버린 것', 'card.a', gp(st, 'speak.pick')) + fld('해 본 일', 'card.c', '') + fld('들은 사람의 반응', 'card.d', '') + fld('해 보니 달라진 점', 'card.e', '') + '</div>';
  return '<div><h1>' + T('경험카드 남기기', '반박 카드 남기기') + '</h1><p class="lead">' + T('말해 본 것을 그냥 흘려보내면 금방 잊어요. 카드에 남겨 두면 다음에 비슷한 일을 만났을 때 꺼내 쓸 수 있어요.', '반박 카드에는 내가 짐작한 반론과 실제로 받은 질문을 나란히 적는다. 둘이 달랐다면, 그 차이가 다음 말하기에서 고칠 곳이다.') + '</p></div>' +
    '<div class="blk"><h2>내 말이 달라진 곳</h2><div class="ba"><div><b>처음 한 말</b>' + (h(before) || '<span class="mute">읽기 단계에서 적지 않았어요</span>') + '</div><div class="af"><b>다시 한 말</b>' + (h(after) || '<span class="mute">찾고 견주기 단계에서 적지 않았어요</span>') + '</div></div>' + (mine ? '<div class="ba"><div class="af" style="grid-column:1/-1"><b>내 ' + T('아이디어', '주장') + ' (' + f.ko + ')</b>' + h(mine) + '</div></div>' : '') + '</div>' + card +
    '<div class="row noprint"><button class="btn ghost sm" data-act="print">이 카드 인쇄하기</button></div>';
}
function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
var tick;
function timer(sec) { clearInterval(tick); var el = document.getElementById('timer'); if (!el) return; var left = sec; el.textContent = fmt(left); if (!sec) return; tick = setInterval(function () { left--; var e = document.getElementById('timer'); if (!e) { clearInterval(tick); return; } e.textContent = left > 0 ? fmt(left) : '끝!'; if (left <= 0) clearInterval(tick); }, 1000); }

var REC = null, recN = 0;
function record1(btn) {
  if (REC && REC.state === 'recording') { REC.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { msg('rec-msg', '이 브라우저에서는 녹음할 수 없습니다. 시간만 재고, 휴대폰 녹음기로 녹음해 들어 보세요.'); timer(+btn.getAttribute('data-sec')); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
    var chunks = [], sec = +btn.getAttribute('data-sec'); REC = new MediaRecorder(stream);
    REC.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    REC.onstop = function () { stream.getTracks().forEach(function (t) { t.stop(); }); clearInterval(tick);
      var box = document.getElementById('rec-list'), bt = document.getElementById('rec-btn'); if (bt) bt.textContent = '한 번 더 녹음하기'; if (!box) return;
      var row = document.createElement('div'), lab = document.createElement('b'), au = document.createElement('audio'); recN++; row.className = 'row'; lab.className = 'small'; lab.textContent = recN + '번째 말하기'; au.controls = true; au.src = URL.createObjectURL(new Blob(chunks, { type: REC.mimeType })); row.appendChild(lab); row.appendChild(au); box.appendChild(row);
      msg('rec-msg', recN > 1 ? '두 녹음을 견주어 들어 보세요. 네 칸을 다 말했나요?' : '들어 보고 한 번 더 말해 보세요. 두 번째가 더 짧고 또렷해집니다.'); };
    REC.start(); btn.textContent = '녹음 멈추기'; msg('rec-msg', '녹음하고 있습니다. 다 말했으면 멈추기를 누르세요.'); timer(sec);
  }, function () { msg('rec-msg', '마이크를 쓸 수 없습니다. 시간만 재고, 휴대폰 녹음기로 녹음해 들어 보세요.'); timer(+btn.getAttribute('data-sec')); });
}
/* ---------- 균형체크 연습 ---------- */
function panBox(f, side, v, cls) { return '<div class="pan ' + (v ? '' : 'empty') + (cls || '') + '"><h4>' + f.pans[side] + '</h4><div class="v">' + (v ? '“' + h(v) + '”' : '<span class="mute" style="font-weight:400">비어 있음</span>') + '</div></div>'; }
function pickGame(form) {
  var list = PR.pick[form], i = pcur('k-' + form, list.length), q = list[i], st = pst(q.id), f = FORMS[form], sel = st.sel, o = sel != null ? q.opts[sel] : null, ok = !!(o && o.ok), v = [q.have, q.have];
  v[q.empty] = ok ? o.t : '';
  return '<div class="blk pgame ' + form + '" id="g-' + q.id + '">' + ghead(f.scale + ' 균형체크', i, list.length) + '<div class="sit"><h3>' + q.said + '</h3></div>' +
    '<div class="pans">' + panBox(f, 0, v[0], ok && q.empty === 0 ? ' new' : '') + panBox(f, 1, v[1], ok && q.empty === 1 ? ' new' : '') + '</div>' +
    '<div class="opts" role="group" aria-label="빈 ' + f.pans[q.empty] + ' 접시에 올릴 말 고르기">' + q.opts.map(function (x, n) { return '<button class="chip' + (sel === n ? (x.ok ? ' right' : ' wrong') : '') + '" data-act="ppick" data-p="' + q.id + '" data-i="' + n + '" aria-pressed="' + (sel === n) + '">' + h(x.t) + '</button>'; }).join('') + '</div>' +
    (o ? (ok ? okbar('두 접시가 다 찼어요. 듣는 사람　' + q.after) : badbar(h(o.why))) : '<p class="cap">빈 ‘' + f.pans[q.empty] + '’ 접시에 올릴 말을 골라요.</p>') +
    '<div class="row"><button class="btn ghost sm" data-act="preset" data-p="' + q.id + '">다시 하기</button><button class="btn ghost sm" data-act="pnext" data-key="k-' + form + '" data-n="' + list.length + '">다른 문제</button></div></div>';
}
function rebutGame(form) {
  var list = PR.ms.rebut[form], i = pcur('r-' + form, list.length), q = list[i], st = pst(q.id), f = FORMS[form], sel = st.sel, o = sel != null ? q.opts[sel] : null, ok = !!(o && o.ok);
  return '<div class="blk pgame ' + form + '" id="g-' + q.id + '">' + ghead(f.scale + ' 균형체크', i, list.length) + '<div class="sit"><p class="clm"><b>주장</b>“' + h(q.claim) + '”</p><p class="reb"><b>받은 반론</b>“' + h(q.rebut) + '”</p></div>' +
    '<div class="opts" role="group" aria-label="반론에 답 고르기">' + q.opts.map(function (x, n) { return '<button class="chip' + (sel === n ? (x.ok ? ' right' : ' wrong') : '') + '" data-act="ppick" data-p="' + q.id + '" data-i="' + n + '" aria-pressed="' + (sel === n) + '">' + h(x.t) + '</button>'; }).join('') + '</div>' +
    (o ? (ok ? okbar('반론의 사실을 받아들이고, 다른 사실이나 방법으로 답했다.') : badbar(h(o.why))) : '<p class="cap">반대쪽 접시에 올릴 답을 고른다.</p>') +
    '<div class="row"><button class="btn ghost sm" data-act="preset" data-p="' + q.id + '">다시 하기</button><button class="btn ghost sm" data-act="pnext" data-key="r-' + form + '" data-n="' + list.length + '">다른 문제</button></div></div>';
}
function fillGame(form, ms) {
  var list = (ms ? PR.ms : PR).fill[form], key = (ms ? 'mf-' : 'f-') + form, i = pcur(key, list.length), q = list[i], st = pst(q.id), f = FORMS[form], fl = st.f || q.blanks.map(function () { return null; }), used = {}, allOk = true, notes = [];
  fl.forEach(function (x) { if (x != null) used[x] = 1; });
  var okb = q.blanks.map(function (b, n) { var w = fl[n] != null ? q.bank[fl[n]] : null, good = !!(w && w.t === b.ans); if (!good) { allOk = false; if (st.chk) notes.push(!w ? '빈칸이 남았' + (ms ? '다.' : '어요.') : '‘' + w.t + '’ — ' + (w.why || '이 자리에는 ' + f.pans[b.pan] + '(' + f.panNote[b.pan] + ')이 ' + (ms ? '와야 한다.' : '와야 해요.'))); } return good; });
  var parts = q.frame.split(/\{(\d)\}/), html = '';
  parts.forEach(function (t, n) { if (n % 2 === 0) { html += h(t); return; } var b = +t, w = fl[b] != null ? q.bank[fl[b]] : null, cls = st.chk ? (okb[b] ? ' ok' : ' bad') : '';
    html += w ? '<button class="gap on' + cls + '" data-act="funblk" data-p="' + q.id + '" data-i="' + b + '" aria-label="' + f.pans[q.blanks[b].pan] + ' 빈칸에서 빼기">' + h(w.t) + '<small>' + f.pans[q.blanks[b].pan] + '</small></button>' : '<span class="gap' + cls + '"><small>' + f.pans[q.blanks[b].pan] + '</small></span>'; });
  var bank = q.bank.map(function (w, n) { return used[n] ? '' : '<button class="chip" data-act="fblk" data-p="' + q.id + '" data-i="' + n + '">' + h(w.t) + '</button>'; }).join('');
  return '<div class="blk pgame ' + form + '" id="g-' + q.id + '">' + ghead(f.scale + ' 균형체크', i, list.length) + '<p class="frame">' + html + '</p>' +
    '<div class="pool" aria-label="낱말 상자">' + (bank || '<span class="small mute">낱말을 모두 썼' + (ms ? '다' : '어요') + '</span>') + '</div>' +
    (st.chk ? (allOk ? okbar(ms ? '두 접시가 다 찼다. 완성한 문장을 소리 내어 읽는다.' : '두 접시가 다 찼어요. 완성한 문장을 소리 내어 읽어 보세요.') : badbar(notes.map(h).join('<br>'))) : '') +
    '<div class="row"><button class="btn sm" data-act="fchk" data-p="' + q.id + '">균형체크</button><button class="btn ghost sm" data-act="preset" data-p="' + q.id + '">다시 하기</button>' + (list.length > 1 ? '<button class="btn ghost sm" data-act="pnext" data-key="' + key + '" data-n="' + list.length + '">다른 문제</button>' : '') + '</div></div>';
}
var F3 = ['prep', 'aha', 'crib'];
var SCALETABLE = '<div class="scroll ktable" style="margin-top:28px"><table><tr><th>균형체크</th><th>삼지작법</th><th>갈라내는 것</th><th>한쪽만 채운 말은</th></tr><tr><td>사실과 생각</td><td>프렙</td><td>확인된 일 / 내 판단</td><td>믿음을 얻지 못한다</td></tr><tr><td>이해와 행동</td><td>아하</td><td>알아듣는 것 / 하게 되는 것</td><td>고개만 끄덕이게 하고 끝난다</td></tr><tr><td>손실과 이익</td><td>크립</td><td>그대로 두면 잃는 것 / 바꾸면 얻는 것</td><td>겁만 주거나, 자랑으로 들린다</td></tr></table></div>';
function scalePage(lv) {
  if (lv === 'ms') return subhead('pr lv-ms', '<b>균형체크 연습</b>', '균형체크 연습', '중급은 저울에 반대쪽 접시를 하나 더 단다. 내 주장에 올 반론을 올려 보고, 그 반론을 받아들이면서 답하는 연습을 한다.', [['m-see', '1 반대쪽 접시 보기'], ['m-pick', '2 반론에 답 고르기'], ['m-fill', '3 채워 넣기']], lvsw('#/scale', 'ms')) +
    '<section class="wrap sec" id="m-see" style="padding-top:36px"><h2><span class="hn">1</span>반대쪽 접시 보기</h2><p class="lead">반론이 사실일 때가 가장 어렵다. 아니라고 우기지 않고 답하는 길을 먼저 본다.</p><div class="blk wonb won" style="margin-top:18px"><p style="font-size:15.5px"><b>지호</b>　“우리 반은 단체 줄넘기에 나가야 해. 지난주 사흘 연습에 8개에서 23개까지 늘었어.”<br><b>민서</b>　“그건 아니지 않아? 작년에 줄넘기 꼴찌였잖아.”</p>' + won('민서의 반론은 사실일세. 사실인 반론을 아니라고 우기면 말이 무너지네. 그 사실은 받아들이게. 그런 다음, 그래도 올해는 다르다는 것을 다른 사실로 보여 주게.') +
    '<p style="font-size:15.5px"><b>반론에 답</b>　“작년에 꼴찌였던 건 맞아. 그런데 작년에는 대회 전에 한 번도 맞춰 보지 않았고, 올해는 사흘 연습으로 벌써 23개까지 왔어.”</p></div></section>' +
    '<section class="wrap sec" id="m-pick"><h2><span class="hn">2</span>반론에 답 고르기</h2><p class="lead">주장과 받은 반론을 읽고, 반대쪽 접시에 올릴 답을 셋 중에서 고른다. 쌍마다 두 문제다.</p><div class="grid g3c">' + F3.map(rebutGame).join('') + '</div></section>' +
    '<section class="wrap sec" id="m-fill"><h2><span class="hn">3</span>채워 넣기</h2><p class="lead">문장의 빈칸에 낱말을 눌러 넣는다. 빈칸 아래 작은 글씨가 그 자리가 오를 접시다.</p><div class="grid g3c">' + F3.map(function (fm) { return fillGame(fm, true); }).join('') + '</div>' + SCALETABLE +
    '<div class="strip" style="margin-top:36px"><a href="#/factory/ms"><b>다음은 논리공장</b><span>네 칸에 반론에 답하는 한 칸을 더해 조립한다</span></a><a href="#/ms"><b>중급 방으로</b><span>창업자가 받은 반론을 읽는다</span></a></div></section>';
  return subhead('pr lv-elem', '<b>균형체크 연습</b>', '균형체크 연습', '저울은 점수판이 아닙니다. 한쪽 접시만 찬 말은 기운 말이고, 빈 접시를 채우면 같은 말이 통하는 말이 됩니다.', [['s-see', '1 채워 보기'], ['s-pick', '2 골라 올리기'], ['s-fill', '3 채워 넣기']], lvsw('#/scale', 'elem')) +
    '<section class="wrap sec" id="s-see" style="padding-top:36px"><h2><span class="hn">1</span>채워 보기</h2><p class="lead">기운 말 하나에 빈 접시를 채워 봅니다. 듣는 사람의 대답이 어떻게 달라지는지 보세요.</p><div class="grid g3c">' + [0, 1, 2].map(function (i) { return '<div id="demo' + i + '">' + demo(i) + '</div>'; }).join('') + '</div></section>' +
    '<section class="wrap sec" id="s-pick"><h2><span class="hn">2</span>골라 올리기</h2><p class="lead">빈 접시에 올릴 말을 셋 중에서 고릅니다. 쌍마다 세 문제입니다.</p><div class="grid g3c">' + F3.map(pickGame).join('') + '</div></section>' +
    '<section class="wrap sec" id="s-fill"><h2><span class="hn">3</span>채워 넣기</h2><p class="lead">문장의 빈칸에 낱말을 눌러 넣습니다. 빈칸 아래 작은 글씨가 그 자리가 오를 접시입니다. 쌍마다 두 문제입니다.</p><div class="grid g3c">' + F3.map(function (fm) { return fillGame(fm, false); }).join('') + '</div>' + SCALETABLE +
    '<div class="strip" style="margin-top:36px"><a href="#/factory"><b>다음은 논리공장</b><span>살핀 말을 네 칸으로 조립합니다</span></a><a href="#/elem"><b>초급 방으로</b><span>창업자의 말을 균형체크로 살핍니다</span></a></div></section>';
}
/* ---------- 논리공장 ---------- */
function factoryPage(lv) {
  var ms = lv === 'ms', src = ms ? PR.ms.blocks : PR.blocks;
  return subhead('pr lv-' + (ms ? 'ms' : 'elem'), '<a href="#/factory">논리공장</a><span aria-hidden="true">/</span><b>워드댄싱</b>', '논리공장 · 워드댄싱', ms ? '문장 블록으로 말을 조립한다. 중급은 네 칸에 ‘반론에 답’ 한 칸이 더 있다. 받은 반론을 읽고, 그 반론에 맞는 답 블록까지 넣는다.' : '문장 블록을 네 칸에 넣어 말을 조립합니다. 비슷해 보이는 함정 블록이 섞여 있습니다. ‘버그 확인’을 누르면 고칠 곳에 빨간 점선이 생깁니다.', [['#/factory', '워드댄싱', 'on'], ['/code', '생각코딩', 'link']], lvsw('#/factory', lv)) +
    '<section class="wrap sec" style="padding-top:36px"><div class="fgrid" style="margin-top:0">' + F3.map(function (fm) { var list = src[fm], key = (ms ? 'mb-' : 'b-') + fm, i = pcur(key, list.length), C = ms ? FORMS[fm].cells.ms.concat(['반론에 답']) : FORMS[fm].cells.elem; return blockGame(list[i], pst(list[i].id), C, { i: i, n: list.length, key: key }).html; }).join('') + '</div>' +
    '<a class="nextcard" href="/code"><span>다음 창고</span><b>생각코딩</b><i>같은 네 칸으로 인공지능에게 만들어 달라고 할 앱의 설계도를 조립합니다. 버그가 있으면 앱도 엉뚱하게 나옵니다. 영역 일곱 개, 블록 스물여덟 개.</i><em>생각코딩으로 →</em></a></section>';
}

/* ---------- 내 기록 ---------- */
var GROW = { elem: [['주장', '하고 싶은 말을 첫 문장에 말해요'], ['근거', '까닭을 주장과 나누어 대요'], ['증명', '누가 확인해도 같은 사실을 들어요']],
  ms: [['주장', '하고 싶은 말을 첫 문장에 말한다'], ['근거', '까닭을 주장과 나누어 댄다'], ['증명', '누가 확인해도 같은 사실을 든다'], ['반론 예상', '가장 센 반론을 미리 찾는다'], ['응답', '“왜?”, “그래서?”에 다시 답한다'], ['전달', '정한 시간 안에 또렷하게 말한다']] };
var CARDF = { elem: [['a', '고른 것과 버린 것'], ['c', '해 본 일'], ['d', '들은 사람의 반응'], ['e', '해 보니 달라진 점']], ms: [['a', '내 주장'], ['b', '짐작한 가장 센 반론'], ['c', '내가 준비한 답'], ['d', '실제로 받은 질문'], ['e', '내 답과 상대의 반응'], ['f', '다음에 고칠 점']] };
function growKey(lv, i) { return lv + i; }
function record() {
  var ids = Object.keys(S.rooms).filter(function (id) { return D.rooms[id]; }).sort(function (a, b) { return (S.rooms[b].at || 0) - (S.rooms[a].at || 0); });
  var last = lastRoom();
  var cards = ids.map(function (id) { var r = D.rooms[id], st = S.rooms[id], f = FORMS[r.form];
    var before = ((gp(st, 'pre.pick') + ' ' + (gp(st, 'pre.why') ? '왜냐하면 ' + gp(st, 'pre.why') : '')).trim()), after = [0, 1, 2, 3, 4, 5].map(function (i) { return gp(st, 'redo.' + i); }).filter(Boolean).join(' ');
    var rows = CARDF[r.level].map(function (c) { var v = gp(st, 'card.' + c[0]); return v ? '<div><dt>' + c[1] + '</dt><dd>' + h(v) + '</dd></div>' : ''; }).join('');
    if (!before && !after && !rows) return '';
    return '<article class="mycard ' + r.form + (r.level === 'ms' ? ' won' : '') + '"><header><span class="mk">' + (r.level === 'ms' ? '반박 카드' : '경험카드') + '</span><b>' + h(r.short) + '처럼 ' + (r.level === 'ms' ? '답하기' : '말하기') + '</b><span class="ml">' + LV[r.level].ko + ' · ' + f.ko + (st.done && st.done.keep ? ' · 도장 받음' : ' · 쓰는 중') + '</span></header>' +
      (before || after ? '<div class="ba"><div><b>처음 한 말</b>' + (h(before) || '—') + '</div><div class="af"><b>다시 한 말</b>' + (h(after) || '—') + '</div></div>' : '') + (rows ? '<dl>' + rows + '</dl>' : '<p class="small mute">카드 칸은 아직 비어 있어요. 방의 ‘남기기’에서 적습니다.</p>') +
      '<footer class="noprint"><a href="#/room/' + id + '/keep">카드 고치기</a></footer></article>'; }).join('');
  var glv = S.growLv || (last ? last.level : 'elem');
  var table = ids.length ? '<div class="scroll"><table><tr><th>방</th><th>단계</th>' + STEPS.map(function (s) { return '<th>' + s[1] + '</th>'; }).join('') + '</tr>' + ids.map(function (id) { var r = D.rooms[id], d = S.rooms[id].done || {}; return '<tr><td><a href="#/room/' + id + '/' + nextStep(id) + '"><b>' + h(r.name) + '</b></a></td><td>' + LV[r.level].ko + '</td>' + STEPS.map(function (s, i) { return '<td>' + (d[s[0]] ? (i === NS - 1 ? '<b style="color:var(--elem)">도장</b>' : '마침') : '<span class="mute">—</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' : '<p class="lead">아직 다녀온 방이 없습니다. <a href="#/library" style="font-weight:700;text-decoration:underline">창업자 서재</a>에서 방 하나를 골라 보세요.</p>';
  var grow = '<div class="row" role="group" aria-label="단계 고르기" style="margin-top:14px">' + ['elem', 'ms'].map(function (lv) { return '<button class="pill" data-act="growlv" data-v="' + lv + '" aria-pressed="' + (glv === lv) + '">' + LV[lv].ko + '</button>'; }).join('') + '<span class="small mute">' + (glv === 'ms' ? '중급은 반론 예상 · 응답 · 전달까지 여섯 가지를 봅니다.' : '초급은 주장 · 근거 · 증명 세 가지만 봅니다.') + '</span></div>' +
    '<div class="scroll" style="margin-top:12px"><table><tr><th></th><th>시작 전</th><th>마친 뒤</th><th>한 달 뒤</th></tr>' + GROW[glv].map(function (g, i) { var k = growKey(glv, i); return '<tr><td><b>' + g[0] + '</b><br><span class="small mute">' + g[1] + '</span></td>' + [0, 1, 2].map(function (t) { var v = (S.growth[k] || (glv === 'ms' ? S.growth[i] : null) || {})[t]; return '<td><div class="g3" role="group" aria-label="' + g[0] + '">' + [1, 2, 3].map(function (n) { return '<button data-act="grow" data-i="' + k + '" data-t="' + t + '" data-v="' + n + '" aria-pressed="' + (v === n) + '">' + n + '</button>'; }).join('') + '</div></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">내 기록</h1><p class="lead" style="font-size:17px">내가 남긴 카드와 도장, 달라진 내 말을 한곳에서 봅니다. 가입이 없어서 기록은 이 기기의 이 브라우저에만 남습니다.</p>' +
    (last ? '<a class="card" href="#/room/' + last.id + '/' + nextStep(last.id) + '" style="margin-top:22px;background:var(--navy);color:#fff;border:0;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:24px 26px"><div><div class="small" style="color:#F2D9A0;font-weight:700">이어 하기 · ' + LV[last.level].ko + '</div><div style="font-size:22px;font-weight:900">' + h(last.name) + '의 방</div><div class="small" style="color:#E4EAF3">다섯 걸음 가운데 ' + doneN(rs(last.id)) + '걸음을 마쳤습니다</div></div><span class="btn" style="background:#fff;color:var(--navy);border-color:#fff">이어서 하기 →</span></a>' : '') +
    '<h2 class="gh" id="cards">내 카드</h2><p class="lead" style="font-size:15px">쓴 카드는 여기에 모입니다. 적는 대로 이 기기에 남습니다.</p>' + '<form class="wcard noprint" id="write" data-form="wcard"><div><b>카드 쓰기</b><p>카드는 창업자의 방 다섯째 걸음 ‘남기기’에서 씁니다. 방을 고르면 그 카드로 바로 갑니다.</p></div><div class="field"><label for="wc-room">어느 방의 카드</label><select id="wc-room" name="room">' + D.order.map(function (id) { var r = D.rooms[id]; return '<option value="' + id + '"' + (last && last.id === id ? ' selected' : '') + '>' + h(r.short) + ' · ' + LV[r.level].ko + ' ' + (r.level === 'ms' ? '반박 카드' : '경험카드') + '</option>'; }).join('') + '</select></div><button class="btn" type="submit">카드 쓰러 가기</button></form>' + (cards ? '<div class="mycards">' + cards + '</div>' : '<div class="box" style="margin-top:16px"><p style="font-size:15.5px">아직 카드가 없습니다. 방 하나를 골라 다섯 걸음을 걸으면 첫 카드가 생깁니다.</p><p style="margin-top:12px"><a class="btn sm" href="#/elem">초급 방 고르기</a></p></div>') +
    '<h2 id="stamps" style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">도장판</h2><p class="lead" style="font-size:15px">방의 다섯 걸음을 마치고 카드를 저장하면 도장이 찍힙니다.</p><div class="stamps">' + D.order.map(function (id) { var r = D.rooms[id], n = doneN(S.rooms[id]); return '<a class="stamp ' + r.form + (n >= NS ? ' on' : '') + '" href="#/room/' + id + '"><span class="seal">' + (n >= NS ? '말했다' : n + '/' + NS) + '</span><span class="sn">' + h(r.short) + '</span><span class="sl">' + LV[r.level].ko + ' · ' + FORMS[r.form].ko + '</span></a>'; }).join('') + '</div>' +
    '<h2 style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">다녀온 방</h2><div style="margin-top:16px">' + table + '</div>' +
    '<h2 id="grow" style="margin-top:44px;font-size:26px;font-weight:900;color:var(--navy)">말하기 성장표</h2><p class="lead" style="font-size:15px">1 아직 어렵다 · 2 가끔 한다 · 3 스스로 한다. 점수가 아니라 달라진 곳을 보는 표입니다.</p><div style="margin-top:16px">' + grow + '</div>' +
    '<h2 class="gh noprint">남기기와 지우기</h2><div class="moves noprint">' +
    '<div><b>종이로 남기기</b><p>카드와 도장판, 성장표를 그대로 인쇄합니다. 인쇄 창에서 ‘PDF로 저장’을 고르면 파일로도 남습니다.</p><button class="btn ghost sm" data-act="print">인쇄하기</button></div>' +
    '<div><b>처음부터 다시</b><p>이 기기에 남은 카드와 도장, 연습 기록을 모두 지웁니다. 되돌릴 수 없습니다.</p><button class="btn ghost sm" data-act="reset" style="--c:var(--red)">기록 모두 지우기</button></div></div><p class="small mute" id="rec-msg" role="status" style="margin-top:10px"></p></section>';
}

/* ---------- 부모·선생님 ---------- */
function guide() {
  var det = function (list) { return list.map(function (s, i) { return '<details class="acc"><summary><span class="an">' + ('0' + (i + 1)).slice(-2) + '</span><span class="at">' + h(s.title) + '</span><span class="ai" aria-hidden="true"></span></summary><div class="reading">' + s.html + '</div></details>'; }).join(''); };
  var both = [['읽기', '‘읽기 전에’에 내 생각을 한두 줄 적고 이야기를 읽습니다.', '같은 질문에 답하고 이야기를 다시 읽습니다. 출처 링크를 열어 볼 수 있습니다.'], ['찾고 견주기', '삼장법사의 질문에 답을 적어 네 칸을 찾고, 다듬은 네 칸과 견줍니다. (책에서는 찾기와 견주기 두 단계)', '초급은 블록 여덟 개로 네 칸을 조립하고 ‘버그 확인’으로 맞춰 봅니다. 그다음 다듬은 네 칸을 열어 견줍니다.'], ['균형체크', '네 문장의 번호를 두 쪽에 나누어 적습니다.', '문장마다 접시를 고르고, 책의 답과 견줍니다.'], ['말하기', '아이디어를 고르고 네 칸으로 씁니다.', '쓴 네 칸을 보며 시계에 맞춰 소리 내어 말합니다.'], ['남기기', '종이 카드에 적습니다.', '카드를 저장하고 도장을 받습니다. 처음 한 말과 다시 한 말이 나란히 남습니다.']];
  return '<section class="wrap" style="padding-top:36px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">부모·선생님께</h1><p class="lead" style="font-size:17px">이 사이트는 유창한 말솜씨가 아니라 말의 짜임을 연습합니다. 어른의 몫은 답을 고쳐 주는 것이 아니라 “왜?”, “그래서?”를 물어 주는 것입니다.</p>' +
    '<div class="two"><div class="box w"><h3>함께 읽는 법</h3><ul><li>창업자 한 명을 하루 한두 단계씩, 일주일에 걸쳐 읽습니다. 한 방에 15분 안팎이 걸립니다.</li><li>“틀렸어” 대신 “둘째 칸이 비었네”, “그 반론에는 어느 칸으로 답할래?” 하고 짚어 줍니다.</li><li>말하기 단계는 꼭 한 사람 이상 앞에서 합니다.</li><li>인공지능에게 묻는 단계는 만 13세 미만이면 곁에서 함께 합니다.</li></ul></div>' +
    '<div class="box"><h3>이 사이트가 지키는 것</h3><ul><li>창업자의 말을 지어내지 않습니다. 기사·회사 기록·인터뷰에 있는 것만 쓰고 출처를 답니다.</li><li>밑줄은 삼장법사가 교육용으로 고친 곳이며, 창업자가 한 말이 아닙니다.</li><li>인물과 사업의 성패를 평가하지 않습니다. 아이디어를 말로 옮긴 장면만 다룹니다.</li><li>기록은 서버로 보내지 않고 이 기기에만 남깁니다.</li></ul></div></div>' +
    '<h2 class="gh">책과 사이트 함께 쓰는 법</h2><p class="lead" style="font-size:15px">책은 읽고 손으로 쓰는 곳, 사이트는 맞춰 보고 소리 내어 말하는 곳입니다. 책 없이 사이트만 써도 끝까지 할 수 있습니다.</p><div class="scroll ktable" style="margin-top:16px"><table><tr><th>걸음</th><th>책에서는</th><th>사이트에서는</th></tr>' + both.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table></div>' +
    '<h2 class="gh">초급과 중급은 무엇이 다른가</h2><div class="scroll ktable" style="margin-top:16px"><table><tr><th></th><th>초급 · 고르고 말하기</th><th>중급 · 반박에 답하기</th></tr>' +
    [['답하는 질문', '“왜 그렇게 생각해?”', '“그건 아니지 않아?”'], ['대략의 독자', '초등 고학년부터', '중·고등학생부터'], ['처음 내 말', '두 가지 중 고르고 “왜냐하면”', '선택지를 스스로 만들고 고름'], ['다시 한 말', '네 칸', '네 칸 + 반론에 답하는 한 칸'], ['균형체크', '그 코드의 쌍 하나', '쌍 하나 + 반론'], ['말하기', '30초', '1분 + 질문에 30초로 답하기'], ['남는 것', '경험카드', '반박 카드'], ['길잡이', '삼장법사', '삼장법사 + 반론을 올리는 원효대사']].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table></div>' +
    '<h2 class="gh" id="before">책을 펴기 전에</h2><p class="lead" style="font-size:15px">이 책이 왜 말하기에서 시작하는지, 세 코드와 세 쌍의 균형체크가 어디서 왔는지를 적은 글입니다(글 안에서는 책대로 ‘틀’, ‘저울’이라고 부릅니다). 책 앞머리에 실린 글을 그대로 옮겼습니다. 제목을 누르면 펼쳐집니다.</p>' +
    '<div class="before"><div class="lv-elem"><h3 class="gs">초급 책 · 부모·선생님께</h3><div class="dlist">' + det(D.reading.sections.concat([{ title: '이 책은 쓰기에서 끝나지 않고 말로 끝납니다', html: D.reading.together }])) + '</div></div>' +
    '<div class="lv-ms"><h3 class="gs">중급 책 · 학생과 함께 읽는 분께</h3><div class="dlist">' + det(D.readingMs.sections) + '</div></div></div></section>';
}
function bookPage() { return '<section class="wrap" style="padding-top:36px;max-width:760px"><h1 style="font-size:36px;font-weight:900;color:var(--navy)">책에서 왔어요</h1><p class="lead" style="font-size:17px">지금 펴 놓은 책의 단계와 쪽 번호를 넣으면 그 방의 그 단계로 바로 갑니다.</p><div class="box" style="margin-top:22px">' + bookForm() + '</div><p class="small mute" style="margin-top:14px">초급 책은 19~84쪽, 중급 책(1부)은 13~32쪽이 창업자의 방입니다. 책의 찾기와 견주기는 사이트에서 ‘찾고 견주기’ 한 걸음입니다.</p></section>'; }
function notFound() { return '<section class="wrap" style="padding-top:60px"><h1 style="font-size:30px;font-weight:900;color:var(--navy)">찾는 화면이 없습니다</h1><p class="lead">주소가 바뀌었을 수 있습니다.</p><p style="margin-top:18px"><a class="btn" href="#/">처음으로</a></p></section>'; }

/* ---------- 길 찾기 ---------- */
function render(keepScroll) {
  clearInterval(tick); if (!keepScroll && REC && REC.state === 'recording') REC.stop();
  var p = location.hash.replace(/^#\/?/, '').split('/'), page = p[0] || '', html, nav = page; CUR = null;
  if (page === '') html = home();
  else if (page === 'elem' || page === 'ms') html = levelPage(page);
  else if (page === 'library') { if (p[1]) LF.form = FORMS[p[1]] ? p[1] : 'all'; if (p[2]) LF.lv = LV[p[2]] ? p[2] : 'all'; if (p[1] || p[2]) { history.replaceState(null, '', '#/library'); } html = library(); }
  else if (page === 'room') { var id = p[1], r = D.rooms[id]; var stp = p[2] === 'compare' ? 'find' : p[2]; html = room(id, stp || (r ? nextStep(id) : 'read')); nav = r ? r.level : 'library'; }
  else if (page === 'scale') html = scalePage(p[1] === 'ms' ? 'ms' : 'elem');
  else if (page === 'factory') html = factoryPage(p[1] === 'ms' ? 'ms' : 'elem');
  else if (page === 'record') html = record();
  else if (page === 'guide') html = guide();
  else if (page === 'book') html = bookPage();
  else if (document.getElementById(page)) { document.getElementById(page).scrollIntoView(); return; }
  else { if (!app.firstChild) { app.innerHTML = home(); var t = document.getElementById(page); if (t) t.scrollIntoView(); return; } html = notFound(); }
  var y = window.scrollY; app.innerHTML = html; document.body.setAttribute('data-at', nav);
  document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === nav); if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (keepScroll) window.scrollTo(0, y); else { window.scrollTo(0, 0); if (page === 'record' && p[1]) { var rt = document.getElementById(p[1]); if (rt) rt.scrollIntoView(); } }
  var name = page === 'room' && D.rooms[p[1]] ? D.rooms[p[1]].name + '의 방 · ' : '';
  document.title = name + '창업자의 방 · 삼지토크 통합앱';
}
var FROM_BOOK = ''; // 책의 QR로 들어온 방. 첫 화면에 '책에서 어디까지 했어요?'를 한 번 보여 줍니다.
var m = location.search.match(/[?&]f=([a-z0-9_-]+)/); if (m && D.rooms[m[1]]) { FROM_BOOK = m[1]; history.replaceState(null, '', location.pathname + '#/room/' + m[1]); }
window.addEventListener('hashchange', function () { render(false); });

app.addEventListener('input', function (e) {
  var t = e.target, k = t.getAttribute && t.getAttribute('data-k');
  if (k && CUR) { sp(rs(CUR), k, t.type === 'checkbox' ? t.checked : t.value); save(); return; }
  if (t.hasAttribute && t.hasAttribute('data-lq')) { LF.q = t.value; var pos = t.selectionStart; render(true); var n = document.getElementById('lq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
});
app.addEventListener('change', function (e) {
  var t = e.target;
  if (t.hasAttribute && t.hasAttribute('data-import') && t.files[0]) { var fr = new FileReader(); fr.onload = function () { try { var o = JSON.parse(fr.result); if (!o || typeof o.rooms !== 'object') throw 0; S = o; S.growth = S.growth || {}; S.practice = S.practice || {}; save(); render(true); msg('rec-msg', '기록을 불러왔습니다.'); } catch (x) { msg('rec-msg', '불러올 수 없는 파일입니다. 이 사이트에서 내려받은 기록 파일인지 확인해 주세요.'); } }; fr.readAsText(t.files[0]); }
});
function msg(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
app.addEventListener('submit', function (e) {
  if (e.target.getAttribute('data-form') === 'wcard') { e.preventDefault(); location.hash = '#/room/' + e.target.room.value + '/keep'; return; }
  if (e.target.getAttribute('data-form') !== 'book') return; e.preventDefault();
  var lv = e.target.lv.value, pg = parseInt(e.target.pg.value, 10), to = lookup(lv, pg);
  if (to) location.hash = to; else msg('bk-msg', LV[lv].ko + ' 책 ' + pg + '쪽은 창업자의 방이 아닙니다. 창업자 이야기가 시작되는 쪽부터 넣어 주세요. 책 앞머리의 글은 ‘부모·선생님’에, 살피는 연습은 ‘균형체크 연습’에 있습니다.');
});
app.addEventListener('click', function (e) {
  var a = e.target.closest('[data-done]'); if (a && CUR) { rs(CUR).done[a.getAttribute('data-done')] = 1; save(); }
  var b = e.target.closest('[data-act]'); if (!b) return; var act = b.getAttribute('data-act'), i = b.getAttribute('data-i'), v = b.getAttribute('data-v');
  if (act === 'demo') { demoOn[i] = v === '1'; var box = document.getElementById('demo' + i); if (box) { box.innerHTML = demo(+i); var nb = box.querySelector('button:not([disabled])'); if (nb) nb.focus(); } }
  else if (act === 'lf') { LF[b.getAttribute('data-key')] = v; render(true); }
  else if (act === 'sift' && CUR) { var st = rs(CUR); st.sift = st.sift || {}; st.sift[i] = v; save(); render(true); }
  else if (act === 'blk' || act === 'unblk' || act === 'blkreset' || act === 'blkcheck') { var pid = b.getAttribute('data-p'), pr = D.rooms[pid] || PMAP[pid]; if (!pr) return; var bs = D.rooms[pid] ? rs(pid) : pst(pid); bs.blk = bs.blk || pr.blocks.map(function () { return null; });
    if (act === 'blk') { var e1 = bs.blk.indexOf(null); if (e1 < 0) return; bs.blk[e1] = +i; bs.blkChecked = false; }
    else if (act === 'unblk') { bs.blk[+i] = null; bs.blkChecked = false; }
    else if (act === 'blkreset') { bs.blk = pr.blocks.map(function () { return null; }); bs.blkChecked = false; }
    else { bs.blkChecked = true; if (D.rooms[pid] && blockGame(pr, bs, pr.blocks.map(function () { return ''; }), { i: 0, n: 1 }).ok) bs.shown = true; }
    save(); render(true); }
  else if (act === 'jump') { var jt = document.getElementById(b.getAttribute('data-to')); if (jt) jt.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (act === 'pnext') { var pk = b.getAttribute('data-key'), c0 = S.practice.cur = S.practice.cur || {}; c0[pk] = ((c0[pk] || 0) + 1) % +b.getAttribute('data-n'); save(); render(true); }
  else if (act === 'preset') { S.practice[b.getAttribute('data-p')] = {}; save(); render(true); }
  else if (act === 'ppick') { pst(b.getAttribute('data-p')).sel = +i; save(); render(true); }
  else if (act === 'fblk' || act === 'funblk' || act === 'fchk') { var fq = PMAP[b.getAttribute('data-p')], fs = pst(fq.id); fs.f = fs.f || fq.blanks.map(function () { return null; });
    if (act === 'fblk') { var fe = fs.f.indexOf(null); if (fe < 0) return; fs.f[fe] = +i; fs.chk = false; } else if (act === 'funblk') { fs.f[+i] = null; fs.chk = false; } else fs.chk = true;
    save(); render(true); }
  else if (act === 'growlv') { S.growLv = v; save(); render(true); }
  else if (act === 'show' && CUR) { rs(CUR).shown = true; save(); render(true); }
  else if (act === 'copy' && CUR) { var tx = [0, 1, 2, 3, 4].map(function (n) { return gp(rs(CUR), 'speak.cells.' + n); }).filter(Boolean).join('\n'); if (!tx) msg('copy-msg', '아직 적은 글이 없습니다.'); else if (navigator.clipboard) navigator.clipboard.writeText(tx).then(function () { msg('copy-msg', '복사했습니다.'); }, function () { msg('copy-msg', '복사하지 못했습니다. 직접 골라 복사해 주세요.'); }); else msg('copy-msg', '이 브라우저에서는 복사 단추를 쓸 수 없습니다.'); }
  else if (act === 'reveal' && CUR) { rs(CUR).reveal = !rs(CUR).reveal; save(); render(true); }
  else if (act === 'timer') timer(+b.getAttribute('data-sec'));
  else if (act === 'rec') record1(b);
  else if (act === 'grow') { var g = S.growth[i] = S.growth[i] || {}; g[b.getAttribute('data-t')] = +v; save(); render(true); }
  else if (act === 'print') window.print();
  else if (act === 'export') { var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'balance3-기록.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); }
  else if (act === 'reset') { if (b.getAttribute('data-sure')) { S = { rooms: {}, growth: {}, practice: {} }; save(); render(true); msg('rec-msg', '기록을 모두 지웠습니다.'); } else { b.setAttribute('data-sure', '1'); b.textContent = '정말 지우려면 한 번 더 누르기'; } }
});
render(false);
})();
