import Link from 'next/link';
import ExpCardApp from '../../../components/ExpCard';

export const metadata = { title: '경험카드 · 삼지토크 통합앱' };

export default function ExpCardPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>경험카드</h1>
      <p className="lead">경험 하나를 여섯 칸에 적어 둡니다. 질문이 오면 프렙, 아하, 크립 가운데 맞는 코드의 네 칸으로 꺼내 씁니다. 내가 직접 겪고 센 것은 AI가 대신해 주지 못합니다.</p>
      <ExpCardApp />
    </section>
  );
}
