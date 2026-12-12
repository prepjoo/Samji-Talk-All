import Link from 'next/link';
import { Lens } from '../../../components/Study';
import { Code } from '../../../components/Bits';

export const metadata = { title: '따져 읽기 · 삼지토크 통합앱' };

export default function LensPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 1단계
      </p>
      <h1>
        <Code code={[1, 2, 3]} /> 따져 읽기
      </h1>
      <p className="lead">쓰는 법이 곧 읽는 법입니다. 돋보기 넷으로 글의 주장, 근거, 증명을 따져 봅니다.</p>
      <Lens />
    </section>
  );
}
