import Link from 'next/link';
import { Code, N } from '../../../../components/Bits';

export const metadata = { title: '왜 내 생각을 먼저 써야 하나 · 삼지토크 통합앱' };

// 보호자, 교사, 어른을 위한 글. 효과를 약속하는 말투를 쓰지 않습니다.
export default function Why() {
  return (
    <article className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › 시작
      </p>
      <p className="label">보호자, 교사, 어른을 위한 글</p>
      <h1>AI가 써 준 글에, 내 생각은 어디 있나요?</h1>

      <h2>지금</h2>
      <p>숙제도 보고서도 AI에게 한 줄만 치면 몇 초 만에 글 한 편이 나옵니다. 아이도 어른도 생각을 정리하기 전에 완성된 글부터 받습니다.</p>

      <h2>그대로 두면</h2>
      <p>
        글은 생겼는데 &ldquo;그래서 네 생각은 뭐야?&rdquo;라는 질문에 답하기 어렵습니다. 무엇을 주장할지 정하고 근거를 대는 일을 AI가 먼저 해 버려서, 스스로 해 볼
        기회가 줄어듭니다.
      </p>
      <p>매끄럽게 쓰인 글에 익숙해지면, AI가 지어낸 내용이나 짜깁기한 글을 만나도 어디가 이상한지 짚기 어렵습니다.</p>

      <h2>그래서</h2>
      <p>AI를 켜기 전에 내 말을 먼저 세웁니다. 세 조각이면 됩니다.</p>
      <table className="plain">
        <tbody>
          <tr><th><N n={1} /> 주장</th><td>내가 하고 싶은 말</td></tr>
          <tr><th><N n={2} /> 근거</th><td>왜 그런지, 어떻게 하는지</td></tr>
          <tr><th><N n={3} /> 증명</th><td>듣는 사람도 확인할 수 있는 사실</td></tr>
        </tbody>
      </table>
      <p>
        한 번에 한 칸씩 씁니다. AI는 대신 써 주지 않고, 내가 쓴 문장에 질문을 던지는 상대로만 나옵니다. AI도 <N n={1} />, <N n={2} />, <N n={3} />을 모두 내놓을 수
        있습니다. 하지만 그 <N n={3} />이 정말인지 확인하는 일, 그리고 내가 직접 겪고 센 <N n={3} />은 AI가 대신해 주지 못합니다.
      </p>

      <h2>그러면</h2>
      <p>이런 모습을 바라며 만들었습니다.</p>
      <ul>
        <li>AI에게 무엇을 시킬지 내가 먼저 정합니다.</li>
        <li>AI의 답과 뉴스를 주장, 근거, 증명으로 나눠 따져 읽습니다.</li>
        <li>발표, 회의, 토론에서 내 생각을 30초로 말합니다.</li>
      </ul>
      <blockquote>AI는 계속 쓰되, 무엇을 말할지는 내가 정합니다.</blockquote>
      <p className="soft">실제로 이렇게 되는지는 아직 확인한 것이 아닙니다. 효과를 약속하지 않습니다.</p>

      <h2>AI와 과제를 할 때, 네 장면</h2>
      <p>AI를 막지 않습니다. 장면마다 무엇을 꺼내 쓰는지 정해 둡니다.</p>
      <table className="plain">
        <tbody>
          <tr>
            <th>AI를 켜기 전</th>
            <td>
              <Code code={[3, 2, 1, 2]} /> AI를 왜 쓰려는지 먼저 정합니다. 지금 무엇이 문제이고(문제 상황), 그대로 두면 어떻게 되는지(손실), 그래서 AI로 무엇을 해 보려는지(아이디어), 그러면 무엇이
              좋아지는지(이익).
            </td>
          </tr>
          <tr>
            <th>AI에게 시킬 때</th>
            <td>
              <Code code={[1, 2, 2, 1]} /> 시킬 말을 네 칸으로 씁니다. 해 줄 일(행동), 그 까닭(이유), 어떻게 해 줄지(방법), 무엇부터 줄지(다시 행동).
            </td>
          </tr>
          <tr>
            <th>방법을 찾을 때</th>
            <td>
              <Code code={[1, 2, 2]} /> 무엇을 왜 하려는지 알려 주고 방법을 여러 개 받아, 우리가 할 수 있는 것을 내가 고릅니다.
            </td>
          </tr>
          <tr>
            <th>답을 받았을 때</th>
            <td>
              <Code code={[1, 2, 3]} /> 받은 답을 주장, 근거, 증명으로 나눠 봅니다. 주장이 내 것인지, 증명이 정말인지 따져 읽습니다.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>견주어 보기 · 그냥 시킨 말과 네 칸으로 시킨 말</h2>
      <p>&ldquo;우리 동네 문제를 골라 해결 방법을 제안하는 글쓰기&rdquo; 과제에서 AI에게 시킨 말 두 가지입니다. 지어낸 예입니다.</p>
      <div className="grid">
        <div className="card">
          <strong>그냥 시킨 말</strong>
          <p>우리 동네 문제에 대한 글 써 줘.</p>
          <span className="what">무엇이 문제인지도, 누구의 생각인지도 AI가 정하게 됩니다.</span>
        </div>
        <div className="card">
          <strong>네 칸으로 시킨 말</strong>
          <p><N n={1} /> <b>행동</b> 놀이터 쓰레기 문제의 해결 방법을 다섯 개 내 줘.</p>
          <p><N n={2} /> <b>이유</b> 초등학생이 직접 할 수 있는 것을 고르려고 해.</p>
          <p><N n={2} /> <b>방법</b> &lsquo;분리수거함 자리를 그림으로 표시하기&rsquo; 같은 크기로, 한 줄씩 돈이 드는지도 적어 줘.</p>
          <p><N n={1} /> <b>다시 행동</b> 지금은 목록 다섯 줄만 먼저 줘. 고르는 것은 내가 할게.</p>
          <span className="what">문제와 주장은 내가 정했고, AI에게는 해결의 재료만 맡겼습니다.</span>
        </div>
      </div>

      <p>
        <Link href="/ladder/build">한 칸씩 써 보기</Link> · <Link href="/lens">따져 읽기</Link> · <Link href="/aicheck">AI 답 뜯어보기</Link>
      </p>
    </article>
  );
}
