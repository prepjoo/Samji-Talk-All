'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import data from '../../content/speak.json';
import s from './speak.module.css';

// 30초 말하기(3단계). 질문 고르기 → 네 칸 짜기 → 준비 10초 → 말하기 30초 → 다시 듣기 → 균형체크 → 꼬리질문.
// 녹음은 이 화면 안에만 있고 어디에도 보내지 않습니다. 화면을 닫으면 사라집니다. 답안은 이 기기의 브라우저에 남습니다.

type FrameId = 'P' | 'A' | 'C';
type Phase = 'idle' | 'prep' | 'talk' | 'done';
type Answer = { qid: string; frame: FrameId; cells: string[]; sides: boolean[]; times: number; updatedAt: string };

const KEY = 'samji-all:speak-answers';
const FRAMES = data.frames as { id: FrameId; name: string; code: number[]; when: string; heart: string; cells: { no: number; name: string; q: string; lead: string; avoid: string }[] }[];
const CHECKS = data.checks as Record<FrameId, { name: string; sides: { name: string; what: string }[]; ask: string }>;
const QUESTIONS = data.questions as { id: string; frame: FrameId; text: string; hint: string }[];

function loadAll(): Record<string, Answer> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export default function Speak() {
  const [frameId, setFrameId] = useState<FrameId>('P');
  const [qid, setQid] = useState(QUESTIONS[0].id);
  const [all, setAll] = useState<Record<string, Answer>>({});
  const [cells, setCells] = useState<string[]>(['', '', '', '']);
  const [sides, setSides] = useState<boolean[]>([false, false]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [left, setLeft] = useState(0);
  const [useMic, setUseMic] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [recUrl, setRecUrl] = useState('');
  const [checked, setChecked] = useState(false);
  const stream = useRef<MediaStream | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  const frame = FRAMES.find((f) => f.id === frameId)!;
  const check = CHECKS[frameId];
  const list = useMemo(() => QUESTIONS.filter((q) => q.frame === frameId), [frameId]);
  const q = QUESTIONS.find((x) => x.id === qid)!;

  useEffect(() => setAll(loadAll()), []);

  // 질문이 바뀌면 그 질문의 지난 답안을 불러옵니다
  useEffect(() => {
    const a = loadAll()[qid];
    setCells(a ? a.cells : ['', '', '', '']);
    setSides(a ? a.sides : [false, false]);
    setChecked(false);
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
    setQid(QUESTIONS.find((x) => x.frame === id)!.id);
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
        <div className={s.frames} role="group" aria-label="코드 고르기">
          {FRAMES.map((f) => (
            <button key={f.id} type="button" className={s.frame} aria-pressed={frameId === f.id} onClick={() => pickFrame(f.id)}>
              <b>
                <span className="code">{f.code.map((n, i) => <span key={i} className={`n n${n}`}>{n}</span>)}</span>
                {f.name}
              </b>
              <span>{f.when}</span>
            </button>
          ))}
        </div>
        <label className={s.qpick}>
          <span>질문</span>
          <select value={qid} onChange={(e) => setQid(e.target.value)}>
            {list.map((x, i) => (
              <option key={x.id} value={x.id}>
                {['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째'][i]} · {x.text}
                {all[x.id]?.times ? ` (${all[x.id].times}번 말함)` : ''}
              </option>
            ))}
          </select>
        </label>
        <p className={s.q}>{q.text}</p>
        <p className={s.soft}>떠올릴 것: {q.hint} · 듣는 사람의 속마음: &ldquo;{frame.heart}&rdquo;</p>
      </section>

      <section className={s.panel}>
        <h2>네 칸 짜기</h2>
        <p className={s.soft}>칸마다 한 문장. 네 문장이면 30초쯤입니다. 짜지 않고 바로 말해도 됩니다.</p>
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
          <p className={s.soft}>두 쪽이 함께 있어야 말이 섭니다. 방금 한 말에 있었던 쪽에 표시하세요. 점수는 없습니다.</p>
          <div className={s.sides}>
            {check.sides.map((side, i) => (
              <label key={i}>
                <input type="checkbox" checked={sides[i]} onChange={(e) => { const n = sides.slice(); n[i] = e.target.checked; setSides(n); setChecked(false); }} />
                <span><b>{side.name}</b> · {side.what}</span>
              </label>
            ))}
          </div>
          <button type="button" onClick={() => { setChecked(true); save({}); }}>살펴보기</button>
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
