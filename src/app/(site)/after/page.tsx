import Link from 'next/link';
import After from '../../../components/After';

export const metadata = { title: '따져보기 · 삼지토크 통합앱' };

export default function AfterPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › AI 도구함
      </p>
      <h1>따져보기</h1>
      <p className="lead">AI를 쓰고 나서 2분. 받은 글을 문장으로 쪼개 따져 보고, 내 말로 다시 씁니다. 이 화면은 AI를 부르지 않습니다.</p>
      <After />
    </section>
  );
}
