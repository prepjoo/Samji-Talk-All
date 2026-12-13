import Link from 'next/link';
import Compare from '../../../components/Compare';

export const metadata = { title: '어느 답이 더 끌립니까 · 삼지토크 통합앱' };

export default function Page() {
  return (
    <section className="page wide">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>어느 답이 더 끌립니까</h1>
      <p className="lead">같은 장면에서 나온 두 가지 말을 이름을 가리고 나란히 봅니다. 고른 뒤에 무엇이 달랐는지 봅니다.</p>
      <Compare />
    </section>
  );
}
