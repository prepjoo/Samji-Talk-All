import { AI_TOOLS, toolById } from '../../content/ai-tools';

// 화면으로 보낼 때는 역할 문구(system)를 빼고 보냅니다.
export function viewOf(id: string) {
  const t = toolById(id);
  if (!t) return null;
  const { system: _system, maxTokens: _max, ...view } = t;
  return view;
}

export const toolParams = () => AI_TOOLS.map((t) => ({ tool: t.id }));
