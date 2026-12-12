import Link from 'next/link';
import { notFound } from 'next/navigation';
import Dance from '../../../../components/Dance';
import { Code } from '../../../../components/Bits';
import { DANCES, danceById, danceParams } from '../../../../lib/dance';

export const generateStaticParams = danceParams;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const d = danceById((await params).id);
  return { title: `${d?.name ?? '워드댄싱'} · 삼지토크 통합앱` };
}

export default async function DancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = danceById(id);
  if (!d) notFound();
  const next = DANCES[DANCES.indexOf(d) + 1];
  return (
    <section className="page wide">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › {d.stage}
      </p>
      <h1>
        <Code code={d.code} /> {d.name}
      </h1>
      <p className="lead">{d.what}</p>
      <Dance id={d.id} />
      <p>
        {next ? (
          <Link className="go" href={`/dance/${next.id}`}>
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
