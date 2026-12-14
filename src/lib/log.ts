// 날짜별 기록: 무엇을 했는지만 이 기기에 적습니다. 점수는 없습니다.

export type LogKind = 'speak' | 'check' | 'dance' | 'ladder' | 'card' | 'play' | 'after';
export type LogItem = { at: string; day: string; kind: LogKind; title: string; note?: string };

const KEY = 'samji-all:log';
export const KIND_NAME: Record<LogKind, string> = { speak: '30초 말하기', check: '균형체크', dance: '워드댄싱', ladder: '한 칸씩 쓰기', card: '경험카드', play: '놀이', after: '따져보기' };
export const dayKey = (d = new Date()) => d.toLocaleDateString('sv-SE'); // 2026-12-13 꼴

export function loadLog(): LogItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function addLog(kind: LogKind, title: string, note?: string) {
  try {
    const now = new Date();
    const list = loadLog();
    list.push({ at: now.toISOString(), day: dayKey(now), kind, title, note });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-1000)));
  } catch {
    /* 저장이 막힌 브라우저에서는 적지 않습니다 */
  }
}

// ── 기록 내보내기와 가져오기 ──
// 이 기기의 통합앱 기록 전부. AI 도구함의 암호와 박람회 부스 통계는 넣지 않습니다.
const SKIP = ['samji-all:pass', 'samji-all:booth-stats'];
export function exportAll(): string {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('samji-all:') && !SKIP.includes(k)) out[k] = localStorage.getItem(k) ?? '';
  }
  return JSON.stringify({ app: 'samji-talk-all', savedAt: new Date().toISOString(), data: out }, null, 1);
}
export function importAll(text: string): number {
  const v = JSON.parse(text);
  if (!v || v.app !== 'samji-talk-all' || typeof v.data !== 'object') throw new Error('not ours');
  let n = 0;
  for (const [k, val] of Object.entries(v.data as Record<string, unknown>)) {
    if (!k.startsWith('samji-all:') || SKIP.includes(k) || typeof val !== 'string') continue;
    JSON.parse(val); // 깨진 값은 여기서 걸러집니다
    localStorage.setItem(k, val);
    n += 1;
  }
  return n;
}
export function clearAll(): number {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith('samji-all:') && !SKIP.includes(k)) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
  return keys.length;
}
export function countOf(key: string): number {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (Array.isArray(v)) return v.length;
    if (v && typeof v === 'object') return Object.keys(v).length;
  } catch {}
  return 0;
}
