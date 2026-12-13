import Link from 'next/link';
import FiveD from '../../../components/FiveD';

export const metadata = { title: '다섯 질문 · 삼지토크 통합앱' };

export default function Page() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>다섯 질문</h1>
      <p className="lead">면접에서 자주 나오는 질문 다섯 가지입니다. 질문마다 프렙 네 칸으로 내 답을 적어 둡니다.</p>
      <FiveD />
    </section>
  );
}
