import Link from 'next/link';
import { STAGES, byStage, PATH_STAGES, TOOL_STAGES, STAGE_CODE } from '../../lib/features';
import { Code, FeatureCard, N } from '../../components/Bits';

export default function Home() {
  const stage = (id: string) => STAGES.find((s) => s.id === id)!;
  return (
    <>
      <section className="hero">
        <h1>
          말은 세 마디입니다. <N n={1} /> 주장, <N n={2} /> 근거, <N n={3} /> 증명.
        </h1>
        <p>
          위에서부터 차례로 내려가면 됩니다. 한 단계에서 새로 배우는 것은 하나입니다. 처음이라면{' '}
          <Link href="/about">삼지토크란</Link>부터 읽으세요.
        </p>
        <ol className="steps" aria-label="배우는 차례">
          <li><a href="#s1"><b>1단계</b> 1·2·3 알아보기</a></li>
          <li><a href="#s2"><b>2단계</b> 세 코드 익히기</a></li>
          <li><a href="#s3"><b>3단계</b> 30초로 말하고 살피기</a></li>
          <li><a href="#tools"><b>도구함</b> 어른·선생님</a></li>
        </ol>
      </section>

      {PATH_STAGES.map((id) => {
        const s = stage(id);
        const list = byStage(id);
        if (!list.length) return null;
        const sub = id === 's2a' || id === 's2b' || id === 's2c';
        return (
          <section key={id} id={id} className={`stage ${sub ? 'sub' : ''}`}>
            <p className="label">{s.label}</p>
            <h2>
              {STAGE_CODE[id] && <Code code={STAGE_CODE[id]} />} {sub ? s.title.replace(/^[\d-]+\s+/, '') : s.title}
            </h2>
            <p className="lead">{s.lead}</p>
            <div className="grid">
              {list.map((f) => (
                <FeatureCard key={f.id} f={f} />
              ))}
            </div>
          </section>
        );
      })}

      <section id="tools" className="toolbox">
        <p className="label">도구함</p>
        <h2>관리하고 가르치는 사람의 자리</h2>
        <p className="lead">컴퓨터에서 쓰기 좋게 모았습니다. 배우는 길과 섞이지 않게 따로 둡니다.</p>
        {TOOL_STAGES.map((id) => {
          const s = stage(id);
          return (
            <div key={id} className="stage sub">
              <h3>{s.title}</h3>
              <p className="lead">{s.lead}</p>
              <div className="grid">
                {byStage(id).map((f) => (
                  <FeatureCard key={f.id} f={f} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
