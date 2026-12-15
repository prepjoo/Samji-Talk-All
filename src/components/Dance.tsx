'use client';

import { useEffect, useMemo, useState } from 'react';
import DanceBoard from './DanceBoard';
import { BUILD_STEPS, LEVELS, buildBoards, fourBoards, type DanceId, type Level } from '../lib/dance';
import { addLog } from '../lib/log';
import s from './dance.module.css';

const DONE_KEY = 'samji-all:dance-done';

// 2단계의 장을 마칠 때 받는 이름. 네 칸 판의 어린이 문제를 모두 마치면 한 번 보여 줍니다.
const NAME_OF: Record<string, { name: string; en: string; cells: string; when: string; from: string }> = {
  first: { name: '프렙', en: 'PREP', cells: '주장 · 근거 · 증명 · 다시 주장', when: '상대가 내 생각을 기다릴 때', from: '1-2-3-1의 네 칸은 임재춘 『쓰기의 공식, 프렙!』(반니, 2019)으로 널리 알려진 방법입니다.' },
  second: { name: '아하', en: 'AWHA', cells: '행동 · 이유 · 방법 · 다시 행동', when: '상대가 할 일을 기다릴 때, 부탁할 때', from: '1-2-2-1은 지은이가 종·인·유의 뼈대 위에 새로 지은 짜임입니다.' },
  third: { name: '크립', en: 'CRIB', cells: '문제 상황 · 손실 · 아이디어 · 이익', when: '아무도 묻지 않았는데 내가 먼저 꺼낼 때', from: '3-2-1-2는 지은이가 종·인·유의 뼈대 위에 새로 지은 짜임입니다.' },
};

function loadDone(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

// 워드댄싱. id에 따라 문제 묶음이 달라집니다.
//  build  말 세우기(걸음 셋 × 수준 셋), close  다시 주장으로 맺기, first·second·third  코드마다 네 칸 조립
export default function Dance({ id }: { id: DanceId }) {
  const [level, setLevel] = useState<Level>('기초');
  const [stepKey, setStepKey] = useState(id === 'close' ? 4 : 1);
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => setDone(loadDone()), []);

  const isBuild = id === 'build' || id === 'close';
  const boards = useMemo(() => (isBuild ? buildBoards(stepKey, level) : fourBoards(id as 'first' | 'second' | 'third')), [id, isBuild, stepKey, level]);
  // 네 칸 판은 문제 묶음이 둘입니다: 어린이 문제, 생활과 일 문제
  const lifeAt = boards.findIndex((b) => b.id.startsWith('life-'));
  const inLife = lifeAt >= 0 && idx % boards.length >= lifeAt;
  const board = boards[idx % boards.length];
  const doneCount = (list: { id: string }[]) => list.filter((b) => done.includes(b.id)).length;

  function markDone(bid: string) {
    if (!done.includes(bid)) addLog('dance', board.title, board.sub);
    const next = Array.from(new Set([...done, bid]));
    setDone(next);
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(next));
    } catch {
      /* 저장이 막힌 브라우저에서는 그냥 넘어갑니다 */
    }
  }

  const named = NAME_OF[id];
  const earned = named && lifeAt > 0 && boards.slice(0, lifeAt).every((b) => done.includes(b.id));

  return (
    <div className={s.root}>
      {earned && (
        <section className={s.named} aria-live="polite">
          <p className={s.namedTop}>이 코드를 익혔습니다. 이제부터 이 코드를 이렇게 부릅니다.</p>
          <p className={s.namedName}>{named.name} <span>{named.en}</span></p>
          <p>{named.cells}. {named.when} 씁니다. 3단계에서는 이 이름으로 골라 30초로 말합니다.</p>
          <p className={s.namedFrom}>{named.from}</p>
          <a href="/speak">3단계 · 30초 말하기로</a>
        </section>
      )}
      {isBuild && (
        <div className={s.pickers}>
          <div className={s.segs} role="group" aria-label="수준 고르기">
            {LEVELS.map((v) => (
              <button
                key={v}
                type="button"
                className={s.seg}
                aria-pressed={level === v}
                onClick={() => {
                  setLevel(v);
                  setIdx(0);
                }}
              >
                {v}
              </button>
            ))}
          </div>
          {id === 'build' && (
            <div className={s.steps} role="group" aria-label="걸음 고르기">
              {BUILD_STEPS.filter((x) => x.key <= 3).map((x, n) => (
                <button
                  key={x.key}
                  type="button"
                  className={s.step}
                  aria-pressed={stepKey === x.key}
                  onClick={() => {
                    setStepKey(x.key);
                    setIdx(0);
                  }}
                >
                  <b>{['첫째', '둘째', '셋째'][n]} 걸음</b>
                  <span>{x.name}</span>
                  <em>
                    {doneCount(buildBoards(x.key, level))} / {buildBoards(x.key, level).length}
                  </em>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {lifeAt > 0 && (
        <div className={s.sets} role="group" aria-label="문제 묶음">
          <button type="button" aria-pressed={!inLife} onClick={() => setIdx(0)}>어린이 문제 {lifeAt}</button>
          <button type="button" aria-pressed={inLife} onClick={() => setIdx(lifeAt)}>생활과 일 문제 {boards.length - lifeAt}</button>
        </div>
      )}
      <DanceBoard
        key={board.id}
        board={board}
        count={`문제 ${(idx % boards.length) + 1} / ${boards.length} · 마친 문제 ${doneCount(boards)}`}
        onDone={() => markDone(board.id)}
        onNext={() => setIdx((idx + 1) % boards.length)}
      />
      <p className={s.note}>문장은 모두 연습용으로 지어낸 것입니다. 점수는 없고, 맞지 않은 카드는 까닭과 함께 돌아옵니다.</p>
    </div>
  );
}
