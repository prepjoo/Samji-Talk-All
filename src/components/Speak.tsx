'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import data from '../../content/speak.json';
import { BOOTH_QS } from '../lib/booth';
import { loadCards, toCells, type ExpCard } from '../lib/expcard';
import { addLog } from '../lib/log';
import s from './speak.module.css';

// 30초 말하기(3단계). 질문 고르기 → 네 칸 짜기 → 준비 10초 → 말하기 30초 → 다시 듣기 → 균형체크 → 꼬리질문.
// 녹음은 이 화면 안에만 있고 어디에도 보내지 않습니다. 화면을 닫으면 사라집니다. 답안은 이 기기의 브라우저에 남습니다.

type FrameId = 'P' | 'A' | 'C';
type Phase = 'idle' | 'prep' | 'talk' | 'done';
type Answer = { qid: string; frame: FrameId; cells: string[]; sides: boolean[]; times: number; updatedAt: string };

const KEY = 'samji-all:speak-answers';
const FRAMES = data.frames as { id: FrameId; name: string; code: number[]; when: string; heart: string; cells: { no: number; name: string; q: string; lead: string; avoid: string }[] }[];
const CHECKS = data.checks as Record<FrameId, { name: string; sides: { name: string; what: string }[]; ask: string }>;
type Q = { id: string; frame: FrameId; text: string; hint?: string; area?: string; who?: string; example?: string[]; trap?: string; trapWhy?: string };
// 질문 묶음 둘: 면접 질문과, 생활과 일의 질문(예시 답 포함). 감수 전인 영역은 뺍니다(lib/booth).
const LIFE = BOOTH_QS as Q[];
const SETS: { id: string; name: string; list: Q[] }[] = [
  { id: 'job', name: `면접 질문 ${data.questions.length}`, list: data.questions as Q[] },
  { id: 'life', name: `생활과 일 질문 ${LIFE.length}`, list: LIFE },
];
const QUESTIONS: Q[] = SETS.flatMap((x) => x.list);
const AREAS = data.areas as Record<string, string>;
const ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째'];

