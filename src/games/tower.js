// A continuous helical shelf. Physics uses distance along the shelf and radius,
// so the next book is always "up", even when the camera turns behind the tower.
window.VoxelGames.tower = function(g) {
  'use strict';
  const T=THREE, {scene,camera,box}=g;
  const pi=Math.PI, tau=2*pi, clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
  const group=parent=>{const o=new T.Group();parent.add(o);return o;};
  const polar=(o,a,r,y)=>{o.position.set(r*Math.sin(a),y,r*Math.cos(a));o.rotation.y=a;};
  let seed=4353;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const names=['새싹 정원','산호 섬','별빛 호수','벚꽃 구름','햇살 왕관'];
  const colors=[
    [0x159c87,0x075c73,0x9bdb43,0x9de6ff],
    [0xed6544,0x9b365d,0xffa344,0x8ee4ff],
    [0x6061c8,0x464185,0x85dbfb,0x8ba6ff],
    [0xf27ba3,0xae3968,0xfec378,0xffb5ce],
    [0x0db7b8,0x187b91,0xffcc44,0xffe3a3]
  ];
  const gold=0xffbf27, butter=0xffed92, cream=0xfff3d6, trim=0xa26245, teal=0x146267;
  const count=40, span=3.8, rise=1.04, R=11.4, angle=span/R;
  const hues=colors.map(c=>new T.Color(c[3])),sky=hues[0].clone();
  scene.background=sky;scene.fog=new T.Fog(sky,13,68);
  scene.add(new T.HemisphereLight(0xfffbf7,0xc2caff,.82));
  const sun=new T.DirectionalLight(0xffeed5,.88);sun.position.set(6,12,8);scene.add(sun);

  function tree(p,x,y,z,k,leaf=0x25976a) {
    const trunk=group(p);trunk.position.set(x,y,z);trunk.scale.setScalar(k);
    box(trunk,trim,0,.65,0,.28,1.3,.28);
    box(trunk,leaf,0,1.35,0,1.5,1.2,1.5);
    box(trunk,leaf===0x25976a?0x69bd52:leaf,0,2.03,0,1.06,.74,1.06);
    box(trunk,leaf===0x25976a?0x95d750:leaf,0,2.51,0,.55,.42,.55);
  }
  function house(p,x,y,z,s,c) {
    const h=group(p);h.position.set(x,y,z);h.scale.setScalar(s);h.rotation.y=rand()*tau;
    box(h,cream,0,1,0,3,2,2.4);
    for(let i=0;i<4;i++)box(h,c,0,2.14+i*.35,0,3.6-i*.8,.4,3);
    box(h,trim,.8,3,-.66,.44,1.6,.44);
    for(const sign of [-1,1]){
      box(h,trim,0,.59,sign*1.22,.66,1.18,.1);
      box(h,teal,sign*.92,1.18,sign*1.22,.62,.66,.12);
    }
  }
  // Parallax scenery extends from the shoreline to the high-altitude gardens.
  const islands=group(scene);
  box(islands,0x36afd0,0,-8.6,0,175,1,175);
  for(let i=0;i<88;i++){
    const a=tau*rand(),r=29+rand()*55,x=r*Math.sin(a),z=r*Math.cos(a);
    const shore=i<48,k=shore? .87+rand()*1.45:.65+rand()*.92, y=shore?-8+rand()*3:3+rand()*41;
    const p=group(islands);p.position.set(x,y,z);p.scale.setScalar(k);p.rotation.y=rand()*pi;
    box(p,0x79c653,0,-.3,0,7.6,.6,6.5);
    box(p,0xb27f58,0,-1,0,7.2,1,6);
    box(p,0x967b79,0,-1.9,0,5.8,1.4,4.9);
    box(p,0x726575,0,-3,0,3.3,1.2,3.2);
    if(shore)box(p,0xffe0a0,0,-1.7,0,8.7,1,7.5);
    for(let j=0;j<4;j++)tree(p,j%2?2.7:-2.7,0,j<2?1.9:-1.9,.64+rand()*.48,i%3?0x25976a:0xf58894);
    if(i%3)house(p,0,0,0,1,[0xe4594f,0x3880c6,0xe79432][i%3]);
    else tree(p,0,0,0,2.3);
  }
  for(let i=0;i<68;i++){
    const a=rand()*tau,r=30+rand()*35,cloud=group(islands);
    polar(cloud,a,r,rand()*58+1);cloud.scale.setScalar(.5+rand());
    for(let j=0;j<5;j++)box(cloud,0xfffaff,2*j-4,j===2?1:0,rand(),3,1+rand()*2,3);
  }
  for(let i=0;i<11;i++){
    const p=group(islands);polar(p,i*2.4,24+rand()*21,i*4.6+1);
    const hue=colors[i%5][0];
    for(let j=-2;j<=2;j++){
      const w=3.5-Math.abs(j)*.59;
      box(p,j%2?hue:cream,0,j*.81,0,w,.84,w);
    }
    box(p,0x985439,0,-3.6,0,1,.76,1);
    for(const x of [-.46,.46])box(p,trim,x,-2.64,0,.08,1.25,.08);
  }
  for(let i=0;i<130;i++){
    const a=tau*rand(),r=8+rand()*39;
    box(islands,i%3?0x9ce9e8:0xf0f9ed,r*Math.sin(a),-8.09,r*Math.cos(a),.5+rand()*2,.018,.18);
  }
  g.batch(islands);
  // A ring of distant clouds catches the changing colours of each sky.
  const clouds=group(scene);
  for(let i=0;i<48;i++){
    const a=tau*rand(),r=36+rand()*17,cloud=group(clouds);
    polar(cloud,a,r,rand()*48-6);
    for(let j=0;j<4;j++)box(cloud,0xffeefb,4*j-6,j===1?1.4:0,rand()*2,5.5,1+rand()*2,4);
  }
  g.batch(clouds);

  // The wall is a stack of twelve-sided reading rooms with windows, trailing vines and balconies.
  const walls=[[0xffdc9b,0xffedbc],[0xfab188,0xffd7b3],[0xb9b4f3,0xd9ddff],[0xffc5c6,0xffe4d3],[0xffecaf,0xffefd2]];
  for(let floor=-2;floor<10;floor++){
    const theme=clamp(Math.floor(floor/2),0,4);
    const room=group(scene),y=floor*rise*4,[roof,deep,leaves]=colors[theme];
    for(let i=0;i<12;i++){
      const panel=group(room);polar(panel,i*pi/6,6.49,y);
      box(panel,walls[theme][i%2],0,1.8,-.7,3.5,4.3,1.4);
      box(panel,trim,-1.63,1.8,0,.23,4.25,.28);
      box(panel,trim,0,.16,.04,3.55,.29,.32);
      box(panel,deep,0,.46,.08,3.85,.28,.8);
      box(panel,roof,0,.72,.06,3.77,.24,.61);
      box(panel,trim,0,2.3,.02,1.58,2.12,.14);
      box(panel,trim,0,3.37,.02,1.08,.45,.14);
      box(panel,deep,0,2.25,.1,1.32,1.72,.12);
      if((i+floor)%3){
        box(panel,0x67cad8,0,2.59,.17,1.1,1.33,.08);
        box(panel,0xc6fcff,-.32,3.01,.21,.12,.36,.04);
        box(panel,cream,0,2.46,.23,.094,1.72,.1);
        box(panel,cream,0,2.61,.23,1.29,.1,.11);
      } else {
        for(let j=0;j<2;j++){
          box(panel,trim,0,1.53+j*.8,.13,1.39,.13,.34);
          for(let n=0;n<5;n++){
            const h=.34+rand()*.38;
            box(panel,[0xf36145,0x51d499,0xfec642,0x62acde,0xffd2a4][(n+i+j)%5],n*.24-.49,1.58+j*.8+h/2,.19,.202,h,.19);
          }
        }
      }
      box(panel,cream,0,1.32,.22,1.94,.2,.64);
      if((i+floor)%2){
        box(panel,trim,0,1.56,.37,1.79,.39,.52);
        for(let k=0;k<6;k++)box(panel,k%3===0?leaves:0x4caf61,(k-2.5)*.32,1.84+rand()*.18,.44,.41,.32+rand()*.21,.56);
        box(panel,0xf5575e,.4,2.17,.46,.23,.26,.26);
        for(let k=0;k<4;k++)box(panel,k%2?0x27854a:0x62b949,-1.35+rand()*.34,3.78-k*.31,.21,.42,.39,.32);
      } else {
        for(let k=-2;k<=2;k++)box(panel,k%2===0?roof:cream,k*.37,3.56,.33,.38,.26,.87);
      }
    }
    g.batch(room);
  }
  const crown=group(scene);
  for(let i=0;i<13;i++){
    const w=14.9-i*1.1;
    for(let n=0;n<3;n++)box(crown,i===0||i===12?gold:i%2?0x16a9a7:teal,0,count*rise+.54+i*.48,0,w*.92,.52,w*.92).rotation.y=n*pi/6;
  }
  box(crown,gold,0,49.8,0,.3,4,.3);
  box(crown,0xe34442,1.3,51.36,0,2.5,1.4,.21);
  g.batch(crown);

  // A star and bookmark mark the next landing. Shelves have actual flat tops.
  const books=[];
  const star=group(scene), starPixel=[
    '    ##    ','    ##    ','   ####   ','##########',' ######## ','  ######  ','  ######  ',' ###  ### ',' ##    ## '];
  starPixel.forEach((row,j)=>{
    for(let k=0;k<row.length;k++)if(row[k]==='#'){
      const rim=starPixel[j-1]?.[k]!=='#'||starPixel[j+1]?.[k]!=='#'||row[k-1]!=='#'||row[k+1]!=='#';
      box(star,rim?0xff9613:0xffea39,(k-4.5)*.105,(4-j)*.105,0,.106,.106,rim? .21:.29);
    }
  });
  for(const s of [-1,1])box(star,0x79431d,s*.136,.02,.16,.063,.16,.036);
  g.batch(star);
  const flare=group(scene);
  for(let i=0;i<5;i++){
    const s=i%2?1:-1;
    box(flare,butter,s*(.59+(i%3)*.095),i*.29-.58,.11,.21,.054,.062);
    box(flare,butter,s*(.59+(i%3)*.095),i*.29-.58,.11,.05,.23,.06);
  }
  g.batch(flare);
  const chevron=group(scene);
  for(const z of [-1,1])for(let i=0;i<4;i++)box(chevron,0xffef68,.98-i*.12,.036,z*(i+.5)*.12,.2,.042,.14);
  g.batch(chevron);
  // 교실에서는 같은 시각의 장애물과 발판을 보고, 혼자 놀 때는 잠깐 멈추면 같이 멈춘다.
  const worldTime=t=>g.party?.clock?.()??t;
  const movingBooks=new Set([5,17,34]);
  const pistons=new Set([7,14,22,39]);
  const gusts=new Set([12,31,38]);
  const gems=new Set([9,18,27,35]);
  const pendulums=new Set([6,21]);
  const spinners=new Set([13,33]);
  const folds=new Set([15,30]);
  const zigzag=i=>(i>=1&&i<=4)||(i>=23&&i<=27&&i!==24);
  const radiusAt=(b,t)=>R+b.offset+b.motion*Math.sin(t*b.speed+b.i*.6);
  function pulse(b,t){
    const phase=(t/(5.36-.035*b.i)+b.i*.217)%1;
    const v=clamp(Math.min(phase/.12,(.46-phase)/.12),0,1);
    return v*v*(3-2*v);
  }
  // 회전봉의 두 끝이 지나갈 때와 추가 점프 궤도를 가로지를 때만 부딪힌다.
  const swing=(b,t)=>Math.sin(t*1.73+b.i)*1.04;
  const spin=(b,t)=>t*1.53+b.i;
  const midRadius=b=>R+(b.offset+books[b.i-1].offset)*.5;
  function strikes(b,t,radius){
    if(b.pendulum)return Math.abs(radius-(midRadius(b)+3.22*Math.sin(swing(b,t))))<1.03;
    if(b.spinner){
      const a=spin(b,t),d=radius-7.58;
      return d<6.93*Math.abs(Math.cos(a))+.35&&Math.abs(d*Math.tan(a))<1.31;
    }
    return false;
  }
  const movingSign=group(scene),goSign=group(scene),waitSign=group(scene);
  for(const sign of [-1,1]){
    box(movingSign,cream,0,.065,sign*.62,.12,.04,.61);
    for(const side of [-1,1])for(let k=0;k<3;k++){
      box(movingSign,cream,side*(k+1)*.092,.065,sign*(.96-k*.09),.102,.04,.12);
    }
    for(let j=0;j<4;j++)box(goSign,0x75fff1,.99-j*.13,.07,sign*(j+.5)*.13,.185,.065,.14);
    box(waitSign,0xff6b37,.73,.07,sign*.197,.56,.065,.19);
  }
  g.batch(movingSign);g.batch(goSign);g.batch(waitSign);
  // The machine occupies the gap, leaving both books safe to stand on.
  const machine=group(scene),ram=group(machine),ramRod=group(machine);
  const machineBase=group(machine);
  box(machineBase,0x383761,0,0,0,1.21,2.9,.49);
  box(machineBase,0xfd8c36,0,0,.23,1.09,2.68,.38);
  box(machineBase,0x533556,0,0,.4,.98,2.43,.21);
  for(const sign of [-1,1]){
    box(ramRod,0x454066,0,sign*.63,.5,.57,.62,1);
    box(ramRod,0xb6c3dc,-.26,sign*.63+.14,.5,.08,.12,1);
    box(ram,0xf56730,0,sign*1.04,0,.96,.22,.62);
    box(ram,butter,0,sign*.85,.31,.76,.16,.13);
  }
  box(ram,0xb63643,0,0,0,.91,2.19,.61);
  box(ram,0x61243f,0,0,.329,.72,1.35,.096);
  box(ram,0xffe386,0,.195,.415,.225,.63,.095);
  box(ram,cream,0,-.354,.415,.225,.206,.095);
  for(let j=0;j<4;j++)box(ram,0xffc12c,-.47,j*.47-.69,0,.05,.18,.57).rotation.x=.39;
  g.batch(ram);g.batch(ramRod);g.batch(machineBase);

  const turbine=group(scene),fan=group(turbine),housing=group(turbine);
  box(housing,0x343c7e,0,0,0,2,2,.38);
  box(housing,0x285a89,0,0,.2,1.72,1.72,.11);
  for(let i=0;i<4;i++){
    const blade=group(fan);blade.rotation.z=i*pi/2;
    box(blade,0xabfaff,0,.55,.42,.365,.65,.12);
    box(blade,0x3fc3e8,.26,.66,.42,.16,.46,.12);
  }
  box(fan,0xffdb45,0,0,.46,.53,.53,.245);
  g.batch(housing);g.batch(fan);
  const windTrails=[];
  for(let i=0;i<11;i++){
    const o=box(turbine,i%3?0xacfbff:0xffffff,Math.sin(i*4.2)*.45,0,0,.047,.058,1);
    windTrails.push(o);
  }
  const hanging=group(scene),arch=group(hanging),pendulum=group(hanging);
  box(arch,0x553574,0,.3,-2.31,.47,.37,5.1);
  box(arch,gold,0,0,0,.66,.54,.51);
  box(arch,0x714080,0,.02,-4.27,.82,1.07,.53);
  for(let i=1;i<=7;i++)box(pendulum,i%2?gold:cream,0,-i*.38,0,.15,.41,.16);
  for(const k of [-1,1]){
    box(pendulum,0xf45279,0,-3.22+k*.38,0,.96,.44,1.07);
    box(pendulum,gold,0,-3.22+k*.29,0,1.16,.1,1.19);
    box(pendulum,0xffef94,k*.583,-3.22,0,.12,.48,.48).rotation.x=pi/4;
  }
  box(pendulum,0x863a75,0,-3.22,0,1.1,.56,1.11);
  g.batch(arch);g.batch(pendulum);
  const spinnerBase=group(scene),pole=group(scene);
  box(spinnerBase,0x196894,0,0,-.51,1.25,1.27,.89);
  box(spinnerBase,0x37daf0,0,0,0,.74,.75,.36);
  box(pole,0x25375e,0,0,0,.76,.76,.76);
  for(const side of [-1,1]){
    for(let i=0;i<10;i++)box(pole,i%2?0xff4f45:0xfff2ad,0,0,side*(.65+.6*i),.4,.41,.61);
    box(pole,0xff854a,0,0,side*6.59,.73,.76,.86);
    box(pole,0xffe649,0,0,side*6.64,.78,.81,.26);
  }
  g.batch(spinnerBase);g.batch(pole);
  function drawObstacle(b,t){
    machine.visible=!!b?.piston;turbine.visible=!!b?.gust;
    hanging.visible=!!b?.pendulum;
    spinnerBase.visible=pole.visible=!!b?.spinner;
    movingSign.visible=!!b?.motion;
    if(!b)return;
    if(b.pendulum){
      polar(hanging,(b.i-.5)*angle,midRadius(b),b.y+4.79);
      pendulum.rotation.x=-swing(b,t);
    }
    if(b.spinner){
      polar(spinnerBase,(b.i-.5)*angle,7.58,b.y+1.59);
      polar(pole,(b.i-.5)*angle,7.58,b.y+1.59);
      pole.rotation.order='YXZ';
      pole.rotation.x=spin(b,t);
    }
    if(b.motion)polar(movingSign,b.i*angle,b.r,b.y);
    if(!b.piston&&!b.gust)return;
    const power=pulse(b,t);
    if(b.piston){
      polar(machine,(b.i-.5)*angle,7.14,b.y+.75);
      ram.position.z=1.05+5.51*power;
      ramRod.scale.z=ram.position.z-.09;
    }else{
      polar(turbine,(b.i-.5)*angle,7.39,b.y+.61);
      fan.rotation.z=-t*2.9-power*1.9;
      windTrails.forEach((o,i)=>{
        const d=(t*2.33+i*.723)%1;
        o.visible=power>.015;
        o.position.z=.72+d*6.8*power;
        o.position.y=Math.sin(i*.69+3*t)*.77;
        o.scale.z=power*(.66+(i%4)*.24);
      });
    }
  }
  const flags=[];
  for(let i=0;i<=count;i++){
    const level=clamp(Math.floor((i-1)/8),0,4), checkpoint=i%8===0;
    const [cover,edge,band]=colors[level],page=group(scene);
    const moving=movingBooks.has(i);
    const w=checkpoint?3.52:2.86,d=checkpoint?4.4:moving?2.65:3.36;
    const bookColor=checkpoint?0xfa9342:folds.has(i)?0xa13ec9:cover;
    const accent=checkpoint?0xc74438:folds.has(i)?0x561b92:edge;
    box(page,bookColor,0,-.105,0,w,.21,d);
    box(page,cream,0,-.42,0,w-.15,.42,d-.12);
    box(page,accent,0,-.715,0,w,.17,d);
    for(const y of [-.36,-.52])box(page,0xedd094,0,y,0,w-.14,.034,d-.1);
    box(page,accent,0,-.43,-d/2+.105,w,.64,.22);
    for(const s of [-1,1]){
      box(page,butter,s*(w/2-.19),.008,0,.048,.016,d-.39);
      box(page,butter,0,.008,s*(d/2-.19),w-.39,.016,.048);
      box(page,band,s*(w/2-.4),.009,0,.083,.018,d-.39);
      box(page,gold,s*(w/2-.34),-.38,-d/2+.08,.14,.79,.23);
      for(const q of [-1,1])box(page,butter,s*(w/2-.18),.014,q*(d/2-.18),.15,.028,.15);
    }
    for(const side of [-1,1]){
      box(page,band,0,.014,side*(d/2-.36),.5,.035,.08);
      box(page,band,0,.018,side*(d/2-.36),.1,.035,.24);
    }
    box(page,0xee4659,-.57,-.38,d/2+.06,.34,.06,.29);
    box(page,0xee4659,-.57,-.74,d/2+.18,.34,.76,.07);
    box(page,0xffbf35,-.57,-1.02,d/2+.19,.34,.08,.08);
    if(zigzag(i)){
      // 짝을 이룬 V자가 다음 도약의 방향을 표시한다.
      for(const sx of [-1,1])for(let j=0;j<3;j++)
        box(page,butter,sx*(j+.5)*.15,.043,(i%2?1:-1)*(.92-j*.14),.17,.034,.17);
    }
    if(checkpoint){
      const z=-d/2+.28;
      box(page,trim,-.31,1.29,z,.14,2.58,.14);
      box(page,gold,-.31,2.66,z,.27,.27,.27);
      box(page,accent,.33,2.13,z,1.23,.94,.14);
      box(page,cream,.34,2.13,z,.22,.58,.19);
      box(page,cream,.34,2.13,z,.56,.21,.19);
      for(const side of [-1,1]){
        box(page,cream,side*1.34,.18,z,.54,.36,.53);
        for(let j=0;j<4;j++)box(page,j%2?0x7dd54d:0x34ad68,side*1.34+(j%2-.5)*.26,.44,z+(Math.floor(j/2)-.5)*.27,.31,.2+rand()*.34,.31);
      }
    }
    g.batch(page);
    const b={i,page,s:i*span,y:i*rise,w,d,r:R,
      offset:zigzag(i)?(i%2?-1.77:1.77):checkpoint||moving||gems.has(i)?0:Math.sin(i*3.9)*.72,
      motion:moving?1.81+i*.011:0,speed:1.06+.013*i,
      fold:folds.has(i),pendulum:pendulums.has(i),spinner:spinners.has(i),
      gust:gusts.has(i),piston:pistons.has(i),gem:gems.has(i)};
    if(b.fold){
      // 책등을 경첩으로 삼아 양쪽 표지를 따로 접는다.
      b.page=group(scene);
      b.left=group(b.page);b.right=group(b.page);
      b.left.add(page);page.scale.z=.5;page.position.z=d*.25;
      const other=page.clone();other.position.z=-d*.25;other.rotation.y=pi;b.right.add(other);
    }
    books.push(b);
    // The level gate floats above its book until the reader opens it.
    if(i&&checkpoint){
      const lock=group(scene);
      box(lock,0xffd335,0,0,0,1.27,1.23,.38);
      box(lock,accent,0,0,.201,1.07,1.03,.12);
      const marks=[' ### ','#   #','    #','   # ','  #  ','     ','  #  '];
      marks.forEach((row,j)=>[...row].forEach((v,k)=>{
        if(v==='#')box(lock,cream,(k-2)*.123,(3-j)*.123,.282,.128,.128,.09);
      }));
      g.batch(lock);b.lock=lock;flags.push(b);
    }
  }
  function setBook(b,t){
    b.r=radiusAt(b,t);
    polar(b.page,b.i*angle,b.r,b.y);
  }
  books.forEach(b=>setBook(b,worldTime(0)));
  const glitter=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),22);
  const mote=new T.Object3D();
  for(let i=0;i<glitter.count;i++)glitter.setColorAt(i,new T.Color([0xffc01b,0xfd6578,0xffec66,0x5bdeea,0x8ef77c][i%5]));
  glitter.instanceMatrix.setUsage(T.DynamicDrawUsage);
  glitter.frustumCulled=false;scene.add(glitter);
  let sparkle=-3, origin=new T.Vector3();
  function burst(b,t){sparkle=t;origin.copy(b.page.position);}
  const rabbit=group(scene), torso=group(rabbit), face=group(torso), scarf=0xe85540, fur=0xfff3d7, foot=0xf69352;
  face.position.y=1.21;
  const head=group(face), ears=[],eyes=[],arms=[],legs=[];
  box(head,fur,0,0,0,.95,.79,.77);
  box(head,fur,0,.37,0,.78,.14,.65);
  box(head,0xffe1b3,0,-.28,.37,.55,.21,.14);
  box(head,0x833928,0,-.165,.438,.13,.078,.08);
  box(head,0x833928,0,-.221,.46,.042,.067,.046);
  for(const side of [-1,1]){
    box(head,0x833928,side*.051,-.247,.46,.079,.036,.043);
    box(head,0x833928,side*.101,-.214,.46,.035,.048,.043);
  }
  for(const s of [-1,1]){
    const eye=group(face);eyes.push(eye);eye.position.set(s*.211,-.037,.405);
    box(eye,0x422237,0,0,0,.112,.193,.077);
    box(eye,0xffffff,-.006,.046,.042,.049,.056,.015);
    box(head,0xf89590,s*.353,-.172,.39,.16,.074,.044);
    const ear=group(face);ear.position.set(s*.263,.31,0);ears.push(ear);
    box(ear,fur,0,.305,0,.256,.686,.283);
    box(ear,0xffac9f,0,.33,.143,.117,.446,.049);
    const arm=group(torso);arm.position.set(.384*s,.818,0);arms.push(arm);
    box(arm,0x10979d,0,-.117,0,.205,.285,.346);
    box(arm,fur,0,-.335,.03,.197,.214,.276);
    const leg=group(rabbit);leg.position.set(.17*s,.391,0);legs.push(leg);
    box(leg,fur,0,-.165,0,.232,.325,.243);
    box(leg,foot,0,-.301,.05,.267,.174,.4);
    box(leg,0x8a4626,0,-.37,.05,.268,.051,.398);
  }
  g.batch(head);
  const coat=group(torso);
  box(coat,0x117e8f,0,.591,0,.611,.494,.464);
  box(coat,0xffbf39,0,.569,.239,.357,.381,.098);
  box(coat,scarf,0,.857,0,.717,.16,.554);
  box(coat,scarf,.154,.706,.31,.205,.273,.085);
  box(coat,cream,.154,.631,.316,.206,.058,.086);
  box(coat,0xc5682d,0,.622,-.325,.488,.47,.216);
  box(coat,0xfdad39,0,.702,-.336,.491,.204,.233);
  box(coat,0xffebae,0,.609,-.453,.116,.105,.033);
  box(coat,fur,0,.355,-.332,.227,.21,.213);
  g.batch(coat);
  // A light scarf trails behind the explorer in flight.
  const tail=group(torso);
  tail.position.set(-.27,.833,-.27);
  box(tail,scarf,0,0,-.254,.164,.092,.53);
  box(tail,cream,0,0,-.39,.166,.097,.071);
  box(tail,scarf,0,.062,-.63,.164,.094,.278);
  g.batch(tail);
  // A winged crystal on the first garden after a gate equips the sky suit.
  const crystal=group(scene),jewel=group(crystal),aqua=0x48f3ff,navy=0x263665;
  box(jewel,gold,0,0,0,.66,.66,.29).rotation.z=pi/4;
  box(jewel,0x0e88c6,0,0,.16,.5,.5,.21).rotation.z=pi/4;
  box(jewel,aqua,0,0,.27,.29,.29,.06).rotation.z=pi/4;
  box(jewel,0xffffff,-.06,.09,.31,.104,.104,.04);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      box(jewel,0xe9ffff,side*(.39+j*.13),j*.133-.095,0,.24,.164,.17);
      box(jewel,0x66e4ff,side*(.39+j*.13),j*.133-.186,0,.21,.066,.145);
    }
  }
  g.batch(jewel);
  const gear=group(rabbit),helmet=group(face),chest=group(torso),wings=[],jets=[],boots=[],gauntlets=[];
  // The rabbit's ears, eyes and cheeks stay visible above a turquoise breastplate.
  box(helmet,navy,0,.309,0,1.056,.224,.872);
  box(helmet,0x4384db,0,.403,0,1.009,.137,.82);
  box(helmet,aqua,0,.22,.461,.93,.088,.086);
  box(helmet,gold,0,.359,.474,.216,.216,.113).rotation.z=pi/4;
  box(helmet,0x379ada,0,.149,-.434,.885,.358,.131);
  box(helmet,gold,0,.161,-.513,.333,.19,.057);
  box(chest,navy,0,.626,0,.737,.638,.694);
  box(chest,0x1689c0,0,.58,.285,.688,.495,.19);
  box(chest,0xffc543,0,.606,.386,.323,.323,.074).rotation.z=pi/4;
  box(chest,aqua,0,.606,.439,.187,.187,.073).rotation.z=pi/4;
  box(chest,navy,0,.6,-.39,.708,.704,.303);
  box(chest,0x42deea,0,.606,-.558,.38,.38,.05).rotation.z=pi/4;
  for(let k=0;k<2;k++){
    const side=k*2-1,wing=group(gear),boot=group(legs[k]),cuff=group(arms[k]);
    box(helmet,navy,side*.48,.024,0,.155,.481,.66);
    box(helmet,gold,side*.562,.037,-.027,.077,.324,.306);
    box(boot,navy,0,-.297,.058,.298,.247,.441);
    box(boot,aqua,0,-.402,.055,.303,.089,.452);
    box(cuff,0x2783d9,0,-.09,0,.269,.253,.395);
    box(cuff,gold,0,-.222,0,.272,.094,.41);
    box(cuff,navy,0,-.314,.02,.258,.154,.366);
    wing.position.set(side*.288,.82,-.444);
    for(let j=0;j<5;j++){
      const h=1.33-.164*j;
      const panel=group(wing);panel.position.set(side*(.19+.29*j),.128*j,0);
      box(panel,navy,0,0,0,.351,h,.188);
      box(panel,j%2?0x148bd4:0x4caeee,0,0,0,.325,h-.173,.23);
      box(panel,gold,0,h/2-.01,0,.363,.127,.247);
      box(panel,aqua,0,-h/2+.052,0,.36,.173,.246);
    }
    const plume=group(gear);
    plume.position.set(side*.442,.388,-.51);
    box(chest,navy,side*.442,.616,-.529,.31,.623,.343);
    box(chest,gold,side*.442,.347,-.529,.335,.118,.364);
    box(plume,0x28c7f9,0,-.46,0,.242,.872,.235);
    box(plume,0x8fffff,0,-.98,0,.152,.793,.153);
    box(plume,0xfff4c1,0,-1.43,0,.083,.335,.085);
    g.batch(wing);g.batch(boot);g.batch(cuff);g.batch(plume);
    wings.push(wing);jets.push(plume);boots.push(boot);gauntlets.push(cuff);
  }
  g.batch(helmet);g.batch(chest);
  function equip(on){
    for(const o of [gear,helmet,chest,...boots,...gauntlets])o.visible=on;
    tail.visible=!on;
  }
  equip(false);
  const blast=group(scene);
  for(let i=0;i<28;i++){
    const a=tau*i/28;
    box(blast,i%2?0xffffff:aqua,Math.sin(a),0,Math.cos(a),.21,.072,.109).rotation.y=a;
  }
  g.batch(blast);blast.visible=false;
  const gemRadius=b=>b.r+(b.i===safe?1.06:0);
  function drawGem(b,t){
    crystal.visible=!!b;
    if(!b)return;
    polar(crystal,b.i*angle,gemRadius(b),b.y+1.12+.133*Math.sin(t*4.64));
    crystal.rotation.y-=.83+.355*Math.sin(t*4);
    jewel.rotation.z=.133*Math.cos(t*3.43);
  }
  const smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
  function transform(t,boost){
    const from=books[safe];
    // 보석은 항상 다음 관문까지 다섯 칸 이상 남은 곳에 배치한다.
    const to=books[safe+boost];
    choosing=false;charged=0;
    jumpControls();
    from.gem=false;
    rocket={from,to,s0:s,r0:r,start:t,launch:false,boost};
    buffer=0;tapJump=false;ground=-1;vy=0;hop=null;idle=0;
    equip(true);burst(from,t);
    g.sfx('magic');
    g.tip('날개 보석 획득! 하늘 갑옷으로 변신!');
    g.meter?.(1,'하늘 갑옷');
  }
  function offerFlight(){
    choosing=true;tapJump=false;buffer=0;
    g.controls({stick:false,buttons:[['Space','2칸 비행'],['KeyE','5칸 퀴즈']]});
    g.meter?.(charged/2,'하늘 갑옷 · '+charged+' / 2문제');
    g.toast('날개 보석 획득! 비행 방법을 골라요');
  }
  function powerQuiz(){
    if(!choosing||g.paused)return;
    g.ask('하늘 갑옷 충전 '+(charged+1)+' / 2 · 두 문제를 풀면 5칸을 날아요!',()=>{
      if(!charged){
        charged=1;
        g.meter?.(.5,'하늘 갑옷 · 1 / 2문제');
        if(g.party)syncFriends(0,clock);
        powerQuiz();
      }else transform(clock,5);
    });
  }
  function fly(dt,t){
    const age=t-rocket.start,{from,to,s0,r0,boost}=rocket;
    const phase=clamp((age-.63)/(boost===5?2.76:1.86),0,1), glide=smooth((phase-.1)/.9);
    if(!rocket.launch&&age>=.63){
      rocket.launch=true;g.sfx('boost');
      g.tip(boost===5?'두 문제 해결! 하늘 갑옷으로 5칸 비행!':'하늘 갑옷으로 2칸 비행!');
      burst(from,t);
    }
    // Vertical launch, a controlled arc around the tower, then a soft landing.
    s=s0+(to.s-s0)*glide;
    r=r0+(to.r-r0)*glide+Math.sin(pi*glide)*.88;
    y=from.y+(to.y-from.y)*glide+Math.sin(pi*phase)*5.6;
    const facing=-.99+2.56*smooth((age-.29)/.71);
    look+=Math.atan2(Math.sin(facing-look),Math.cos(facing-look))*(1-Math.exp(-14*dt));
    torso.rotation.x=.04+.32*Math.sin(phase*pi);
    torso.position.y=.041*Math.sin(t*14);
    for(let k=0;k<2;k++){
      const sign=k*2-1;
      wings[k].scale.setScalar(Math.max(.04,smooth(age/.56)));
      wings[k].rotation.z=sign*(.22+.185*Math.sin(t*6.4));
      jets[k].scale.y=.25+(1.08+.245*Math.cos(t*32+k))*Math.sin(pi*phase);
      arms[k].rotation.z=sign*(.512+.535*Math.sin(pi*phase));
      legs[k].rotation.x=sign*.26*Math.sin(t*5);
      eyes[k].scale.y=1;
    }
    const wave=(age%1.28)/1.28;
    blast.visible=phase<.78;
    blast.position.copy(from.page.position);
    blast.position.y+=.25+wave*1.36;
    blast.scale.set(1+wave*3.3,3*(1-wave),1+wave*3.3);
    g.meter?.(1-phase,boost+'칸 상승');
    if(phase>=1){
      blast.visible=false;rocket=null;equip(false);
      // Collect the stars along the flight path, with the final one awarded by land.
      stars+=boost-1;s=to.s;r=to.r;
      // Holding the stick toward the gem must not immediately walk off the landing.
      releaseStick=true;
      land(to,t);
      g.toast('하늘길에서 별 '+boost+'개를 모았어요!');
      g.press('Space');
    }
  }
  // Fitting a little crown between the ears marks the final literacy gate.
  const prize=group(face);
  box(prize,gold,0,0,0,.82,.16,.68);
  box(prize,0xff9d12,0,-.072,.02,.85,.055,.71);
  for(let i=-1;i<=1;i++)box(prize,butter,i*.316,.13,.244,.146,i? .189:.34,.16);
  box(prize,0xff5264,0,.051,.345,.16,.17,.075);
  g.batch(prize);prize.visible=false;
  const shadow=new T.Mesh(new T.CircleGeometry(.53,18),new T.MeshBasicMaterial({color:0x2c193b,opacity:.26,transparent:true,depthWrite:false}));
  shadow.rotation.x=-pi/2;scene.add(shadow);

  // 친구는 충돌 검사에 넣지 않는다. 한 자리에 여러 명이 모이면 작은 토끼들이
  // 책 위에 나란히 서고, 뛰는 순간부터 다시 각자의 실제 궤적을 따라간다.
  const friends=new Map();
  function makeFriend(p){
    const root=group(scene),body=group(root),suit=group(root);
    const tint=[0x426ae5,0xf77386,0x2ab187,0xff902c,0x9465d9][p.id%5];
    box(body,fur,0,1.24,0,.95,.79,.77);
    box(body,0xffe1b3,0,1.04,.37,.5,.23,.13);
    box(body,0x833928,0,1.09,.45,.13,.08,.07);
    box(body,tint,0,.6,0,.63,.58,.5);
    box(body,gold,0,.84,0,.72,.16,.55);
    box(body,trim,0,.59,-.32,.49,.46,.2);
    box(body,0xffb128,0,.68,-.34,.51,.17,.23);
    for(const side of [-1,1]){
      box(body,0x422237,side*.22,1.22,.41,.11,.18,.07);
      box(body,0xff9395,side*.35,1.08,.39,.15,.08,.04);
      box(body,fur,side*.27,1.89,0,.26,.69,.28).rotation.z=-side*.14;
      box(body,0xffac9f,side*.27,1.91,.14,.12,.44,.05).rotation.z=-side*.14;
      box(body,tint,side*.42,.71,0,.21,.28,.33);
      box(body,fur,side*.42,.48,.03,.2,.24,.26);
      box(body,fur,side*.18,.25,0,.24,.32,.26);
      box(body,foot,side*.18,.1,.04,.27,.2,.41);
      for(let j=0;j<4;j++){
        box(suit,0x3381d8,side*(.5+.29*j),.89+j*.13,-.42,.31,1.33-.16*j,.21);
        box(suit,gold,side*(.5+.29*j),1.52+j*.05,-.42,.33,.14,.26);
      }
      box(suit,aqua,side*.39,-.25,-.45,.19,1.24,.17);
    }
    g.batch(body);g.batch(suit);
    const tag=g.nameTag(root,p.nickname,2.64,2.54);
    const friend={root,body,suit,tag};
    friends.set(p.id,friend);return friend;
  }
  function syncFriends(dt,t){
    const {x,z}=rabbit.position;
    const peers=g.party({x,y,z,yaw:rabbit.rotation.y,step:safe,air:+(ground<0),
      flight:rocket?.boost||0,passed,stars,charged,solved:g.party.solved});
    const counts=new Map(),slots=new Map();
    for(const f of friends.values())f.present=false;
    for(const p of peers)if(!p.air)counts.set(p.step,(counts.get(p.step)||0)+1);
    for(const p of peers){
      if(![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||!books[p.step]||Math.abs(p.step-safe)>6)continue;
      const f=friends.get(p.id)||makeFriend(p),{root,body,suit,tag}=f;
      f.present=true;
      const same=p.step===safe&&ground>=0;
      const n=p.air?1:counts.get(p.step)+(same?1:0);
      const slot=slots.get(p.step)||0;
      if(!p.air)slots.set(p.step,slot+1);
      let px=p.x,pz=p.z;
      const scale=Math.min(.82,2/Math.sqrt(n));
      if(n>1&&!p.air){
        const a=p.step*angle,theta=slot*2.4,spread=.96+.46*Math.sqrt(slot/n);
        // 서버 좌표는 변경하지 않고, 겹치는 모습만 책의 너비 안에서 분산한다.
        const dx=Math.sin(theta)*spread,dz=Math.cos(theta)*spread;
        px+=dx*Math.cos(a)+dz*Math.sin(a);
        pz+=dz*Math.cos(a)-dx*Math.sin(a);
      }
      const k=root.visible&&f.ready?1-Math.exp(-dt*14):1;
      root.position.x+=(px-root.position.x)*k;
      root.position.y+=(p.y-root.position.y)*k;
      root.position.z+=(pz-root.position.z)*k;
      const delta=p.yaw-root.rotation.y;
      root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*k;
      root.scale.setScalar(scale);
      body.position.y=.038*Math.sin(3*t+p.id);
      body.rotation.z=p.air?.13*Math.sin(7*t):0;
      suit.visible=!!p.flight;
      if(tag)tag.visible=p.air||slot<1;
      root.visible=true;f.ready=true;
    }
    for(const f of friends.values())if(!f.present)f.root.visible=false;
  }

  const jumpControls=()=>g.controls({stick:true,buttons:[['Space','점프']]});
  jumpControls();
  let s=0,r=R,y=0,vy=0,ground=0,safe=0,stars=0,passed=0,waiting=0,won=false;
  let clock=0,celebrating=0,stepClock=0,look=-.98,tapJump=false,buffer=0,coyote=.12,hop=null,fallCount=0,idle=0;
  const gravity=21.5, impulse=8.86, flight=(impulse+Math.sqrt(impulse**2-2*gravity*rise))/gravity;
  let rocket=null,hit=false,crossed=false,gust=0,drift=0,releaseStick=false,choosing=false,charged=0;
  // "Jump now" allows a short reaction time and anticipates where the target
  // will be at the crossing. The actual landing always uses the book's bounds.
  function clearAt(b,t){
    if(b.motion){
      const offset=radiusAt(b,t+flight)-R-b.offset;
      return Math.abs(offset)<b.d/2-.03;
    }
    if(b.piston||b.gust){
      return pulse(b,t+.165)<.24&&pulse(b,t+.37)<.24&&pulse(b,t+.55)<.24;
    }
    if(b.fold)return pulse(b,t+flight)<.1&&pulse(b,t+flight+.11)<.1;
    if(b.spinner||b.pendulum){
      const mid=t+flight*.5, radius=(r+b.r)*.5;
      return !strikes(b,mid-.09,radius)&&!strikes(b,mid,radius)&&!strikes(b,mid+.09,radius);
    }
    return true;
  }
  const canJump=(b,t)=>clearAt(b,t)&&clearAt(b,t+.155);
  function timing(b,t){
    const cue=b&&(b.motion||b.piston||b.gust||b.fold||b.pendulum||b.spinner)&&!rocket&&!waiting&&!celebrating&&ground===safe;
    const ready=cue&&canJump(b,t);
    const here=books[safe];
    if(cue){
      const name=b.fold?'접히는 책':b.pendulum?'흔들추':b.spinner?'회전봉':b.motion?'움직이는 책':b.gust?'돌풍':'밀대';
      const wait=b.fold?'보라색 책이 펼쳐질 때를 노려요':b.pendulum?'추가 옆으로 흔들릴 때를 노려요':
        b.spinner?'회전봉이 지나가기를 기다려요':b.motion?'책이 돌아올 때까지 기다려요':
        b.gust?'바람이 잦아들 때까지 기다려요':'블록이 들어갈 때까지 기다려요';
      g.tip(ready?name+' · 지금 점프!':wait);
    }
    goSign.visible=!!ready;waitSign.visible=!!cue&&!ready;
    chevron.visible=!cue&&!waiting&&!rocket&&!!b;
    if(cue)polar(ready?goSign:waitSign,here.i*angle,here.r,here.y+.062+.03*Math.sin(t*5));
  }
  function crossHazard(b,t,previousS){
    if(!b||(!b.gust&&!b.piston&&!b.spinner&&!b.pendulum)||ground>=0||hit||crossed)return;
    const at=b.s-span/2;
    if(previousS>at||s<at||y<b.y-1.42)return;
    crossed=true;
    if(b.spinner||b.pendulum){
      if(strikes(b,t,r)){
        hit=true;hop=null;buffer=0;vy=b.spinner?4.1:1.1;
        g.sfx('boom');g.tip(b.spinner?'회전봉에 튕겼어요!':'흔들추에 부딪혔어요!');
      }
    }else if(b.piston){
      // The swinging face actually reaches into the flight path.
      if(r-.34<8.51+5.51*pulse(b,t)){
        hit=true;hop=null;buffer=0;vy=2.9;
        g.sfx('boom');g.tip('밀대에 부딪혔어요!');
      }
    }else{
      gust=11.9*pulse(b,t);
      if(gust>5){g.sfx('dash');g.tip('왼쪽으로 밀어 바람을 버텨요!');}
    }
  }
  function hint(){
    const b=books[safe],next=books[safe+1];
    if(b.gem)return g.tip('2칸 바로 비행 · 퀴즈 두 문제를 풀면 5칸!');
    if(next?.gem)return g.tip('날개 보석을 얻으면 하늘 갑옷으로 변신!');
    if(next&&zigzag(next.i))return g.tip('지그재그 책길 · 다음 책을 누르거나 멈춰서 점프!');
    if(safe%8===7)return g.tip('물음표 책에서 퀴즈를 풀어요');
    if(safe%8===0&&safe>0)return g.tip('새 길이 열렸어요! 다음 별로 점프!');
    g.tip(['점프를 눌러 별이 있는 책으로 가요','멈춘 채 점프하면 별로 향해요','책 한가운데에 착지해 별을 모아요','한 칸 더 가면 움직이는 책이 나와요'][safe]||'');
  }
  function hud(){
    g.stats([names[Math.min(passed,4)],safe+' / 40칸','별 '+stars+'개']);
    g.progress(safe/count);hint();
    if(passed)g.meter?.(passed/5,'하늘길 '+passed+' / 5');
  }
  const relative=(b)=>{
    const a=(s-b.s)/R;
    return [r*Math.sin(a),r*Math.cos(a)-b.r];
  };
  function inside(b,margin=.16){
    if(Math.abs(b.s-s)>3)return false;
    const [x,z]=relative(b);return Math.abs(x)<=b.w/2+margin&&Math.abs(z)<=b.d/2+margin;
  }
  function land(b,t) {
    y=b.y;vy=0;ground=b.i;coyote=.115;hop=null;gust=0;drift=0;crossed=false;
    if(b.i<=safe)return;
    safe=b.i;
    const [x,z]=relative(b);
    if(Math.hypot(x,z)<=1.12){stars++;burst(b,t);g.sfx('coin');}
    else g.sfx('pop');
    hud();
    if(b.gem)offerFlight();
    if(b.lock){waiting=.38;buffer=0;g.tip('물음표 책을 펼쳐 볼까요?');}
  }
  function respawn(){
    g.report?.('end');
    fallCount++;
    const b=books[safe];
    s=b.s;r=b.r;y=b.y;vy=0;ground=safe;hop=null;coyote=.115;buffer=0;look=-.98;
    hit=false;gust=0;drift=0;crossed=false;releaseStick=true;tapJump=false;
    g.report?.('tick');
    g.sfx('fail');g.toast('마지막 책에서 다시 시작해요');
    g.tip('잠깐 멈추고 점프만 눌러 보세요');
  }
  function step(dt,t,world){
    const axis=g.axes(),pressed=g.press('Space');
    if(Math.hypot(axis.x,axis.y)<.11)releaseStick=false;
    const forward=releaseStick?0:axis.y,right=releaseStick?0:axis.x;
    const previousS=s;
    const moving=Math.hypot(forward,right)>.11;
    const wasGround=ground>=0;
    const here=books[safe],next=books[safe+1];
    if(pressed||tapJump)buffer=.15;
    else buffer=Math.max(0,buffer-dt);
    if(wasGround)coyote=.115;
    else coyote=Math.max(0,coyote-dt);
    if(buffer&&coyote>0&&next&&!hit){
      const assist=tapJump||!moving||forward>.38&&Math.abs(right)<.28;
      if(assist){
        // Assisted leaps line up with the lane but do not follow sliding books.
        hop={s0:s,r0:r,s1:next.s,r1:R+next.offset,start:t};
      }
      ground=-1;vy=impulse;coyote=0;buffer=0;
      g.sfx('jump');g.tip('');
    }
    tapJump=false;
    if(hit){
      r+=5.72*dt;
    }else if(hop){
      const q=clamp((t-hop.start+dt)/flight,0,1);
      drift+=(gust+(gust>0?right*9.62:0))*dt;
      s=hop.s0+(hop.s1-hop.s0)*q;r=hop.r0+(hop.r1-hop.r0)*q+drift;
    } else {
      const speed=wasGround?3.9:5.43;
      s+=forward*speed*dt;r=Math.max(7.72,r+(right*speed+gust)*dt);
      if(wasGround&&!inside(books[ground]))ground=-1;
    }
    if(ground<0){
      crossHazard(next,world,previousS);
      const prev=y;
      y+=vy*dt-.5*gravity*dt*dt;vy-=gravity*dt;
      if(vy<0){
        // Swept tests include the interval crossed during a dropped frame.
        for(const b of [next,here]){
          if(!hit&&b&&prev>=b.y&&y<=b.y&&inside(b)){
            if(b.fold&&b.i>safe&&pulse(b,world)>.24){
              hit=true;g.sfx('fail');g.tip('책이 접혔어요!');break;
            }
            land(b,t);break;
          }
        }
        if(y<here.y-3.55)respawn();
      }
    }
    if(moving||hop)idle=0;
    else idle+=dt;
    if(moving||hop||idle>1.76){
      const heading=idle>1.76?-.98:hop?Math.atan2(hop.s1-hop.s0,hop.r1-hop.r0):Math.atan2(forward,right);
      look+=Math.atan2(Math.sin(heading-look),Math.cos(heading-look))*(1-Math.exp(-(idle>1.76?4.5:18)*dt));
      stepClock+=dt*12;
    }
    const airborne=ground<0;
    const walk=airborne?0:moving?Math.sin(stepClock):0;
    torso.position.y=(moving? .065*Math.abs(walk):.029*Math.sin(t*3.6));
    torso.rotation.x=airborne?vy*.015:0;
    tail.rotation.x=airborne? .14+.12*Math.sin(t*13):-.57+.11*Math.sin(t*5);
    face.rotation.y=.12*Math.sin(t*2.78);
    for(let k=0;k<2;k++){
      const sign=k*2-1;
      eyes[k].scale.y=t%3.68>3.52? .09:1;
      arms[k].rotation.x=sign*walk*.8;
      const wave=k===1&&idle>2.2?clamp(Math.min(idle-2.2,4.7-idle)*4,0,1):0;
      arms[k].rotation.z=sign*(airborne?1.19:.195+.095*Math.sin(t*3.3)+wave*(1.92+.38*Math.sin(t*10)));
      legs[k].rotation.x=sign*(airborne? .69:walk*.81);
      ears[k].rotation.x=airborne?-.31:.08*Math.sin(t*2.68);
      ears[k].rotation.z=-sign*(.13+.057*Math.cos(t*3.19));
    }
  }

  // Damped chase camera follows the helix, not every high/low point of a jump.
  let focusS=0,focusY=0,focusR=R;
  function render(dt,t,world=worldTime(t)){
    const a=s/R,b=books[safe],next=books[safe+1];
    polar(rabbit,a,r,y);rabbit.rotation.y=a+look;
    rabbit.rotation.z=hit?Math.min(2.1,Math.max(0,2.9-vy)*.24):0;
    if(g.party&&dt>0)syncFriends(dt,t);
    const path=rocket||waiting||choosing?null:next;
    drawObstacle(path,world);
    drawGem(rocket||waiting?null:b.gem?b:next?.gem?next:null,t);
    timing(path,world);
    const below=next&&y>=next.y&&inside(next,0)?next:(y>=b.y&&inside(b,0)?b:null);
    shadow.visible=!!below;
    if(below){
      shadow.position.set(rabbit.position.x,below.y+.047,rabbit.position.z);
      shadow.scale.setScalar(1-.14*clamp(y-below.y,0,2));
    }
    for(const gate of flags){
      gate.lock.visible=gate.i>safe;
      if(gate.lock.visible){
        polar(gate.lock,gate.i*angle,gate.r,gate.y+1.15+.14*Math.sin(t*3));
        gate.lock.rotation.y-=.78+.14*Math.cos(t*2);
      }
    }
    clouds.rotation.y=t*.006;
    flare.visible=star.visible=!!path&&!next.lock&&!next.gem;
    if(star.visible){
      polar(star,next.i*angle,next.r,next.y+.91+.14*Math.sin(t*3));
      star.rotation.y=Math.atan2(camera.position.x-star.position.x,camera.position.z-star.position.z)+.3*Math.sin(t*2.42);
      star.rotation.z=.12*Math.sin(t*2.8);
      flare.position.copy(star.position);flare.rotation.y=next.i*angle-.76;
      flare.scale.setScalar(.73+.23*Math.sin(t*3.34));
    }
    polar(chevron,b.i*angle,b.r,b.y+.024+.016*Math.sin(t*5));
    if(path)chevron.rotation.y-=Math.atan2(path.r-b.r,span);
    const q=(t-sparkle)/.73;
    glitter.visible=q>=0&&q<1;
    if(glitter.visible){
      for(let i=0;i<glitter.count;i++){
        const rad=q*(1.1+.33*(i%5)),a=i*2.399;
        mote.position.set(origin.x+Math.cos(a)*rad,origin.y+.47+q*(6+i%4*.73)-q*q*7.5,origin.z+Math.sin(a)*rad);
        mote.rotation.set(q*7,i,q*9);mote.scale.setScalar(.16*(1-q));
        mote.updateMatrix();glitter.setMatrixAt(i,mote.matrix);
      }
      glitter.instanceMatrix.needsUpdate=true;
    }
    const damp=1-Math.exp(-dt*9.5);
    focusS+=(s-focusS)*damp;focusR+=(r-focusR)*damp*.51;
    const height=rocket?y:Math.max(safe*rise,Math.min(s/span*rise,y))+.13*clamp(y-safe*rise,0,2);
    focusY+=(height-focusY)*damp;
    const f=focusS/R,cos=Math.cos(f),sin=Math.sin(f),narrow=clamp((1.15-camera.aspect)*1.36,0,1);
    const push=1-.27*clamp(celebrating,0,1);
    const bend=clamp(Math.min(5.5-focusS/span,focusS/span+1),0,1)+clamp(Math.min(28-focusS/span,focusS/span-21),0,1);
    const back=(7.63+2.56*narrow+(1.35+2.5*narrow)*bend)*push,side=(6.88-1.58*narrow-3.74*bend)*push;
    camera.position.set((focusR+side)*sin-back*cos,focusY+(5.19+1.12*narrow+1.51*bend)*push,(focusR+side)*cos+back*sin);
    // 세로 화면에서는 안쪽과 바깥쪽 책의 중간을 보며 다음 별이 시야에서 빠지지 않게 한다.
    const center=focusR+(R-focusR)*bend*.95*narrow;
    const lead=2.49-1.94*clamp(celebrating,0,1),offset=center-.47-.52*narrow;
    camera.lookAt(offset*sin+lead*cos,focusY+1.12,offset*cos-lead*sin);
    sky.lerp(hues[Math.min(4,passed)],damp*.08);
    scene.fog.color.copy(sky);
  }

  function update(dt,t) {
    if(won)return;
    clock=t;
    if(celebrating){
      const prev=celebrating;celebrating+=dt;
      if(prev<.79&&celebrating>=.79){burst(books[safe],t);g.sfx('coin');}
      look+=(-.93-look)*(1-Math.exp(-11*dt));
      prize.position.y=.47+1.8*(1-clamp(celebrating*1.68,0,1))**2;
      torso.position.y=.06*Math.sin(t*15)+.08;
      arms[0].rotation.z=-(arms[1].rotation.z=1.96+.28*Math.sin(t*16));
      render(dt,t);
      if(celebrating>=1.68){
        won=true;
        g.end(true,'40칸 등반 · 별 '+stars+'개 · 다시 도전 '+fallCount+'번');
      }
      return;
    }
    const world=worldTime(t);
    for(const b of books){
      if(b.motion){
        const old=b.r;setBook(b,world);if(ground===b.i)r+=b.r-old;
      }
      if(b.fold){
        // 착지에 성공한 책은 펼쳐져 있어 다음 도약을 천천히 준비할 수 있다.
        const closing=b.i===safe?0:pulse(b,world);
        b.left.rotation.x=-closing*pi*.485;
        b.right.rotation.x=closing*pi*.485;
      }
    }
    if(rocket){
      fly(dt,t);
    }else if(choosing){
      look+=(-.98-look)*(1-Math.exp(-dt*10));
      torso.position.y=.042*Math.sin(t*3.6);torso.rotation.x=0;
      if(g.press('KeyE'))powerQuiz();
      else if(g.press('Space'))transform(t,2);
    }else if(waiting>0){
      waiting-=dt;
      if(waiting<=0){
        waiting=.01;
        g.ask(safe===count?'정답을 맞히면 별빛 왕관을 받아요':'정답을 맞히면 다음 하늘길이 열려요',()=>{
          waiting=0;passed++;burst(books[safe],t);g.sfx('win');hud();
          if(safe===count){
            celebrating=.001;prize.visible=true;
            g.tip('별빛 왕관을 받았어요!');
          }else g.toast(names[passed]+'에 도착했어요!');
        });
      }
    } else step(dt,t,world);
    render(dt,t,world);
  }
  // 새로 고침할 때 공중 좌표를 그대로 쓰면 추락할 수 있으므로 마지막 책에서 이어 간다.
  // 열린 관문과 날개 충전만 복구한다. 수업 문항의 채점은 항상 수업방에 맡긴다.
  const saved=g.party?.own;
  if(Number.isInteger(saved?.step)&&saved.step>0&&saved.step<=count){
    safe=ground=saved.step;
    const b=books[safe],cleared=Math.floor(safe/8);
    const answered=clamp((g.party.solved||0)-(saved.solved??g.party.solved),0,2)||0;
    focusS=s=b.s;focusR=r=b.r;focusY=y=b.y;
    passed=cleared;stars=clamp(Math.floor(saved.stars||0),0,safe);
    if(b.lock&&saved.passed<cleared&&!answered){passed--;waiting=.3;}
    else if(safe===count){celebrating=.001;prize.visible=true;}
    sky.copy(hues[Math.min(passed,4)]);
    if(b.gem)charged=clamp((saved.charged||0)+answered,0,2);
  }
  hud();
  if(books[safe].gem){
    if(saved.flight===2||saved.flight===5)transform(0,saved.flight);
    else if(charged===2)transform(0,5);
    else offerFlight();
  }
  render(0,0);
  return {
    update,
    resize(){render(0,clock);},
    tap(x,y){
      const next=books[safe+1];
      if(!next||waiting||won||rocket)return;
      if(choosing){
        const gem=crystal.position.clone().project(camera);
        if(Math.abs(x-gem.x)<.173/Math.min(1,camera.aspect)&&Math.abs(y-gem.y)<.19){
          powerQuiz();
        }
        return;
      }
      const point=next.page.position.clone();point.y+=.48;point.project(camera);
      if(Math.abs(x-point.x)<.29/Math.min(1,camera.aspect)&&Math.abs(y-point.y)<.31)tapJump=true;
    }
  };
};
