import Link from 'next/link';
import { notFound } from 'next/navigation';
import ToolRunner from '../../../../components/ToolRunner';
import { toolParams, viewOf } from '../../../../lib/toolView';

export const generateStaticParams = toolParams;

export default async function ToolPage({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const view = viewOf(tool);
  if (!view) notFound();
  return (
    <section className="page">
      <p className="crumb">
        <Link href="/ai">AI 도구함</Link> ›
      </p>
      <ToolRunner tool={view} />
    </section>
  );
}
