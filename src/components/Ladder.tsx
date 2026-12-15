'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CELL, EXAMPLES, SHAPES, TOPICS, clearDraft, filled, loadDraft, newId, reviewLadder, saveDraft, saveRecord, weakestCell,
  type LadderId, type LadderRecord, type Shape,
} from '../lib/ladder';
import { addLog } from '../lib/log';
import s from './ladder.module.css';

// 한 칸씩 쓰기(사다리): 모양을 고르고, 답할 질문을 뽑고, 한 칸씩 씁니다. 주장은 쓰는 사람이 정합니다.
// 열린 칸은 언제나 하나이고, 따져 보기 질문에 모두 표시해야 다음 칸이 열립니다.

function Dots({ shape, progress }: { shape: Shape; progress?: number }) {
  return (
    <span className={s.dots} aria-hidden="true">
      {shape.slots.map((slot, i) => {
        const c = CELL[slot.kind];
        const dim = progress !== undefined && i > progress ? s.dim : '';
        const now = progress !== undefined && i === progress ? s.now : '';
        return c.tone === 'PICK' ? (
          <span key={i} className={`${s.star} ${dim}`}>★</span>
        ) : (
          <span key={i} className={`n n${c.num} ${slot.indent ? s.in : ''} ${dim} ${now}`}>{c.num}</span>
        );
      })}
    </span>
  );
}

export default function Ladder({ id }: { id: LadderId }) {
  const shapes = SHAPES.filter((x) => x.group === id);
  const [shapeKey, setShapeKey] = useState(shapes[0].key);
  const [topic, setTopic] = useState<string | undefined>(undefined);
  const shape = shapes.find((x) => x.key === shapeKey)!;

  function draw() {
    const pool = TOPICS.filter((t) => t !== topic);
    setTopic(pool[Math.floor(Math.random() * pool.length)]);
  }

  return (
    <div className={s.root}>
      <div className={s.shapes} role="group" aria-label="모양 고르기">
        {shapes.map((x) => (
          <button key={x.key} type="button" className={s.shape} aria-pressed={shapeKey === x.key} onClick={() => setShapeKey(x.key)}>
            <b>{x.name}</b>
            <span>{x.desc}</span>
            <Dots shape={x} />
          </button>
        ))}
      </div>
      <div className={s.topicRow}>
        <button type="button" onClick={draw}>{topic ? '다른 질문 뽑기' : '질문 뽑기'}</button>
        <span className={s.soft}>뽑지 않고 내가 받은 질문으로 써도 됩니다.</span>
      </div>
      <Board key={shape.key} shape={shape} topic={topic} />
    </div>
  );
}

function empty(shape: Shape, topic?: string): LadderRecord {
  return {
    id: newId(),
    shape: shape.key,
    topic,
    sentences: shape.slots.map(() => ''),
    checks: shape.slots.map((x) => CELL[x.kind].checks.map(() => false)),
    updatedAt: new Date().toISOString(),
  };
}

