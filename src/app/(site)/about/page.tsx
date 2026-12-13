import Link from 'next/link';
import { Code, N } from '../../../components/Bits';

export const metadata = { title: '삼지토크란 · 삼지토크 통합앱' };

export default function About() {
  return (
    <article className="page">
      <p className="label">시작</p>
      <h1>삼지토크란</h1>

      <h2>세 마디로 말하기</h2>
      <p>
        삼지작법(三支作法)은 아주 오래전에 다듬어진, 따져 말하는 방법입니다. 말을 세 조각으로 세웁니다. 그 방법으로 말하는 것을 삼지토크라고 부릅니다.
      </p>
      <table className="plain">
        <tbody>
          <tr><th><N n={1} /> 주장</th><td>내가 하고 싶은 말</td></tr>
          <tr><th><N n={2} /> 근거</th><td>왜 그런지(이유), 어떻게 하는지(방법)</td></tr>
          <tr><th><N n={3} /> 증명</th><td>듣는 사람도 확인할 수 있는 사실</td></tr>
        </tbody>
      </table>
      <p>
        <N n={1} />과 <N n={2} />는 내 생각이고, <N n={3} />은 누구나 확인할 수 있는 것입니다. 이 번호를 토크코드라고 부릅니다. 4라는 번호는 없습니다. 끝에 오는{' '}
        <N n={1} />은 처음의 주장을 다른 표현으로 한 번 더 말하는 것입니다.
      </p>

      <h2>배우는 차례</h2>
      <ol className="order">
        <li>
          <b>1단계.</b> 문장 하나가 <N n={1} />인지 <N n={2} />인지 <N n={3} />인지 가려냅니다. 외울 것은 셋뿐입니다.
        </li>
        <li>
          <b>2단계.</b> 같은 세 조각을 세 가지 차례로 놓습니다. <Code code={[1, 2, 3, 1]} /> <Code code={[1, 2, 2, 1]} /> <Code code={[3, 2, 1, 2]} />. 하나를 다 익힐 때마다 그 코드의
          이름을 받습니다.
        </li>
        <li>
          <b>3단계.</b> 받은 이름으로 30초 실전을 하고, 균형체크로 빈 곳을 찾습니다. 균형체크는 두 쪽이 다 있으면 &lsquo;있다&rsquo;, 한쪽이라도 없으면 &lsquo;비어
          있다&rsquo;만 알려 줍니다. 점수는 없습니다.
        </li>
      </ol>

      <h2>왜 지금 필요한가</h2>
      <blockquote>
        AI도 1, 2, 3을 모두 내놓을 수 있다. 하지만 그 3이 정말인지 확인하는 일, 그리고 내가 직접 겪고 센 3은 AI가 대신해 주지 못한다.
      </blockquote>
      <p>
        그래서 이 앱의 배우는 길에서 AI는 답을 대신 쓰지 않고 묻기만 합니다. AI가 초안을 써 주는 도구는 어른과 선생님을 위한 <Link href="/ai">도구함</Link>에 따로
        두었습니다.
      </p>

      <h2>어디에서 왔나</h2>
      <p>
        삼지작법은 옛 인도의 논리학(인명학)에서 온 방법으로, 주장·까닭·보기의 세 마디로 따져 말하는 방법을 진나(陳那)라는 학자가 정리했다고 전해집니다. 이 앱은 그것을 종교의
        가르침이 아니라 따져 말하는 방법으로 빌려 와 오늘의 말하기에 맞게 썼습니다. <Link href="/guide/origin">유래 더 읽기</Link>
      </p>
      <p>
        <Link href="/" className="go">배우는 길로 가기</Link>
      </p>
    </article>
  );
}
