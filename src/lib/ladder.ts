import data from '../../content/ladder.json';

// 한 칸씩 쓰기(사다리). 모양을 고르고, 앞 칸을 마쳐야 다음 칸이 열립니다.

export type CellKind = 'P' | 'R' | 'R2' | 'E' | 'E2' | 'PICK' | 'Z' | 'ZZ';
export type Tone = 'P' | 'R' | 'E' | 'PICK';
export type Cell = { tone: Tone; num: number; label: string; lead: string; placeholder: string; checks: string[] };

const P_CHECKS = ['한 문장인가요?', '다르게 생각하는 사람이 있을 수 있나요?'];
const R_CHECK = "'(근거)이니까 (주장)이다'로 거꾸로 읽어도 말이 되나요?";
const Z_CHECKS = ['처음 주장과 같은 뜻인가요?', '처음과 다른 표현으로 말했나요?', '새 숫자나 다음 할 일을 붙이지 않았나요?'];

export const CELL: Record<CellKind, Cell> = {
  P: { tone: 'P', num: 1, label: '주장', lead: '나는', placeholder: '~라고 생각한다.', checks: P_CHECKS },
  R: { tone: 'R', num: 2, label: '근거', lead: '왜냐하면', placeholder: '~이기 때문이다.', checks: [R_CHECK] },
  R2: { tone: 'R', num: 2, label: '근거', lead: '그리고', placeholder: '또 다른 근거를 써 보세요.', checks: [R_CHECK, '앞 근거와 같은 말을 되풀이하지 않았나요?'] },
  E: { tone: 'E', num: 3, label: '증명', lead: '예를 들면', placeholder: '내가 보거나 겪은 일, 누구나 확인할 수 있는 것을 써 보세요.', checks: ['정말인가요? 확인할 수 있는 일인가요?', '일부를 전체로 넓히지 않았나요?', '다른 경우에도 그런가요?'] },
  E2: { tone: 'E', num: 3, label: '증명', lead: '또', placeholder: '종류가 다른 증명을 하나 더 (사실, 숫자, 다른 사람의 말).', checks: ['정말인가요? 확인할 수 있는 일인가요?', '앞 증명과 종류가 다른가요?'] },
  PICK: { tone: 'PICK', num: 2, label: '가장 센 근거 고르기', lead: '', placeholder: '이 근거를 고른 까닭을 한 줄로.', checks: [] },
  Z: { tone: 'P', num: 1, label: '다시 주장', lead: '그래서', placeholder: '처음의 주장을 다른 말로 한 번 더 말해 보세요.', checks: Z_CHECKS },
  ZZ: { tone: 'P', num: 1, label: '다시 주장', lead: '그래서', placeholder: '처음의 주장을 다른 말로 한 번 더 말해 보세요.', checks: [...Z_CHECKS, '근거들이 모두 이 맺음으로 모이나요?'] },
};

type Field = 'p' | 'r' | 'e' | 'p2' | 'r2' | 'r3' | 'e2' | 'er2' | 'er3';
export type Slot = { kind: CellKind; field?: Field; indent?: boolean };
export type Shape = { key: string; group: 'build' | 'close'; name: string; desc: string; slots: Slot[] };

// build: 주장 · 근거 · 증명을 하나씩 늘림. close: 다시 주장으로 맺음.
// 1·2단계는 문장 카드(워드댄싱)로 세우고, 내 문장으로 직접 쓰는 이 연습은 3단계에 둡니다(지침 8판, 2026-12-16).
export const SHAPES: Shape[] = [
  { key: 'p', group: 'build', name: '주장 한 문장', desc: '내 생각을 한 문장으로', slots: [{ kind: 'P', field: 'p' }] },
  { key: 'pr', group: 'build', name: '주장에 근거 하나', desc: '왜 그런지 붙이기', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }] },
  { key: 'prr', group: 'build', name: '근거 둘', desc: '서로 다른 까닭 둘', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'R2', field: 'r2' }] },
  { key: 'pick', group: 'build', name: '근거 셋에서 하나 고르기', desc: '셋을 쓰고 가장 센 하나를 고름', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'R2', field: 'r2' }, { kind: 'R2', field: 'r3' }, { kind: 'PICK' }] },
  { key: 'pre', group: 'build', name: '근거에 증명 하나', desc: '근거를 받치는 확인할 수 있는 것', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'E', field: 'e', indent: true }] },
  { key: 'pree', group: 'build', name: '증명 둘', desc: '종류가 다른 증명 둘', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'E', field: 'e', indent: true }, { kind: 'E2', field: 'e2', indent: true }] },

  { key: 'basic', group: 'close', name: '기본 네 문장', desc: '주장, 근거, 증명, 다시 주장', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'E', field: 'e', indent: true }, { kind: 'Z', field: 'p2' }] },
  { key: 'all3', group: 'close', name: '근거 셋 다 살리기', desc: '근거 셋을 모두 주장 아래에', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'R2', field: 'r2' }, { kind: 'R2', field: 'r3' }, { kind: 'ZZ', field: 'p2' }] },
  { key: 'rere', group: 'close', name: '근거 둘, 증명 둘', desc: '근거마다 자기 증명을', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'E', field: 'e', indent: true }, { kind: 'R2', field: 'r2' }, { kind: 'E', field: 'er2', indent: true }, { kind: 'ZZ', field: 'p2' }] },
  { key: 'rerere', group: 'close', name: '근거 셋, 증명 셋', desc: '근거 셋에 증명을 하나씩', slots: [{ kind: 'P', field: 'p' }, { kind: 'R', field: 'r' }, { kind: 'E', field: 'e', indent: true }, { kind: 'R2', field: 'r2' }, { kind: 'E', field: 'er2', indent: true }, { kind: 'R2', field: 'r3' }, { kind: 'E', field: 'er3', indent: true }, { kind: 'ZZ', field: 'p2' }] },
];

