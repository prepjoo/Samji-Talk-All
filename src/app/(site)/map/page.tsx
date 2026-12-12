import MapTable from '../../../components/MapTable';

export const metadata = { title: '전체 지도 · 삼지토크 통합앱' };

export default function MapPage() {
  return (
    <section className="page wide">
      <p className="label">관리용</p>
      <h1>전체 지도</h1>
      <p className="lead">
        옛 앱 여덟 개의 기능이 통합앱의 어느 자리에 놓였는지 보는 표입니다. 옛 이름은 찾기 쉽게 그대로 적었습니다. 빠진 기능이 보이면 이 표에 한 줄을
        더하면 됩니다.
      </p>
      <MapTable />
    </section>
  );
}
