import Booth from '../../components/Booth';

export const metadata = { title: '박람회 모드 · 삼지토크 통합앱' };

// 부스 태블릿용 화면. 머리와 메뉴 없이 화면 가득 씁니다.
export default function BoothPage() {
  return (
    <main className="embed wideembed">
      <Booth />
    </main>
  );
}
