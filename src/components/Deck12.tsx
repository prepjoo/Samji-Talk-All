'use client';

import { useEffect, useState } from 'react';
import DanceBoard from './DanceBoard';
import data from '../../content/deck12.json';
import speak from '../../content/speak.json';
import { addLog } from '../lib/log';
import type { Board } from '../lib/dance';
import s from './study.module.css';

// 열두 문장 나누기(3단계). 한 경험을 세 코드로 말한 열두 문장이 섞여 있습니다.
// 어느 코드의 어느 칸인지 가려 열두 칸에 놓습니다. 판은 워드댄싱과 같은 부품입니다.

type FrameId = 'P' | 'A' | 'C';
const FRAMES = speak.frames as { id: FrameId; name: string; code: number[]; cells: { no: number; name: string }[] }[];
const KEYS: Record<FrameId, string[]> = { P: ['P-P1', 'P-R', 'P-E', 'P-P2'], A: ['A-A1', 'A-W', 'A-H', 'A-A2'], C: ['C-C', 'C-R', 'C-I', 'C-B'] };
type Set = { id: string; area: string; topic: string; questions: { frame: string; to: string; text: string }[]; cards: Record<string, string> };
const SETS = data.sets as Set[];

function board(set: Set): Board {
  const slots: Board['slots'] = [];
  const cards: Board['cards'] = [];
  const what: Record<string, string> = {};
  for (const f of FRAMES) {
    f.cells.forEach((c, i) => {
      const key = KEYS[f.id][i];
      slots.push({ role: key, num: c.no, label: `${f.name} · ${c.name}` });
      cards.push({ id: key, text: set.cards[key], role: key });
      what[key] = `${f.name}의 '${c.name}' 칸에 맞는 문장이에요.`;
    });
  }
  return { id: `deck12-${set.id}`, title: set.topic, sub: set.area, desc: '열두 문장을 세 코드의 네 칸에 놓습니다. 같은 경험이라도 듣는 사람과 질문이 다르면 말이 달라집니다.', slots, cards, what };
}

export default function Deck12() {
  const [n, setN] = useState(0);
  // 옛 카드 QR의 세트 번호(?s=가1 … 마1)로 들어오면 그 세트를 엽니다
  useEffect(() => {
    const k = '가나다라마'.indexOf((new URLSearchParams(window.location.search).get('s') ?? '').charAt(0));
    if (k >= 0 && k < SETS.length) setN(k);
  }, []);
  const set = SETS[n];
  return (
    <div className={s.root}>
      <section className={s.panel}>
        <div className={s.tabs} role="group" aria-label="세트 고르기">
          {SETS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={n === i} onClick={() => setN(i)}>{x.area.split('.')[0]}</button>
          ))}
        </div>
        <p className={s.topic}>{set.area} · {set.topic}</p>
        <dl className={s.rows}>
          {set.questions.map((q, i) => {
            const f = FRAMES.find((x) => x.id === q.frame)!;
            return (
              <div key={i}>
                <dt><span className="code">{f.code.map((c, k) => <span key={k} className={`n n${c}`}>{c}</span>)}</span> {f.name} <em>{q.to}</em></dt>
                <dd>{q.text}</dd>
              </div>
            );
          })}
        </dl>
        <p className={s.soft}>한 경험으로 세 질문에 답한 문장들입니다. 인물과 숫자는 지은 것입니다.</p>
      </section>
      <DanceBoard key={set.id} board={board(set)} count={`세트 ${n + 1} / ${SETS.length}`} onDone={() => addLog('dance', `열두 문장 나누기 · ${set.topic}`)} onNext={() => setN((n + 1) % SETS.length)} />
    </div>
  );
}
