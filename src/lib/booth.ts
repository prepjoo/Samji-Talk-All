import data from '../../content/speak.json';

// 박람회 모드와 결과 화면이 함께 쓰는 것

export type FrameId = 'P' | 'A' | 'C';
export type BoothQ = { id: string; frame: FrameId; area: string; who: string; text: string; example: string[] };

// 감수 전인 영역(held.areas)은 빼고 내놓습니다. 30초 말하기도 이 목록을 씁니다.
const HELD = new Set(data.held.areas);
export const BOOTH_QS = (data.questions2 as BoothQ[]).filter((q) => !HELD.has(q.area));
export const FRAMES = data.frames as { id: FrameId; name: string; code: number[]; when: string; heart: string; cells: { no: number; name: string; q: string; lead: string }[] }[];
export const CHECKS = data.checks as Record<FrameId, { name: string; sides: { name: string; what: string }[]; ask: string }>;
export const frameOf = (id: FrameId) => FRAMES.find((f) => f.id === id)!;

// 결과를 주소에 담는 꼴: 질문.코드.두 쪽 (예: M-09.P.10). 답 문장과 개인정보는 담지 않습니다.
export type Result = { qid: string; frame: FrameId; sides: [boolean, boolean] };
export const encodeResult = (r: Result) => `${r.qid}.${r.frame}.${r.sides[0] ? 1 : 0}${r.sides[1] ? 1 : 0}`;
export function decodeResult(s: string | null): Result | null {
  const m = /^([MB]-\d{2})\.([PAC])\.([01])([01])$/.exec(s ?? '');
  if (!m || !BOOTH_QS.some((q) => q.id === m[1])) return null;
  return { qid: m[1], frame: m[2] as FrameId, sides: [m[3] === '1', m[4] === '1'] };
}

// 결과 그림(1080×1920). 답 문장은 넣지 않습니다.
export function drawResult(r: Result): string {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext('2d')!;
  const f = frameOf(r.frame);
  const check = CHECKS[r.frame];
  const both = r.sides[0] && r.sides[1];
  g.fillStyle = '#1f2f56';
  g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#f7f5f0';
  g.fillRect(60, 60, 960, 1800);
  g.textAlign = 'center';
  g.fillStyle = '#1f2f56';
  g.font = '900 92px sans-serif';
  g.fillText('내 말로 증명했다!', 540, 330);
  g.font = '500 44px sans-serif';
  g.fillStyle = '#5a6475';
  g.fillText('삼지작법 30초 말하기', 540, 420);
  // 토크코드 동그라미
  const colors: Record<number, string> = { 1: '#c62828', 2: '#1565c0', 3: '#2e7d32' };
  f.code.forEach((n, i) => {
    const x = 540 + (i - 1.5) * 170;
    g.fillStyle = colors[n];
    g.beginPath();
    g.arc(x, 700, 68, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '900 80px sans-serif';
    g.fillText(String(n), x, 728);
    g.fillStyle = '#1c2433';
    g.font = '700 34px sans-serif';
    g.fillText(f.cells[i].name, x, 830);
  });
  g.fillStyle = '#1c2433';
  g.font = '900 84px sans-serif';
  g.fillText(f.name, 540, 1000);
  g.font = '500 44px sans-serif';
  g.fillStyle = '#5a6475';
  g.fillText(`균형체크 · ${check.name}`, 540, 1180);
  g.font = '900 120px sans-serif';
  g.fillStyle = both ? '#2e7d32' : '#b26a00';
  g.fillText(both ? '있다' : '비어 있다', 540, 1340);
  g.font = '500 40px sans-serif';
  g.fillStyle = '#1c2433';
  const line = both ? `${check.sides[0].name}과 ${check.sides[1].name}, 두 쪽이 다 있습니다` : `${check.sides.filter((_, i) => !r.sides[i]).map((x) => x.name).join(', ')} 쪽을 채우면 됩니다`;
  g.fillText(line, 540, 1430);
  g.font = '500 34px sans-serif';
  g.fillStyle = '#5a6475';
  g.fillText('삼지작법, 옛 불교 논리학에서 온 세 마디 말하기', 540, 1740);
  g.fillText('점수는 없습니다. 답 문장은 담기지 않습니다.', 540, 1795);
  return c.toDataURL('image/png');
}

// ── 부스 통계: 숫자만, 이 기기 안에만 ──
export type Day = { n: number; P: number; A: number; C: number; has: number; student: number; teacher: number; other: number; again: number };
const STAT = 'samji-all:booth-stats';
const blank = (): Day => ({ n: 0, P: 0, A: 0, C: 0, has: 0, student: 0, teacher: 0, other: 0, again: 0 });
export function loadStats(): Record<string, Day> {
  try {
    return JSON.parse(localStorage.getItem(STAT) ?? '{}');
  } catch {
    return {};
  }
}
export function addStat(change: (d: Day) => void) {
  try {
    const all = loadStats();
    const key = new Date().toLocaleDateString('sv-SE');
    const d = { ...blank(), ...(all[key] ?? {}) };
    change(d);
    all[key] = d;
    localStorage.setItem(STAT, JSON.stringify(all));
  } catch {
    /* 저장이 막힌 기기에서는 세지 않습니다 */
  }
}
export function statsCsv(): string {
  const all = loadStats();
  const head = '날짜,체험,프렙,아하,크립,두 쪽이 다 있다,학생,선생님,일반,다시 하기';
  const rows = Object.keys(all).sort().map((k) => {
    const d = all[k];
    return [k, d.n, d.P, d.A, d.C, d.has, d.student, d.teacher, d.other, d.again].join(',');
  });
  return '﻿' + [head, ...rows].join('\n');
}
