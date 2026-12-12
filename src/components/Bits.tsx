import Link from 'next/link';
import { type Feature, STATUS_LABEL, hrefOf } from '../lib/features';

// 토크코드의 숫자. 늘 색 동그라미로 보입니다(1 빨강, 2 파랑, 3 초록).
export function N({ n }: { n: number }) {
  return <span className={`n n${n}`}>{n}</span>;
}

export function Code({ code }: { code: number[] }) {
  return (
    <span className="code" aria-label={`토크코드 ${code.join('-')}`}>
      {code.map((n, i) => (
        <N key={i} n={n} />
      ))}
    </span>
  );
}

export function FeatureCard({ f }: { f: Feature }) {
  const href = hrefOf(f);
  const inner = (
    <>
      <span className={`badge ${f.status}`}>{STATUS_LABEL[f.status]}</span>
      <strong>{f.name}</strong>
      <span className="what">{f.what}</span>
    </>
  );
  if (!href) return <div className="card off">{inner}</div>;
  if (f.path && !f.path.endsWith('.html')) return <Link className="card" href={href}>{inner}</Link>;
  if (f.path) return <a className="card" href={href}>{inner}</a>;
  return (
    <a className="card" href={href} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  );
}
