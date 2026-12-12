import { notFound } from 'next/navigation';
import Ladder from '../../../../components/Ladder';
import { ladderById, ladderParams } from '../../../../lib/ladder';

// 다른 앱에 끼워 넣는 한 칸씩 쓰기 화면. 머리와 메뉴 없이 판만 보입니다.
export const generateStaticParams = ladderParams;

export default async function EmbedLadder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = ladderById(id);
  if (!d) notFound();
  return (
    <main className="embed">
      <h1>{d.name}</h1>
      <Ladder id={d.id} />
    </main>
  );
}