export const TOPICS: string[] = data.topics;
export const EXAMPLES = data.examples as (Record<Field, string> & { no: number; level: string; q: string })[];

export type LadderId = 'build' | 'close';
export const LADDERS: { id: LadderId; name: string; what: string; stage: string; code: number[] }[] = [
  { id: 'build', name: '한 칸씩 쓰기 · 말 세우기', what: '주장 한 문장에서 시작해 근거와 증명을 하나씩 늘려 씁니다. 앞 칸을 마쳐야 다음 칸이 열립니다.', stage: '3단계 · 내 문장으로 써 보기', code: [1, 2, 3] },
  { id: 'close', name: '한 칸씩 쓰기 · 네 칸으로 맺기', what: '주장, 근거, 증명을 쓰고 처음의 주장을 다른 말로 한 번 더 말하며 맺습니다.', stage: '3단계 · 내 문장으로 써 보기', code: [1, 2, 3, 1] },
];
export const ladderById = (id: string) => LADDERS.find((l) => l.id === id);
export const ladderParams = () => LADDERS.map((l) => ({ id: l.id }));

export const filled = (t: string) => t.trim().length >= 2;

// ── 내 글 살펴보기 ──
// 다 쓴 사다리를 칸마다 살펴 '잘된 점'과 '다시 볼 점'을 질문으로 돌려줍니다. 점수는 매기지 않습니다.
// AI가 아니라 낱말을 보고 짚는 규칙이라 맞지 않을 수 있습니다. 고칠지는 쓴 사람이 정합니다.
export type Note = { good: boolean; text: string };
export type CellReview = { index: number; tone: Tone; notes: Note[] };

