import Speak from '../../../components/Speak';

// 다른 앱에 끼워 넣는 30초 말하기 화면
export default function EmbedSpeak() {
  return (
    <main className="embed">
      <h1>30초 말하기</h1>
      <Speak />
    </main>
  );
}
