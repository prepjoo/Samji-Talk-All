import type { GameKey } from '../components/Play';

// 놀이마다의 이름, 한 줄 설명, 놓인 단계. 다음 놀이로 가는 길도 여기서 정합니다.
export const GAMES: { id: GameKey; name: string; what: string; stage: string }[] = [
  { id: 'find', name: '카드 찾기', what: '카드 넷 가운데 주장인 카드, 주장을 받치는 근거를 찾습니다.', stage: '1단계' },
  { id: 'counter', name: '반대 예 찾기', what: '"모두 그렇다"는 말이 맞지 않음을 보여 주는 그림을 찾습니다.', stage: '1단계' },
  { id: 'order', name: '순서 맞추기', what: '섞인 문장 카드 넷을 눌러 차례대로 놓습니다.', stage: '2단계' },
  { id: 'find2', name: '카드 찾기 · 한 걸음 더', what: '이유와 방법을 가르고, 부풀린 손실을 찾습니다.', stage: '2단계' },
];

export const gameById = (id: string) => GAMES.find((g) => g.id === id);
export const gameParams = () => GAMES.map((g) => ({ game: g.id }));
