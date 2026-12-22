// 실행: node --test plugins/voxel-engine-kit/tests/kit.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const VoxelMesh = require('../skills/voxel-meshing/assets/voxel-mesh.js');
const VoxelWorld = require('../skills/voxel-world/assets/voxel-world.js');
const VoxelGLB = require('../skills/voxel-rig-export/assets/voxel-glb.js');

const inside = (size, fill) => (x, y, z) =>
  x >= 0 && y >= 0 && z >= 0 && x < size[0] && y < size[1] && z < size[2] ? fill(x, y, z) : 0;

// 면의 넓이, 감긴 방향, 법선이 서로 맞는지 확인하고 전체 겉넓이를 돌려준다.
function area({ positions: p, normals: n, indices }) {
  let total = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    const e = [0, 1, 2].map((k) => p[b + k] - p[a + k]), f = [0, 1, 2].map((k) => p[c + k] - p[a + k]);
    const cross = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    assert.ok(cross[0] * n[a] + cross[1] * n[a + 1] + cross[2] * n[a + 2] > 0, '삼각형이 바깥을 향해야 한다');
    total += Math.hypot(...cross) / 2;
  }
  return total;
}

// 닫힌 표면이면 모든 변이 서로 반대 방향으로 한 번씩 나온다.
function closed(indices) {
  const edges = new Map();
  for (let i = 0; i < indices.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = indices[i + k], b = indices[i + (k + 1) % 3];
    edges.set(a + '>' + b, (edges.get(a + '>' + b) ?? 0) + 1);
  }
  return [...edges].every(([id, count]) => count === 1 && edges.get(id.split('>').reverse().join('>')) === 1);
}

test('한 색 상자는 여섯 면으로 합쳐진다', () => {
  const size = [4, 5, 6];
  const data = VoxelMesh.mesh(size, inside(size, () => 0xff0000));
  assert.equal(data.triangles, 12);
  assert.equal(area(data), 2 * (4 * 5 + 5 * 6 + 4 * 6));
});

test('합친 메시와 합치지 않은 메시의 겉넓이가 같다', () => {
  const size = [12, 12, 12];
  let seed = 7;
  const cells = Array.from({ length: 12 ** 3 }, () => ((seed = (seed * 16807) % 2147483647) % 10 < 4 ? [0xaa3322, 0x33aa22][seed % 2] : 0));
  const get = inside(size, (x, y, z) => cells[x + 12 * (y + 12 * z)]);
  const merged = VoxelMesh.mesh(size, get), plain = VoxelMesh.mesh(size, get, { merge: false });
  assert.equal(area(merged), area(plain));
  assert.ok(merged.triangles < plain.triangles);
});

test('색이 다른 칸은 합치지 않는다', () => {
  const size = [2, 1, 1];
  assert.equal(VoxelMesh.mesh(size, inside(size, (x) => (x ? 0x0000ff : 0xff0000))).triangles, 20);
});

test('이웃 청크와 맞닿은 면은 만들지 않는다', () => {
  const data = VoxelMesh.mesh([4, 4, 4], (x, y, z) => (y >= 0 && y < 4 ? 0x88aa66 : 0));
  assert.equal(data.triangles, 4);
});

test('둥근 메시는 닫혀 있고 바깥을 향한다', () => {
  const data = VoxelMesh.smooth([16, 16, 16], (x, y, z) => 5 - Math.hypot(x - 8, y - 8, z - 8));
  assert.ok(closed(data.indices));
  const sphere = 4 * Math.PI * 25;
  assert.ok(Math.abs(area(data) - sphere) / sphere < 0.05);
  for (let i = 0; i < data.positions.length; i += 3) {
    const r = Math.hypot(...[0, 1, 2].map((k) => data.positions[i + k] - 8));
    assert.ok(Math.abs(r - 5) < 0.3);
  }
});

test('둥근 청크 두 개를 이으면 한 덩어리와 같은 면이 나온다', () => {
  const density = (x, y, z) => 5 - Math.hypot(x - 8, y - 8, z - 8);
  const whole = VoxelMesh.smooth([16, 16, 16], density);
  const left = VoxelMesh.smooth([8, 16, 16], density);
  const right = VoxelMesh.smooth([8, 16, 16], (x, y, z) => density(x + 8, y, z));
  assert.equal(left.triangles + right.triangles, whole.triangles);
});

const flat = () => {
  const world = new VoxelWorld({ generate: (x, y) => (y < 4 ? 0x77aa55 : 0), chunk: 8, height: 16 });
  while (world.update(0, 0, { radius: 2, budget: 50 }).waiting);
  return world;
};

