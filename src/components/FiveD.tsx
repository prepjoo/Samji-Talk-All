'use client';

import { useEffect, useState } from 'react';
import data from '../../content/fived.json';
import s from './study.module.css';

// 다섯 질문(3단계). 면접에서 자주 나오는 질문 다섯 가지에 프렙 네 칸으로 내 답을 적어 둡니다.
// 코드나 점검이 아니며 점수와 유형을 붙이지 않습니다. 쓴 글은 이 기기에만 남습니다.

const KEY = 'samji-all:fived';
const CELLS = [{ no: 1, name: '주장' }, { no: 2, name: '근거' }, { no: 3, name: '증명' }, { no: 1, name: '다시 주장' }];
type Saved = Record<string, string[]>;

export default function FiveD() {
  const [n, setN] = useState(0);
  const [all, setAll] = useState<Saved>({});
  useEffect(() => {
    try {
      setAll(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
    } catch {}
  }, []);
  const q = data.questions[n];
  const mine = all[q.id] ?? ['', '', '', ''];
  function write(i: number, text: string) {
    const next = { ...all, [q.id]: mine.map((x, k) => (k === i ? text : x)) };
    setAll(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }
  const filled = (id: string) => (all[id] ?? []).filter((x) => x.trim()).length;

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <div className={s.tabs} role="group" aria-label="질문 고르기">
          {data.questions.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={n === i} onClick={() => setN(i)}>
              {x.en} · {x.ko}{filled(x.id) === 4 ? ' ✓' : ''}
            </button>
          ))}
        </div>
        <h2>{q.en} · {q.ko}</h2>
        <p>{q.asks}</p>
        {CELLS.map((c, i) => (
          <label key={i} className={s.field}>
            <span><span className={`n n${c.no}`}>{c.no}</span> <b>{c.name}</b> <em>{i < 3 ? q.cells[i] : data.again}</em></span>
            <textarea rows={2} value={mine[i]} onChange={(e) => write(i, e.target.value)} />
          </label>
        ))}
        <div className={s.foot}>
          <a className={s.linkBtn} href="/speak">30초로 말해 보기</a>
          <a className={s.linkQuiet} href="/expcard">경험카드에서 재료 찾기</a>
          <a className={s.linkQuiet} href="/ai/interview-chat">AI에게 면접 질문 받기</a>
        </div>
        <p className={s.soft}>쓴 글은 이 기기의 브라우저에만 남습니다. 다섯 질문은 점수나 유형을 매기는 검사가 아닙니다.</p>
      </section>
    </div>
  );
}
