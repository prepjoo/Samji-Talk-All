import Link from 'next/link';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <Link href="/" className="brand">
          삼지토크 <small>통합앱</small>
        </Link>
        <nav aria-label="큰 메뉴">
          <Link href="/">배우는 길</Link>
          <Link href="/record">내 기록</Link>
          <Link href="/ai">AI 도구함</Link>
          <Link href="/map">전체 지도</Link>
          <Link href="/about">삼지토크란</Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="foot">
        <p>점수, 등급, 순위를 매기지 않습니다. 예시의 인물과 숫자는 연습을 위해 지은 것입니다.</p>
        <p>강호주 · 삼지작법, 옛 불교 논리학에서 온 세 마디 말하기</p>
      </footer>
    </>
  );
}
