import data from '../../content/dance.json';
import speak from '../../content/speak.json';

// 워드댄싱의 판 하나. 칸(slots)과 문장 카드(cards)로 이루어집니다.
export type Slot = { role: string; num: number; label: string; parent?: number };
export type Card = { id: string; text: string; role: string; group?: string; trap?: boolean; why?: string };
export type Board = { id: string; title: string; sub: string; desc: string; slots: Slot[]; cards: Card[]; what: Record<string, string> };

export type DanceId = 'build' | 'close' | 'first' | 'second' | 'third';

export const DANCES: { id: DanceId; name: string; what: string; stage: string; code: number[] }[] = [
  { id: 'build', name: '워드댄싱 · 말 세우기', what: '섞인 문장 카드를 주장, 근거, 증명의 자리로 옮겨 놓습니다. 세 걸음으로 넓어집니다.', stage: '1단계', code: [1, 2, 3] },
  { id: 'close', name: '워드댄싱 · 다시 주장으로 맺기', what: '주장, 근거, 증명을 놓고 처음의 주장을 다른 말로 한 번 더 말하며 맺습니다.', stage: '2단계 · 첫째 코드', code: [1, 2, 3, 1] },
  { id: 'first', name: '워드댄싱 · 첫째 코드 네 칸', what: '비슷해 보이는 문장 가운데 맞는 것을 골라 주장 · 근거 · 증명 · 다시 주장에 놓습니다.', stage: '2단계 · 첫째 코드', code: [1, 2, 3, 1] },
  { id: 'second', name: '워드댄싱 · 둘째 코드 네 칸', what: '행동 · 이유 · 방법 · 다시 행동에 맞는 문장을 골라 놓습니다.', stage: '2단계 · 둘째 코드', code: [1, 2, 2, 1] },
  { id: 'third', name: '워드댄싱 · 셋째 코드 네 칸', what: '문제 상황 · 손실 · 아이디어 · 이익에 맞는 문장을 골라 놓습니다.', stage: '2단계 · 셋째 코드', code: [3, 2, 1, 2] },
];
export const danceById = (id: string) => DANCES.find((d) => d.id === id);
export const danceParams = () => DANCES.map((d) => ({ id: d.id }));

// ── 말 세우기 (주제 열네 벌 × 걸음) ──
const ROLE_INFO: Record<string, { num: number; label: string }> = {
  P: { num: 1, label: '주장' },
  R: { num: 2, label: '근거' },
  E: { num: 3, label: '증명' },
  Z: { num: 1, label: '다시 주장' },
};
const BUILD_WHAT: Record<string, string> = {
  P: '처음에 내세우는 주장이에요. 내 생각을 한 문장으로 말합니다.',
  R: "근거예요. '~때문이다'로 까닭을 말합니다.",
  E: '증명이에요. 있었던 일이나 숫자처럼 누구나 확인할 수 있는 내용입니다.',
  Z: '다시 주장이에요. 처음의 주장을 다른 말로 한 번 더 말합니다.',
};
export const LEVELS = ['기초', '발전', '심화'] as const;
export type Level = (typeof LEVELS)[number];
export const BUILD_STEPS = data.build.steps;

type Field = keyof typeof data.build.roles;

export function buildBoards(stepKey: number, level: Level): Board[] {
  const step = data.build.steps.find((s) => s.key === stepKey)!;
  const roles = data.build.roles as Record<string, { role: string; group: string }>;
  // 같은 종류의 칸이 둘이면 번호를 붙입니다 (근거 1, 근거 2)
  const slots: Slot[] = step.slots.map((s: { role: string; parent?: number }, i) => {
    const same = step.slots.filter((x) => x.role === s.role).length;
    const n = step.slots.slice(0, i + 1).filter((x) => x.role === s.role).length;
    const info = ROLE_INFO[s.role];
    return { role: s.role, num: info.num, label: same > 1 ? `${info.label} ${n}` : info.label, parent: s.parent };
  });
  return data.build.sets
    .filter((s) => s.level === level)
    .map((s) => ({
      id: `${s.id}-${stepKey}`,
      title: `질문 · ${s.q}`,
      sub: `${s.topic} · ${level} · ${step.name}`,
      desc: step.desc,
      slots,
      cards: step.use.map((f) => ({ id: f, text: s.cards[f as Field], role: roles[f].role, group: roles[f].group })),
      what: BUILD_WHAT,
    }));
}

// ── 네 칸 조립 (코드마다 네 문제, 비슷한 문장이 섞여 있음) ──
const FOUR = {
  first: { nums: [1, 2, 3, 1], labels: ['주장', '근거', '증명', '다시 주장'] },
  second: { nums: [1, 2, 2, 1], labels: ['행동', '이유', '방법', '다시 행동'] },
  third: { nums: [3, 2, 1, 2], labels: ['문제 상황', '손실', '아이디어', '이익'] },
} as const;

export function fourBoards(kind: 'first' | 'second' | 'third'): Board[] {
  const f = FOUR[kind];
  const slots: Slot[] = f.labels.map((label, i) => ({ role: `c${i}`, num: f.nums[i], label }));
  const what = Object.fromEntries(f.labels.map((label, i) => [`c${i}`, `'${label}' 칸에 놓는 문장이에요.`]));
  const base: Board[] = data.four[kind].map((q) => ({
    id: q.id,
    title: `질문 · ${q.q}`,
    sub: `${q.sit} · 맞는 문장 넷을 골라 놓기`,
    desc: q.desc,
    slots,
    cards: q.blocks.flatMap((b: { cell: number; right: string; trap?: string; why?: string }) => {
      const list: Card[] = [{ id: `r${b.cell}`, text: b.right, role: `c${b.cell}` }];
      if (b.trap) list.push({ id: `t${b.cell}`, text: b.trap, role: `c${b.cell}`, trap: true, why: b.why });
      return list;
    }),
    what,
  }));
  return [...base, ...lifeBoards(kind, slots, what)];
}

// 생활과 일 문제(옛 박람회판의 워드댄싱). 30초 말하기의 M 질문 열여덟 개에서 예시 답 네 문장과 '피할 말' 하나로 판을 만듭니다.
// 질문과 문장은 content/speak.json 한 곳에 있어, 거기를 고치면 여기도 함께 바뀝니다.
const LIFE_FRAME = { first: 'P', second: 'A', third: 'C' } as const;
type LifeQ = { id: string; frame: string; who: string; text: string; example: string[]; trap: string; trapWhy: string };
function lifeBoards(kind: 'first' | 'second' | 'third', slots: Slot[], what: Record<string, string>): Board[] {
  return (speak.questions2 as LifeQ[])
    .filter((q) => q.id.startsWith('M-') && q.frame === LIFE_FRAME[kind])
    .map((q) => ({
      id: `life-${q.id}`,
      title: `질문 · ${q.text}`,
      sub: '생활과 일 문제 · 맞는 문장 넷을 골라 놓기',
      desc: `듣는 사람: ${q.who}. 문장 하나는 어느 칸에도 맞지 않습니다.`,
      slots,
      cards: [
        ...q.example.map((text, i) => ({ id: `r${i}`, text, role: `c${i}` })),
        { id: 'tx', text: q.trap, role: 'x', trap: true, why: q.trapWhy },
      ],
      what,
    }));
}
