import data from '../../content/study.json';
import dance from '../../content/dance.json';

// 연습 모듈: 코드마다 걸음(찾기 · 만들기 · 따져 보기), 수준별 예시, 고쳐 보기.

export type StudyId = 'first' | 'second' | 'third';
export const STUDY_IDS: StudyId[] = ['first', 'second', 'third'];
export const LEVELS = ['기초', '발전', '심화'] as const;
export type Level = (typeof LEVELS)[number];
export type Module = { code: number[]; goal: string; find: string; make: string; check: string; findLink?: string; makeLink?: string; labels?: string[] };
export type Fix = { level: string; text: string; weak: number; why: string };
export type Example = { level: string; title?: string; rows: { no: number; name: string; text: string }[]; after?: string };

export const STUDY = data as unknown as Record<StudyId, {
  name: string; lead: string; code: number[]; cells: string[]; heads: string[]; modules: Module[];
  fixChoices?: string[]; fixNums?: number[]; fix?: Fix[];
}>;
export const STAGE: Record<StudyId, string> = { first: '2단계 · 첫째 코드', second: '1단계 · 2를 하나 더', third: '2단계 · 셋째 코드' };

type Set = { topic: string; q: string; level: string; cards: Record<string, string> };
const SETS = dance.build.sets as Set[];

export function examples(id: StudyId): Example[] {
  if (id === 'first') {
    const s = STUDY.first;
    return SETS.map((x) => ({
      level: x.level,
      title: x.q,
      rows: [x.cards.p, x.cards.r, x.cards.e, x.cards.p2].map((text, i) => ({ no: s.code[i], name: s.cells[i], text })),
    }));
  }
  if (id === 'second') {
    // 주장과 이유는 워드댄싱의 주제 문장, 방법은 이 모듈의 문장 (앞의 열 주제)
    return data.second.how.map((h, i) => ({
      level: h.level,
      title: SETS[i].q,
      rows: [
        { no: 1, name: '주장', text: SETS[i].cards.p },
        { no: 2, name: '근거 (왜)', text: SETS[i].cards.r },
        { no: 2, name: '근거 (어떻게)', text: h.how },
      ],
    }));
  }
  const s = STUDY.third;
  return data.third.examples.map((x) => ({
    level: x.level,
    title: x.q,
    rows: x.rows.map((text, i) => ({ no: s.code[i], name: s.cells[i], text })),
    after: x.after,
  }));
}
export const ASK = data.second.ask;
export const ASK_WHY = data.second.askWhy as Record<string, string>;
export const LENS = data.lens;
