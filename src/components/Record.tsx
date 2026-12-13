'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { KIND_NAME, clearAll, countOf, dayKey, exportAll, importAll, loadLog, type LogItem } from '../lib/log';
import s from './record.module.css';

// 내 기록: 날짜별로 무엇을 했는지 모아 봅니다. 점수와 연속 출석 표시는 없습니다.

const DAYS = 14;
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

export default function Record() {
  const [log, setLog] = useState<LogItem[]>([]);
  const [sel, setSel] = useState(dayKey());
  const [counts, setCounts] = useState({ answers: 0, cards: 0, dance: 0, ladder: 0 });
  const [msg, setMsg] = useState('');
  const [askClear, setAskClear] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  function refresh() {
    setLog(loadLog());
    setCounts({ answers: countOf('samji-all:speak-answers'), cards: countOf('samji-all:expcards'), dance: countOf('samji-all:dance-done'), ladder: countOf('samji-all:ladder-records') });
  }
  useEffect(refresh, []);

  const days = useMemo(() => {
    const out: { key: string; label: string; n: number }[] = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dayKey(d);
      out.push({ key, label: `${d.getMonth() + 1}/${d.getDate()} ${WEEK[d.getDay()]}`, n: log.filter((x) => x.day === key).length });
    }
    return out;
  }, [log]);
  const list = log.filter((x) => x.day === sel).reverse();
  const older = useMemo(() => Array.from(new Set(log.map((x) => x.day))).filter((d) => !days.some((x) => x.key === d)).sort().reverse(), [log, days]);

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportAll()], { type: 'application/json' }));
    a.download = `삼지토크 기록 ${dayKey()}.json`;
    a.click();
    setMsg('기록 파일을 내려받았어요. 다른 기기에서 "기록 가져오기"로 열 수 있어요.');
  }
  async function upload(f: File | undefined) {
    if (!f) return;
    try {
      const n = importAll(await f.text());
      refresh();
      setMsg(`기록 ${n}묶음을 가져왔어요. 같은 이름의 기록은 가져온 것으로 바뀌었어요.`);
    } catch {
      setMsg('이 파일은 통합앱의 기록 파일이 아니에요. 바뀐 것은 없어요.');
    }
    if (file.current) file.current.value = '';
  }

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <h2>모인 것</h2>
        <ul className={s.totals}>
          <li><a href="/speak"><b>{counts.answers}</b> 30초 말하기 답안</a></li>
          <li><a href="/expcard"><b>{counts.cards}</b> 경험카드</a></li>
          <li><a href="/dance/build"><b>{counts.dance}</b> 마친 워드댄싱 문제</a></li>
          <li><a href="/ladder/build"><b>{counts.ladder}</b> 한 칸씩 쓴 글</a></li>
        </ul>
        <p className={s.soft}>지금까지 한 것 {log.length}가지, 지난 7일 동안 {days.slice(-7).reduce((a, d) => a + d.n, 0)}가지.</p>
        <p className={s.soft}>창업자의 방에서 남긴 카드와 도장판은 <a href="/rooms-app/index.html#/record">방의 내 기록</a>에 따로 모입니다.</p>
      </section>

      <section className={s.panel}>
        <h2>날짜별 기록</h2>
        <p className={s.soft}>지난 {DAYS}일입니다. 날을 누르면 그날 한 것이 보입니다. 점수는 없고, 쉬는 날이 있어도 괜찮습니다.</p>
        <div className={s.days} role="group" aria-label="날짜 고르기">
          {days.map((d) => (
            <button key={d.key} type="button" aria-pressed={sel === d.key} className={d.n ? s.on : ''} onClick={() => setSel(d.key)}>
              <span>{d.label}</span>
              <b>{d.n || '·'}</b>
            </button>
          ))}
        </div>
        {older.length > 0 && (
          <label className={s.soft}>
            더 앞선 날{' '}
            <select value={older.includes(sel) ? sel : ''} onChange={(e) => e.target.value && setSel(e.target.value)}>
              <option value="">고르기</option>
              {older.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
        )}
        <h3>{sel} · {list.length}가지</h3>
        {list.length === 0 ? (
          <p className={s.soft}>이날은 남은 기록이 없어요.</p>
        ) : (
          <ul className={s.list}>
            {list.map((x, i) => (
              <li key={i}>
                <span className={s.kind}>{KIND_NAME[x.kind] ?? x.kind}</span>
                <span>{x.title}{x.note ? <em> · {x.note}</em> : null}</span>
                <time>{new Date(x.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={s.panel}>
        <h2>기록 옮기기</h2>
        <p className={s.soft}>기록은 이 기기의 이 브라우저에만 남습니다. 브라우저는 오래 쓰지 않은 기록을 지울 수 있으니, 가끔 파일로 내려받아 두세요. 녹음은 들어가지 않습니다.</p>
        <div className={s.foot}>
          <button type="button" onClick={download}>기록 내려받기</button>
          <button type="button" className={s.quiet} onClick={() => file.current?.click()}>기록 가져오기</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button type="button" className={s.quiet} onClick={() => setAskClear(true)}>이 기기의 기록 모두 지우기</button>
        </div>
        {askClear && (
          <p className={s.warn}>
            답안, 경험카드, 날짜별 기록이 모두 지워지고 되돌릴 수 없어요. 먼저 내려받아 두셨나요?{' '}
            <button type="button" onClick={() => { const n = clearAll(); refresh(); setAskClear(false); setMsg(`기록 ${n}묶음을 지웠어요.`); }}>모두 지우기</button>{' '}
            <button type="button" className={s.quiet} onClick={() => setAskClear(false)}>그대로 두기</button>
          </p>
        )}
        {msg && <p className={s.tip} aria-live="polite">{msg}</p>}
      </section>
    </div>
  );
}
