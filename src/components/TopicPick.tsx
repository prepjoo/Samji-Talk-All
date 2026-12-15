'use client';

import { useState } from 'react';
import { TOPICS } from '../lib/ladder';

// 질문 뽑기 단추. 저녁 식탁이나 모임에서 함께 뽑습니다.
export default function TopicPick() {
  const [t, setT] = useState('');
  return (
    <p className="pick">
      <button type="button" onClick={() => setT(TOPICS[Math.floor(Math.random() * TOPICS.length)])}>{t ? '다른 질문 뽑기' : '질문 뽑기'}</button>{' '}
      <b aria-live="polite">{t}</b>
    </p>
  );
}
