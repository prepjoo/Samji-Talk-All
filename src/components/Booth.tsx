'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { BOOTH_QS, CHECKS, FRAMES, addStat, decodeResult, drawResult, encodeResult, frameOf, loadStats, statsCsv, type BoothQ, type FrameId, type Result } from '../lib/booth';
import s from './booth.module.css';

// 박람회 모드(부스 태블릿). 누구인지 → 질문 번호 → 코드 고르기 → 30초 → 균형체크 → 결과 QR.
// 60초 동안 손대지 않으면 처음으로 돌아갑니다. 이름, 연락처, 목소리, 답 문장은 받지도 저장하지도 않습니다.

type Step = 'who' | 'ball' | 'code' | 'talk' | 'check' | 'result' | 'stats';
type Who = 'student' | 'teacher' | 'other';
const IDLE = 60;
const TALK = 30;

// 불교·마음(B) 공은 감수를 마친 뒤에만 보입니다.
const HAS_B = BOOTH_QS.some((x) => x.id.startsWith('B'));

export default function Booth() {
  const [step, setStep] = useState<Step>('who');
  const [who, setWho] = useState<Who>('other');
  const [set, setSet] = useState<'M' | 'B'>('M');
  const [q, setQ] = useState<BoothQ | null>(null);
  const [frame, setFrame] = useState<FrameId>('P');
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [sides, setSides] = useState<[boolean, boolean]>([false, false]);
  const [qr, setQr] = useState('');
  const [again, setAgain] = useState(false);
  const taps = useRef<number[]>([]);
  const idle = useRef(0);
  const stepRef = useRef<Step>('who');
  stepRef.current = step;

  function reset() {
    setStep('who');
    setQ(null);
    setSides([false, false]);
    setRunning(false);
    setQr('');
    setAgain(false);
  }

  // 60초 동안 손대지 않으면 처음으로
  useEffect(() => {
    const touch = () => (idle.current = 0);
    window.addEventListener('pointerdown', touch);
    window.addEventListener('keydown', touch);
    const t = setInterval(() => {
      idle.current += 1;
      if (idle.current >= IDLE) {
        idle.current = 0;
        if (stepRef.current !== 'who' && stepRef.current !== 'stats') reset();
      }
    }, 1000);
    return () => {
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('keydown', touch);
      clearInterval(t);
    };
  }, []);

  // 30초 시계
  useEffect(() => {
    if (!running) return;
    idle.current = 0; // 말하는 동안은 '손대지 않음'으로 치지 않습니다
    if (left <= 0) {
      setRunning(false);
      setStep('check');
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left]);

  function titleTap() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 3000), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      setStep('stats');
    }
  }
  function pickWho(w: Who) {
    setWho(w);
    setStep('ball');
  }
  function pickBall(x: BoothQ) {
    setQ(x);
    setFrame(x.frame);
    setStep('code');
  }
  function startTalk(f: FrameId) {
    setFrame(f);
    setSides([false, false]);
    setLeft(TALK);
    setRunning(true);
    setStep('talk');
  }
  async function finish() {
    if (!q) return;
    const both = sides[0] && sides[1];
    addStat((d) => {
      d.n += 1;
      d[frame] += 1;
      d[who] += 1;
      if (both) d.has += 1;
      if (again) d.again += 1;
    });
    const url = `${window.location.origin}/booth/result?r=${encodeResult({ qid: q.id, frame, sides })}`;
    try {
      setQr(await QRCode.toDataURL(url, { width: 360, margin: 1 }));
    } catch {
      setQr('');
    }
    setStep('result');
  }
  function downloadCsv() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([statsCsv()], { type: 'text/csv' }));
    a.download = '부스통계.csv';
    a.click();
  }

  const f = frameOf(frame);
  const check = CHECKS[frame];
  const list = BOOTH_QS.filter((x) => x.id.startsWith(set));

  return (
    <div className={s.root}>
      {step === 'who' && (
        <section className={s.panel}>
          <h1 className={s.big} onClick={titleTap}>내 말로 증명하다</h1>
          <p className={s.lead}>생각과 글이 사라지는 시대, 내 말로 증명하라! 1,400년 전 삼장법사가 쓰던 삼지작법으로 30초 안에 내 생각을 증명해 보세요.</p>
          <h2>체험하시는 분은 누구인가요?</h2>
          <div className={s.choices}>
            <button type="button" onClick={() => pickWho('student')}><b>학생</b><span>초·중·고·대학생</span></button>
            <button type="button" onClick={() => pickWho('teacher')}><b>선생님</b><span>학교·학원·사찰</span></button>
            <button type="button" onClick={() => pickWho('other')}><b>일반</b><span>그 밖의 모든 분</span></button>
          </div>
          <p className={s.soft}>이름·연락처·목소리와 답 문장은 받지도, 저장하지도 않아요.</p>
        </section>
      )}

      {step === 'ball' && (
        <section className={s.panel}>
          <h2>질문 공 뽑기</h2>
          <p className={s.soft}>뽑은 공의 번호를 누르세요.</p>
          {HAS_B && (
            <div className={s.sets}>
              <button type="button" aria-pressed={set === 'M'} onClick={() => setSet('M')}>M 공</button>
              <button type="button" aria-pressed={set === 'B'} onClick={() => setSet('B')}>B 공 (불교·마음)</button>
            </div>
          )}
          <div className={s.balls}>
            {list.map((x) => (
              <button key={x.id} type="button" onClick={() => pickBall(x)}>{Number(x.id.slice(2))}</button>
            ))}
          </div>
          <button type="button" className={s.quiet} onClick={() => pickBall(list[Math.floor(Math.random() * list.length)])}>번호 없이 아무거나</button>
        </section>
      )}

      {step === 'code' && q && (
        <section className={s.panel}>
          <p className={s.qid}>{q.id} · 듣는 사람: {q.who}</p>
          <p className={s.q}>{q.text}</p>
          <h2>어떤 코드로 답할까요?</h2>
          <div className={s.choices}>
            {FRAMES.map((x) => (
              <button key={x.id} type="button" onClick={() => startTalk(x.id)}>
                <b><span className="code">{x.code.map((n, i) => <span key={i} className={`n n${n}`}>{n}</span>)}</span>{x.name}</b>
                <span>{x.cells.map((c) => c.name).join(' · ')}</span>
                <span>{x.when}</span>
              </button>
            ))}
          </div>
          <p className={s.soft}>고르면 바로 30초가 시작됩니다. 네 칸을 한 문장씩, 30초 안에 말해요.</p>
        </section>
      )}

      {step === 'talk' && q && (
        <section className={s.panel}>
          <p className={s.q}>{q.text}</p>
          <ol className={s.cells}>
            {f.cells.map((c, i) => (
              <li key={i}><span className={`n n${c.no}`}>{c.no}</span> <b>{c.name}</b> <em>{c.lead}</em></li>
            ))}
          </ol>
          <p className={s.clock} aria-live="polite">{left}</p>
          <div className={s.bar}><i style={{ width: `${(left / TALK) * 100}%` }} /></div>
          <button type="button" onClick={() => { setRunning(false); setStep('check'); }}>다 말했어요</button>
        </section>
      )}

      {step === 'check' && q && (
        <section className={s.panel}>
          <h2>균형체크 · {check.name}</h2>
          <p className={s.soft}>먼저 방금 한 말을 두 쪽으로 가르고, 그다음 둘 다 있는지 봅니다. 있었던 쪽에 표시하세요. 점수는 없습니다.</p>
          <div className={s.sides}>
            {check.sides.map((side, i) => (
              <label key={i}>
                <input type="checkbox" checked={sides[i]} onChange={(e) => setSides(i === 0 ? [e.target.checked, sides[1]] : [sides[0], e.target.checked])} />
                <span><b>{side.name}</b> · {side.what}</span>
              </label>
            ))}
          </div>
          {q.frame !== frame && <p className={s.soft}>이 질문에는 {frameOf(q.frame).name}이 더 잘 맞아요. 카드 뒷면의 예시 답을 보세요.</p>}
          <button type="button" onClick={finish}>결과 보기</button>
        </section>
      )}

      {step === 'result' && q && (
        <section className={s.panel}>
          <h1 className={s.big}>내 말로 증명했다!</h1>
          <p className={`${s.result} ${sides[0] && sides[1] ? s.has : s.none}`}>
            <b>{check.name}: {sides[0] && sides[1] ? '있다' : '비어 있다'}</b>
            <span>
              {sides[0] && sides[1]
                ? '두 쪽이 다 있습니다.'
                : `${check.sides.filter((_, i) => !sides[i]).map((x) => x.name).join(', ')} 쪽이 비었습니다. 칸 하나만 바꾸면 채워져요. “${check.ask}”`}
            </span>
          </p>
          {qr && (
            <div className={s.qr}>
              <img src={qr} alt="결과 화면으로 가는 QR" width={220} height={220} />
              <p>휴대폰 카메라로 찍으면 결과 그림을 저장할 수 있어요. 답 문장은 담기지 않아요.</p>
            </div>
          )}
          {who === 'teacher' && <p className={s.teacher}>선생님이시군요! 수업에서 쓰는 법을 안내해 드릴게요. 옆 상담 자리에서 선생님용 안내물을 받아 가세요.</p>}
          <div className={s.foot}>
            <button type="button" onClick={() => { setAgain(true); setStep('code'); }}>한 번 더 해 보기</button>
            <button type="button" className={s.quiet} onClick={reset}>처음으로</button>
          </div>
        </section>
      )}

      {step === 'stats' && (
        <section className={s.panel}>
          <h2>부스 통계</h2>
          <p className={s.soft}>이 태블릿에 저장된 숫자만 보여요. 개인정보는 없어요.</p>
          <div className={s.tablewrap}>
            <table>
              <thead><tr><th>날짜</th><th>체험</th><th>프렙</th><th>아하</th><th>크립</th><th>두 쪽 다 있다</th><th>학생</th><th>선생님</th><th>일반</th><th>다시</th></tr></thead>
              <tbody>
                {Object.entries(loadStats()).sort().map(([k, d]) => (
                  <tr key={k}><td>{k}</td><td>{d.n}</td><td>{d.P}</td><td>{d.A}</td><td>{d.C}</td><td>{d.has}</td><td>{d.student}</td><td>{d.teacher}</td><td>{d.other}</td><td>{d.again}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={s.foot}>
            <button type="button" onClick={downloadCsv}>CSV 내려받기</button>
            <button type="button" className={s.quiet} onClick={reset}>닫기</button>
          </div>
        </section>
      )}
    </div>
  );
}

// 결과 QR로 휴대폰에서 여는 화면
export function BoothResult() {
  const [r, setR] = useState<Result | null>(null);
  const [img, setImg] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const res = decodeResult(new URLSearchParams(window.location.search).get('r'));
    setR(res);
    if (res) setImg(drawResult(res));
    setReady(true);
  }, []);
  if (!ready) return null;
  if (!r) return <p>결과를 읽지 못했어요. 부스에서 QR을 다시 찍어 주세요. 예전 행사에서 받은 QR이라면 그때의 결과 화면은 더 열리지 않아요. <a href="/speak">30초 말하기</a>에서 다시 해 볼 수 있어요.</p>;
  const check = CHECKS[r.frame];
  const both = r.sides[0] && r.sides[1];
  return (
    <div className={s.root}>
      <section className={s.panel}>
        <h1 className={s.big}>박람회 체험 결과</h1>
        <p className={`${s.result} ${both ? s.has : s.none}`}>
          <b>{frameOf(r.frame).name} · {check.name}: {both ? '있다' : '비어 있다'}</b>
          <span>{both ? '두 쪽이 다 있습니다.' : `${check.sides.filter((_, i) => !r.sides[i]).map((x) => x.name).join(', ')} 쪽을 채우면 됩니다.`}</span>
        </p>
        {img && <img className={s.shot} src={img} alt="체험 결과 그림" />}
        <p className={s.soft}>결과 그림을 휴대폰에 저장하거나 나눌 수 있어요. 답 문장과 개인정보는 들어가지 않아요.</p>
        <div className={s.foot}>
          {img && <a className={s.link} href={img} download="내말로증명하다.png">결과 그림 저장하기</a>}
          <a className={`${s.link} ${s.linkQuiet}`} href={`/speak?q=${r.qid}`}>이 질문 다시 연습하기</a>
          <a className={`${s.link} ${s.linkQuiet}`} href="/about">삼지작법의 유래</a>
        </div>
      </section>
    </div>
  );
}
