import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Script, runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const source = (path) => readFileSync(new URL(path, root), 'utf8');
const window = {};
runInNewContext(source('src/catalog.js'), { window });
const { games, roundSeconds } = window.VoxelStudio;
assert.ok(Number.isInteger(roundSeconds) && roundSeconds > 0, 'roundSeconds 확인');
assert.ok(Object.keys(games).length > 0, '카탈로그에 게임을 한 개 이상 등록하세요.');

const javascriptFiles = readdirSync(fileURLToPath(new URL('src/', root)), { recursive: true })
  .filter((name) => name.endsWith('.js'));
for (const path of javascriptFiles) {
  new Script(source('src/' + path), { filename: path });
}

for (const [id, game] of Object.entries(games)) {
  assert.match(id, /^[a-z][a-z0-9-]*$/);
  for (const field of ['name', 'title', 'description', 'help']) {
    assert.ok(game[field]?.trim(), id + '의 ' + field + ' 확인');
  }
  for (const field of ['cover', 'companion', 'module']) {
    assert.match(game[field], /^(assets|src)\/[a-zA-Z0-9/._-]+$/);
    assert.ok(!game[field].includes('..'), game[field]);
    assert.ok(readFileSync(new URL(game[field], root)).length > 0, game[field]);
  }
  const registration = { VoxelGames: {} };
  runInNewContext(source(game.module), { window: registration });
  assert.equal(typeof registration.VoxelGames[id], 'function', game.module);
}

const questions = JSON.parse(source('assets/data/questions.json'));
const ids = new Set();
for (const q of questions) {
  assert.ok(typeof q.id === 'string' && !ids.has(q.id), q.id);
  assert.ok(Number.isInteger(q.grade) && q.grade >= 3 && q.grade <= 12, q.id);
  assert.ok(q.prompt?.trim() && q.choices?.length >= 2 && q.choices.length <= 4, q.id);
  assert.ok(q.choices.every((choice) => typeof choice === 'string' && choice.trim()), q.id);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.choices.length, q.id);
  ids.add(q.id);
}
for (const [low, high] of [[3, 4], [5, 6], [7, 9], [10, 12]]) {
  assert.ok(questions.some((q) => q.grade >= low && q.grade <= high), '빈 학년군 ' + low);
}
console.log('게임 ' + Object.keys(games).length + '종, 예시 문제 ' + questions.length + '개, 에셋 경로 검증 통과');
