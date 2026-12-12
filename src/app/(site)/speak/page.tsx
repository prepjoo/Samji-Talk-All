import Link from 'next/link';
import Speak from '../../../components/Speak';

export const metadata = { title: '30초 말하기 · 삼지토크 통합앱' };

export default function SpeakPage() {
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 3단계
      </p>
      <h1>30초 말하기</h1>
      <p className="lead">질문을 듣고 프렙, 아하, 크립 가운데 맞는 코드로 30초 동안 말합니다. 말한 뒤에는 균형체크로 빈 쪽을 찾습니다.</p>
      <Speak />
    </section>
  );
}