const ALL_WORDS = /(모두|모든|항상|언제나|늘|절대|다들|누구나|아무도|전부|무조건)/;
const HEARSAY = /(라고 한다|다고 한다|래요|대요|다들 그렇게|전문가들은|사람들이 그러)/;
const CONCRETE = /(\d|어제|오늘|지난|이번|날|때|번|명|시간|분|주일|달|학년)/;
const NUMBER = /\d|(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s?(번|명|개|권|날|시간|분)/;
const REASON_END = /(때문|니까|어서|아서|해서|라서|므로|으므로)/;
const EMPTY_REASON = /(그냥|그렇기|원래)/;
const OPINION = /(너무|엉망|최악|짜증)/;
const NEXT_ACTION = /(하자|자고|제안한다|건의|요청|주세요|합시다|해 보자|부터 )/;
const HEDGE = /(것 같다|것 같아|듯하다)/;
const ONE_TIME = /(던 날|어제|오늘|한 번|하루|지난 [월화수목금토일]요일)/;
const MANY_TIMES = /(마다|매일|매주|날마다|여러 번|자주|[두세네] 번|\d+\s?번 (가운데|중))/;

const words = (t: string) => (t.match(/[가-힣A-Za-z0-9]{2,}/g) ?? []).map((w) => w.slice(0, 2));
function overlap(a: string, b: string) {
  const wa = new Set(words(a));
  const wb = words(b);
  return wb.length ? wb.filter((w) => wa.has(w)).length / wb.length : 0;
}
const sentences = (t: string) => t.split(/[.!?。]\s*/).filter((x) => x.trim().length > 1).length;

export function reviewLadder(slots: Slot[], texts: string[]): CellReview[] {
  const claim = texts[0] ?? '';
  const reasons: string[] = [];
  const proofs: string[] = [];
  return slots.map((slot, i) => {
    const tone = CELL[slot.kind].tone;
    const t = texts[i].trim();
    const notes: Note[] = [];
    const closing = slot.kind === 'Z' || slot.kind === 'ZZ';

    if (tone === 'P' && !closing) {
      if (/\?\s*$/.test(t)) notes.push({ good: false, text: '물음으로 끝났어요. 주장은 내 생각을 말하는 문장이에요.' });
      else notes.push({ good: true, text: '내 생각을 말하는 문장이에요.' });
      if (sentences(t) > 1) notes.push({ good: false, text: '두 문장 이상이에요. 한 문장으로 줄여 볼까요?' });
      if (HEDGE.test(t)) notes.push({ good: false, text: "'~것 같다' 대신 분명하게 말해 보면 어떨까요?" });
    }
    if (tone === 'R') {
      if (EMPTY_REASON.test(t)) notes.push({ good: false, text: "'그냥'처럼 빈 근거가 아닌지 살펴보세요. 무엇이 왜 그런지 들어 있나요?" });
      if (!REASON_END.test(t)) notes.push({ good: false, text: "'~때문이다'로 끝내 보면 근거인지 더 잘 보여요." });
      else notes.push({ good: true, text: '근거를 말하는 꼴로 썼어요.' });
      if (claim && overlap(claim, t) > 0.7) notes.push({ good: false, text: '주장을 거의 그대로 되풀이한 것은 아닌가요?' });
      if (reasons.some((r) => overlap(r, t) > 0.6)) notes.push({ good: false, text: '앞 근거와 비슷해요. 다른 까닭을 찾아볼까요?' });
      reasons.push(t);
    }
    if (tone === 'E') {
      if (ALL_WORDS.test(t)) notes.push({ good: false, text: "'모두, 항상' 같은 말이 있어요. 일부를 전체로 넓히지 않았나요?" });
      if (HEARSAY.test(t)) notes.push({ good: false, text: '들은 말이에요. 누가, 어디서 말했는지 적을 수 있나요?' });
      if (NUMBER.test(t)) notes.push({ good: true, text: '숫자가 들어 있어 확인하기 쉬워요.' });
      else if (CONCRETE.test(t)) notes.push({ good: true, text: '언제, 어디서 있었던 일인지 들어 있어요.' });
      else notes.push({ good: false, text: '언제, 누가, 몇 번처럼 확인할 수 있는 내용을 넣어 볼까요?' });
      if (ONE_TIME.test(t) && !MANY_TIMES.test(t)) notes.push({ good: false, text: '한 번 있었던 일이에요. 다른 날에도 그랬는지 덧붙일 수 있나요?' });
      if (proofs.some((e) => overlap(e, t) > 0.6)) notes.push({ good: false, text: '앞 증명과 비슷해요. 종류가 다른 증명(사실, 숫자, 다른 사람의 말)은 어떨까요?' });
      proofs.push(t);
    }
    if (closing) {
      if (NEXT_ACTION.test(t)) notes.push({ good: false, text: '다음 할 일이 붙은 것 같아요. 다시 주장은 처음의 주장만 다른 말로 한 번 더 말해요.' });
      if (claim && overlap(claim, t) > 0.85) notes.push({ good: false, text: '처음 주장과 거의 같은 문장이에요. 다른 표현으로 바꿔 볼까요?' });
      else if (claim && overlap(claim, t) < 0.15) notes.push({ good: false, text: '처음 주장과 같은 이야기인가요? 주장에 쓴 낱말이 거의 없어요.' });
      else if (!NEXT_ACTION.test(t)) notes.push({ good: true, text: '처음의 주장을 다른 말로 맺었어요.' });
    }
    if (tone !== 'PICK' && OPINION.test(t)) notes.push({ good: false, text: "'너무, 엉망' 같은 느낌 낱말은 본 대로의 말로 바꿔 볼 수 있어요." });
    return { index: i, tone, notes };
  });
}

/** 다시 볼 점이 가장 많은 칸 하나(같으면 앞 칸). 없으면 null */
export function weakestCell(reviews: CellReview[]): CellReview | null {
  let best: CellReview | null = null;
  let count = 0;
  for (const c of reviews) {
    if (c.tone === 'PICK') continue;
    const n = c.notes.filter((x) => !x.good).length;
    if (n > count) {
      best = c;
      count = n;
    }
  }
  return best;
}

// ── 저장(이 기기의 브라우저에만) ──
export type LadderRecord = { id: string; shape: string; topic?: string; picked?: number; sentences: string[]; checks: boolean[][]; updatedAt: string };
const DRAFT = 'samji-all:ladder-draft:';
const RECORDS = 'samji-all:ladder-records';

export function loadDraft(key: string): LadderRecord | null {
  try {
    const raw = localStorage.getItem(DRAFT + key);
    return raw ? (JSON.parse(raw) as LadderRecord) : null;
  } catch {
    return null;
  }
}
export function saveDraft(key: string, rec: LadderRecord) {
  try {
    localStorage.setItem(DRAFT + key, JSON.stringify(rec));
  } catch {
    /* 저장이 막힌 브라우저에서는 그냥 넘어갑니다 */
  }
}
export function clearDraft(key: string) {
  try {
    localStorage.removeItem(DRAFT + key);
  } catch {}
}
export function saveRecord(rec: LadderRecord) {
  try {
    const all = (JSON.parse(localStorage.getItem(RECORDS) ?? '[]') as LadderRecord[]).filter((r) => r.id !== rec.id);
    all.push(rec);
    localStorage.setItem(RECORDS, JSON.stringify(all.slice(-100)));
  } catch {}
}
export const newId = () => String(Date.now()) + Math.random().toString(16).slice(2);