test('음수 좌표도 같은 칸을 가리킨다', () => {
  const world = flat();
  assert.ok(world.set(-1, 5, -7, 0x123456));
  assert.equal(world.get(-1, 5, -7), 0x123456);
  assert.equal(world.get(0, 5, -7), 0);
});

test('청크를 내렸다 다시 읽어도 편집이 남는다', () => {
  const world = flat();
  world.set(1, 3, 1, 0);
  world.update(500, 0, { radius: 1, budget: 50 });
  assert.equal(world.loaded(1, 3, 1), false);
  world.update(0, 0, { radius: 1, budget: 50 });
  assert.equal(world.get(1, 3, 1), 0);
  assert.notEqual(world.get(2, 3, 1), 0);
});

test('경계 칸을 고치면 이웃 청크도 다시 그린다', () => {
  const world = flat();
  world.takeDirty(1000);
  world.set(7, 3, 3, 0);
  assert.deepEqual(new Set(world.takeDirty(10).map((job) => job.id)), new Set(['0,0,0', '1,0,0']));
});

test('빠르게 떨어져도 바닥에 서고, 벽을 뚫지 않는다', () => {
  const world = flat();
  const landed = world.move([2.5, 12, 2.5], [0, -40, 0], [0.8, 1.8]);
  assert.ok(landed.grounded && Math.abs(landed.position[1] - 4) < 0.001);
  for (let y = 4; y < 8; y++) for (let z = -8; z < 8; z++) world.set(6, y, z, 0x999999);
  const walked = world.move(landed.position, [30, -0.1, 0.3], [0.8, 1.8]);
  assert.equal(walked.hit[0], 1);
  assert.ok(walked.position[0] + 0.4 <= 6);
  assert.ok(Math.abs(walked.position[2] - 2.8) < 1e-9, '벽을 따라 미끄러진다');
});

test('읽지 않은 청크에서는 멈춘다', () => {
  const world = new VoxelWorld({ generate: () => 0, chunk: 8, height: 16 });
  world.load(0, 0, 0);
  const { position } = world.move([4, 2, 4], [20, 0, 0], [0.8, 1.8]);
  assert.ok(position[0] + 0.4 <= 8);
});

test('광선이 맞은 칸과 그 앞 칸을 알려 준다', () => {
  const hit = flat().raycast([0.5, 10.5, 0.5], [0, -1, 0]);
  assert.deepEqual(hit.cell, [0, 3, 0]);
  assert.deepEqual(hit.previous, [0, 4, 0]);
  assert.equal(hit.distance, 6.5);
  assert.equal(flat().raycast([0.5, 10.5, 0.5], [0, 1, 0]), null);
});

test('기둥을 부수면 위쪽만 떨어지고 땅은 남는다', () => {
  const world = flat();
  for (let y = 4; y < 12; y++) world.set(2, y, 2, 0xc08040);
  for (let x = 1; x < 4; x++) world.set(x, 12, 2, 0xc08040);
  const { removed, pieces } = world.blast([2.5, 6.5, 2.5], 1);
  assert.equal(removed.length, 3);
  assert.equal(pieces.length, 1);
  assert.equal(pieces[0].length, 4 + 3);
  assert.equal(world.get(2, 4, 2), 0xc08040);
  assert.equal(world.get(2, 12, 2), 0);
});

test('GLB의 길이, 정렬, 노드 구조가 맞다', () => {
  const size = [2, 2, 2], mesh = VoxelMesh.mesh(size, inside(size, () => 0x3366cc));
  const glb = VoxelGLB.encode({
    parts: [{ name: 'body', mesh }, { name: 'arm', parent: 'body', position: [2, 2, 1], mesh }],
    clips: [{ name: 'wave', tracks: [{ part: 'arm', path: 'rotation', times: [0, 0.5, 1], values: [0, 60, 0].map((d) => VoxelGLB.turn('z', d)) }] }],
  });
  const view = new DataView(glb.buffer), length = view.getUint32(12, true);
  assert.equal(view.getUint32(8, true), glb.length);
  assert.equal(length % 4, 0);
  const json = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + length)));
  assert.deepEqual(json.nodes[0].children, [1]);
  assert.equal(json.animations[0].channels[0].target.node, 1);
  assert.throws(() => VoxelGLB.encode({ parts: [{ name: 'a', parent: 'b' }, { name: 'b', parent: 'a' }] }), /돌고/);
});
