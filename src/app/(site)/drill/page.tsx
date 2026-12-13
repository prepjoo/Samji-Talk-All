import Link from 'next/link';
import Drill from '../../../components/Drill';

export const metadata = { title: '시계와 함께 연습 · 삼지토크 통합앱' };

export default function Page() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>시계와 함께 연습</h1>
      <p className="lead">면접처럼 시계를 켜고 하는 세 가지 훈련입니다. 입 열기, 첫 문장, 1분 설명.</p>
      <Drill />
    </section>
  );
}
