import data from '../../content/expcard.json';

// 경험카드: 경험 하나를 여섯 칸에 적어 두는 카드. 경험카드 화면과 30초 말하기가 함께 씁니다.

export type CardKey = 'sit' | 'prob' | 'judge' | 'act' | 'res' | 'learn';
export type ExpCard = { id: string; title: string; qs: string; ai?: string; check?: string; source?: 'manual' | 'ai' | 'sample'; updatedAt?: string } & Record<CardKey, string>;
export type FrameId = 'P' | 'A' | 'C';

export const FIELDS = data.fields as { key: CardKey; name: string; put: string; ph: string }[];
export const Q_EXAMPLES = data.qExamples;
export const VIEWS = data.views as Record<FrameId, { from: CardKey[]; note: string }[]>;
export const AI_PROMPT = data.aiPrompt.join('\n');
export const AI_SAMPLE = data.aiSample.join('\n');
export const SAMPLES = data.samples as Omit<ExpCard, 'id'>[];

const KEY = 'samji-all:expcards';
export const emptyCard = (): ExpCard => ({ id: '', title: '', sit: '', prob: '', judge: '', act: '', res: '', learn: '', qs: '', ai: '', check: '', source: 'manual' });
export function loadCards(): ExpCard[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function saveCards(list: ExpCard[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* 저장이 막힌 브라우저에서는 그냥 넘어갑니다 */
  }
}
export const missing = (c: ExpCard) => FIELDS.filter((f) => !(c[f.key] || '').trim()).map((f) => f.name);

// 카드의 여섯 칸을 고른 코드의 네 칸으로 옮깁니다. 글은 카드에 적은 그대로이고, 마지막 칸처럼 카드에 없는 것은 비워 둡니다.
export function toCells(c: ExpCard, frame: FrameId): string[] {
  return VIEWS[frame].map((v) => v.from.map((k) => (c[k] || '').trim()).filter(Boolean).join('. '));
}

// AI가 정리해 준 글을 칸으로 나눕니다. 칸 이름이 조금 달라도 받아 줍니다.
const NAMES: Record<string, keyof ExpCard> = {
  제목: 'title', 상황: 'sit', 배경: 'sit', 문제: 'prob', 과제: 'prob', '문제 상황': 'prob', 판단: 'judge', '선택 기준': 'judge', '판단 근거': 'judge',
  행동: 'act', '내가 한 일': 'act', 실행: 'act', 결과: 'res', 성과: 'res', 수치: 'res', '배운 것': 'learn', '배운 점': 'learn', 교훈: 'learn',
  '답할 질문': 'qs', 'AI가 한 일': 'ai', 'AI 역할': 'ai', '확인 필요': 'check',
};
export function parseCard(text: string): { card: ExpCard; found: number } {
  const names = Object.keys(NAMES).sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(`^(${names})\\s*[:：]\\s*(.*)$`);
  const card = emptyCard();
  let found = 0;
  String(text || '').split(/\r?\n/).forEach((line) => {
    const m = line.replace(/^[\s*\-•#>]+/, '').replace(/\*\*/g, '').trim().match(re);
    if (m) {
      (card as Record<string, string>)[NAMES[m[1]]] = m[2].trim();
      found += 1;
    }
  });
  card.source = 'ai';
  return { card, found };
}
