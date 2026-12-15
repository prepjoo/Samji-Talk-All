// 쓰지 않는 말 검사. 화면에 나가는 글에 옛 말이 섞이지 않았는지 봅니다.
// 돌리기: npm run check
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BANNED = ['삼톡', '삼지 토크', '삼지 코드', '태극 체크', '태극 토크', '체크태극', '세 틀', '저울', '말뭉치', '글 뭉치', '파워넘버', '1234', '1-2-3-4', 'AHWA', '프랩', '체크카드', '卍', '나비 구조', '들머리', '용마루'];
// '틀'은 '틀리다', '이틀'과 겹치므로 따로 봅니다.
const FRAME = /(?<!이)틀(?![리렸린릴림])/; // '이틀'(두 날)은 뺍니다

const root = new URL('..', import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|json|css)$/.test(name)) files.push(p);
  }
})(join(root, 'src'));
files.push(join(root, 'content', 'ai-tools.ts'), join(root, 'content', 'games.json'), join(root, 'content', 'dance.json'), join(root, 'content', 'ladder.json'), join(root, 'content', 'speak.json'), join(root, 'content', 'aicheck.json'), join(root, 'content', 'expcard.json'), join(root, 'content', 'study.json'), join(root, 'content', 'deck12.json'), join(root, 'content', 'compare.json'), join(root, 'content', 'drill.json'), join(root, 'content', 'fived.json'));
for (const n of ['app.js', 'data.js', 'index.html']) files.push(join(root, 'public', 'code-app', n));

let bad = 0;
const report = (where, word, line) => {
  bad++;
  console.log(`✗ ${where}: '${word}' → ${line.trim().slice(0, 80)}`);
};
const scan = (where, text) => {
  text.split('\n').forEach((line, i) => {
    for (const w of BANNED) if (line.includes(w) && !(w === '1234' && where.includes('code-app'))) report(`${where}:${i + 1}`, w, line);
    if (FRAME.test(line)) report(`${where}:${i + 1}`, '틀', line);
  });
};

for (const f of files) scan(f.replace(root, ''), readFileSync(f, 'utf8'));

// 기능 대장: 옛 이름(old)과 메모(note)는 저자용이라 빼고, 화면에 나가는 이름과 설명만 봅니다.
const data = JSON.parse(readFileSync(join(root, 'content', 'features.json'), 'utf8'));
for (const s of data.stages) scan(`features.json 단계 ${s.id}`, `${s.label} ${s.title} ${s.lead}`);
for (const f of data.features) scan(`features.json 기능 ${f.id}`, `${f.name} ${f.what}`);

// 1·2단계 화면에는 세 코드의 이름이 먼저 나오면 안 됩니다.
const EARLY = ['start', 's1', 's2', 's2a', 's2b', 's2c'];
const NAMES = /프렙|아하|크립|PREP|AWHA|CRIB|균형체크/;
for (const s of data.stages) if (EARLY.includes(s.id) && NAMES.test(`${s.title} ${s.lead}`)) report(`단계 ${s.id}`, '이름이 먼저 나옴', s.title);
for (const f of data.features) if (EARLY.includes(f.stage) && NAMES.test(`${f.name} ${f.what}`)) report(`기능 ${f.id}`, '이름이 먼저 나옴', f.name);

// 워드댄싱과 놀이는 1·2단계 화면이라 세 코드의 이름이 나오면 안 됩니다. ('좋아하는'의 '아하'는 빼고 봅니다)
const EARLY_NAMES = /프렙|크립|PREP|AWHA|CRIB|균형체크|(?<![가-힣])아하/;
for (const name of ['dance.json', 'games.json', 'ladder.json', 'aicheck.json', 'study.json']) {
  readFileSync(join(root, 'content', name), 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (EARLY_NAMES.test(line)) report(`${name}:${i + 1}`, '이름이 먼저 나옴', line);
    });
}

// 창업자의 방(public/rooms-app)도 지금의 낱말로 고쳐 씁니다(저자 2026-12-15). 화면 코드와 자료의 글을 모두 봅니다.
// '틀'은 물건을 찍어 내는 틀(쇠틀, 레고 틀, 템플릿)처럼 본뜻으로 쓴 곳이 있어, 코드를 가리키던 꼴만 봅니다.
const ROOM_WORDS = [...BANNED.filter((w) => w !== '1234'), '접시', '저울달기', 'BALANCE', '반박 카드', '결론(주장)', '증명(사례)', '세 가지 틀', '틀마다', '①', '②', '③', '④'];
for (const n of ['app.js', 'data.js', 'practice.js', 'edit.js', 'index.html']) {
  const t = readFileSync(join(root, 'public', 'rooms-app', n), 'utf8');
  for (const w of ROOM_WORDS) if (t.includes(w)) report(`rooms-app/${n}`, w, '옛 말이 남음');
}

// 대장의 짜임 검사
const ids = new Set();
for (const f of data.features) {
  if (ids.has(f.id)) report(`기능 ${f.id}`, '번호 겹침', f.name);
  ids.add(f.id);
  if (!data.stages.some((s) => s.id === f.stage)) report(`기능 ${f.id}`, '없는 단계', f.stage);
  for (const a of f.from) if (!data.apps[a]) report(`기능 ${f.id}`, '없는 앱', a);
  if (f.status === 'moved' && !f.path) report(`기능 ${f.id}`, '새 화면인데 주소 없음', f.name);
  if (f.status === 'linked' && !(f.app && f.url)) report(`기능 ${f.id}`, '옛 화면인데 주소 없음', f.name);
}

console.log(bad ? `\n걸린 곳 ${bad}개` : `쓰지 않는 말 검사 통과 (파일 ${files.length}개, 기능 ${data.features.length}개)`);
process.exit(bad ? 1 : 0);
