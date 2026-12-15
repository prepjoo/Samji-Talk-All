'use client';

import { useState } from 'react';
import { ASK, ASK_WHY, LENS, LEVELS, STUDY, examples, type Level, type StudyId } from '../lib/study';
import s from './study.module.css';

// 연습 모듈. 걸음마다 찾기 → 만들기 → 따져 보기, 수준별 예시, 고쳐 보기. 점수는 없고 맞든 틀리든 까닭을 보여 줍니다.

const Nums = ({ code }: { code: number[] }) => (
  <span className="code">{code.map((n, i) => <span key={i} className={`n n${n}`}>{n}</span>)}</span>
);

export default function Study({ id }: { id: StudyId }) {
  const st = STUDY[id];
  const [level, setLevel] = useState<Level>('기초');
  const [open, setOpen] = useState(0);
  const all = examples(id).filter((x) => x.level === level);
  const [exIdx, setExIdx] = useState(0);
  const ex = all[exIdx % all.length];

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <h2>걸음</h2>
        <p className={s.soft}>한 걸음에 새로 나오는 것은 하나입니다. 걸음을 누르면 찾기, 만들기, 따져 보기가 열립니다.</p>
        <ol className={s.mods}>
          {st.modules.map((m, i) => (
            <li key={i} className={open === i ? s.openMod : ''}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(i)}>
                {m.code.length > 0 && <Nums code={m.code} />}{m.code.length > 0 && <small className={s.cellnames}>{(m.labels ?? st.cells.slice(0, m.code.length)).join(' · ')}</small>} <b>{m.goal}</b>
              </button>
              {open === i && (
                <dl>
                  {m.labels && <div><dt>칸</dt><dd>{m.labels.join(' · ')}</dd></div>}
                  <div><dt>찾기</dt><dd>{m.find}{m.findLink && <> <a href={m.findLink}>해 보기</a></>}</dd></div>
                  <div><dt>만들기</dt><dd>{m.make}{m.makeLink && <> <a href={m.makeLink}>해 보기</a></>}</dd></div>
                  <div><dt>따져 보기</dt><dd>{m.check}</dd></div>
                </dl>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className={s.panel}>
        <h2>수준별 예시</h2>
        <div className={s.tabs} role="group" aria-label="수준 고르기">
          {LEVELS.map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => { setLevel(l); setExIdx(0); }}>{l}</button>
          ))}
        </div>
        {ex.title && <p className={s.topic}>질문 · {ex.title}</p>}
        <dl className={s.rows}>
          {ex.rows.map((r, i) => (
            <div key={i}>
              <dt><span className={`n n${r.no}`}>{r.no}</span> {r.name}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
          {ex.after && (
            <div className={s.after}>
              <dt><span className="n n3">3</span> 달라진 상황 <em>아이디어부터 말할 때의 맺는 말</em></dt>
              <dd>{ex.after}</dd>
            </div>
          )}
        </dl>
        <div className={s.foot}>
          <button type="button" className={s.quiet} onClick={() => setExIdx(exIdx + 1)}>다른 예시 ({(exIdx % all.length) + 1} / {all.length})</button>
        </div>
      </section>

      {id === 'second' && <AskQuiz />}
      {st.fix && <FixQuiz id={id} />}
      <p className={s.soft}>문장은 모두 연습용으로 지어낸 것입니다.</p>
    </div>
  );
}

// 고쳐 보기: 약한 칸이 어디인지 고릅니다.
function FixQuiz({ id }: { id: StudyId }) {
  const st = STUDY[id];
  const items = st.fix!;
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = items[n];
  return (
    <section className={s.panel}>
      <h2>고쳐 보기</h2>
      <p className={s.soft}>{q.level} · {n + 1} / {items.length}</p>
      <p className={s.weak}>{q.text}</p>
      <p><b>어느 칸이 약할까요?</b></p>
      <div className={s.tabs} role="group" aria-label="약한 칸 고르기">
        {st.fixChoices!.map((c, i) => (
          <button key={i} type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>
            <span className={`n n${st.fixNums![i]}`}>{st.fixNums![i]}</span> {c}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {picked !== null && (
          <p className={s.answer}>
            <b>{picked === q.weak ? '맞아요.' : `아니에요. 약한 칸은 '${st.fixChoices![q.weak]}'이에요.`}</b> 까닭: {q.why}.
          </p>
        )}
      </div>
      <div className={s.foot}>
        <button type="button" className={s.quiet} onClick={() => { setN((n + 1) % items.length); setPicked(null); }}>다음 문장</button>
      </div>
    </section>
  );
}

// 듣고 묻기: 들은 말에 뭐야, 왜, 어떻게 가운데 무엇으로 물을지 고릅니다.
function AskQuiz() {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const q = ASK[n];
  return (
    <section className={s.panel}>
      <h2>듣고 묻기</h2>
      <p className={s.soft}>{q.level} · {n + 1} / {ASK.length}</p>
      <p className={s.weak}>&ldquo;{q.heard}&rdquo;</p>
      <p><b>무엇으로 되물을까요?</b></p>
      <div className={s.tabs} role="group" aria-label="질문 고르기">
        {Object.keys(ASK_WHY).map((c) => (
          <button key={c} type="button" aria-pressed={picked === c} onClick={() => setPicked(c)}>{c}</button>
        ))}
      </div>
      <div aria-live="polite">
        {picked && (
          <p className={s.answer}>
            <b>{picked === q.pick ? '맞아요.' : `여기서는 '${q.pick}'가 먼저예요.`}</b> {ASK_WHY[q.pick]} 이렇게 물을 수 있어요: &ldquo;{q.question}&rdquo;
          </p>
        )}
      </div>
      <div className={s.foot}>
        <button type="button" className={s.quiet} onClick={() => { setN((n + 1) % ASK.length); setPicked(null); }}>다음 말</button>
      </div>
    </section>
  );
}

// 따져 읽기: 돋보기 넷을 연습용 글에 대어 봅니다.
export function Lens() {
  const [k, setK] = useState(1);
  const note = LENS.notes[k];
  return (
    <div className={s.root}>
      <section className={s.panel}>
        <p className={s.soft}>연습용으로 지어낸 글</p>
        <p className={s.weak}>{LENS.passage}</p>
        <p><b>돋보기를 하나 골라 글에 대어 보세요.</b></p>
        <div className={s.tabs} role="group" aria-label="돋보기 고르기">
          {LENS.notes.map((x, i) => (
            <button key={i} type="button" aria-pressed={k === i} onClick={() => setK(i)}>{x.name}</button>
          ))}
        </div>
        <p className={s.answer} aria-live="polite"><b>{note.head}</b> {note.body}</p>
      </section>
      <p className={s.soft}>말을 세울 줄 알면 남의 글도 주장, 근거, 증명으로 나눠 읽을 수 있습니다. 다음에는 <a href="/aicheck">AI 답 뜯어보기</a>에서 문장마다 골라 보세요.</p>
    </div>
  );
}
