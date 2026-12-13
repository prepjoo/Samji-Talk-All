import { NextResponse } from 'next/server';
import { toolById, COMMON_RULES } from '../../../../content/ai-tools';
import { callClaude, AiError, type Msg } from '../../../lib/claude';

export const maxDuration = 60;

const MAX_INPUT = 12000; // 한 번에 받는 글자 수
const MAX_TURNS = 30; // 대화가 이어지는 횟수

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.tool !== 'string') return fail('요청을 읽지 못했습니다.', 400);

    // 아무나 쓰지 못하게 하는 문. AI_PASSCODE를 정해 두면 같은 글자를 넣어야 열립니다.
    const pass = process.env.AI_PASSCODE;
    if (pass && body.passcode !== pass) return fail('열쇠말이 맞지 않습니다.', 401);

    const tool = toolById(body.tool);
    if (!tool) return fail('없는 도구입니다.', 404);

    let messages: Msg[];
    if (tool.kind === 'chat') {
      const raw = Array.isArray(body.messages) ? body.messages : [];
      messages = raw
        .filter((m: Msg) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
        .slice(-MAX_TURNS)
        .map((m: Msg) => ({ role: m.role, content: m.content.slice(0, 2000) }));
      // 화면이 먼저 보여 준 첫 말은 대화 맨 앞의 assistant 말로 오므로, 그 앞에 시작 신호를 둡니다.
      if (messages[0]?.role === 'assistant') messages.unshift({ role: 'user', content: '(시작)' });
      if (!messages.length || messages[messages.length - 1].role !== 'user') return fail('보낼 말이 없습니다.', 400);
    } else {
      const fields = body.fields && typeof body.fields === 'object' ? (body.fields as Record<string, unknown>) : {};
      const lines: string[] = [];
      for (const f of tool.fields || []) {
        const v = typeof fields[f.id] === 'string' ? (fields[f.id] as string).trim() : '';
        if (!v && !f.optional) return fail(`'${f.label}' 칸이 비어 있습니다.`, 400);
        if (v && f.options && !f.options.includes(v)) return fail(`'${f.label}'에서 하나를 골라 주세요.`, 400);
        if (v) lines.push(`[${f.label}]\n${v}`);
      }
      const text = lines.join('\n\n');
      if (text.length > MAX_INPUT) return fail(`글이 너무 깁니다. ${MAX_INPUT.toLocaleString()}자 안쪽으로 줄여 주세요.`, 400);
      messages = [{ role: 'user', content: text }];
    }

    const text = await callClaude({
      system: `${tool.system}\n\n${COMMON_RULES}`,
      messages,
      maxTokens: tool.maxTokens,
    });
    return NextResponse.json({ text });
  } catch (e) {
    if (e instanceof AiError) return fail(e.message, e.status);
    console.error('[api/ai]', e);
    return fail('알 수 없는 문제가 생겼습니다.', 500);
  }
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}
