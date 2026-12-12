import { notFound } from 'next/navigation';
import Study from '../../../../components/Study';
import { STUDY, STUDY_IDS, type StudyId } from '../../../../lib/study';

export const generateStaticParams = () => STUDY_IDS.map((id) => ({ id }));
export const dynamicParams = false;

// 다른 앱에 끼워 넣는 연습 모듈 화면
export default async function EmbedStudy({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!STUDY_IDS.includes(id as StudyId)) notFound();
  return (
    <main className="embed">
      <h1>{STUDY[id as StudyId].name}</h1>
      <Study id={id as StudyId} />
    </main>
  );
}
