'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Board, Card } from '../lib/dance';
import s from './dance.module.css';

// 워드댄싱의 판 하나. 문장 카드를 칸으로 옮기는 길이 둘입니다.
//  - 누르기: 카드를 누르면 불 켜진 칸에 놓입니다. 칸을 누르면 그 칸에 불이 켜지고, 채워진 칸을 누르면 카드가 돌아옵니다.
//  - 끌기: 마우스로는 카드 어디든, 손가락으로는 카드 왼쪽의 손잡이(⠿)를 잡고 끌어 칸 위에 놓습니다.
// 다 놓은 뒤 한 번에 확인하고, 맞지 않은 카드는 까닭과 함께 돌아옵니다. 점수는 없습니다.

function mix<T>(a: readonly T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Drag = { id: string; x: number; y: number; w: number; over: number | 'pool' | null };

export default function DanceBoard({ board, count, onDone, onNext }: { board: Board; count: string; onDone: () => void; onNext: () => void }) {
  const { slots, cards } = board;
  const [order, setOrder] = useState<string[] | null>(null); // 섞은 차례(브라우저에서만 섞습니다)
  const [placed, setPlaced] = useState<(string | null)[]>(() => slots.map(() => null));
  const [locked, setLocked] = useState<boolean[]>(() => slots.map(() => false));
  const [active, setActive] = useState(0);
  const [notes, setNotes] = useState<{ text: string; why: string }[]>([]);
  const [finished, setFinished] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const start = useRef<{ id: string; x: number; y: number; w: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const pos = useRef({ x: 0, y: 0 });
  const dragging = drag !== null;

  // 끄는 동안 손가락이 화면 위아래 끝에 닿으면 화면을 천천히 밀어 줍니다(칸이 화면 밖에 있을 때)
  useEffect(() => {
    if (!dragging) return;
    let raf = 0;
    const tick = () => {
      const { x, y } = pos.current;
      const edge = 90;
      const dy = y > window.innerHeight - edge ? 12 : y < edge ? -12 : 0;
      if (dy) {
        window.scrollBy(0, dy);
        const over = overAt(x, y);
        setDrag((d) => (d && d.over !== over ? { ...d, over } : d));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dragging]);

  useEffect(() => setOrder(mix(cards.map((c) => c.id))), [cards]);

  const byId = useMemo(() => Object.fromEntries(cards.map((c) => [c.id, c])) as Record<string, Card>, [cards]);
  const pool = (order ?? []).filter((id) => !placed.includes(id));
  const full = placed.every(Boolean);
  const firstEmpty = (p: (string | null)[]) => p.findIndex((x) => !x);

  function put(id: string, i: number) {
    if (locked[i] || finished) return;
    const next = placed.map((x) => (x === id ? null : x)); // 다른 칸에 있던 카드면 옮깁니다
    next[i] = id;
    setPlaced(next);
    setActive(firstEmpty(next));
    setNotes([]);
  }
  function takeBack(id: string) {
    setPlaced(placed.map((x, i) => (x === id && !locked[i] ? null : x)));
  }
  function tapCard(id: string) {
    if (skipClick.current) return;
    const i = active >= 0 && !placed[active] && !locked[active] ? active : firstEmpty(placed);
    if (i >= 0) put(id, i);
  }
  function tapSlot(i: number) {
    if (skipClick.current || locked[i] || finished) return;
    if (placed[i]) {
      const next = placed.slice();
      next[i] = null;
      setPlaced(next);
    }
    setActive(i);
  }

  // ── 끌어 옮기기 (마우스와 손가락 모두) ──
  function overAt(x: number, y: number): number | 'pool' | null {
    const el = document.elementFromPoint(x, y);
    const slot = el?.closest('[data-slot]');
    if (slot) return Number(slot.getAttribute('data-slot'));
    if (el?.closest('[data-pool]')) return 'pool';
    return null;
  }
  function down(e: React.PointerEvent<HTMLElement>, id: string, viaHandle: boolean) {
    if (finished) return;
    if (e.pointerType !== 'mouse' && !viaHandle) return; // 손가락은 손잡이로만 끕니다(화면을 밀어 올릴 수 있게)
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const cardEl = (e.currentTarget.closest('[data-card]') as HTMLElement) ?? e.currentTarget;
    start.current = { id, x: e.clientX, y: e.clientY, w: cardEl.getBoundingClientRect().width, moved: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 잡지 못해도 끌기는 이어집니다 */
    }
  }
  function move(e: React.PointerEvent<HTMLElement>) {
    const st = start.current;
    if (!st) return;
    if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8) return;
    st.moved = true;
    pos.current = { x: e.clientX, y: e.clientY };
    setDrag({ id: st.id, x: e.clientX, y: e.clientY, w: st.w, over: overAt(e.clientX, e.clientY) });
  }
  function up(e: React.PointerEvent<HTMLElement>) {
    const st = start.current;
    start.current = null;
    if (!st) return;
    if (st.moved) {
      const over = overAt(e.clientX, e.clientY);
      if (typeof over === 'number') put(st.id, over);
      else if (over === 'pool') takeBack(st.id);
      // 끌고 난 바로 뒤의 '누르기'는 한 번 건너뜁니다
      skipClick.current = true;
      setTimeout(() => (skipClick.current = false), 0);
    }
    setDrag(null);
  }
  const dragProps = (id: string, viaHandle: boolean) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => down(e, id, viaHandle),
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: () => {
      start.current = null;
      setDrag(null);
    },
  });

  function check() {
    // 근거 칸은 밑에 달린 증명 칸의 수가, 그 근거를 받치는 증명 카드의 수와 같아야 합니다
    const kids = (i: number) => slots.filter((x) => x.parent === i).length;
    const mine = (c: Card) => cards.filter((k) => !k.trap && k.role === 'E' && k.group === c.group).length;
    const hasKids = slots.some((x) => x.parent !== undefined);
    const ok = slots.map((slot, i) => {
      const c = byId[placed[i]!];
      if (c.trap || c.role !== slot.role) return false;
      if (hasKids && slot.role === 'R') return kids(i) === mine(c);
      if (slot.parent === undefined) return true;
      const p = placed[slot.parent];
      return !!p && byId[p].group === c.group;
    });
    const wrong: { text: string; why: string }[] = [];
    slots.forEach((slot, i) => {
      if (ok[i]) return;
      const c = byId[placed[i]!];
      const why = c.trap
        ? c.why || '이 문장은 어느 칸에도 맞지 않아요.'
        : c.role !== slot.role
          ? `이 문장은 ${board.what[c.role]}`
          : c.role === 'R'
            ? `근거는 맞아요. 그런데 이 근거를 받치는 증명은 ${mine(c)}장이에요. 증명 칸이 ${mine(c)}개 달린 근거 칸으로 옮겨 보세요.`
            : '증명은 맞아요. 그런데 이 증명은 다른 근거를 받칩니다. 어느 근거의 이야기인지 다시 보세요.';
      wrong.push({ text: c.text, why });
    });
    if (wrong.length === 0) {
      setLocked(ok);
      setFinished(true);
      setNotes([]);
      onDone();
      return;
    }
    const next = placed.map((x, i) => (ok[i] ? x : null));
    setPlaced(next);
    setLocked(ok);
    setActive(firstEmpty(next));
    setNotes(wrong);
  }
  function reset() {
    setPlaced(slots.map(() => null));
    setLocked(slots.map(() => false));
    setActive(0);
    setNotes([]);
    setFinished(false);
    setOrder(mix(cards.map((c) => c.id)));
  }

  const extra = cards.length - slots.length; // 칸보다 많은 카드 = 섞여 있는 비슷한 문장

  return (
    <div className={`${s.board} ${drag ? s.dragging : ''}`}>
      <div className={s.head}>
        <p className={s.sub}>{board.sub}</p>
        <span className={s.count}>{count}</span>
      </div>
      <h2 className={s.topic}>{board.title}</h2>
      <p className={s.desc}>{board.desc}</p>

      <div className={s.table}>
        <div className={`${s.pool} ${drag?.over === 'pool' ? s.over : ''}`} data-pool>
          <p className={s.poolName}>
            문장 카드 <span>누르면 불 켜진 칸에 놓여요. 끌어다 놓아도 돼요.</span>
          </p>
          {order === null && <p className={s.soft}>카드를 섞는 중…</p>}
          {pool.map((id) => (
            <div key={id} data-card className={`${s.card} ${drag?.id === id ? s.lifted : ''}`}>
              <span className={s.grip} aria-hidden="true" {...dragProps(id, true)}>
                ⠿
              </span>
              <button type="button" className={s.cardText} onClick={() => tapCard(id)} {...dragProps(id, false)}>
                {byId[id].text}
              </button>
            </div>
          ))}
          {order !== null && pool.length === 0 && !finished && <p className={s.soft}>카드를 모두 놓았어요. 아래에서 확인해 보세요.</p>}
          {order !== null && extra > 0 && pool.length > 0 && full && !finished && (
            <p className={s.soft}>남은 카드는 비슷해 보이지만 맞지 않는 문장일 수 있어요. 확인해 보세요.</p>
          )}
        </div>

        <ol className={s.slots}>
          {slots.map((slot, i) => {
            const id = placed[i];
            const cls = [
              s.slot,
              s[`c${slot.num}`],
              slot.parent !== undefined ? s.indent : '',
              id ? s.filled : '',
              locked[i] ? s.locked : '',
              !id && i === active && !finished ? s.active : '',
              drag?.over === i ? s.over : '',
              id && drag?.id === id ? s.lifted : '',
            ].join(' ');
            return (
              <li key={i} className={cls} data-slot={i}>
                {id && !locked[i] && !finished && (
                  <span className={s.grip} aria-hidden="true" {...dragProps(id, true)}>
                    ⠿
                  </span>
                )}
                <button
                  type="button"
                  className={s.slotBtn}
                  disabled={locked[i] || finished}
                  onClick={() => tapSlot(i)}
                  {...(id && !locked[i] ? dragProps(id, false) : {})}
                  aria-label={id ? `${slot.label} 칸: ${byId[id].text}${locked[i] ? ' (맞음)' : ' (누르면 카드를 뺍니다)'}` : `${slot.label} 칸 (비어 있음)`}
                >
                  <span className={s.tile}>
                    <span className={`n n${slot.num}`}>{slot.num}</span> <b>{slot.label}</b>
                  </span>
                  <span className={s.slotText}>{id ? byId[id].text : '여기에 놓기'}</span>
                  {locked[i] && <span className={s.mark}>맞아요</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={s.msg} aria-live="polite">
        {finished && (
          <p>
            <b>완성.</b> 위에서부터 소리 내어 읽어 보세요. 말이 이어지는지 들립니다.
          </p>
        )}
        {!finished && notes.length > 0 && (
          <>
            <p>
              <b>다시 놓을 카드가 {notes.length}장 있어요.</b> 맞은 카드는 그대로 두었습니다.
            </p>
            <ul>
              {notes.map((n, k) => (
                <li key={k}>
                  <span className={s.quote}>{n.text}</span>
                  <span>{n.why}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {!finished && notes.length === 0 && <p>{full ? '다 놓았어요. 확인해 보세요.' : '칸의 이름을 보고, 맞는 문장 카드를 옮겨 놓으세요.'}</p>}
      </div>

      <div className={s.foot}>
        <button type="button" className={s.quiet} onClick={reset}>
          다시 섞기
        </button>
        {finished ? (
          <button type="button" onClick={onNext}>
            다음 문제
          </button>
        ) : (
          <button type="button" disabled={!full} onClick={check}>
            확인하기
          </button>
        )}
      </div>

      {drag && (
        <div className={s.ghost} style={{ left: drag.x, top: drag.y, width: drag.w }} aria-hidden="true">
          {byId[drag.id].text}
        </div>
      )}
    </div>
  );
}
