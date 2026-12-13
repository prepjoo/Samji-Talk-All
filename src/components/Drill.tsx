'use client';

import { useEffect, useState } from 'react';
import data from '../../content/drill.json';
import { addLog } from '../lib/log';
import s from './study.module.css';

// 시계와 함께 하는 세 가지 훈련: 40초 소리 내어 읽기, 8초 첫 문장, 1분 설명. 점수는 없습니다.

const DRILLS = [
  { id: 'read', name: '입 열기', sec: 40, what: '예시 대본을 40초 안에 소리 내어 읽습니다. 말하는 속도와 호흡을 몸에 익힙니다.' },
  { id: 'first', name: '첫 문장', sec: 8, what: '질문을 보고 8초 안에 첫 문장만 씁니다. 주장부터 말하는 연습입니다. 근거는 아직 필요 없습니다.' },
  { id: 'card', name: '1분 설명', sec: 60, what: '낱말 하나를 보고 1분 동안 내 경험으로 설명합니다. 무엇을 했는지와 몇 번, 얼마 동안이었는지를 넣어 봅니다.' },
] as const;

export default function Drill() {
  const [d, setD] = useState(0);
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [first, setFirst] = useState('');
  const drill = DRILLS[d];

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      setDone(true);
      addLog('speak', `시계 훈련 · ${drill.name}`);
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, drill.name]);

  function reset(nextD = d, nextIdx = idx) {
    setD(nextD); setIdx(nextIdx); setRunning(false); setDone(false); setLeft(0); setFirst('');
  }
  function start() {
    setDone(false); setFirst(''); setLeft(drill.sec); setRunning(true);
  }
  function finish() {
    setRunning(false); setDone(true);
    addLog('speak', `시계 훈련 · ${drill.name}`);
  }
  const list = drill.id === 'read' ? data.scripts : drill.id === 'first' ? data.quick : data.cards;
  const i = idx % list.length;

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <div className={s.tabs} role="group" aria-label="훈련 고르기">
          {DRILLS.map((x, k) => (
            <button key={x.id} type="button" aria-pressed={d === k} onClick={() => reset(k, 0)}>{x.name} · {x.sec}초</button>
          ))}
        </div>
        <p>{drill.what}</p>

        {drill.id === 'read' && (
          <>
            <p className={s.topic}>질문 · {data.scripts[i].q}</p>
            <p className={s.weak}>{data.scripts[i].script}</p>
            <p className={s.soft}>연습용으로 지은 대본입니다. 외우지 말고 소리 내어 읽기만 합니다.</p>
          </>
        )}
        {drill.id === 'first' && (
          <>
            <p className={s.weak}>{data.quick[i]}</p>
            <textarea rows={2} value={first} disabled={!running && !done} placeholder="첫 문장만 씁니다. 주장부터." onChange={(e) => setFirst(e.target.value)} aria-label="내 첫 문장" />
          </>
        )}
        {drill.id === 'card' && (
          <>
            <p className={s.weak}>{data.cards[i].keyword}</p>
            <p className={s.soft}>{data.cards[i].hint}</p>
          </>
        )}

        {(running || done) && (
          <>
            <p className={s.clock} aria-live="polite">{left}</p>
            <div className={s.bar}><i style={{ width: `${(left / drill.sec) * 100}%` }} /></div>
          </>
        )}
        {done && (
          <p className={s.answer}>
            {drill.id === 'read' && '끝까지 읽었나요? 남았다면 조금 빠르게, 일찍 끝났다면 문장 사이에서 한 번 쉬어 보세요.'}
            {drill.id === 'first' && (first.trim() ? <>내 첫 문장: <b>{first.trim()}</b> 질문에 바로 답하는 주장이 맨 앞에 왔나요?</> : '시간 안에 쓰지 못했어요. 괜찮습니다. 같은 질문으로 한 번 더 해 보세요.')}
            {drill.id === 'card' && '무엇을 했는지와 셀 수 있는 사실이 들어갔나요? 빠졌다면 경험카드에 먼저 적어 두세요.'}
          </p>
        )}
        <div className={s.foot}>
          {!running && <button type="button" onClick={start}>{done ? '한 번 더' : '시작'}</button>}
          {running && <button type="button" onClick={finish}>{drill.id === 'first' ? '다 썼어요' : '다 했어요'}</button>}
          <button type="button" className={s.quiet} onClick={() => reset(d, idx + 1)}>다른 것 ({i + 1} / {list.length})</button>
        </div>
      </section>
      <p className={s.soft}>세 훈련을 한 뒤에는 <a href="/speak">30초 말하기</a>에서 네 칸으로 말하고 균형체크를 해 보세요.</p>
    </div>
  );
}
