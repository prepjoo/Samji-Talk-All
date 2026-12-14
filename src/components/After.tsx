'use client';

import { useEffect, useState } from 'react';
import { addLog } from '../lib/log';
import s from './study.module.css';

// 따져보기: AI의 답이나 받은 글을 쪼개 따져 보고 내 말로 다시 씁니다.
// AI를 부르지 않습니다. 붙여 넣은 글은 저장하지 않고, 내 말로 다시 쓴 문장만 이 기기에 남깁니다.
// 이 방법은 참과 거짓을 가려 주지 않습니다. 어디가 의심스러운지와 무엇을 확인할지를 알려 줍니다.

const ROLES = [{ id: 'p', no: 1, name: '주장' }, { id: 'r', no: 2, name: '근거' }, { id: 'e', no: 3, name: '증명' }, { id: 'x', no: 0, name: '어느 것도 아님' }];
const LENSES = ['진짜야? 누가 어디서 말했어?', '전부야?', '다른 경우에도 그래?', '부풀렸나?', '무엇의 몇 퍼센트야?', '누가 왜 썼어?'];
const VERDICTS = ['믿어도 된다', '더 알아봐야 한다', '믿기 어렵다'];
const KEY = 'samji-all:after';
type Mark = { role: string; lens: string[] };
type Kept = { at: string; verdict: string; where: string; mine: string[] };

const split = (t: string) => t.replace(/\s+/g, ' ').split(/(?<=[.!?。？！])\s+|\n+/).map((x) => x.trim()).filter((x) => x.length > 1).slice(0, 30);

