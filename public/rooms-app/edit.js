/* 글 고치기 모드.
   주소 끝에 ?편집 (또는 ?edit) 을 붙이면 켜진다. 화면의 글자를 눌러 바로 고치고,
   ‘고친 내용 복사’로 목록을 복사해 Claude에게 붙여 주면 원본에 반영한다.
   고친 내용은 이 기기의 브라우저(localStorage 'b3-edits')에만 남고, 사이트에는 저장되지 않는다. */
(function () {
  'use strict';
  var q = decodeURIComponent(location.search || '');
  var KEY = 'b3-edits', MODE = 'b3-edit-mode';
  try {
    if (/편집|edit/.test(q)) sessionStorage.setItem(MODE, '1');
    if (/편집끝|editoff/.test(q)) sessionStorage.removeItem(MODE);
    if (sessionStorage.getItem(MODE) !== '1') return;
  } catch (e) { if (!/편집|edit/.test(q)) return; }

  var list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { list = []; }
  var on = true;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function page() { return location.pathname.indexOf('/factory') === 0 ? '/factory/' : (location.hash || '#/'); }
  function txt(el) { return (el.innerText || '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').trim(); }

  /* 고칠 수 있는 곳: 글자를 직접 가진 요소. 메뉴·입력칸·편집 도구는 뺀다. */
  var SKIP = 'script,style,input,textarea,select,option,svg,img,audio,.nav,.b3nav,.ddm,.b3ddm,#b3ed';
  function hosts(root) {
    var out = [], all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(SKIP)) continue;
      var own = false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { own = true; break; }
      if (own) out.push(el);
    }
    return out;
  }
  function arm() {
    hosts(document.body).forEach(function (el) {
      if (on) { el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'false'); }
      else el.removeAttribute('contenteditable');
    });
    paint();
  }
  /* 다시 그려진 화면에 고친 글을 다시 입힌다 */
  function paint() {
    var mine = list.filter(function (x) { return x.page === page(); });
    if (!mine.length) return;
    hosts(document.body).forEach(function (el) {
      var t = el.getAttribute('data-orig') || txt(el);
      for (var i = 0; i < mine.length; i++) if (mine[i].before === t) {
        if (!el.hasAttribute('data-orig')) el.setAttribute('data-orig', t);
        if (txt(el) !== mine[i].after) el.innerText = mine[i].after;
        el.classList.add('b3-changed');
      }
    });
  }
  function upsert(before, after) {
    var p = page(), i;
    for (i = 0; i < list.length; i++) if (list[i].page === p && list[i].before === before) break;
    if (before === after) { if (i < list.length) list.splice(i, 1); }
    else if (i < list.length) list[i].after = after;
    else list.push({ page: p, before: before, after: after });
    save(); bar();
  }

  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (!on || !el.isContentEditable) return;
    while (el.parentElement && el.parentElement.isContentEditable) el = el.parentElement;
    if (!el.hasAttribute('data-orig')) el.setAttribute('data-orig', txt(el));
  }, true);
  document.addEventListener('focusout', function (e) {
    var el = e.target;
    if (!on || !el.isContentEditable) return;
    while (el.parentElement && el.parentElement.isContentEditable) el = el.parentElement;
    var before = el.getAttribute('data-orig'), after = txt(el);
    if (before == null) return;
    el.classList.toggle('b3-changed', before !== after);
    upsert(before, after);
  }, true);
  /* 고치는 동안에는 글자를 눌러도 단추·링크가 움직이지 않게 한다. 위 메뉴는 그대로 쓴다. */
  document.addEventListener('click', function (e) {
    if (!on) return;
    var t = e.target;
    if (t.closest('#b3ed') || t.closest('.nav,.b3nav')) return;
    if (t.isContentEditable || t.closest('a,button,label,[data-act]')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (on && e.key === 'Enter' && !e.shiftKey && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); }
  }, true);

  /* 편집 도구 */
  var css = document.createElement('style');
  css.textContent = '[contenteditable=true]{outline:1px dashed rgba(31,58,95,.28);outline-offset:2px;cursor:text}' +
    '[contenteditable=true]:hover{outline:2px dashed #1F3A5F}[contenteditable=true]:focus{outline:2px solid #1F3A5F;background:#fff}' +
    '.b3-changed{background:#FFF1B8!important;color:#1a1a1a!important;box-shadow:0 0 0 3px #FFF1B8}' +
    '#b3ed{position:fixed;right:16px;bottom:16px;z-index:99;width:300px;max-width:calc(100vw - 32px);background:#fff;border:2px solid #1F3A5F;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.18);font:15px/1.6 "Noto Sans KR",sans-serif;color:#1a1a1a}' +
    '#b3ed .hd{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#1F3A5F;color:#fff;border-radius:7px 7px 0 0;font-weight:900}' +
    '#b3ed .hd button{background:none;border:0;color:#fff;font:inherit;font-size:13px;cursor:pointer;text-decoration:underline}' +
    '#b3ed .bd{padding:12px 14px;display:flex;flex-direction:column;gap:8px}#b3ed p{margin:0;font-size:13.5px;color:#404040}' +
    '#b3ed .bt{display:block;width:100%;min-height:42px;border-radius:8px;border:1.5px solid #1F3A5F;background:#fff;color:#1F3A5F;font:inherit;font-weight:900;cursor:pointer}' +
    '#b3ed .bt.pri{background:#1F3A5F;color:#fff}#b3ed .bt.sm{min-height:34px;font-size:13.5px;font-weight:700;border-color:#c9c2b2;color:#595959}' +
    '#b3ed ol{margin:0;padding-left:20px;max-height:180px;overflow:auto;font-size:13px}#b3ed li{margin-bottom:6px}#b3ed del{color:#8E1B1B}#b3ed ins{text-decoration:none;color:#1d6a47;font-weight:700}' +
    '#b3ed textarea{width:100%;height:120px;font:12px/1.5 monospace}#b3ed.min .bd{display:none}';
  document.head.appendChild(css);
  var box = document.createElement('div');
  box.id = 'b3ed'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', '글 고치기 도구');
  document.body.appendChild(box);
  if (window.innerWidth < 600) box.classList.add('min');
  var showList = false, msg = '';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cut(s) { return s.length > 60 ? s.slice(0, 60) + '…' : s; }
  function bar() {
    box.innerHTML = '<div class="hd"><span>글 고치기 · 고친 곳 ' + list.length + '</span><button type="button" data-ed="min">' + (box.classList.contains('min') ? '펴기' : '접기') + '</button></div><div class="bd">' +
      '<p>' + (on ? '글자를 눌러 고치세요. 다 쓰면 다른 곳을 누르거나 Enter. 고친 곳은 노란색입니다.' : '지금은 고치기가 꺼져 있습니다. 단추와 링크를 눌러 다른 화면으로 가세요.') + '</p>' +
      '<button type="button" class="bt" data-ed="toggle">' + (on ? '잠깐 끄고 화면 옮기기' : '다시 고치기') + '</button>' +
      '<button type="button" class="bt pri" data-ed="copy"' + (list.length ? '' : ' disabled') + '>고친 내용 복사</button>' +
      (msg ? '<p role="status" style="color:#1d6a47;font-weight:700">' + msg + '</p>' : '') +
      (list.length ? '<button type="button" class="bt sm" data-ed="list">' + (showList ? '목록 닫기' : '고친 곳 목록 보기') + '</button>' : '') +
      (showList ? '<ol>' + list.map(function (x, i) { return '<li><small>' + esc(x.page) + '</small><br><del>' + esc(cut(x.before)) + '</del><br><ins>' + esc(cut(x.after)) + '</ins> <button type="button" data-ed="undo" data-i="' + i + '" style="font-size:12px">되돌리기</button></li>'; }).join('') + '</ol>' : '') +
      (list.length ? '<button type="button" class="bt sm" data-ed="clear">모두 지우기</button>' : '') +
      '<button type="button" class="bt sm" data-ed="exit">고치기 모드 끝내기</button></div>';
  }
  function report() {
    var d = new Date(), out = ['[BALANCE 3 글 고치기] ' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' · ' + list.length + '곳', ''];
    list.forEach(function (x, i) { out.push((i + 1) + '. 화면: ' + x.page); out.push('   원래: ' + x.before.replace(/\n/g, ' / ')); out.push('   고침: ' + x.after.replace(/\n/g, ' / ')); out.push(''); });
    return out.join('\n');
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ed]'); if (!b) return;
    var a = b.getAttribute('data-ed'); msg = '';
    if (a === 'min') box.classList.toggle('min');
    else if (a === 'toggle') { on = !on; arm(); }
    else if (a === 'list') showList = !showList;
    else if (a === 'undo') { list.splice(+b.getAttribute('data-i'), 1); save(); location.reload(); return; }
    else if (a === 'clear') { if (!confirm('고친 내용을 모두 지울까요? 되돌릴 수 없습니다.')) return; list = []; save(); location.reload(); return; }
    else if (a === 'exit') { try { sessionStorage.removeItem(MODE); } catch (x) {} location.href = location.pathname + location.hash; return; }
    else if (a === 'copy') {
      var t = report();
      var done = function () { msg = '복사했습니다. Claude와의 채팅에 붙여 넣어 주세요.'; bar(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { fallback(t); });
      else fallback(t);
      return;
    }
    bar();
  });
  function fallback(t) {
    bar();
    var ta = document.createElement('textarea'); ta.value = t; ta.readOnly = true;
    box.querySelector('.bd').appendChild(ta); ta.focus(); ta.select();
    var p = document.createElement('p'); p.textContent = '자동 복사가 막혔습니다. 위 글을 길게 눌러 모두 선택한 뒤 복사해 주세요.'; box.querySelector('.bd').appendChild(p);
  }

  /* 화면이 바뀔 때마다 다시 고칠 수 있게 */
  var app = document.getElementById('app'), t0;
  new MutationObserver(function (ms) { if (ms.every(function (m) { return box.contains(m.target); })) return; clearTimeout(t0); t0 = setTimeout(arm, 30); }).observe(app || document.body, { childList: true, subtree: !app });
  window.addEventListener('load', function () { setTimeout(arm, 300); });
  setTimeout(arm, 50);
  bar();
})();
