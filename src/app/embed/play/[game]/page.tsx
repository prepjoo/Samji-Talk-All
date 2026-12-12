import { notFound } from 'next/navigation';
import Play from '../../../../components/Play';
import { gameById, gameParams } from '../../../../lib/games';

// 다른 앱에 끼워 넣는 놀이 화면. 머리와 메뉴 없이 놀이판만 보입니다.
export const generateStaticParams = gameParams;

export default async function EmbedGame({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const g = gameById(game);
  if (!g) notFound();
  return (
    <main className="embed">
      <h1>{g.name}</h1>
      <Play game={g.id} />
    </main>
  );
}