export default function After() {
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [cards, setCards] = useState<string[]>([]);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [verdict, setVerdict] = useState('');
  const [where, setWhere] = useState('');
  const [mine, setMine] = useState(['', '', '']);
  const [kept, setKept] = useState<Kept[]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(v)) setKept(v);
    } catch {}
  }, []);

  function cut() {
    const c = split(text);
    if (!c.length) return;
    setCards(c);
    setMarks(c.map(() => ({ role: '', lens: [] })));
    setStep(1);
  }
  const setRole = (i: number, role: string) => setMarks(marks.map((m, k) => (k === i ? { ...m, role } : m)));
  const toggleLens = (i: number, l: string) => setMarks(marks.map((m, k) => (k === i ? { ...m, lens: m.lens.includes(l) ? m.lens.filter((x) => x !== l) : [...m.lens, l] } : m)));
  const has = (id: string) => marks.some((m) => m.role === id);
  const doubts = marks.reduce((a, m) => a + m.lens.length, 0);
  function save() {
    const item = { at: new Date().toISOString(), verdict, where: where.trim(), mine: mine.map((x) => x.trim()) };
    const next = [...kept, item].slice(-50);
    setKept(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    addLog('after', mine[0].trim() || '따져보기', verdict);
    setStep(3);
  }
  function reset() {
    setStep(0); setText(''); setCards([]); setMarks([]); setVerdict(''); setWhere(''); setMine(['', '', '']);
  }

  return (
    <div className={s.root}>
      {step === 0 && (
        <section className={s.panel}>
          <h2>첫째 · 쪼갠다</h2>
          <p>AI의 답, 뉴스, 받은 글을 붙여 넣으면 문장 카드로 나뉩니다.</p>
          <textarea rows={7} value={text} placeholder="따져 볼 글을 여기에 붙여 넣으세요." onChange={(e) => setText(e.target.value)} aria-label="따져 볼 글" />
          <p className={s.soft}>붙여 넣은 글은 저장하지 않고 어디에도 보내지 않습니다. 이름, 연락처 같은 개인정보는 지우고 넣으세요.</p>
          <div className={s.foot}>
            <button type="button" disabled={split(text).length === 0} onClick={cut}>문장으로 쪼개기</button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className={s.panel}>
          <h2>둘째 · 고르고, 돋보기를 댄다</h2>
          <p className={s.soft}>문장마다 주장, 근거, 증명 가운데 무엇인지 고르고, 의심스러운 문장에는 돋보기를 대 보세요. 돋보기는 대지 않아도 됩니다.</p>
          <ol className={s.sents}>
            {cards.map((c, i) => (
              <li key={i}>
                <p>{c}</p>
                <div className={s.tabs} role="group" aria-label={`문장 ${i + 1}의 칸`}>
                  {ROLES.map((r) => (
                    <button key={r.id} type="button" aria-pressed={marks[i].role === r.id} onClick={() => setRole(i, r.id)}>
                      {r.no > 0 && <span className={`n n${r.no}`}>{r.no}</span>} {r.name}
                    </button>
                  ))}
                </div>
                <div className={s.lensrow} role="group" aria-label={`문장 ${i + 1}의 돋보기`}>
                  {LENSES.map((l) => (
                    <button key={l} type="button" aria-pressed={marks[i].lens.includes(l)} onClick={() => toggleLens(i, l)}>{l}</button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <div className={s.foot}>
            <button type="button" className={s.quiet} onClick={() => setStep(0)}>앞으로</button>
            <button type="button" disabled={marks.some((m) => !m.role)} onClick={() => setStep(2)}>다 골랐어요</button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className={s.panel}>
          <h2>셋째 · 정하고, 확인하러 간다</h2>
          <p className={s.answer}>
            이 글에는 {(['p', 'r', 'e'] as const).map((id) => `${ROLES.find((r) => r.id === id)!.name} ${has(id) ? '있음' : '없음'}`).join(' · ')}. 돋보기를 댄 곳은 {doubts}군데입니다.
            {!has('e') && ' 증명이 없으면 주장을 누구도 확인할 수 없습니다.'}
          </p>
          <p><b>이 글을 어떻게 볼까요?</b></p>
          <div className={s.tabs} role="group" aria-label="내 판단">
            {VERDICTS.map((v) => <button key={v} type="button" aria-pressed={verdict === v} onClick={() => setVerdict(v)}>{v}</button>)}
          </div>
          <label className={s.field}>
            <span><b>어디서 확인할까요?</b> <em>한 줄. 예: 그 기관의 누리집에서 발표 자료 찾기</em></span>
            <input type="text" value={where} onChange={(e) => setWhere(e.target.value)} />
          </label>
          <p><b>내 말로 다시 쓰기</b></p>
          {[{ no: 1, name: '주장', hint: '이 글을 읽고 내가 하려는 말' }, { no: 2, name: '근거', hint: '왜 그렇게 보는지' }, { no: 3, name: '증명', hint: '내가 확인했거나 확인할 사실' }].map((c, i) => (
            <label key={i} className={s.field}>
              <span><span className={`n n${c.no}`}>{c.no}</span> <b>{c.name}</b> <em>{c.hint}</em></span>
              <textarea rows={2} value={mine[i]} onChange={(e) => setMine(mine.map((x, k) => (k === i ? e.target.value : x)))} />
            </label>
          ))}
          <p className={s.soft}>이 방법은 참과 거짓을 가려 주지 않습니다. 어디가 의심스러운지와 무엇을 확인할지를 알려 줍니다.</p>
          <div className={s.foot}>
            <button type="button" className={s.quiet} onClick={() => setStep(1)}>앞으로</button>
            <button type="button" disabled={!verdict || !mine[0].trim()} onClick={save}>내 말 남기기</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className={s.panel}>
          <h2>남겼습니다</h2>
          <p>내 말로 다시 쓴 문장과 판단만 이 기기에 남겼습니다. 붙여 넣은 글은 남기지 않았습니다.</p>
          <div className={s.foot}>
            <button type="button" onClick={reset}>다른 글 따져 보기</button>
          </div>
        </section>
      )}

      {kept.length > 0 && (step === 0 || step === 3) && (
        <section className={s.panel}>
          <h2>내가 남긴 말 <small>{kept.length}</small></h2>
          <dl className={s.rows}>
            {kept.slice().reverse().slice(0, 10).map((k, i) => (
              <div key={i}>
                <dt>{k.at.slice(0, 10)} · {k.verdict}{k.where ? <em>확인할 곳: {k.where}</em> : null}</dt>
                <dd>{k.mine.filter(Boolean).join(' ')}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
