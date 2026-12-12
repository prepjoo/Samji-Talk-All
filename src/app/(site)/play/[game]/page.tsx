import Link from 'next/link';
import { notFound } from 'next/navigation';
import Play from '../../../../components/Play';
import { GAMES, gameById, gameParams } from '../../../../lib/games';

export const generateStaticParams = gameParams;

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }) {
  const g = gameById((await params).game);
  return { title: `${g?.name ?? '놀이'} · 삼지토크 통합앱` };
}

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = gameById(game);
  if (!g) notFound();
  const i = GAMES.indexOf(g);
  const next = GAMES[i + 1];
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › {g.stage}
      </p>
      <h1>{g.name}</h1>
      <p className="lead">{g.what}</p>
      <Play game={g.id} />
      <p className="small">그림은 그림 문자를 썼고, 문장은 모두 연습용으로 지어낸 것입니다.</p>
      <p>
        {next ? (
          <Link className="go" href={`/play/${next.id}`}>
            다음 놀이: {next.name}
          </Link>
        ) : (
          <Link className="go" href="/">
            배우는 길로 돌아가기
          </Link>
        )}
      </p>
    </section>
  );
}
