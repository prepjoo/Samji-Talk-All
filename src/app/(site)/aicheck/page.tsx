import Link from 'next/link';
import AiCheck from '../../../components/AiCheck';
import { Code } from '../../../components/Bits';

export const metadata = { title: 'AI 답 뜯어보기 · 삼지토크 통합앱' };

export default function AiCheckPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 1단계
      </p>
      <h1>
        <Code code={[1, 2, 3]} /> AI 답 뜯어보기
      </h1>
      <p className="lead">AI가 쓴 답도 주장, 근거, 증명으로 뜯어볼 수 있습니다. 문장마다 무엇인지 고르고, 빠진 것을 찾습니다.</p>
      <AiCheck />
    </section>
  );
}
