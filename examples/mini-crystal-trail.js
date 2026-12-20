// 새 게임에 필요한 update, 카메라, 조작, 목표를 보여 주는 작은 예제.
window.VoxelGames['mini-crystal-trail'] = function (g) {
  const scene = g.scene;
  scene.background = new THREE.Color(0xbcebf1);
  scene.add(new THREE.HemisphereLight(0xfff9df, 0x739abb, 2));
  const ground = new THREE.Group();
  scene.add(ground);
  for (let x = -5; x <= 5; x++) {
    for (let z = -4; z <= 4; z++) {
      const color = (x + z) % 2 ? 0x92c57b : 0xb1d988;
      g.box(ground, color, x, -0.28, z, 1, 0.5, 1);
    }
  }
  g.batch(ground);

  const player = new THREE.Group();
  scene.add(player);
  g.box(player, 0x254e70, 0, 0.32, 0, 0.72, 0.62, 0.66);
  g.box(player, 0xf8bf5d, 0, 0.86, 0, 0.82, 0.6, 0.79);
  g.box(player, 0x274057, -0.18, 0.88, 0.40, 0.09, 0.09, 0.04);
  g.box(player, 0x274057, 0.18, 0.88, 0.40, 0.09, 0.09, 0.04);

  const crystals = [[-3, -2], [3, -2], [0, 3]].map(([x, z]) => {
    const mesh = g.box(scene, 0x925ef2, x, 0.65, z, 0.44, 0.72, 0.44);
    mesh.rotation.z = 0.38;
    return mesh;
  });
  let collected = 0;

  g.camera.position.set(0, 8.5, 10.2);
  g.camera.lookAt(0, 0, 0);
  g.controls({ stick: true, buttons: [['Space', '달리기']] });
  g.tip('방향키나 조이스틱으로 수정 세 개를 모으세요. 스페이스를 누른 채 움직이면 더 빨라져요.');

  function showProgress() {
    g.stats(['수정 ' + collected + ' / ' + crystals.length]);
    g.progress(collected / crystals.length);
  }
  showProgress();

  return {
    update(dt, time) {
      const { x, y } = g.axes();
      const speed = g.down('Space') ? 6 : 3.5;
      player.position.x = THREE.MathUtils.clamp(player.position.x + x * speed * dt, -5, 5);
      player.position.z = THREE.MathUtils.clamp(player.position.z - y * speed * dt, -4, 4);
      if (x || y) player.rotation.y = Math.atan2(x, -y);

      for (const crystal of crystals) {
        if (!crystal.visible) continue;
        crystal.position.y = 0.65 + 0.13 * Math.sin(time * 3 + crystal.position.x);
        crystal.rotation.y += dt * 1.4;

        if (Math.hypot(player.position.x - crystal.position.x, player.position.z - crystal.position.z) < 0.65) {
          crystal.visible = false;
          collected++;
          g.sfx('coin');
          showProgress();
        }
      }
      if (collected === crystals.length) g.end(true, '수정 세 개를 모두 모았어요.');
    },
  };
};
