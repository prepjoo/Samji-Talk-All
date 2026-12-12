import Link from 'next/link';
import { AI_TOOLS } from '../../../../content/ai-tools';

export const metadata = { title: 'AI 도구함 · 삼지토크 통합앱' };

export default function AiHome() {
  const learn = AI_TOOLS.filter((t) => t.audience === 'learn');
  const adult = AI_TOOLS.filter((t) => t.audience === 'adult');
  return (
    <section className="page wide">
      <p className="label">도구함</p>
      <h1>AI 도구함</h1>
      <p className="lead">
        두 가지로 나눴습니다. 배우는 사람에게 AI는 묻기만 합니다. 어른과 선생님에게는 초안을 써 줍니다. 어느 쪽이든 AI는 점수를 매기지 않고, 없는 사실을 지어내지
        않으며, 모르는 곳은 〔확인 필요〕로 남깁니다.
      </p>

      <h2>배우는 사람용 · AI는 묻기만</h2>
      <div className="grid">
        {learn.map((t) => (
          <Link key={t.id} href={`/ai/${t.id}`} className="card">
            <span className="badge moved">묻기만</span>
            <strong>{t.name}</strong>
            <span className="what">{t.what}</span>
          </Link>
        ))}
      </div>

      <h2>어른·선생님용 · AI가 초안을</h2>
      <div className="grid">
        {adult.map((t) => (
          <Link key={t.id} href={`/ai/${t.id}`} className="card">
            <span className="badge adult">초안</span>
            <strong>{t.name}</strong>
            <span className="what">{t.what}</span>
          </Link>
        ))}
      </div>

      <h2>다른 앱에서 가져다 쓰기</h2>
      <p>
        도구마다 머리와 메뉴가 없는 주소가 따로 있습니다. <code>/embed/ai/도구이름</code> 꼴입니다. 초급, 중급, 대학용 앱에서 이 주소를 연결하거나 화면 안에 끼워 넣으면
        같은 도구를 그대로 쓸 수 있습니다. 어느 도구를 가져갈지는 그 판에서 정합니다.
      </p>
      <ul className="embedlist">
        {AI_TOOLS.map((t) => (
          <li key={t.id}>
            <code>/embed/ai/{t.id}</code> {t.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
