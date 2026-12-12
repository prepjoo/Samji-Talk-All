'use client';

import { useMemo, useState } from 'react';
import { APPS, FEATURES, STAGES, STATUS_LABEL, hrefOf, type Status } from '../lib/features';

// 저자용 전체 지도. 옛 앱의 어느 기능이 새 자리 어디로 갔는지 한 표로 봅니다.
export default function MapTable() {
  const [app, setApp] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');

  const rows = useMemo(
    () =>
      FEATURES.filter(
        (f) =>
          (!app || f.from.includes(app)) &&
          (!status || f.status === status) &&
          (!q || `${f.name} ${f.what} ${f.old || ''} ${f.note || ''}`.includes(q)),
      ),
    [app, status, q],
  );

  const count = (s: Status) => FEATURES.filter((f) => f.status === s).length;
  const stageTitle = (id: string) => STAGES.find((s) => s.id === id)?.title || id;

  return (
    <>
      <p className="counts">
        모두 <b>{FEATURES.length}</b>개 · 새 화면 <b>{count('moved')}</b> · 옛 화면으로 열림 <b>{count('linked')}</b> · 준비 중{' '}
        <b>{count('planned')}</b>
      </p>
      <div className="filters">
        <label>
          옛 앱
          <select value={app} onChange={(e) => setApp(e.target.value)}>
            <option value="">모두</option>
            {Object.entries(APPS).map(([id, a]) => (
              <option key={id} value={id}>{a.name}</option>
            ))}
          </select>
        </label>
        <label>
          상태
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">모두</option>
            {Object.entries(STATUS_LABEL).map(([id, l]) => (
              <option key={id} value={id}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          찾기
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="기능 이름, 옛 이름" />
        </label>
        <span className="shown">{rows.length}개 보임</span>
      </div>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>새 자리</th>
              <th>기능</th>
              <th>하는 일</th>
              <th>옛 앱 · 옛 이름</th>
              <th>상태</th>
              <th>메모</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => {
              const href = hrefOf(f);
              return (
                <tr key={f.id}>
                  <td data-th="새 자리">{stageTitle(f.stage)}</td>
                  <td data-th="기능">
                    {href ? (
                      <a href={href} target={f.path ? undefined : '_blank'} rel="noopener noreferrer">{f.name}</a>
                    ) : (
                      f.name
                    )}
                  </td>
                  <td data-th="하는 일">{f.what}</td>
                  <td data-th="옛 앱 · 옛 이름">
                    {f.from.map((a) => APPS[a].name).join(', ')}
                    {f.old && <small> · {f.old}</small>}
                  </td>
                  <td data-th="상태"><span className={`badge ${f.status}`}>{STATUS_LABEL[f.status]}</span></td>
                  <td data-th="메모">{f.note || ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
