'use client';

import { useEffect, useState } from 'react';
import data from '../../content/compare.json';
import speak from '../../content/speak.json';
import s from './study.module.css';

// 어느 답이 더 끌립니까(3단계). 같은 장면에서 그냥 한 말과 삼지토크로 한 말을 이름을 가리고 나란히 봅니다.
// 정답은 없습니다. 고른 뒤에 두 말의 좋은 점과 아쉬운 점을 함께 보여 줍니다.

type Side = { text?: string; cells?: string[]; react: string; good: string[]; bad: string[] };
type Scene = { frame: 'P' | 'A' | 'C'; scene: string; plain: Side; samji: Side };
const SCENES = data.scenes as Scene[];
const FRAMES = speak.frames as { id: string; name: string; code: number[]; cells: { no: number; name: string }[] }[];

export default function Compare() {
  const [n, setN] = useState(0);
  const [swap, setSwap] = useState(false);
  const [pick, setPick] = useState<'A' | 'B' | null>(null);
  useEffect(() => setSwap(Math.random() < 0.5), [n]);

  const sc = SCENES[n];
  const f = FRAMES.find((x) => x.id === sc.frame)!;
  const sides: { key: 'A' | 'B'; kind: 'plain' | 'samji'; side: Side }[] = swap
    ? [{ key: 'A', kind: 'samji', side: sc.samji }, { key: 'B', kind: 'plain', side: sc.plain }]
    : [{ key: 'A', kind: 'plain', side: sc.plain }, { key: 'B', kind: 'samji', side: sc.samji }];

  return (
    <div className={s.root}>
      <section className={s.panel}>
        <div className={s.tabs} role="group" aria-label="장면 고르기">
          {SCENES.map((x, i) => (
            <button key={i} type="button" aria-pressed={n === i} onClick={() => { setN(i); setPick(null); }}>장면 {['첫째', '둘째', '셋째'][i]}</button>
          ))}
        </div>
        <p className={s.weak}>{sc.scene}</p>
        <p><b>어느 말이 더 끌립니까?</b> 정답은 없습니다.</p>
        <div className={s.pair}>
          {sides.map(({ key, kind, side }) => (
            <div key={key} className={`${s.side} ${pick === key ? s.picked : ''}`}>
              <p className={s.sideName}>{key}{pick && <em> · {kind === 'samji' ? `${f.name}으로 한 말` : '그냥 한 말'}</em>}</p>
              {side.text ? (
                <p>{side.text}</p>
              ) : (
                side.cells!.map((t, i) => (
                  <p key={i}>
                    {pick && <><span className={`n n${f.cells[i].no}`}>{f.cells[i].no}</span> <b>{f.cells[i].name}</b> </>}
                    {t}
                  </p>
                ))
              )}
              {!pick && <button type="button" onClick={() => setPick(key)}>{key}가 더 끌린다</button>}
              {pick && (
                <dl className={s.notes}>
                  <div><dt>듣는 사람</dt><dd>{side.react}</dd></div>
                  <div><dt>좋은 점</dt><dd>{side.good.join(' ')}</dd></div>
                  <div><dt>아쉬운 점</dt><dd>{side.bad.join(' ')}</dd></div>
                </dl>
              )}
            </div>
          ))}
        </div>
        {pick && (
          <div className={s.foot}>
            <button type="button" className={s.quiet} onClick={() => { setN((n + 1) % SCENES.length); setPick(null); }}>다음 장면</button>
            <a className={s.linkBtn} href="/speak">30초 말하기로</a>
          </div>
        )}
      </section>
      <p className={s.soft}>지은 장면입니다. 어느 쪽이 늘 낫다는 뜻이 아닙니다. 코드로 한 말에도 아쉬운 점이 있습니다.</p>
    </div>
  );
}
