import Link from 'next/link';

export const metadata = { title: '수업·모임에서 · 삼지토크 통합앱' };

export default function GuideGroup() {
  return (
    <article className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 부모·선생님
      </p>
      <p className="label">교사, 강사, 진행자</p>
      <h1>수업·모임에서</h1>
      <p className="lead">학교, 학원, 방과후·돌봄 교실, 도서관, 청소년 단체, 사찰·종교 단체, 기업·성인 교육에서 함께 씁니다.</p>

      <h2>지금 바로 쓸 수 있는 것</h2>
      <table className="plain">
        <tbody>
          <tr><th>함께 보기</th><td>큰 화면에 <Link href="/play/find">놀이</Link>, <Link href="/dance/build">워드댄싱</Link>, <Link href="/study/first">연습 모듈의 고쳐 보기</Link>를 띄우고 같이 풉니다.</td></tr>
          <tr><th>각자 쓰기</th><td>참가자가 자기 기기에서 <Link href="/ladder/build">한 칸씩 쓰기</Link>를 합니다. 가입하지 않고, 실명을 받지 않습니다.</td></tr>
          <tr><th>말하기</th><td><Link href="/speak">30초 말하기</Link>로 짝끼리 말하고, 듣는 사람이 꼬리질문을 고릅니다.</td></tr>
          <tr><th>행사</th><td><Link href="/booth">박람회 모드</Link>는 부스 태블릿 한 대로 여러 사람이 돌아가며 체험하는 화면입니다.</td></tr>
        </tbody>
      </table>
      <blockquote>놀이와 연습에는 점수와 순위가 없습니다. 누가 앞섰는지가 아니라, 누가 어느 칸에서 도움이 필요한지 봅니다.</blockquote>

      <h2>준비 중인 것</h2>
      <p>아래는 아직 없습니다. 열리면 이 자리에 알립니다.</p>
      <ul>
        <li><b>모임 만들기.</b> 진행자가 모임을 만들면 모임 코드와 별명표가 나오고, 참가자는 코드와 별명만으로 들어옵니다. 실명, 연락처, 사진을 받지 않습니다.</li>
        <li><b>진행 자료실.</b> 16차시 과정과 줄여 쓰는 12차시·하루 과정, 차시별 교안과 활동지, 인쇄해 쓰는 색 카드(주장 빨강, 근거 파랑, 증명 초록)와 네 칸 판 도안.</li>
        <li><b>현황판.</b> 참가자별로 어디까지 왔는지, 어느 칸에서 막혔는지, 처음과 끝에 같은 과제로 견주어 보기, 참가자와 AI가 나눈 말의 기록.</li>
      </ul>
      <p className="soft">모임 몇 곳에서 먼저 운영해 본 뒤 넓힐 계획입니다. 접수 방법과 일정은 정해지는 대로 알립니다.</p>
    </article>
  );
}
