'use strict';

window.VoxelGames['crystal-trail'] = function createCrystalTrail(g) {
  const scene = g.scene;
  scene.background = new THREE.Color(0xaee4e6);
  scene.fog = new THREE.Fog(0xaee4e6, 22, 46);
  scene.add(new THREE.HemisphereLight(0xfcfff6, 0x648090, 0.93));
  const sun = new THREE.DirectionalLight(0xfff1cc, 1.32);
  sun.position.set(-6, 12, 5);
  scene.add(sun);

  const terrain = new THREE.Group();
  scene.add(terrain);
  const obstacles = [];
  const blocks = [
    [-3, 6, 0x386d5f], [3, 6, 0x487781],
    [-3, 2, 0x4d8a62], [3, 1, 0x5d8d68],
    [-5, -2, 0x41786c], [4, -1, 0x76669a],
    [-3, -6, 0x4b8176], [4, -6, 0x49748e],
    [-6, -10, 0x4f7770], [6, -9, 0x538974],
  ];
  const colors = [0xbbd7a3, 0xa9cfa7, 0xc2e0b5, 0xa0c7a1];
  function block(x, y, z, w, h, d, color, group = terrain) {
    return g.box(group, color, x, y, z, w, h, d);
  }
  function tree(x, z, size) {
    block(x, 0.52, z, 0.42 * size, 1.16 * size, 0.42 * size, 0x8b684a);
    block(x, 1.45 * size, z, 1.25 * size, 0.72 * size, 1.24 * size, 0x30795f);
    block(x - 0.12, 1.94 * size, z + 0.1, 0.94 * size, 0.46 * size, 0.88 * size, 0x59a16f);
    block(x - 0.19, 2.24 * size, z + 0.04, 0.64 * size, 0.18 * size, 0.65 * size, 0x82bf82);
  }
  for (let z = -15; z <= 9; z++) {
    for (let x = -8; x <= 8; x++) {
      const roll = ((x + 8) * 17 + (z + 15) * 13) % colors.length;
      const path = Math.abs(x) <= 1 || z === 4 || z === -3 || z === -10;
      block(x, -0.29, z, 0.998, 0.58, 0.998, path ? 0xe5ce9a : colors[roll]);
      if (Math.abs(x) === 8 || z === -15 || z === 9) {
        block(x, -0.77, z, 0.997, 0.38, 0.997, 0x617f6f);
      }
    }
  }
  block(0, -1.19, -3, 110, 0.12, 104, 0x51aeba);
  for (let z = -15; z <= 9; z += 2) {
    tree(-8, z, 0.84 + ((z + 15) % 5) * 0.10);
    tree(8, z + 0.36, 0.78 + ((z + 17) % 4) * 0.12);
  }
  for (const [x, z, color] of blocks) {
    obstacles.push({ x, z, radius: 0.73 });
    block(x, 0.43, z, 1.25, 0.86, 1.29, color);
    block(x + 0.11, 0.86, z - 0.05, 1.10, 0.15, 1.05, 0x92be8e);
    block(x - 0.29, 1.02, z + 0.17, 0.18, 0.22, 0.18, 0xf4cc92);
  }
  const flowerColors = [0xffb786, 0xf7ecae, 0xdaabf0];
  for (let z = -14; z <= 8; z += 2) {
    for (const x of [-7.1, 7.1]) {
      const tint = flowerColors[(z + 14) % 3];
      block(x, 0.08, z, 0.155, 0.16, 0.155, 0x60a47c);
      block(x, 0.22, z, 0.23, 0.13, 0.23, tint);
      block(x + 0.40, 0.095, z + 0.22, 0.12, 0.19, 0.12, 0x71ab69);
    }
  }
  for (let z = -18; z <= 12; z += 3) {
    for (const x of [-9.6, 9.5]) {
      block(x, -1.10, z, 0.85, 0.025, 0.16, 0x8bd7d6);
      block(x + 0.58, -1.10, z + 0.38, 0.41, 0.025, 0.12, 0x78c8d0);
    }
  }
  const goal = { x: 0, z: -13.8 };
  for (const x of [-1.28, 1.28]) {
    block(x, 0.28, goal.z, 0.8, 0.56, 0.8, 0xa69ab8);
    block(x, 1.16, goal.z, 0.61, 1.33, 0.67, 0x7c6bb3);
    block(x, 1.92, goal.z, 0.78, 0.26, 0.8, 0xbca1e4);
  }
  block(0, 2.13, goal.z, 2.88, 0.40, 0.72, 0x6a60a9);
  block(0, 2.40, goal.z, 1.46, 0.16, 0.74, 0xc6a8ed);
  block(0, 0.04, goal.z, 1.84, 0.08, 1.64, 0xa7a0b2);
  for (const z of [8, 0, -7]) block(0, 0.04, z, 1.6, 0.08, 1.6, 0x61bbaa);
  g.batch(terrain);

  const portal = new THREE.Group();
  portal.position.set(goal.x, 0.13, goal.z);
  scene.add(portal);
  for (let i = 0; i < 7; i++) {
    const mote = block(0.66 * Math.cos(i), 0.3 + i * 0.18, 0.1, 0.14, 0.14, 0.14, 0xe1fff0, portal);
    mote.rotation.z = 0.65;
  }
  portal.visible = false;

  const player = new THREE.Group();
  const body = new THREE.Group();
  player.add(body);
  scene.add(player);
  block(0, 0.36, 0, 0.73, 0.61, 0.62, 0x347471, body);
  block(0, 0.89, 0.06, 0.84, 0.58, 0.71, 0xf1b57d, body);
  block(0, 1.20, 0.04, 0.9, 0.15, 0.84, 0x355c80, body);
  block(0.19, 1.32, 0.13, 0.50, 0.11, 0.50, 0x4a82a9, body);
  block(-0.17, 0.93, 0.43, 0.10, 0.11, 0.05, 0x283d4e, body);
  block(0.17, 0.93, 0.43, 0.10, 0.11, 0.05, 0x283d4e, body);
  block(0, 0.31, -0.40, 0.49, 0.47, 0.26, 0xd28358, body);

  const positions = [[-5, 5], [5, 4], [-5, -1], [4, -4], [-4, -9], [4, -11]];
  const crystals = positions.map(([x, z], index) => {
    const gem = new THREE.Group();
    gem.position.set(x, 0.78, z);
    scene.add(gem);
    const palette = [0x7adbe8, 0xebae69, 0xbb88f0];
    const jewel = block(0, 0, 0, 0.44, 0.70, 0.44, palette[Math.floor(index / 2)], gem);
    jewel.rotation.z = Math.PI / 4;
    block(0, 0.44, 0, 0.16, 0.16, 0.16, 0xfffada, gem);
    return { x, z, gem, taken: false };
  });
  function guardian(z, phase) {
    const root = new THREE.Group();
    scene.add(root);
    block(0, 0.38, 0, 0.91, 0.73, 0.8, 0xa87571, root);
    block(0, 0.81, 0, 0.83, 0.31, 0.69, 0x8b5d5d, root);
    for (const x of [-0.17, 0.17]) block(x, 0.80, 0.36, 0.11, 0.1, 0.05, 0xffdc91, root);
    return { root, z, phase };
  }
  const guardians = [guardian(1.8, .6), guardian(-5.4, 2.7), guardian(-10, 1.8)];

  const cameraTarget = new THREE.Vector3(0, 0, 8);
  let checkpoint = 8;
  let picked = 0;
  let cooldown = 0;
  let dashTime = 0;
  let immune = 1;
  let finished = false;
  player.position.set(0, 0, checkpoint);
  g.controls({ stick: true, buttons: [['Space', '대시']] });
  g.tip('수정 6개를 모아 보라색 문으로 가세요. 수호석을 피할 때는 대시를 써 보세요.');

  function showProgress() {
    g.stats(['수정 ' + picked + ' / ' + crystals.length]);
    g.progress(picked / crystals.length);
  }
  showProgress();
  function canMove(x, z) {
    return Math.abs(x) < 7.15 && z > -14.63 && z < 9.1 &&
      obstacles.every((obstacle) => Math.hypot(x - obstacle.x, z - obstacle.z) > obstacle.radius + 0.3);
  }

  return {
    update(dt, time) {
      if (finished) return;
      immune = Math.max(0, immune - dt);
      cooldown = Math.max(0, cooldown - dt);
      dashTime = Math.max(0, dashTime - dt);
      const { x, y } = g.axes();
      const moving = Math.hypot(x, y) > 0.06;
      if (g.press('Space') && cooldown === 0 && moving) {
        dashTime = 0.27;
        cooldown = 1.12;
        g.sfx('dash');
      }
      const speed = dashTime > 0 ? 8.4 : 4.1;
      const px = player.position.x + x * speed * dt;
      const pz = player.position.z - y * speed * dt;
      if (canMove(px, player.position.z)) player.position.x = px;
      if (canMove(player.position.x, pz)) player.position.z = pz;
      if (moving) player.rotation.y = Math.atan2(x, -y);
      body.position.y = moving ? Math.abs(Math.sin(time * 13)) * 0.10 : 0.02;
      body.visible = immune <= 0 || Math.floor(time * 10) % 2 === 0;

      if (checkpoint === 8 && player.position.z < -0.4) {
        checkpoint = 0;
        g.toast('첫 번째 체크포인트에 도착했어요.');
      } else if (checkpoint === 0 && player.position.z < -7.5) {
        checkpoint = -7;
        g.toast('두 번째 체크포인트에 도착했어요.');
      }
      for (const enemy of guardians) {
        enemy.root.position.set(Math.sin(time * 1.24 + enemy.phase) * 5.65, 0, enemy.z);
        enemy.root.rotation.y = Math.cos(time * 1.24 + enemy.phase) > 0 ? 0.45 : -0.45;
        if (immune === 0 && dashTime === 0 &&
            Math.hypot(player.position.x - enemy.root.position.x, player.position.z - enemy.z) < 0.84) {
          player.position.set(0, 0, checkpoint);
          immune = 1.6;
          g.toast('체크포인트로 돌아왔어요. 모은 수정은 그대로예요.');
          g.sfx('fail');
        }
      }
      for (const crystal of crystals) {
        if (crystal.taken) continue;
        crystal.gem.position.y = 0.79 + 0.16 * Math.sin(time * 3 + crystal.x);
        crystal.gem.rotation.y += dt * 1.7;
        if (Math.hypot(player.position.x - crystal.x, player.position.z - crystal.z) < 0.72) {
          crystal.taken = true;
          crystal.gem.visible = false;
          picked++;
          g.sfx('coin');
          showProgress();
          if (picked === crystals.length) {
            portal.visible = true;
            g.toast('문이 열렸어요! 정원 끝으로 가세요.');
          }
        }
      }
      portal.rotation.y += dt * 0.9;
      g.meter(1 - cooldown / 1.12, cooldown > 0 ? '대시 충전' : '대시 준비');
      cameraTarget.lerp(player.position, 1 - Math.exp(-6 * dt));
      g.camera.position.set(cameraTarget.x + 0.4, 9.2, cameraTarget.z + 9.8);
      g.camera.lookAt(cameraTarget.x, 0.1, cameraTarget.z - 2.8);
      if (picked === crystals.length && Math.hypot(player.position.x - goal.x, player.position.z - goal.z) < 0.9) {
        finished = true;
        const seconds = Math.ceil(time);
        g.end(true, '수정 6개를 모아 ' + seconds + '초 만에 바람정원을 통과했어요.');
      }
    },
  };
};
