import Link from 'next/link';
import Record from '../../../components/Record';

export const metadata = { title: '내 기록 · 삼지토크 통합앱' };

export default function RecordPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 내 기록
      </p>
      <h1>내 기록</h1>
      <p className="lead">어느 날 무엇을 했는지 모아 봅니다. 레벨과 기록은 점수가 아니라 마친 훈련의 차례입니다.</p>
      <Record />
    </section>
  );
}