// 쓴 네 칸에서 낱말을 보고 찾아본 것. AI가 아니라 규칙이라 맞지 않을 수 있습니다. 점수는 없습니다.
const NUM_RX = /\d|(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s?(배|명|건|개|곳|번|달|시간|주|가지)|절반/;
const VAGUE_RX = /(많이|굉장히|매우|정말|열심히|최선|성실|것 같|아마|다양한)/;
const WHEN_RX = /(오늘|내일|이번|다음|까지|부터|\d+\s?(시|일|월|주))/;
function lookAt(frame: FrameId, c: string[]): string[] {
  const has = (i: number) => c[i].trim().length > 1;
  const notes: string[] = [];
  if (!c.some((x) => x.trim())) return notes;
  if (frame === 'P') {
    if (!has(0) || !has(1)) notes.push('생각 쪽: 주장이나 근거 칸이 비어 있어요.');
    if (!has(2)) notes.push('사실 쪽: 증명 칸이 비어 있어요.');
    else if (!NUM_RX.test(c[2])) notes.push('사실 쪽: 증명 칸에 숫자나 센 것이 보이지 않아요. 누구나 확인할 수 있는 말인가요?');
    if (has(2) && VAGUE_RX.test(c[2])) notes.push("사실 쪽: 증명 칸에 '많이, 열심히, ~것 같다' 같은 말이 섞여 있어요.");
  } else if (frame === 'A') {
    if (!has(1) || !has(2)) notes.push('이해 쪽: 이유와 방법이 둘 다 있어야 해요.');
    if (!has(0) || !has(3)) notes.push('행동 쪽: 행동이나 다시 행동 칸이 비어 있어요.');
    else if (!WHEN_RX.test(c[3])) notes.push("행동 쪽: 마지막 칸에 '언제, 무엇부터'가 보이지 않아요.");
  } else {
    if (!has(1)) notes.push('손실 쪽: 손실 칸이 비어 있어요.');
    else if (!NUM_RX.test(c[0] + c[1])) notes.push('손실 쪽: 문제 상황과 손실에 센 것이 보이지 않아요. 부풀리지 않았나요?');
    if (!has(3)) notes.push('이익 쪽: 이익 칸이 비어 있어요.');
  }
  return notes;
}

function loadAll(): Record<string, Answer> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export default function Speak() {
  const [frameId, setFrameId] = useState<FrameId>('P');
  const [setId, setSetId] = useState('job');
  const [qid, setQid] = useState(QUESTIONS[0].id);
  const [showEx, setShowEx] = useState(false);
  const [all, setAll] = useState<Record<string, Answer>>({});
  const [cells, setCells] = useState<string[]>(['', '', '', '']);
  const [sides, setSides] = useState<boolean[]>([false, false]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [left, setLeft] = useState(0);
  const [useMic, setUseMic] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [recUrl, setRecUrl] = useState('');
  const [checked, setChecked] = useState(false);
  const [cards, setCards] = useState<ExpCard[]>([]);
  const [cardId, setCardId] = useState('');
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const frame = FRAMES.find((f) => f.id === frameId)!;
  const check = CHECKS[frameId];
  const pool = SETS.find((x) => x.id === setId)!.list;
  const list = useMemo(() => pool.filter((q) => q.frame === frameId), [pool, frameId]);
  const q = QUESTIONS.find((x) => x.id === qid)!;

  useEffect(() => {
    setAll(loadAll());
    // 질문 카드의 QR로 오면(/speak?q=M-07) 그 질문을 바로 엽니다
    const want = new URLSearchParams(window.location.search).get('q');
    const hit = want && QUESTIONS.find((x) => x.id === want);
    if (hit) {
      setSetId(SETS.find((st) => st.list.includes(hit))!.id);
      setFrameId(hit.frame);
      setQid(hit.id);
    }
    // 경험카드에서 오면(/speak?card=…&code=P) 그 카드를 골라 둡니다
    const list = loadCards();
    setCards(list);
    const p = new URLSearchParams(window.location.search);
    const card = list.find((c) => c.id === p.get('card'));
    if (card) {
      setCardId(card.id);
      const code = p.get('code');
      if (!hit && (code === 'P' || code === 'A' || code === 'C')) {
        setFrameId(code);
        setQid(QUESTIONS.find((x) => x.frame === code)!.id);
      }
    }
  }, []);

  // 질문이 바뀌면 그 질문의 지난 답안을 불러옵니다
  useEffect(() => {
    const a = loadAll()[qid];
    setCells(a ? a.cells : ['', '', '', '']);
    setSides(a ? a.sides : [false, false]);
    setChecked(false);
    setShowEx(false);
    stopAll();
    setPhase('idle');
    setRecUrl('');
  }, [qid]);

  function save(next: Partial<Answer>) {
    const prev = all[qid] ?? { qid, frame: frameId, cells, sides, times: 0, updatedAt: '' };
    const a: Answer = { ...prev, cells, sides, ...next, updatedAt: new Date().toISOString() };
    const map = { ...all, [qid]: a };
    setAll(map);
    try {
      localStorage.setItem(KEY, JSON.stringify(map));
    } catch {
      /* 저장이 막힌 브라우저에서는 그냥 넘어갑니다 */
    }
  }
  function pickFrame(id: FrameId) {
    setFrameId(id);
    setQid(pool.find((x) => x.frame === id)!.id);
  }
  function pickSet(id: string) {
    setSetId(id);
    setQid(SETS.find((x) => x.id === id)!.list.find((x) => x.frame === frameId)!.id);
  }
  // 고른 경험카드의 글을 지금 코드의 네 칸에 넣습니다. 이미 쓴 칸은 건드리지 않습니다.
  function fillFromCard() {
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;
    const from = toCells(card, frameId);
    const next = cells.map((c, i) => (c.trim() ? c : from[i]));
    setCells(next);
    save({ cells: next });
  }
  function write(i: number, text: string) {
    const next = cells.slice();
    next[i] = text;
    setCells(next);
  }

  // ── 시계와 녹음 ──
  function stopAll() {
    try {
      if (rec.current && rec.current.state !== 'inactive') rec.current.stop();
    } catch {}
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }
  async function start() {
    setRecUrl('');
    setChecked(false);
    setMicNote('');
    if (useMic) {
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        stream.current = null;
        setMicNote('마이크를 쓸 수 없어 녹음 없이 시계만 돌립니다.');
      }
    }
    setLeft(data.prepSeconds);
    setPhase('prep');
  }
  function beginTalk() {
    if (stream.current && typeof MediaRecorder !== 'undefined') {
      try {
        chunks.current = [];
        const r = new MediaRecorder(stream.current);
        r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
        r.onstop = () => setRecUrl(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType })));
        r.start();
        rec.current = r;
      } catch {
        setMicNote('이 브라우저에서는 녹음이 되지 않아 시계만 돌립니다.');
      }
    }
    setLeft(data.talkSeconds);
    setPhase('talk');
  }
  function finish() {
    stopAll();
    setPhase('done');
    save({ times: (all[qid]?.times ?? 0) + 1 });
    addLog('speak', q.text, frame.name);
  }
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'talk') return;
    if (left <= 0) {
      if (phase === 'prep') beginTalk();
      else finish();
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left]);
  useEffect(() => () => stopAll(), []);

  const total = phase === 'prep' ? data.prepSeconds : data.talkSeconds;
  const both = sides[0] && sides[1];
  const empties = check.sides.filter((_, i) => !sides[i]).map((x) => x.name);
  const script = cells.filter((c) => c.trim()).join(' ');

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <h2>질문 고르기</h2>
        <div className={s.sets} role="group" aria-label="질문 묶음 고르기">
          {SETS.map((x) => (
            <button key={x.id} type="button" className={s.set} aria-pressed={setId === x.id} onClick={() => pickSet(x.id)}>{x.name}</button>
          ))}
        </div>
        <div className={s.frames} role="group" aria-label="코드 고르기">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" className={s.frame} aria-pressed={frameId === f.id} onClick={() => pickFrame(f.id)}>
              <b>
                <span className="code">{f.code.map((n, i) => <span key={i} className={`n n${n}`}>{n}</span>)}</span>
                {f.name}
              </b>
              <small>{f.cells.map((c) => c.name).join(' · ')}</small>
              <span>{f.when}</span>
            </button>
          ))}
        </div>
        <label className={s.qpick}>
          <span>질문</span>
          <select value={qid} onChange={(e) => setQid(e.target.value)}>
            {list.map((x, i) => (
              <option key={x.id} value={x.id}>
                {ORD[i]} · {x.area ? `[${AREAS[x.area]}] ` : ''}{x.text}
                {all[x.id]?.times ? ` (${all[x.id].times}번 말함)` : ''}
              </option>
            ))}
          </select>
        </label>
        <p className={s.q}>{q.text}</p>
        <p className={s.soft}>
          {q.hint ? `떠올릴 것: ${q.hint} · ` : ''}{q.who ? `듣는 사람: ${q.who} · ` : ''}듣는 사람의 속마음: &ldquo;{frame.heart}&rdquo;
        </p>
        {q.trap && <p className={s.soft}>이런 말은 피해요: &ldquo;{q.trap}&rdquo; {q.trapWhy}</p>}
      </section>

      <section className={s.panel}>
        <h2>네 칸 짜기</h2>
        <p className={s.soft}>칸마다 한 문장. 네 문장이면 30초쯤입니다. 짜지 않고 바로 말해도 됩니다.</p>
        {cards.length > 0 ? (
          <p className={s.soft}>
            <label>
              경험카드에서 꺼내기{' '}
              <select value={cardId} onChange={(e) => setCardId(e.target.value)}>
                <option value="">고르기</option>
                {cards.map((c) => (
                  <option key={c.id} value={c.id}>{c.title || '제목 없음'}</option>
                ))}
              </select>
            </label>{' '}
            {cardId && <button type="button" className={s.quiet} onClick={fillFromCard}>빈 칸에 넣기</button>}{' '}
            {cardId && <span>카드의 글 그대로 들어갑니다. 말하듯이 고쳐 쓰세요.</span>}
          </p>
        ) : (
          <p className={s.soft}><a href="/expcard">경험카드</a>를 써 두면 여기서 꺼내 쓸 수 있습니다.</p>
        )}
        <div className={s.cells}>
          {frame.cells.map((c, i) => (
            <label key={i} className={`${s.cell} ${s[`c${c.no}`]}`}>
              <span className={s.k}>
                <span className={`n n${c.no}`}>{c.no}</span> {c.name} <em>{c.q}</em>
              </span>
              <textarea rows={2} value={cells[i]} placeholder={c.lead} onChange={(e) => write(i, e.target.value)} onBlur={() => save({})} />
              <small>넣지 않는 것: {c.avoid}</small>
            </label>
          ))}
        </div>
        {script && <p className={s.soft}>지금 {script.length}자 (네 문장, 150자쯤이 30초입니다)</p>}
      </section>

      <section className={s.panel}>
        <h2>30초로 말하기</h2>
        {phase === 'idle' || phase === 'done' ? (
          <>
            <label className={s.mic}>
              <input type="checkbox" checked={useMic} onChange={(e) => setUseMic(e.target.checked)} />
              <span>녹음해서 다시 듣기 (어디에도 보내지 않고, 화면을 닫으면 사라져요)</span>
            </label>
            <button type="button" onClick={start}>{phase === 'done' ? '한 번 더 말하기' : `준비 ${data.prepSeconds}초 뒤 시작`}</button>
          </>
        ) : (
          <div className={s.clock} aria-live="polite">
            <p className={s.phase}>{phase === 'prep' ? '준비' : '말하기'} <b>{left}</b></p>
            <div className={s.bar}><i style={{ width: `${(left / total) * 100}%` }} className={phase === 'talk' ? s.talk : ''} /></div>
            <button type="button" className={s.quiet} onClick={phase === 'prep' ? beginTalk : finish}>{phase === 'prep' ? '바로 말하기' : '다 말했어요'}</button>
          </div>
        )}
        {micNote && <p className={s.soft}>{micNote}</p>}
        {phase === 'done' && (
          <div className={s.after}>
            <p><b>30초가 지났습니다.</b> {recUrl ? '녹음을 한 번 들어 보세요.' : '방금 한 말을 떠올려 보세요.'}</p>
            {recUrl && <audio controls src={recUrl} />}
          </div>
        )}
      </section>

      {phase === 'done' && (
        <section className={s.panel}>
          <h2>균형체크 · {check.name}</h2>
          <p className={s.soft}>먼저 방금 한 말을 두 쪽으로 가르고, 그다음 둘 다 있는지 봅니다. 있었던 쪽에 표시하세요. 두 쪽이 함께 있어야 말이 섭니다. 점수는 없습니다.</p>
          <div className={s.sides}>
            {check.sides.map((side, i) => (
              <label key={i}>
                <input type="checkbox" checked={sides[i]} onChange={(e) => { const n = sides.slice(); n[i] = e.target.checked; setSides(n); setChecked(false); }} />
                <span><b>{side.name}</b> · {side.what}</span>
              </label>
            ))}
          </div>
          {lookAt(frameId, cells).length > 0 && (
            <ul className={s.look}>
              {lookAt(frameId, cells).map((n) => <li key={n}>{n}</li>)}
              <li className={s.lookNote}>위는 내가 쓴 네 칸의 낱말을 보고 찾은 것입니다. 규칙이라 맞지 않을 수 있고, 표시는 내가 정합니다.</li>
            </ul>
          )}
          <button type="button" onClick={() => { setChecked(true); save({}); addLog('check', q.text, `${check.name}: ${sides[0] && sides[1] ? '있다' : '비어 있다'}`); }}>살펴보기</button>
          {checked && (
            <p className={`${s.result} ${both ? s.has : s.none}`} aria-live="polite">
              {both ? (
                <><b>있다.</b> 두 쪽이 다 있습니다.</>
              ) : (
                <><b>비어 있다.</b> {empties.join('과 ')} 쪽이 비었습니다. 삼장법사가 묻습니다. &ldquo;{check.ask}&rdquo;</>
              )}
            </p>
          )}
        </section>
      )}

      {phase === 'done' && q.example && (
        <section className={s.panel}>
          <h2>예시 답 견주어 보기</h2>
          <p className={s.soft}>내 말을 먼저 한 뒤에 봅니다. 예시의 인물과 숫자는 연습을 위해 지은 것입니다.</p>
          <button type="button" className={s.quiet} aria-expanded={showEx} onClick={() => setShowEx(!showEx)}>{showEx ? '예시 답 닫기' : '예시 답 열기'}</button>
          {showEx && (
            <ol className={s.example}>
              {q.example.map((line, i) => (
                <li key={i}><span className={`n n${frame.cells[i].no}`}>{frame.cells[i].no}</span> <b>{frame.cells[i].name}</b> {line}</li>
              ))}
            </ol>
          )}
        </section>
      )}

      {phase === 'done' && (
        <section className={s.panel}>
          <h2>꼬리질문 다섯 가지</h2>
          <p className={s.soft}>이 가운데 하나를 스스로에게 묻고 한 번 더 말해 보세요.</p>
          <ul className={s.follow}>
            {data.followups.map((f) => (
              <li key={f.q}><b>{f.q}</b> <span>{f.empty}을(를) 묻는 말 · {f.how}</span></li>
            ))}
          </ul>
        </section>
      )}

      <p className={s.soft}>답안과 말한 횟수는 이 기기의 브라우저에만 남습니다. 질문의 상황은 연습을 위해 지은 것입니다.</p>
    </div>
  );
}
