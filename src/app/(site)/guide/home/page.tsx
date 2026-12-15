import Link from 'next/link';
import TopicPick from '../../../../components/TopicPick';

export const metadata = { title: '집에서 · 삼지토크 통합앱' };

export default function GuideHome() {
  return (
    <article className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 부모·선생님
      </p>
      <p className="label">초등 자녀와 보호자 · 중·고등학생 · 어른 혼자</p>
      <h1>집에서</h1>
      <p className="lead">하루 한 칸, 5분 쓰고, 저녁 식탁에서 30초로 말합니다. 고쳐 주기보다 묻는 쪽이 보호자의 몫입니다.</p>

      <h2>저녁 식탁 30초 말하기</h2>
      <ol className="order">
        <li><b>첫째, 질문을 뽑습니다.</b> 아래 단추로 함께 뽑거나, 오늘 있었던 일로 서로 묻습니다.</li>
        <li><b>둘째, 각자 문장을 씁니다.</b> 주장, 근거, 증명. 아이의 주장은 아이가 정합니다.</li>
        <li><b>셋째, 30초씩 소리 내어 말합니다.</b> 어른도 같은 주제로 함께 말합니다. 순서를 바꿔 가며 합니다.</li>
        <li><b>넷째, 두 가지만 묻습니다.</b> &ldquo;왜 그렇게 생각해?&rdquo; &ldquo;예를 들면?&rdquo;</li>
      </ol>
      <TopicPick />
      <blockquote>고쳐 말해 주거나 더 좋은 주장을 알려 주지 않습니다. 물어서 아이가 스스로 채우게 합니다. 점수를 매기지 않습니다.</blockquote>

      <h2>어디서부터 할까요</h2>
      <table className="plain">
        <tbody>
          <tr><th>처음</th><td><Link href="/play/find">카드 찾기</Link>와 <Link href="/dance/build">워드댄싱 · 말 세우기</Link>로 주장, 근거, 증명을 가려냅니다.</td></tr>
          <tr><th>쓰기</th><td><Link href="/ladder/build">한 칸씩 쓰기</Link>. 앞 칸을 써야 다음 칸이 열립니다.</td></tr>
          <tr><th>말하기</th><td>세 코드를 익힌 뒤 <Link href="/speak">30초 말하기</Link>. 보고, 발표, 면접 주제로도 같은 방법을 씁니다.</td></tr>
          <tr><th>돌아보기</th><td><Link href="/record">내 기록</Link>에서 어느 날 무엇을 했는지 봅니다.</td></tr>
        </tbody>
      </table>

      <h2>기록과 AI</h2>
      <ul>
        <li>지금은 가입이 없습니다. 쓴 글과 기록은 쓰고 있는 그 기기의 브라우저에만 남습니다. 이름, 연락처, 사진을 받지 않습니다.</li>
        <li>아이가 쓴 것을 보호자가 보려면 같은 기기에서 &lsquo;내 기록&rsquo;을 열거나, 기록 파일을 내려받아 봅니다. 지우는 것도 그 화면에서 합니다.</li>
        <li>AI 도구함은 어른을 위한 메뉴입니다. 어린이는 보호자와 함께 씁니다. AI 도구에 개인정보를 넣지 않습니다.</li>
      </ul>
      <p className="soft">
        보호자 계정 아래에 아이 프로필(별명과 수준만)을 두고 보호자가 아이의 글을 보는 방식은 준비 중입니다. 만 14세 미만이 쓰는 계정은 보호자 동의를 받는 길과 함께
        엽니다.
      </p>
    </article>
  );
}
