import Link from 'next/link';
import Deck12 from '../../../components/Deck12';

export const metadata = { title: '열두 문장 나누기 · 삼지토크 통합앱' };

export default function Page() {
  return (
    <section className="page wide">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>열두 문장 나누기</h1>
      <p className="lead">한 경험을 프렙, 아하, 크립으로 말한 열두 문장이 섞여 있습니다. 어느 코드의 어느 칸인지 가려 놓습니다.</p>
      <Deck12 />
    </section>
  );
}
