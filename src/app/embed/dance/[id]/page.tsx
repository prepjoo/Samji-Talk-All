import { notFound } from 'next/navigation';
import Dance from '../../../../components/Dance';
import { danceById, danceParams } from '../../../../lib/dance';

// 다른 앱에 끼워 넣는 워드댄싱 화면. 머리와 메뉴 없이 판만 보입니다.
export const generateStaticParams = danceParams;

export default async function EmbedDance({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = danceById(id);
  if (!d) notFound();
  return (
    <main className="embed wideembed">
      <h1>{d.name}</h1>
      <Dance id={d.id} />
    </main>
  );
}
