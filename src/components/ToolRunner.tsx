'use client';

import { useEffect, useRef, useState } from 'react';
import type { AiTool } from '../../content/ai-tools';

type Msg = { role: 'user' | 'assistant'; content: string };
type View = Pick<AiTool, 'id' | 'name' | 'what' | 'audience' | 'kind' | 'fields' | 'opener' | 'notice'>;

const PASS_KEY = 'samji-all:pass';

function readPass() {
  try {
    return localStorage.getItem(PASS_KEY) || '';
  } catch {
    return '';
  }
}

export default function ToolRunner({ tool }: { tool: View }) {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<Msg[]>(tool.opener ? [{ role: 'assistant', content: tool.opener }] : []);
  const [draft, setDraft] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needPass, setNeedPass] = useState(false);
  const [pass, setPass] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => setPass(readPass()), []);
  useEffect(() => endRef.current?.scrollIntoView({ block: 'nearest' }), [messages, result]);

  async function send(payload: object): Promise<string | null> {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ tool: tool.id, passcode: pass, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) setNeedPass(true);
      if (!res.ok) {
        setError(data.error || '문제가 생겼습니다. 다시 해 주세요.');
        return null;
      }
      setNeedPass(false);
      try {
        if (pass) localStorage.setItem(PASS_KEY, pass);
      } catch {}
      return data.text as string;
    } catch {
      setError('연결이 끊겼습니다. 다시 해 주세요.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function runOnce(e: React.FormEvent) {
    e.preventDefault();
    const text = await send({ fields });
    if (text) setResult(text);
  }

  async function say(e: React.FormEvent) {
    e.preventDefault();
    const mine = draft.trim();
    if (!mine || busy) return;
    const next: Msg[] = [...messages, { role: 'user', content: mine }];
    setMessages(next);
    setDraft('');
    const text = await send({ messages: next });
    if (text) setMessages([...next, { role: 'assistant', content: text }]);
  }

  const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});

  return (
    <div className="runner">
      <p className={`who ${tool.audience}`}>
        {tool.audience === 'learn' ? '배우는 사람용 · AI는 묻기만 합니다' : '어른·선생님용 · AI가 초안을 씁니다'}
      </p>
      <h1>{tool.name}</h1>
      <p className="lead">{tool.what}</p>
      {tool.notice && <p className="notice">{tool.notice}</p>}

      {tool.kind === 'once' ? (
        <form onSubmit={runOnce} className="form">
          {(tool.fields || []).map((f) => f.options ? (
            // 고르는 칸은 단추라서 label로 감싸지 않습니다(감싸면 단추 이름이 모두 칸 이름으로 읽힙니다)
            <div key={f.id} className="optfield">
              <span>{f.label}</span>
              <span className="opts" role="group" aria-label={f.label}>
                {f.options.map((o) => (
                  <button key={o} type="button" aria-pressed={fields[f.id] === o} onClick={() => setFields({ ...fields, [f.id]: o })}>{o}</button>
                ))}
              </span>
            </div>
          ) : (
            <label key={f.id}>
              <span>
                {f.label}
                {f.optional && <em> (비워도 됩니다)</em>}
              </span>
              {f.long ? (
                <textarea rows={6} value={fields[f.id] || ''} placeholder={f.hint} onChange={(e) => setFields({ ...fields, [f.id]: e.target.value })} />
              ) : (
                <input value={fields[f.id] || ''} placeholder={f.hint} onChange={(e) => setFields({ ...fields, [f.id]: e.target.value })} />
              )}
            </label>
          ))}
          <button disabled={busy}>{busy ? 'AI가 쓰는 중…' : '보내기'}</button>
        </form>
      ) : (
        <>
          <div className="chat" aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={m.role}>{m.content}</p>
            ))}
            {busy && <p className="assistant wait">…</p>}
          </div>
          <form onSubmit={say} className="say">
            <textarea rows={2} value={draft} placeholder="여기에 답을 적으세요" onChange={(e) => setDraft(e.target.value)} />
            <button disabled={busy || !draft.trim()}>보내기</button>
          </form>
          {messages.length > 2 && (
            <button className="quiet" onClick={() => copy(messages.map((m) => `${m.role === 'user' ? '나' : 'AI'}: ${m.content}`).join('\n\n'))}>
              대화 복사하기
            </button>
          )}
        </>
      )}

      {needPass && (
        <label className="pass">
          <span>열쇠말</span>
          <input value={pass} onChange={(e) => setPass(e.target.value)} placeholder="관리자에게 받은 열쇠말" />
        </label>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      {result && (
        <section className="result">
          <div className="resulthead">
            <h2>AI의 초안</h2>
            <button className="quiet" onClick={() => copy(result)}>복사하기</button>
          </div>
          <pre>{result}</pre>
          <p className="notice">〔확인 필요〕라고 적힌 곳은 AI가 모르는 곳입니다. 사실을 확인해서 직접 채우세요.</p>
        </section>
      )}
      <div ref={endRef} />
    </div>
  );
}
