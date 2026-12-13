import Link from 'next/link';
import Before from '../../../components/Before';

export const metadata = { title: 'AI 쓰기 전에 잠깐! · 삼지토크 통합앱' };

export default function BeforePage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › AI 도구함
      </p>
      <h1>AI 쓰기 전에 잠깐!</h1>
      <p className="lead">AI를 켜기 전에 1분. 내 생각을 먼저 정하고, AI에게 시킬 말을 네 칸으로 만듭니다. 이 화면은 AI를 부르지 않습니다.</p>
      <Before />
    </section>
  );
}
