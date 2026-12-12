import { notFound } from 'next/navigation';
import ToolRunner from '../../../../components/ToolRunner';
import { toolParams, viewOf } from '../../../../lib/toolView';

// 다른 앱(초급, 중급, 대학용)에 끼워 넣는 화면. 머리와 메뉴 없이 도구만 보입니다.
export const generateStaticParams = toolParams;

export default async function EmbedTool({ params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  const view = viewOf(tool);
  if (!view) notFound();
  return (
    <main className="embed">
      <ToolRunner tool={view} />
    </main>
  );
}
