import Link from 'next/link';
import { notFound } from 'next/navigation';
import Ladder from '../../../../components/Ladder';
import { Code } from '../../../../components/Bits';
import { LADDERS, ladderById, ladderParams } from '../../../../lib/ladder';

export const generateStaticParams = ladderParams;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const d = ladderById((await params).id);
  return { title: `${d?.name ?? '한 칸씩 쓰기'} · 삼지토크 통합앱` };
}

export default async function LadderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = ladderById(id);
  if (!d) notFound();
  const next = LADDERS[LADDERS.indexOf(d) + 1];
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › {d.stage}
      </p>
      <h1>
        <Code code={d.code} /> {d.name}
      </h1>
      <p className="lead">{d.what}</p>
      <p className="soft">
        문장 카드로 먼저 세워 본 사람이 이제 내 문장으로 쓰는 곳입니다. 어린이는{' '}
        <Link href={d.id === 'build' ? '/dance/build' : '/dance/close'}>워드댄싱</Link>으로 먼저 해 보세요.
      </p>
      <Ladder id={d.id} />
      <p>
        {next ? (
          <Link className="go" href={`/ladder/${next.id}`}>
            다음: {next.name}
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
