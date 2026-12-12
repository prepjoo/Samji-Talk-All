'use client';

import { useEffect, useRef, useState } from 'react';
import data from '../../content/games.json';
import s from './play.module.css';

// 놀이 넷: 카드 찾기, 카드 찾기 · 한 걸음 더, 반대 예 찾기, 순서 맞추기. 문제는 content/games.json에 있습니다.
// 점수와 순위가 없습니다. 맞든 아니든 까닭을 보여 주고, 맞고 아님은 글자로도 알립니다.

export type GameKey = 'find' | 'find2' | 'counter' | 'order';

// 칸의 이름과 번호. first = 1-2-3-1, third = 3-2-1-2
const LAB = {
  prep: ['주장', '근거', '증명', '다시 주장'],
  crib: ['문제 상황', '손실', '아이디어', '이익'],
} as const;
const NUM = { prep: [1, 2, 3, 1], crib: [3, 2, 1, 2] } as const;

type Msg = { head: string; body: string };

function mix<T>(a: readonly T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function shake(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove(s.shake);
  void el.offsetWidth;
  el.classList.add(s.shake);
}

export default function Play({ game }: { game: GameKey }) {
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [msg, setMsg] = useState<Msg>({ head: '', body: '' });
  const [big, setBig] = useState(false);
  const [ready, setReady] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // 카드 섞기는 브라우저에서만 합니다
  useEffect(() => setReady(true), []);
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setBig(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const g = data[game];
  const total = g.rounds.length;
  const findKey = game === 'find' || game === 'find2' ? game : null;

  function next() {
    setIdx((idx + 1) % total);
    setDone(false);
    setMsg({ head: '', body: '' });
  }
  async function toggleBig() {
    const on = !big;
    setBig(on);
    try {
      if (on && boardRef.current?.requestFullscreen) await boardRef.current.requestFullscreen();
      else if (!on && document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* 전체 화면이 막힌 브라우저에서는 글자만 크게 합니다 */
    }
  }

  const roundKey = `${game}-${idx}`;
  const level = game === 'order' ? data.order.rounds[idx].level : findKey ? data[findKey].rounds[idx].level : '그림으로 따져 보기';
  const ask = findKey ? data[findKey].rounds[idx].ask : g.ask;

  return (
    <div className={s.root}>
      <div ref={boardRef} className={`${s.board} ${big ? s.big : ''}`}>
        <div className={s.boardHead}>
          <p className={s.level}>{level}</p>
          <button type="button" className={s.mini} onClick={toggleBig} aria-pressed={big}>
            {big ? '보통 화면' : '큰 화면'}
          </button>
        </div>
        {ask && <p className={s.ask}>{ask}</p>}

        {ready && game === 'order' && <Order key={roundKey} round={data.order.rounds[idx]} say={setMsg} onDone={() => setDone(true)} />}
        {ready && findKey && <Find key={roundKey} round={data[findKey].rounds[idx]} say={setMsg} onDone={() => setDone(true)} />}
        {ready && game === 'counter' && <Counter key={roundKey} round={data.counter.rounds[idx]} say={setMsg} onDone={() => setDone(true)} />}

        <div className={s.msg} aria-live="polite">
          {msg.head && <b>{msg.head} </b>}
          {msg.body}
        </div>
        <div className={s.foot}>
          <span className={s.count}>
            문제 {idx + 1} / {total}
          </span>
          <button type="button" className={s.go} disabled={!done} onClick={next}>
            {idx === total - 1 ? '처음부터 다시' : '다음 문제'}
          </button>
        </div>
      </div>

      <p className={s.after}>{g.after}</p>

      <details className={s.rules}>
        <summary>진행자용 규칙 보기</summary>
        <ul>
          {g.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
          {data.common.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p>교실 화면에 띄울 때는 놀이판 위의 &lsquo;큰 화면&rsquo;을 누르세요.</p>
      </details>
    </div>
  );
}

type Props<R> = { round: R; say: (m: Msg) => void; onDone: () => void };

// 순서 맞추기: 섞인 카드를 위에서부터 차례대로 놓습니다
function Order({ round, say, onDone }: Props<(typeof data.order.rounds)[number]>) {
  const kind = round.kind as 'prep' | 'crib';
  const lab = LAB[kind];
  const num = NUM[kind];
  const [pool] = useState(() => mix(round.cards.map((t, pos) => ({ t, pos }))));
  const [at, setAt] = useState(0);
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    say({ head: '', body: `먼저 '${lab[0]}' 칸에 놓을 카드를 찾으세요.` });
  }, [say, lab]);

  function press(c: { t: string; pos: number }) {
    if (c.pos === at) {
      const n = at + 1;
      setAt(n);
      if (n < 4) say({ head: '맞아요.', body: `이제 '${lab[n]}' 칸에 놓을 카드를 찾으세요.` });
      else {
        say({ head: '네 칸 완성.', body: '위에서부터 소리 내어 읽어 보세요.' });
        onDone();
      }
    } else {
      shake(refs.current[c.pos]);
      say({ head: '다시 골라 보세요.', body: `이 카드는 '${lab[c.pos]}' 칸에 놓는 카드예요. 지금은 '${lab[at]}' 칸 차례예요.` });
    }
  }

  return (
    <>
      <div className={s.slots}>
        {lab.map((l, i) => (
          <div key={i} className={`${s.slot} ${i < at ? `${s.on} ${s[`c${num[i]}`]} ${s.pop}` : ''}`}>
            <span className={s.lab}>
              <span className={`n n${num[i]}`}>{num[i]}</span> {l}
            </span>
            <span className={s.txt}>{i < at ? round.cards[i] : ''}</span>
          </div>
        ))}
      </div>
      <div className={s.pool}>
        {pool
          .filter((c) => c.pos >= at)
          .map((c) => (
            <button
              key={c.pos}
              ref={(el) => {
                refs.current[c.pos] = el;
              }}
              type="button"
              className={s.cardbtn}
              onClick={() => press(c)}
            >
              {c.t}
            </button>
          ))}
      </div>
    </>
  );
}

type FindRound = { level: string; ask: string; ctx?: string; cards: { text: string; answer: boolean; why: string }[] };

// 카드 찾기: 조건에 맞는 카드 하나를 누릅니다. 누른 카드마다 까닭이 붙습니다.
function Find({ round, say, onDone }: Props<FindRound>) {
  const [cards] = useState(() => mix(round.cards));
  const [opened, setOpened] = useState<Record<number, boolean>>({});
  const [found, setFound] = useState(false);
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    say({ head: '', body: '카드를 눌러 보세요. 누른 카드마다 까닭이 나와요.' });
  }, [say]);

  function press(i: number) {
    if (opened[i]) return;
    const c = cards[i];
    setOpened({ ...opened, [i]: true });
    if (c.answer) {
      say({ head: '맞아요.', body: c.why });
      if (!found) {
        setFound(true);
        onDone();
      }
    } else {
      shake(refs.current[i]);
      say({ head: '아니에요.', body: c.why });
    }
  }

  return (
    <>
      {round.ctx && <div className={s.ctx}>{round.ctx}</div>}
      <div className={s.pool}>
        {cards.map((c, i) => (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            className={`${s.cardbtn} ${opened[i] ? (c.answer ? `${s.yes} ${s.pop}` : s.no) : ''}`}
            onClick={() => press(i)}
          >
            {c.text}
            {opened[i] && (
              <span className={s.tag}>
                {c.answer ? '맞아요' : '아니에요'} · {c.why}
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}

// 반대 예 찾기: '모두'라고 말한 문장을 깨는 그림을 모두 찾습니다
function Counter({ round, say, onDone }: Props<(typeof data.counter.rounds)[number]>) {
  const need = round.pics.filter((p) => p.counter).length;
  const [opened, setOpened] = useState<Record<number, boolean>>({});
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});
  const got = round.pics.filter((p, i) => p.counter && opened[i]).length;

  useEffect(() => {
    say({ head: '', body: `반대 예는 ${need}개 있어요.` });
  }, [say, need]);

  function press(i: number) {
    if (opened[i]) return;
    const p = round.pics[i];
    setOpened({ ...opened, [i]: true });
    if (p.counter) {
      const n = got + 1;
      if (n < need) say({ head: '찾았어요.', body: `${p.why} 반대 예가 ${need - n}개 더 있어요.` });
      else {
        say({ head: '다 찾았어요.', body: `${p.why} ${round.rule}` });
        onDone();
      }
    } else {
      shake(refs.current[i]);
      say({ head: '반대 예가 아니에요.', body: `${p.name}은(는) 이 말에 들어맞아요.` });
    }
  }

  return (
    <>
      <div className={s.ctx}>{round.claim}</div>
      <div className={`${s.pool} ${s.pics}`}>
        {round.pics.map((p, i) => (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            className={`${s.cardbtn} ${s.pic} ${opened[i] ? (p.counter ? `${s.yes} ${s.pop}` : s.no) : ''}`}
            onClick={() => press(i)}
          >
            <span className={s.em} aria-hidden="true">
              {p.icon}
            </span>
            <span className={s.nm}>{p.name}</span>
            {opened[i] && <span className={s.tag}>{p.counter ? '반대 예' : '말한 대로예요'}</span>}
          </button>
        ))}
      </div>
    </>
  );
}
