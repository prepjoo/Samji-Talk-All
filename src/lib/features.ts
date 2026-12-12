import data from '../../content/features.json';

export type Status = 'moved' | 'linked' | 'planned';

export type Feature = {
  id: string;
  stage: string;
  name: string;
  what: string;
  from: string[];
  old?: string;
  app?: string;
  url?: string;
  path?: string;
  status: Status;
  note?: string;
};

export type Stage = { id: string; label: string; title: string; lead: string };

export const APPS = data.apps as Record<string, { name: string; base: string }>;
export const STAGES = data.stages as Stage[];
export const FEATURES = data.features as Feature[];

export const STATUS_LABEL: Record<Status, string> = {
  moved: '새 화면',
  linked: '옛 화면으로 열림',
  planned: '준비 중',
};

// 기능을 여는 주소. 새 화면이면 통합앱 안, 아니면 옛 앱의 그 자리.
export function hrefOf(f: Feature): string | null {
  if (f.path) return f.path;
  if (f.app && f.url) return APPS[f.app].base + f.url;
  return null;
}

export const byStage = (id: string) => FEATURES.filter((f) => f.stage === id);

// 배우는 길에 놓는 단계와 도구함에 놓는 단계
export const PATH_STAGES = ['start', 's1', 's2', 's2a', 's2b', 's2c', 's3', 'ai', 'record'];
export const TOOL_STAGES = ['tools', 'adult', 'event'];

// 단계마다 보여 주는 토크코드
export const STAGE_CODE: Record<string, number[]> = {
  s1: [1, 2, 3],
  s2a: [1, 2, 3, 1],
  s2b: [1, 2, 2, 1],
  s2c: [3, 2, 1, 2],
};
