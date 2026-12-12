import Link from 'next/link';
import { notFound } from 'next/navigation';
import Study from '../../../../components/Study';
import { Code } from '../../../../components/Bits';
import { STAGE, STUDY, STUDY_IDS, type StudyId } from '../../../../lib/study';

export const generateStaticParams = () => STUDY_IDS.map((id) => ({ id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `${STUDY[id as StudyId]?.name ?? '연습'} · 삼지토크 통합앱` };
}

export default async function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!STUDY_IDS.includes(id as StudyId)) notFound();
  const st = STUDY[id as StudyId];
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/">배우는 길</Link> › {STAGE[id as StudyId]}
      </p>
      <h1>
        <Code code={st.code} /> {st.name}
      </h1>
      <p className="lead">{st.lead}</p>
      <Study id={id as StudyId} />
    </section>
  );
}
