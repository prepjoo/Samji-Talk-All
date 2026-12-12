'use client';

import { useEffect, useState } from 'react';
import data from '../../content/speak.json';
import { AI_PROMPT, AI_SAMPLE, FIELDS, Q_EXAMPLES, SAMPLES, VIEWS, emptyCard, loadCards, missing, parseCard, saveCards, toCells, type ExpCard, type FrameId } from '../lib/expcard';
import { addLog } from '../lib/log';
import s from './expcard.module.css';

// 경험카드(3단계). 경험 하나를 여섯 칸에 적어 두고, 세 코드의 네 칸으로 꺼내 봅니다.
// 카드는 이 기기의 브라우저에만 남습니다.

const FRAMES = data.frames as { id: FrameId; name: string; code: number[]; when: string; cells: { no: number; name: string }[] }[];
type View = 'raw' | FrameId;

export default function ExpCardApp() {
  const [cards, setCards] = useState<ExpCard[]>([]);
  const [open, setOpen] = useState<ExpCard | null>(null); // 펼쳐 보는 카드(예시 포함)
  const [view, setView] = useState<View>('raw');
  const [draft, setDraft] = useState<ExpCard | null>(null);
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');
  const [pasted, setPasted] = useState('');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [askDel, setAskDel] = useState(false);

  useEffect(() => setCards(loadCards()), []);

  function keep(list: ExpCard[]) {
    setCards(list);
    saveCards(list);
  }
  function startNew() {
    setDraft(emptyCard());
    setMode('manual');
    setPasted('');
    setMsg('');
    setOpen(null);
  }
  function saveDraft() {
    if (!draft) return;
    if (!draft.title.trim() && !FIELDS.some((f) => draft[f.key].trim())) {
      setMsg('제목이나 칸 하나는 적어야 저장할 수 있어요.');
      return;
    }
    const c = { ...draft, id: draft.id || `k${Date.now()}`, updatedAt: new Date().toISOString() };
    keep(cards.some((x) => x.id === c.id) ? cards.map((x) => (x.id === c.id ? c : x)) : [...cards, c]);
    if (!draft.id) addLog('card', c.title || '제목 없음');
    setDraft(null);
    setOpen(c);
    setView('raw');
    setMsg('');
  }
  function makeFromAi() {
    const { card, found } = parseCard(pasted);
    if (found < 3) {
      setMsg("칸을 찾지 못했어요. '상황:', '문제:'처럼 칸 이름과 쌍점이 있는 글을 붙여 넣어 주세요.");
      return;
    }
    setDraft(card);
    setMode('manual');
    setMsg('');
  }
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(AI_PROMPT);
      setCopied(true);
    } catch {
      setCopied(false);
      setMsg('복사가 막혀 있어요. 부탁 글을 길게 눌러 직접 복사해 주세요.');
    }
  }
  function toggleQ(q: string) {
    if (!draft) return;
    const list = draft.qs.split(',').map((x) => x.trim()).filter(Boolean);
    setDraft({ ...draft, qs: (list.includes(q) ? list.filter((x) => x !== q) : [...list, q]).join(', ') });
  }

  // ── 쓰기와 고치기 ──
  if (draft) {
    const qsel = draft.qs.split(',').map((x) => x.trim()).filter(Boolean);
    return (
      <div className={s.root}>
        <section className={s.panel}>
          <h2>{draft.id ? '경험카드 고치기' : '새 경험카드'}</h2>
          {!draft.id && (
            <div className={s.tabs}>
              <button type="button" aria-pressed={mode === 'manual'} onClick={() => setMode('manual')}>직접 쓰기</button>
              <button type="button" aria-pressed={mode === 'ai'} onClick={() => setMode('ai')}>AI와 한 작업에서 가져오기</button>
            </div>
          )}
          {mode === 'ai' && !draft.id ? (
            <>
              <h3>첫째 · 쓰던 AI 대화창에 이 부탁 글을 붙여 넣습니다</h3>
              <pre className={s.prompt}>{AI_PROMPT}</pre>
              <div className={s.foot}>
                <button type="button" className={s.quiet} onClick={copyPrompt}>{copied ? '복사했어요' : '부탁 글 복사'}</button>
              </div>
              <h3>둘째 · AI의 답을 그대로 붙여 넣습니다</h3>
              <textarea rows={8} value={pasted} placeholder={'[경험카드]\n제목: ...'} onChange={(e) => setPasted(e.target.value)} aria-label="AI의 답 붙여 넣기" />
              <p className={s.soft}>붙여 넣은 글은 이 기기 안에서 칸으로 나눌 뿐, 어디에도 보내지 않습니다.</p>
              {msg && <p className={s.warn}>{msg}</p>}
              <div className={s.foot}>
                <button type="button" onClick={makeFromAi}>셋째 · 카드 만들기</button>
                <button type="button" className={s.quiet} onClick={() => setPasted(AI_SAMPLE)}>예시 답 넣어 보기</button>
                <button type="button" className={s.quiet} onClick={() => setDraft(null)}>그만두기</button>
              </div>
            </>
          ) : (
            <>
              {draft.source === 'ai' && <p className={s.tip}>AI의 답으로 칸을 채웠어요. &lsquo;판단&rsquo;과 &lsquo;행동&rsquo;에는 내가 직접 한 것만 남기세요. 질문하는 사람은 바로 그 부분을 묻습니다.</p>}
              <label className={s.field}>
                <span><b>제목</b></span>
                <input type="text" value={draft.title} placeholder="예: 카페 재고 관리" onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </label>
              {FIELDS.map((f) => (
                <label key={f.key} className={s.field}>
                  <span><b>{f.name}</b> <em>{f.put}</em></span>
                  <textarea rows={2} value={draft[f.key]} placeholder={f.ph} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
                </label>
              ))}
              <label className={s.field}>
                <span><b>답할 질문</b> <em>이 경험으로 답할 수 있는 질문 두세 개</em></span>
                <input type="text" value={draft.qs} placeholder="아래에서 고르거나 직접 쓰기" onChange={(e) => setDraft({ ...draft, qs: e.target.value })} />
              </label>
              <div className={s.chips}>
                {Q_EXAMPLES.map((q) => (
                  <button key={q} type="button" aria-pressed={qsel.includes(q)} onClick={() => toggleQ(q)}>{q}</button>
                ))}
              </div>
              {draft.source === 'ai' && (
                <>
                  <label className={s.field}>
                    <span><b>AI가 한 일</b></span>
                    <textarea rows={2} value={draft.ai ?? ''} onChange={(e) => setDraft({ ...draft, ai: e.target.value })} />
                  </label>
                  <label className={s.field}>
                    <span><b>확인 필요</b></span>
                    <textarea rows={2} value={draft.check ?? ''} onChange={(e) => setDraft({ ...draft, check: e.target.value })} />
                  </label>
                </>
              )}
              {msg && <p className={s.warn}>{msg}</p>}
              <div className={s.foot}>
                <button type="button" onClick={saveDraft}>카드 저장</button>
                <button type="button" className={s.quiet} onClick={() => { setDraft(null); setMsg(''); }}>그만두기</button>
              </div>
            </>
          )}
        </section>
      </div>
    );
  }

  // ── 카드 한 장 펼쳐 보기 ──
  if (open) {
    const isSample = !open.id;
    const frame = view === 'raw' ? null : FRAMES.find((f) => f.id === view)!;
    const vals = view === 'raw' ? [] : toCells(open, view);
    return (
      <div className={s.root}>
        <section className={s.panel}>
          <p className={s.soft}>{isSample ? '예시 카드 (인물과 숫자는 지은 것입니다)' : open.source === 'ai' ? 'AI와 한 작업에서 가져온 카드' : '내 카드'}</p>
          <h2>{open.title || '제목 없음'}</h2>
          {open.qs && <p className={s.soft}>답할 질문: {open.qs}</p>}
          <div className={s.tabs}>
            <button type="button" aria-pressed={view === 'raw'} onClick={() => setView('raw')}>여섯 칸</button>
            {FRAMES.map((f) => (
              <button key={f.id} type="button" aria-pressed={view === f.id} onClick={() => setView(f.id)}>{f.name}으로 꺼내기</button>
            ))}
          </div>
          {view === 'raw' ? (
            <dl className={s.cells}>
              {FIELDS.map((f) => (
                <div key={f.key} className={open[f.key] ? '' : s.blank}>
                  <dt>{f.name}</dt>
                  <dd>{open[f.key] || '비어 있어요. 고치기에서 채워 주세요.'}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <p className={s.soft}>{frame!.when}</p>
              <dl className={s.cells}>
                {frame!.cells.map((c, i) => (
                  <div key={i} className={vals[i] ? '' : s.blank}>
                    <dt><span className={`n n${c.no}`}>{c.no}</span> {c.name} <em>{VIEWS[view][i].note}</em></dt>
                    <dd>{vals[i] || (VIEWS[view][i].from.length ? '카드의 그 칸이 비어 있어요.' : '말할 때 직접 채웁니다.')}</dd>
                  </div>
                ))}
              </dl>
              <p className={s.soft}>카드에 적은 글 그대로입니다. 30초 말하기에서 말하듯이 고쳐 쓰세요.</p>
            </>
          )}
          {open.ai && <p className={s.tip}><b>AI가 한 일:</b> {open.ai}{open.check ? <><br /><b>확인 필요:</b> {open.check}</> : null}</p>}
          <div className={s.foot}>
            {isSample ? (
              <button type="button" onClick={() => { const c = { ...open, id: `k${Date.now()}`, source: 'sample' as const }; keep([...cards, c]); setOpen(c); }}>내 카드로 가져와 고쳐 쓰기</button>
            ) : (
              <>
                <a className={s.link} href={`/speak?card=${open.id}${view !== 'raw' ? `&code=${view}` : ''}`}>이 카드로 30초 말하기</a>
                <button type="button" className={s.quiet} onClick={() => { setDraft(open); setMode('manual'); }}>고치기</button>
                <button type="button" className={s.quiet} onClick={() => setAskDel(true)}>지우기</button>
              </>
            )}
            <button type="button" className={s.quiet} onClick={() => { setOpen(null); setAskDel(false); }}>목록으로</button>
          </div>
          {askDel && (
            <p className={s.warn}>
              이 카드를 지울까요? 지우면 되돌릴 수 없어요.{' '}
              <button type="button" onClick={() => { keep(cards.filter((x) => x.id !== open.id)); setOpen(null); setAskDel(false); }}>지우기</button>{' '}
              <button type="button" className={s.quiet} onClick={() => setAskDel(false)}>그대로 두기</button>
            </p>
          )}
        </section>
      </div>
    );
  }

  // ── 목록 ──
  return (
    <div className={s.root}>
      <section className={s.panel}>
        <h2>내 카드 {cards.length > 0 && <small>{cards.length}장</small>}</h2>
        {cards.length === 0 ? (
          <p className={s.soft}>아직 내 카드가 없어요. 아래 예시를 열어 보거나 바로 만들어 보세요.</p>
        ) : (
          <ul className={s.list}>
            {cards.slice().reverse().map((c) => {
              const miss = missing(c).length;
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => { setOpen(c); setView('raw'); }}>
                    <b>{c.title || '제목 없음'}</b>
                    <span>{c.res || c.sit}</span>
                    {miss > 0 && <em>{miss}칸 비어 있음</em>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className={s.foot}>
          <button type="button" onClick={startNew}>새 경험카드 만들기</button>
        </div>
        <p className={s.soft}>카드는 이 기기의 이 브라우저에만 남습니다. 학교 이름, 실명, 연락처는 적지 마세요.</p>
      </section>
      <section className={s.panel}>
        <h2>예시 카드</h2>
        <p className={s.soft}>인물과 숫자는 지은 것입니다.</p>
        <ul className={s.list}>
          {SAMPLES.map((c, i) => (
            <li key={i}>
              <button type="button" onClick={() => { setOpen({ ...c, id: '' }); setView('raw'); }}>
                <b>{c.title}</b>
                <span>{c.res}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