function Board({ shape, topic }: { shape: Shape; topic?: string }) {
  const slots = shape.slots;
  const [rec, setRec] = useState<LadderRecord>(() => empty(shape, topic));
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(-1);
  const [sample, setSample] = useState(0);
  const [asked, setAsked] = useState(false);
  const [review, setReview] = useState(false);
  const inputs = useRef<(HTMLTextAreaElement | null)[]>([]);

  // 쓰다 만 사다리를 불러옵니다(새로 고침해도 남도록)
  useEffect(() => {
    const d = loadDraft(shape.key);
    if (d && d.sentences.length === slots.length) setRec(d);
    setReady(true);
  }, [shape.key, slots.length]);
  useEffect(() => {
    if (topic !== undefined) setRec((r) => (r.topic === topic ? r : { ...r, topic }));
  }, [topic]);

  const reasonIdx = slots.map((x, i) => (CELL[x.kind].tone === 'R' ? i : -1)).filter((i) => i >= 0);
  const cellDone = (r: LadderRecord, i: number) =>
    slots[i].kind === 'PICK' ? (r.picked ?? -1) >= 0 && filled(r.sentences[i]) : filled(r.sentences[i]) && r.checks[i].every(Boolean);
  let open = 0;
  while (open < slots.length && cellDone(rec, open)) open += 1;
  const complete = open === slots.length;

  useEffect(() => {
    if (!ready) return;
    saveDraft(shape.key, rec);
    if (complete) {
      // 처음 다 쓴 때에만 날짜별 기록에 적습니다
      let seen = false;
      try {
        seen = (JSON.parse(localStorage.getItem('samji-all:ladder-records') ?? '[]') as { id: string }[]).some((r) => r.id === rec.id);
      } catch {}
      saveRecord(rec);
      if (!seen) addLog('ladder', rec.topic || rec.sentences[0] || '내 글');
    }
  }, [rec, ready, complete, shape.key]);

  const update = (next: Partial<LadderRecord>) => setRec((r) => ({ ...r, ...next, updatedAt: new Date().toISOString() }));
  function write(i: number, text: string) {
    const sentences = rec.sentences.slice();
    sentences[i] = text;
    // 문장을 고치면 그 칸은 다시 따져 봅니다
    update({ sentences, checks: rec.checks.map((c, j) => (j === i ? c.map(() => false) : c)) });
  }
  function tick(i: number, k: number, on: boolean) {
    const checks = rec.checks.map((c, j) => (j === i ? c.map((v, n) => (n === k ? on : v)) : c));
    if (cellDone({ ...rec, checks }, i)) setEditing(-1);
    update({ checks });
  }
  function fillSample() {
    const x = EXAMPLES[sample];
    update({ topic: x.q, sentences: slots.map((sl) => (sl.field ? x[sl.field] : '')), checks: slots.map((sl) => CELL[sl.kind].checks.map(() => false)), picked: undefined });
    setEditing(-1);
    setAsked(false);
    setReview(false);
  }
  function clearAll() {
    clearDraft(shape.key);
    setRec(empty(shape, topic));
    setEditing(-1);
    setAsked(false);
    setReview(false);
    setTimeout(() => inputs.current[0]?.focus(), 0);
  }
  function fix(i: number) {
    setEditing(i);
    setTimeout(() => inputs.current[i]?.focus(), 0);
  }

  const reviews = complete ? reviewLadder(slots, rec.sentences) : [];
  const weak = weakestCell(reviews);
  const isDim = (i: number) => shape.key === 'pick' && (rec.picked ?? -1) >= 0 && CELL[slots[i].kind].tone === 'R' && i !== rec.picked;
  const toneCls = (i: number) => (CELL[slots[i].kind].tone === 'PICK' ? s.pick : s[`t${CELL[slots[i].kind].num}`]);

  return (
    <div className={s.note} aria-label={`${shape.name} 사다리`}>
      <div className={s.head}>
        <p className={s.sub}>{shape.name}</p>
        <select aria-label="예시 고르기" value={sample} onChange={(e) => setSample(Number(e.target.value))}>
          {EXAMPLES.map((x, i) => (
            <option key={x.no} value={i}>{x.level} · {x.q}</option>
          ))}
        </select>
        <button type="button" className={s.quiet} onClick={fillSample}>예시로 채우기</button>
        <button type="button" className={s.quiet} onClick={clearAll}>모두 지우기</button>
      </div>
      {rec.topic && <p className={s.topic}>질문 · <b>{rec.topic}</b></p>}
      <p className={s.beads}><Dots shape={shape} progress={open} /></p>

      <ol className={s.rows}>
        {slots.map((slot, i) => {
          const c = CELL[slot.kind];
          const cls = `${s.row} ${toneCls(i)} ${slot.indent ? s.indent : ''} ${isDim(i) ? s.dimRow : ''}`;
          const fid = `ladder-${shape.key}-${i}`;
          const tile = c.tone === 'PICK' ? <>★ {c.label}</> : <><span className={`n n${c.num}`}>{c.num}</span> {c.label}{c.lead ? ` · ${c.lead}` : ''}</>;

          if (i === open || (i === editing && i < open)) {
            return (
              <li key={i} className={cls}>
                <div className={s.open}>
                  <label htmlFor={fid} className={s.k}>{tile}</label>
                  {slot.kind === 'PICK' && (
                    <div className={s.picks} role="group" aria-label="가장 센 근거 고르기">
                      {reasonIdx.map((ri, n) => (
                        <button key={ri} type="button" className={s.pickbtn} aria-pressed={rec.picked === ri} onClick={() => update({ picked: ri })}>
                          <span>{rec.picked === ri ? '★' : '☆'} 근거 {n + 1}</span>
                          {rec.sentences[ri]}
                        </button>
                      ))}
                    </div>
                  )}
                  <textarea id={fid} ref={(el) => { inputs.current[i] = el; }} rows={2} placeholder={c.placeholder} value={rec.sentences[i]} onChange={(e) => write(i, e.target.value)} />
                  {c.checks.length > 0 && filled(rec.sentences[i]) && (
                    <fieldset className={s.checks}>
                      <legend>따져 보기</legend>
                      {c.checks.map((q, k) => (
                        <label key={k}>
                          <input type="checkbox" checked={rec.checks[i][k]} onChange={(e) => tick(i, k, e.target.checked)} />
                          <span>{q}</span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                </div>
              </li>
            );
          }
          if (i < open) {
            const text = slot.kind === 'PICK' ? `근거 ${reasonIdx.indexOf(rec.picked ?? -1) + 1} · ${rec.sentences[i]}` : rec.sentences[i];
            return (
              <li key={i} className={cls}>
                <button type="button" className={s.fold} onClick={() => setEditing(i)} aria-label={`${c.label}: ${text} (눌러서 고치기)`}>
                  <span className={s.k}>{tile}</span>
                  <span className={s.t}>{text}</span>
                  <span className={s.ok}>{isDim(i) ? '고르지 않음' : '✓'}</span>
                </button>
              </li>
            );
          }
          return (
            <li key={i} className={cls}>
              <div className={s.lock}>{c.label} · 앞 칸을 마치면 열려요</div>
            </li>
          );
        })}
      </ol>

      {!complete && <p className={s.soft}>한 칸을 쓰고 따져 보기 질문에 모두 표시하면 다음 칸이 열립니다.</p>}

      {complete && (
        <div className={s.finish}>
          <p><b>완성.</b> 먼저 살펴보고, 그다음 위에서부터 소리 내어 말해 보세요.</p>
          <p className={s.soft}>고쳐 써 드리지 않아요. 약한 칸과 그 까닭만 짚습니다.</p>
          <div className={s.btns}>
            <button type="button" aria-expanded={asked} onClick={() => setAsked(!asked)}>{asked ? '접기' : '가장 약한 칸 하나만 보기'}</button>
            <button type="button" className={s.quiet} aria-expanded={review} onClick={() => setReview(!review)}>{review ? '모두 살펴보기 닫기' : '칸마다 모두 살펴보기'}</button>
          </div>

          {asked && (
            <div className={s.weak} aria-live="polite">
              {weak ? (
                <>
                  <p>가장 약한 칸 · <b>{CELL[slots[weak.index].kind].label}</b></p>
                  <p className={s.weakText}>{rec.sentences[weak.index]}</p>
                  <ul>
                    {weak.notes.filter((n) => !n.good).map((n, k) => (
                      <li key={k} className={s.ask}>? {n.text}</li>
                    ))}
                  </ul>
                  <button type="button" className={s.quiet} onClick={() => fix(weak.index)}>이 칸 고치기</button>
                </>
              ) : (
                <p>다시 볼 점을 찾지 못했어요. 이제 소리 내어 말해 보세요.</p>
              )}
            </div>
          )}

          {review && (
            <ol className={s.review} aria-live="polite">
              {reviews.filter((c) => c.tone !== 'PICK').map((c) => (
                <li key={c.index}>
                  <button type="button" className={s.reviewCell} onClick={() => fix(c.index)}>
                    <b>{CELL[slots[c.index].kind].label}</b>
                    <span>{rec.sentences[c.index]}</span>
                    <em>고치기</em>
                  </button>
                  <ul>
                    {c.notes.map((n, k) => (
                      <li key={k} className={n.good ? s.good : s.ask}>{n.good ? '✓ 잘된 점: ' : '? 다시 볼 점: '}{n.text}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
          <p className={s.soft}>AI가 아니라 낱말을 보고 짚는 규칙이라 맞지 않을 수 있어요. 고칠지 말지는 쓴 사람이 정합니다. 점수는 없습니다.</p>
        </div>
      )}

      <p className={s.soft}>쓴 문장은 이 기기의 브라우저에만 남습니다.</p>
    </div>
  );
}
