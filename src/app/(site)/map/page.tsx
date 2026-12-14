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
      <p className="soft">옮기지 않기로 한 것: 점검 다섯 가지 설명(옛 박람회판). 기준의 점검은 균형체크 세 쌍뿐이라 뺐습니다(2026-12-14).</p>
    </section>
  );
}
