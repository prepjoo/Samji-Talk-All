'use client';

import { useState } from 'react';
import s from './study.module.css';

// 문의 보내기. 서버로 보내지 않고, 쓰는 분의 메일 앱을 엽니다. 받는 주소는 운영자가 설정한 값입니다.
const KINDS = ['쓰는 법', '고장 신고', '수업·모임에서 쓰기', '그 밖의 문의'];

export default function Contact({ to }: { to: string }) {
  const [kind, setKind] = useState(KINDS[0]);
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);
  const href = `mailto:${to}?subject=${encodeURIComponent(`[삼지토크 통합앱] ${kind}`)}&body=${encodeURIComponent(body)}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(`[${kind}]\n${body}`);
      setCopied(true);
    } catch {}
  }
  return (
    <div className={s.root}>
      <section className={s.panel}>
        <p><b>무엇에 관한 문의인가요?</b></p>
        <div className={s.tabs} role="group" aria-label="문의 종류">
          {KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}
        </div>
        <label className={s.field}>
          <span><b>내용</b> <em>어느 화면에서 무엇을 했는지 적어 주시면 빨리 찾을 수 있습니다</em></span>
          <textarea rows={6} value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        {to ? (
          <div className={s.foot}>
            {body.trim() ? <a className={s.linkBtn} href={href}>메일 앱으로 보내기</a> : <button type="button" disabled>메일 앱으로 보내기</button>}
            <button type="button" className={s.quiet} onClick={copy}>{copied ? '복사했어요' : '내용 복사'}</button>
          </div>
        ) : (
          <p className={s.answer}>문의를 받는 주소가 아직 정해지지 않았습니다. 정해지면 이 자리에 보내기 단추가 생깁니다.</p>
        )}
        <p className={s.soft}>이 화면은 글을 저장하거나 서버로 보내지 않습니다. 단추를 누르면 쓰시는 메일 앱이 열리고, 거기서 보내기를 눌러야 전해집니다. 어린이의 이름이나 연락처는 적지 마세요.</p>
      </section>
    </div>
  );
}
