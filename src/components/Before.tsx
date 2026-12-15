'use client';

import { useState } from 'react';
import s from './study.module.css';

// AI 쓰기 전에 잠깐!: 한 화면에 질문 하나씩 답하면 AI에게 시킬 말이 네 칸(행동 · 이유 · 방법 · 다시 행동)으로 만들어집니다.
// 이 화면은 AI를 부르지 않습니다. 주장은 내가 쓰고, 만들어진 글은 내가 쓰는 AI 대화창에 붙여 넣습니다.

const WHERE = ['숙제', '발표', '보고', '회의', '면접', '글쓰기'];
const JOBS: { id: string; name: string; ask: (claim: string) => string; shape: string; form: string }[] = [
  { id: 'reason', name: '근거 더 찾기', ask: (c) => `"${c}"라는 내 주장을 받치는 근거를 다섯 개 내 줘.`, shape: "한 문장씩, '왜냐하면'으로 시작하는 정도면 돼.", form: '한 줄에 하나씩 적어 줘. 고르는 것은 내가 할게.' },
  { id: 'proof', name: '증명 찾기', ask: (c) => `"${c}"라는 내 주장을 받칠 수 있는, 확인할 수 있는 사실이나 사례를 세 개 내 줘.`, shape: '누가 봐도 확인할 수 있는 숫자나 일이면 돼.', form: "하나마다 어디서 확인할 수 있는지 적고, 확실하지 않으면 '확인 필요'라고 써 줘. 확인은 내가 할게." },
  { id: 'against', name: '반대 의견 듣기', ask: (c) => `"${c}"라는 내 주장에 반대하는 사람이 할 말을 세 가지 들려줘.`, shape: '실제로 들을 만한 반대면 돼. 억지스러운 것은 빼 줘.', form: '한 줄에 하나씩 적어 줘. 주장을 바꿀지는 내가 정할게.' },
  { id: 'how', name: '방법 찾기', ask: (c) => `"${c}"를 실제로 해 보는 방법을 다섯 개 내 줘.`, shape: '내가 직접 할 수 있는 크기면 돼.', form: '한 줄에 하나씩, 돈이나 시간이 드는지도 적어 줘. 고르는 것은 내가 할게.' },
];

export default function Before() {
  const [step, setStep] = useState(0);
  const [where, setWhere] = useState('');
  const [task, setTask] = useState('');
  const [claim, setClaim] = useState('');
  const [job, setJob] = useState('');
  const [copied, setCopied] = useState(false);

  const j = JOBS.find((x) => x.id === job);
  const c = claim.trim().replace(/[.。]$/, '');
  const cells = j
    ? [
        { no: 1, name: '행동', text: j.ask(c) },
        { no: 2, name: '이유', text: `${where}에서 ${task.trim().replace(/[.。]$/, '')}. 무엇을 말할지는 내가 정했고, 너에게는 재료만 받으려고 해.` },
        { no: 2, name: '방법', text: `${j.shape} ${j.form}` },
        { no: 1, name: '다시 행동', text: '지금은 그 목록만 먼저 줘. 글을 대신 완성하지는 마.' },
      ]
    : [];
  const prompt = cells.map((x) => x.text).join('\n');
  const ok = [!!where, task.trim().length > 1, claim.trim().length > 3, !!job][step];

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  function reset() {
    setStep(0); setWhere(''); setTask(''); setClaim(''); setJob(''); setCopied(false);
  }

  return (
    <div className={s.root}>
      {step < 4 ? (
        <section className={s.panel}>
          <p className={s.soft}>{['첫째', '둘째', '셋째', '넷째'][step]} 질문 · 넷 가운데</p>
          {step === 0 && (
            <>
              <h2>어떤 상황인가요?</h2>
              <div className={s.tabs} role="group" aria-label="상황 고르기">
                {WHERE.map((w) => <button key={w} type="button" aria-pressed={where === w} onClick={() => setWhere(w)}>{w}</button>)}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h2>무엇을 하려고 하나요?</h2>
              <input type="text" value={task} placeholder="예: 우리 동네 문제를 골라 해결 방법을 제안하는 글을 쓰려고 해" onChange={(e) => setTask(e.target.value)} aria-label="하려는 일 한 줄" />
              <p className={s.soft}>한 줄이면 됩니다. &ldquo;~하려고 해&rdquo;로 끝내면 만들어지는 글이 자연스럽습니다.</p>
            </>
          )}
          {step === 2 && (
            <>
              <h2>내 생각은 무엇인가요?</h2>
              <textarea rows={2} value={claim} placeholder="예: 놀이터에 분리수거함을 그림으로 표시해야 한다" onChange={(e) => setClaim(e.target.value)} aria-label="내 주장 한 문장" />
              <p className={s.soft}>주장 한 문장. 이 칸은 AI가 대신하지 않습니다. 아직 모르겠으면 <a href="/ladder/build">한 칸씩 쓰기</a>에서 먼저 세워 보세요.</p>
            </>
          )}
          {step === 3 && (
            <>
              <h2>AI에게 무엇을 맡길까요?</h2>
              <div className={s.tabs} role="group" aria-label="맡길 일 고르기">
                {JOBS.map((x) => <button key={x.id} type="button" aria-pressed={job === x.id} onClick={() => setJob(x.id)}>{x.name}</button>)}
              </div>
              <p className={s.soft}>주장은 맡기지 않습니다. 재료만 맡기고, 고르고 확인하는 것은 내가 합니다.</p>
            </>
          )}
          <div className={s.foot}>
            {step > 0 && <button type="button" className={s.quiet} onClick={() => setStep(step - 1)}>앞으로</button>}
            <button type="button" disabled={!ok} onClick={() => setStep(step + 1)}>{step === 3 ? 'AI에게 시킬 말 만들기' : '다음'}</button>
          </div>
        </section>
      ) : (
        <section className={s.panel}>
          <h2>AI에게 시킬 말</h2>
          <dl className={s.rows}>
            {cells.map((x, i) => (
              <div key={i}>
                <dt><span className={`n n${x.no}`}>{x.no}</span> {x.name}</dt>
                <dd>{x.text}</dd>
              </div>
            ))}
          </dl>
          <div className={s.foot}>
            <button type="button" onClick={copy}>{copied ? '복사했어요' : '복사'}</button>
            <button type="button" className={s.quiet} onClick={() => setStep(3)}>맡길 일 바꾸기</button>
            <button type="button" className={s.quiet} onClick={reset}>처음부터</button>
          </div>
          <p className={s.soft}>쓰고 있는 AI 대화창에 붙여 넣으세요. 답을 받으면 <a href="/aicheck">AI 답 뜯어보기</a>에서 주장, 근거, 증명으로 나눠 봅니다. 이 화면에 쓴 글은 저장하지 않고 어디에도 보내지 않습니다.</p>
        </section>
      )}
    </div>
  );
}
