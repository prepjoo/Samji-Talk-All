'use client';

import { useState } from 'react';
import data from '../../content/aicheck.json';
import s from './aicheck.module.css';

// AI 답 뜯어보기(1단계). AI가 쓴 답의 문장마다 주장 · 근거 · 증명 · 없음을 고릅니다.
// 실제 AI를 부르지 않습니다. 예시 답은 지어낸 것이고, 붙여 넣은 글은 기기 밖으로 나가지 않으며 저장하지도 않습니다.

const TAGS = [
  { tag: 1, label: '주장' },
  { tag: 2, label: '근거' },
  { tag: 3, label: '증명' },
  { tag: 0, label: '없음' },
];
const NAME: Record<number, string> = { 0: '없음', 1: '주장', 2: '근거', 3: '증명' };

function TagRow({ value, onPick, disabled }: { value: number | null; onPick: (t: number) => void; disabled?: boolean }) {
  return (
    <span className={s.tags} role="group" aria-label="이 문장은 무엇인가요">
      {TAGS.map((t) => (
        <button key={t.tag} type="button" disabled={disabled} className={`${s.tag} ${s[`t${t.tag}`]}`} aria-pressed={value === t.tag} onClick={() => onPick(t.tag)}>
          {t.tag > 0 && <span className={`n n${t.tag}`}>{t.tag}</span>} {t.label}
        </button>
      ))}
    </span>
  );
}

export default function AiCheck() {
  const [mode, setMode] = useState<'sample' | 'mine'>('sample');
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [checked, setChecked] = useState(false);
  const [text, setText] = useState('');
  const [mine, setMine] = useState<string[]>([]);
  const [minePicks, setMinePicks] = useState<(number | null)[]>([]);

  const item = data.items[idx];
  const cur = picks.length === item.sentences.length ? picks : item.sentences.map(() => null);
  const all = cur.every((p) => p !== null);

  function go(i: number) {
    setIdx(i);
    setPicks([]);
    setChecked(false);
  }
  function pick(i: number, t: number) {
    const next = cur.slice();
    next[i] = t;
    setPicks(next);
    setChecked(false);
  }
  function split() {
    const list = text.split(/(?<=[.!?。])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length > 1).slice(0, 20);
    setMine(list);
    setMinePicks(list.map(() => null));
  }
  const mineDone = mine.length > 0 && minePicks.every((p) => p !== null);
  const missing = [1, 2, 3].filter((t) => !minePicks.includes(t));

  return (
    <div className={s.root}>
      <div className={s.modes} role="group" aria-label="무엇을 뜯어볼까요">
        <button type="button" className={s.mode} aria-pressed={mode === 'sample'} onClick={() => setMode('sample')}>예시 AI 답 여섯 개</button>
        <button type="button" className={s.mode} aria-pressed={mode === 'mine'} onClick={() => setMode('mine')}>내가 받은 AI 답</button>
      </div>

      {mode === 'sample' ? (
        <section className={s.panel}>
          <p className={s.count}>예시 {idx + 1} / {data.items.length}</p>
          <p className={s.q}>누군가 AI에게 물었습니다. &ldquo;{item.q}&rdquo;</p>
          <p className={s.soft}>AI의 답입니다. 문장마다 주장인지, 근거인지, 증명인지, 셋 다 아닌지 골라 보세요.</p>
          <ol className={s.list}>
            {item.sentences.map((x, i) => {
              const ok = checked && cur[i] === x.tag;
              return (
                <li key={i} className={checked ? (ok ? s.ok : s.no) : ''}>
                  <p className={s.sentence}>{x.text}</p>
                  <TagRow value={cur[i]} onPick={(t) => pick(i, t)} />
                  {checked && (
                    <p className={s.why}>
                      <b>{ok ? '맞아요.' : `다시 보세요. 이 문장은 '${NAME[x.tag]}'이에요.`}</b> {x.why}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          <div className={s.foot}>
            <button type="button" disabled={!all} onClick={() => setChecked(true)}>확인하기</button>
            <button type="button" className={s.quiet} onClick={() => go((idx + 1) % data.items.length)}>다음 예시</button>
          </div>
          {checked && (
            <div className={s.after} aria-live="polite">
              <p><b>이 답에서 비어 있는 것</b></p>
              <ul>{item.miss.map((m) => <li key={m}>{m}</li>)}</ul>
              <p><b>주장을 또렷하게 고치면</b> &ldquo;{item.fix}&rdquo;</p>
              <p className={s.soft}>AI도 주장, 근거, 증명을 모두 내놓을 수 있습니다. 하지만 그 증명이 정말인지 확인하는 일은 읽는 사람의 몫입니다.</p>
            </div>
          )}
        </section>
      ) : (
        <section className={s.panel}>
          <p className={s.soft}>AI에게 받은 답을 붙여 넣으세요. 이 글은 기기 밖으로 나가지 않고 저장하지도 않습니다. 이름 같은 개인정보는 빼고 넣으세요.</p>
          <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="여기에 붙여 넣기" />
          <div className={s.foot}>
            <button type="button" disabled={text.trim().length < 5} onClick={split}>문장으로 나누기</button>
            {mine.length > 0 && <button type="button" className={s.quiet} onClick={() => { setText(''); setMine([]); setMinePicks([]); }}>지우기</button>}
          </div>
          {mine.length > 0 && (
            <>
              <ol className={s.list}>
                {mine.map((x, i) => (
                  <li key={i}>
                    <p className={s.sentence}>{x}</p>
                    <TagRow value={minePicks[i]} onPick={(t) => { const n = minePicks.slice(); n[i] = t; setMinePicks(n); }} />
                  </li>
                ))}
              </ol>
              {mineDone && (
                <div className={s.after} aria-live="polite">
                  {missing.length === 0 ? (
                    <p><b>주장, 근거, 증명이 모두 있다고 골랐어요.</b> 이제 증명이라고 고른 문장이 정말인지, 어디서 확인할 수 있는지 살펴보세요.</p>
                  ) : (
                    <p><b>비어 있는 것: {missing.map((t) => NAME[t]).join(', ')}.</b> AI에게 다시 물어볼 수 있어요. {missing.includes(3) ? '“보여 줄 수 있어? 어디서 확인할 수 있어?”' : missing.includes(2) ? '“왜 그렇게 말할 수 있어?”' : '“그래서 네 답은 뭐야?”'}</p>
                  )}
                  <p className={s.soft}>여기서는 맞고 틀림을 가려 주지 않습니다. 고른 것은 내 판단입니다.</p>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
