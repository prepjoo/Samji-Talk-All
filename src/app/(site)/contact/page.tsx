import Link from 'next/link';
import Contact from '../../../components/Contact';

export const metadata = { title: '문의 보내기 · 삼지토크 통합앱' };

export default function ContactPage() {
  // 받는 주소는 저장소에 적지 않고 운영 설정(CONTACT_EMAIL)에서 읽습니다. 값을 바꾸면 다시 배포해야 반영됩니다.
  const to = (process.env.CONTACT_EMAIL ?? '').trim();
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 도구함
      </p>
      <h1>문의 보내기</h1>
      <p className="lead">쓰다가 막힌 곳, 고장, 수업에서 쓰는 방법을 물어보세요.</p>
      <Contact to={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) ? to : ''} />
    </section>
  );
}
