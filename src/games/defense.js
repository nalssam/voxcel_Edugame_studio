// The river splits the island. Every path distance, range ring and bolt is in the same world units.
window.VoxelGames.defense = function (g) {
  'use strict';
  const {scene, camera, box} = g, T = THREE;
  const vec = (x,y,z) => new T.Vector3(x,y,z);
  const group = (p,x=0,y=0,z=0) => {
    const o = new T.Group();
    o.position.set(x,y,z);
    if (p) p.add(o);
    return o;
  };
  const world = group(scene), land = group(world);
  let seed = 765;
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }
  const pick = a => a[Math.floor(rand()*a.length)];
  const {sin,cos,PI,hypot} = Math;
  const sky=0x52cde4, gold=0xffbd23, cream=0xfff3c8, ink=0x1b1737;
  // 굽이마다 안팎을 모두 방어할 수 있도록 섬을 넓히고, 다리는 중앙 협곡을 가로지른다.
  const start=vec(-16,0,-7.4), home=vec(16,0,-2.5);
  const road=new T.CatmullRomCurve3([start,vec(-17,0,-3),vec(-17,0,3.5),vec(-15,0,7),vec(-12,0,8),vec(-9,0,6),
    vec(-7,0,1),vec(-6,0,-3),vec(-3,0,-5),vec(0,0,-5.4),vec(3,0,-5),vec(6,0,-3),vec(7,0,1),
    vec(9,0,6),vec(12,0,8),vec(15,0,7),vec(17,0,3.5),vec(16,0,0)]);
  const length=road.getLength(), tilePath=road.getSpacedPoints(128);
  // 모든 탑은 세 번까지 올린다. 특성에 따라 사거리·재장전·얼음·주변 피해가 다르다.
  const pads=[
    {x:-12.6,z:-2,name:'불꽃',ally:'부엉이',color:0xf84526,light:0xffce35,power:1.14},
    {x:-9,z:-7.2,name:'얼음',ally:'토끼',color:0x009edc,light:0x57ffff,slow:.86},
    {x:9,z:-7.2,name:'별빛',ally:'여우',color:0x9e40e7,light:0xff81ff,splash:.56},
    {x:11.8,z:-1.8,name:'새싹',ally:'곰',color:0x20ae5c,light:0xfff96b,heal:true},
    {x:-12.6,z:3.9,name:'햇살',ally:'여우',color:0xf18c08,light:0xffff80,power:1.34,reload:1.2},
    {x:12.6,z:3.9,name:'달빛',ally:'부엉이',color:0x4663d6,light:0xbaf4ff,reach:1.3},
    {x:-3.3,z:0,name:'번개',ally:'곰',color:0xe9b500,light:0xfffb72,splash:.35},
    {x:3.3,z:0,name:'바람',ally:'토끼',color:0x08b2a0,light:0xafedff,power:.78,reload:.68},
    {x:-5.8,z:8,name:'파도',ally:'부엉이',color:0x087eff,light:0x55eeff,slow:.66,splash:.22},
    {x:5.8,z:8,name:'수정',ally:'여우',color:0xea4480,light:0xffc9dc,power:1.7,reload:1.38}
  ];
  pads.forEach((p,i)=>{p.level=i===0?1:0;});

  scene.background=new T.Color(sky);
  scene.fog=new T.Fog(0x9fe8f8,58,97);
  camera.near=.75; // The orbit stays outside the island, use the depth range for the layered ground.
  scene.add(new T.HemisphereLight(0xfff9ed,0xcad2ff,.65));
  const sun=new T.DirectionalLight(0xfff2d5,.74);
  sun.position.set(-7,14,6);
  scene.add(sun);
  const disc = new T.CircleGeometry(1,16);
  const shadeMat = new T.MeshBasicMaterial({color:0x1e2d3e,transparent:true,opacity:.24,depthWrite:false});
  const shades = [];
  function shadow(p,x,y,z,w,d=w*.83) {
    const o=new T.Mesh(disc,shadeMat);
    o.position.set(x,y,z);o.rotation.x=-PI/2;o.scale.set(w,d,1);
    if (p===land) {o.updateMatrix();shades.push(o.matrix);} else p.add(o);
    return o;
  }
  function flat(p,color,x,y,z,w,h,d) {
    const o=box(p,color,x,y,z,w,h,d);
    o.material=new T.MeshBasicMaterial({color});
    return o;
  }
  const water=group(world);
  box(land,0x1488be,0,-2.97,0,200,.25,200);
  for(let i=0;i<2200;i++){
    const x=rand()*100-50,z=rand()*90-45;
    const near=hypot(x/24,z/15)<1;
    box(land,near ? pick([0x4ddbde,0x4bd9ec,0x96f6ee]) : pick([0x319fc5,0x168ab9,0x1381bc,0x169aca]),x,-2.83+rand()*.08,z,rand()*2.6+.5,.04,rand()*1.9+.2);
    if (rand()<.24) box(water,0x9ff3ff,x,-2.67+rand()*.12,z,rand()*1.7+.4,.035,.1);
  }
  const turf=[0x77bf46,0x80c944,0x8bc845,0x8bc243,0x92cb47];
  function green(x,z){
    return Math.abs(x)>1.33 && Math.abs(z)<11.5 && Math.abs(x)<20.5 &&
      hypot(Math.max(0,Math.abs(x)-15.75),Math.max(0,Math.abs(z)-6.75))<4.56;
  }
  // Group the cliff layers, the wood bridge and the grass in one static batch.
  for(let x=-21;x<=21;x++)for(let z=-12;z<=12;z++){
    if(!green(x,z)){
      const edge=green(x-1,z)||green(x+1,z)||green(x,z+1)||green(x,z-1);
      if (edge && Math.abs(x)>1.4) {
        box(land,0xb8ffff,x,-2.61+rand()*.06,z,1.45,.09,1.58);
        box(land,0x72e4e8,x,-2.68+rand()*.055,z,2.55,.055,2.58);
      }
      continue;
    }
    const y=rand()*.02;
    box(land,pick(turf),x,-.18+y,z,1.002,.36,1.002);
    if(!green(x+1,z)||!green(x-1,z)||!green(x,z+1)||!green(x,z-1)){
      box(land,0x5d9a3b,x,-.51,z,1.01,.33,1.01);
      for(let k=0;k<3;k++) {
        const w=1.04+rand()*.21;
        box(land,pick(k===0?[0xbd704c,0x99583d,0xab633d]:[0x9d6a59,0x8e6659,0x896854,0xac7660]),x,-1-k*.78,z,w,.8,w);
      }
    }
    if(rand()<.6)box(land,pick([0x6eb940,0xb6e64e]),x+rand()*.6-.3,.026,z,.22,.02,.18);
  }
  tilePath.forEach(({x,z},i)=>{
    if(Math.abs(x)<1.4) return;
    box(land,0xba9649,x,.024+rand()*.014,z,2.15,.054,2.18);
    box(land,pick([0xf4c976,0xf0bf6f,0xffcb75]),x,.069+rand()*.024,z,1.92,.04,1.91);
    if(i%2===0)box(land,pick([0xf7ae58,0xffdc91]),x+rand()-.5,.12,z+rand()-.5,.51,.04,.28);
  });
  // Current under the footbridge. Short reeds and limestone rocks mark the shallows.
  box(land,0x3cc7d3,0,-2.58,0,3.04,.12,23.2);
  for(let i=0;i<40;i++){
    box(water,i%4?0x7debdf:0xdef9ff,(i%5-2)*.41,-2.48,11.3-i*.57,.14,.055,.33+i%4*.2);
  }
  for(const s of [-1,1]){
    for(const z of [-10,-8,-6.8,-4,-2,.4,3.5,4,5.7,7.7,9,10.5]){
      const k=1+sin(z*5+s)*.4;
      box(land,0x89b7af,1.23*s,-2.43,z,k*.57,k*.58,.78);
      box(land,0xb0d0bc,1.23*s,-2.19,z,k*.37,k*.32,.46);
      if(k<.92)box(land,0x47b983,1.09*s,-2.27,z+.43,.14,.66,.15);
    }
    for(let i=0;i<3;i++)box(land,i%2?0x92ffff:0xc4fcff,s*i*.4,-2.51,11.51-.12*i,.58,.09,.87);
  }
  for(let x=-2;x<=2;x+=.5){
    box(land,pick([0xb16038,0xe58e49,0xc97a3a]),x,.129,-5.32,.48,.21,2.4);
    if(x%1===0)for(const z of [-6.52,-4.12]){
      box(land,0x5b392c,x,-.4,z,.24,1.88,.27);
      box(land,0xffbf69,x,.59,z,.27,.15,.31);
    }
  }
  for(const z of [-6.52,-4.12])box(land,0xab582f,0,.41,z,4.4,.15,.16);

  function tree(x,z,k,fruit) {
    const p=group(land,x,0,z); p.scale.setScalar(k);
    shadow(land,x+.24*k,.045,z,1.24*k);
    box(p,0x935536,0,.84,0,.52,1.68,.51);
    const leaves=fruit?[0x287e51,0x3aab4b,0x72cb4a,0xa1df46]:[0x145757,0x18795c,0x23935e,0x52ba59];
    for(let j=0;j<4;j++){
      const size=2.1-j*(fruit ? .45 : .52);
      box(p,leaves[j],0,1.3+j*(fruit ? .5 : .73),0,size,fruit ? .61 : .84,size);
    }
    if (fruit)for(let j=0;j<4;j++) {
      const branch=group(p);
      branch.rotation.y=j*PI/2;
      box(branch,0xfd493c,rand()-.5,1.54+rand()*.41,.84,.36,.33,.4);
    }
  }
  function clear(x,z,r){
    return green(x,z)&&Math.abs(x)>1.75 &&
      hypot(x-start.x,z-start.z)>r+2.25 && hypot(x-home.x,z-home.z)>r+3.05 &&
      pads.every(p=>hypot(p.x-x,p.z-z)>r+1.65)&&tilePath.every(p=>hypot(p.x-x,p.z-z)>r+1.5);
  }
  const grove=[];
  for(let i=0;i<720;i++){
    const x=rand()*39-19.5,z=rand()*21-10.5;
    if(!clear(x,z,.38)||grove.some(p=>hypot(p.x-x,p.z-z)<1.3)) continue;
    if(clear(x,z,.73)&&rand()<.66&&Math.abs(z)>4.2){
      grove.push({x,z});
      // 안쪽 수풀은 낮게 두어 화면을 돌려도 탑 터와 몬스터를 가리지 않는다.
      const border=Math.abs(z)>9.2||Math.abs(x)>18;
      const nearPad=pads.some(p=>hypot(p.x-x,p.z-z)<4.6);
      tree(x,z,(.65+rand()*.5)*(nearPad ? .36 : border ? .88 : .59),rand()<.5);
    }else if(rand()<.54){
      box(land,0x398f42,x,.2,z,.73,.38,.72);
      box(land,0x57b242,x,.4,z,.46,.23,.46);
      box(land,pick([0xfff8bf,0xff8d9e,0xffda4d]),x+.15,.49,z+.23,.19,.19,.22);
    }else{
      box(land,0x5aa131,x,.16,z,.12,.37,.12);
      box(land,pick([0xff5f52,0xffa337,0xffffcf]),x,.41,z,.2,.21,.2);
    }
  }
  // Painted trim and lanterns at the library door.
  for(let i=0;i<3;i++){
    const x=home.x+i*.78-1;
    box(land,0xdbc39a,x,.2,.08,.77,.32,.51);
    box(land,0xecdbb2,x,.29,-.31,.77,.47,.39);
  }
  // Book keep with blue slate roofs, tiny pennants and an open book crest.
  const keep=group(land,home.x,0,home.z), flags=[];
  shadow(land,home.x,.04,home.z,3.48,3.1);
  function spire(p,x,z,h,r){
    const b=group(p,x,0,z);
    box(b,0xf7eac1,0,h/2,0,1.65*r,h,1.65*r);
    box(b,0xb99e8b,0,.34,0,1.82*r,.71,1.82*r);
    for(let i=0;i<4;i++){
      const face=group(b);face.rotation.y=PI*i/2;
      box(face,0x313969,0,h-.69,.83*r,.28*r,.69,.1);
      box(face,0x85dfff,0,h-.69,.89*r,.12*r,.5,.05);
    }
    box(b,gold,0,h-.035,0,1.87*r,.18,1.87*r);
    for(let i=0;i<5;i++){
      const w=r*(2.21-.41*i);
      box(b,[0x1a4094,0x1267d8,0x1686ff,0x42adff,0xffca45][i],0,h+.26+i*.42*r,0,w,.46*r,w);
    }
    box(b,0x8e5c32,0,h+2.4*r,0,.095,r,.095);
    const flag=group(world,home.x+x,h+2.61*r,home.z+z);
    box(flag,0xff2941,.54*r,0,0,1.05*r,.54*r,.11*r);
    box(flag,gold,.42*r,0,.03,.19*r,.25*r,.11*r);
    flags.push(flag);
  }
  spire(keep,0,-1.14,4.44,1.48);
  box(keep,0xf2d5a5,0,1.55,.45,4.2,3.1,2.6);
  for(const side of [-1,1])spire(keep,2*side,.96,3.55,.97);
  box(keep,0x865333,0,1,1.81,2.07,1.95,.27);
  box(keep,0x55332f,0,1,1.96,1.45,2,.24);
  for(const s of [-1,1]){
    const cover=group(keep,s*.52,2.89,2);
    cover.rotation.z=s*.18;
    box(cover,0x1746a4,0,0,0,1.12,1.33,.19);
    box(cover,cream,0,.071,.14,.98,.99,.14);
    for(let i=0;i<3;i++) box(cover,0xb79046,0,.34-.28*i,.22,.7,.09,.05);
  }
  for(const s of [-1,1]){
    const arm=group(keep,1.1*s,0,1.92);
    box(arm,0x684036,0,1,0,.14,1.7,.14);
    box(arm,gold,0,1.91,0,.34,.22,.35);
    box(arm,0xffef80,0,1.6,.08,.32,.39,.37);
    const side=group(keep,1.28*s,0,-.6);side.rotation.y=PI*s/2;
    box(side,0x23429b,0,2.82,0,1.26,1.92,.22);
    box(side,gold,0,3.6,.09,1.44,.19,.22);
    box(side,gold,0,2.94,.14,.53,.53,.13).rotation.z=PI*.25;
  }

  // Basalt portal and its almost scary frown.
  const gate=group(land,start.x,0,start.z);
  shadow(land,start.x,.04,start.z,2.72);
  box(gate,ink,0,1.69,0,3.89,3.38,1.6);
  for(let j=0;j<3;j++)box(gate,[0x6827a7,0xa342ba,0x44145e][j],0,1.46,.82+.04*j,2.96-j*.41,2.9-j*.33,.052);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)box(gate,j%2 ? 0x503e70:0x39294d,s*1.97,.43+j*.82,0,1.2,.8,2);
    box(gate,0xfc456a,s*1.97,3.28,0,1.34,.19,2.16);
    for(let i=0;i<3;i++)box(gate,[0xff6735,0xffb72e,0xffdb38][i],s*1.97,4.3+i*.4,0,.75-i*.2,.46,.77-i*.21);
  }
  box(gate,0x402e5d,0,3.36,0,4.26,.96,1.98);
  box(gate,0xd6cfef,0,3.8,1.03,2.4,1.46,.85);
  for(const s of [-1,1]){
    box(gate,ink,s*.6,3.77,1.47,.65,.61,.13).rotation.z=s*.25;
    box(gate,0xff4172,s*.55,3.74,1.55,.34,.24,.11);
    box(gate,cream,s*.64,2.94,1.13,.42,.74,.5);
  }
  // Sailboats and rocky outcrops around the island make the water feel alive on wide screens.
  const boats=[];
  for(const [x,z,yaw,color] of [[-24.7,2,-.54,0xff5452],[23.9,-5,.69,0xfeb324],[4,-16,.22,0x40aae1],[-7,17,-.59,0xea4b67]]) {
    const boat=group(world,x,-2.59,z), hull=group();
    const turn=group(hull);
    turn.rotation.y=yaw;
    box(turn,0x7e4128,0,0,0,3.02,.48,1.17);
    box(turn,0xefaa56,0,.31,0,3.48,.22,1.47);
    box(turn,0xa55535,.18,1.4,0,.14,2.48,.15);
    box(turn,color,.43,2.59,0,.76,.3,.18);
    for(let j=0;j<5;j++){
      const w=1.41-j*.227;
      box(turn,cream,.14-w/2,.7+j*.36,0,w,.38,.19);
      box(turn,j===1?color:0xfff7ec,.39+.27*w,.7+j*.33,.05,w*.56,.34,.11);
    }
    box(turn,0x8dfdff,0,-.16,0,4.1,.11,1.67);
    g.batch(hull);boat.add(hull);
    boats.push({boat,x,z});
  }
  for(const [x,z] of [[-25,-8],[-22,12],[27,9],[24,1],[-16,-15],[12,-15],[18,14]]){
    const a=group(land,x,-2.27,z);
    box(a,0x62e1db,0,-.32,0,4.2,.13,3.5);
    box(a,0xedce96,0,-.16,0,3.2,.34,2.74);
    box(a,0xe6bf87,0,.03,-.21,2.7,.26,1.9);
    for(let j=0;j<3;j++) {
      const h=[.68,1.66,.46][j];
      box(a,0x776b65,j-1,h/2,0,1.01,h,1.1);
      box(a,0xa7a392,j-1,h-.06,0,.92,.29,.97);
    }
    box(a,0x1f8d52,.46,.53,.6,.63,.73,.29);
    box(a,0x329446,.77,.39,.71,.61,.46,.32);
  }
  g.batch(land);g.batch(water);
  const shadowBatch=new T.InstancedMesh(disc,shadeMat,shades.length);
  shades.forEach((m,i)=>shadowBatch.setMatrixAt(i,m));world.add(shadowBatch);

  // Select a plinth from the field or cycle with E. The moving arrow, outline and range travel together.
  const cursor=group(world);
  for(const s of [-1,1])flat(cursor,0xffdf32,s*.23,0,0,.72,.32,.17).rotation.z=s*.63;
  const ring=new T.Mesh(new T.RingGeometry(.982,1,72),new T.MeshBasicMaterial({
    color:0xfffeba,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false
  }));
  ring.rotation.x=-PI/2;world.add(ring);
  const focus=group(world);
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    flat(focus,0xfff985,sx*1.12,0,sz*1.52,.91,.16,.16);
    flat(focus,0xfff985,sx*1.52,0,sz*1.12,.16,.16,.91);
  }
  // The class mascots stand on stacks of enchanted books. Their faces follow
  // the orbit camera while the crystal below aims independently at the trail.
  function guardian(p){
    const index=['부엉이','토끼','여우','곰'].indexOf(p.ally);
    const head=group(),owl=index===0,rabbit=index===1,fox=index===2;
    const fur=[0x974725,0xfff8f5,0xff7922,0xdf9959][index];
    const inner=[0x5b291c,0xff97ad,0xffdb8d,0xffc278][index];
    box(head,fur,0,.29,0,1.51,1.25,1.02);
    box(head,fur,0,.36,0,1.66,.95,.97);
    box(head,fur,0,.9,0,1.23,.22,.85);
    box(head,fur,0,-.15,0,1.46,.44,1.08);
    for(const side of [-1,1]){
      const ear=group(head,side*(rabbit ? .42 : .61),.88,0);
      ear.rotation.z=-side*(owl ? .7 : rabbit ? .18 : .23);
      if(rabbit){
        box(ear,fur,0,.36,0,.37,.98,.39);
        box(ear,0xffbbbc,0,.4,.202,.19,.67,.024);
      }else if(fox||owl){
        box(ear,fur,0,.08,0,.49,.39,.38);
        box(ear,fur,0,.34,0,.28,.19,.31);
        box(ear,inner,0,.14,.2,.28,.28,.04);
      }else{
        box(ear,fur,0,.03,0,.49,.54,.46);
        box(ear,inner,0,.04,.24,.34,.31,.06);
      }
      if(owl)box(head,0xffd9a2,.358*side,.24,.52,.73,.82,.11);
      if(fox)box(head,cream,.412*side,-.11,.51,.71,.38,.17);
      if(!rabbit&&!owl)box(head,0xffddb0,.11*side,-.03,.563,.32,.35,.14);
      box(head,ink,side*.349,.307,.60,.213,.29,.088);
      box(head,0xffffff,side*.349-.034,.36,.647,.075,.084,.022);
      box(head,0xff8e98,side*.584,.058,.601,.204,.112,.037);
      box(head,fur,.546*side,-.59,.26,.33,.32,.5).rotation.z=side*.36;
      box(head,p.color,.22*side,-.56,.541,.43,.48,.11).rotation.z=side*.17;
      box(head,cream,.22*side,-.50,.603,.36,.36,.03).rotation.z=side*.17;
    }
    box(head,owl?0xffab1f:0x49222b,0,.051,.66,owl ? .24 : .17,.135,.105).rotation.z=owl?PI/4:0;
    box(head,ink,0,-.112,.64,.15,.064,.051);
    box(head,p.color,0,-.538,0,.95,.52,.84);
    box(head,p.light,0,-.392,0,1.18,.142,1.03);
    g.batch(head);
    return head;
  }
  const range=p=>5.47+(p.reach||0)+Math.max(p.level-1,0)*.52;
  const top=p=>p.level ? 2.6+p.level*.49 : 1.21;
  for(const p of pads){
    p.root=group(world,p.x,0,p.z);
    p.cool=0;
    shadow(p.root,0,.053,0,1.85,1.58);
    const floor=group();
    box(floor,0x645967,0,.22,0,2.61,.42,2.61);
    box(floor,0xfef6c4,0,.48,0,2.78,.17,2.78);
    box(floor,p.color,0,.6,0,2.56,.2,2.56);
    box(floor,0x2b3852,0,.702,0,2.09,.04,2.09);
    g.batch(floor);p.root.add(floor);
    p.plus=group(p.root);
    flat(p.plus,0xfffcdd,0,.82,0,.4,.17,1.38);
    flat(p.plus,0xfffcdd,0,.81,0,1.38,.16,.41);
    p.layers=[];
    for(let l=0;l<3;l++){
      const b=group();
      const y=1+l*.49;
      box(b,0xd4af92,0,y,0,1.48,.57,1.48);
      box(b,cream,0,y+.12,0,1.54,.21,1.54);
      for(let s=0;s<4;s++){
        const edge=group(b);edge.rotation.y=PI*.5*s;
        box(edge,0x734632,.76,y,.76,.26,.51,.26);
        box(edge,p.color,0,y,.77,.8,.44,.11);
        box(edge,gold,0,y,.85,.36,.25,.09);
      }
      g.batch(b);p.root.add(b);p.layers.push(b);
    }
    p.head=group();
    box(p.head,0x473256,0,0,0,1.84,.25,1.84);
    box(p.head,gold,0,.21,0,1.95,.21,1.95);
    box(p.head,p.color,0,.41,0,1.75,.32,1.75);
    for(const s of [-1,1])for(const j of [-1,1])
      box(p.head,cream,.69*s,.72,.69*j,.39,.48,.4);
    g.batch(p.head);p.root.add(p.head);
    p.guard=guardian(p);
    p.root.add(p.guard);
    p.aim=group(p.root);
    box(p.aim,gold,0,0,.93,.37,.35,.61);
    box(p.aim,p.color,0,0,1.29,.52,.54,.57).rotation.z=PI/4;
    flat(p.aim,p.light,0,0,1.52,.39,.42,.36).rotation.z=PI/4;
  }
  function refresh(p){
    const built=p.level>0;
    p.plus.visible=!built;
    p.layers.forEach((o,i)=>{o.visible=i<p.level;});
    p.head.visible=p.aim.visible=p.guard.visible=built;
    p.head.position.y=.8+p.level*.49;
    p.aim.position.y=top(p)-.79;
    p.guard.scale.setScalar(1+.06*p.level);
  }
  pads.forEach(refresh);

  const enemyPool = [[],[],[],[]];
  // Tiny characters use instanced bodies, posing the whole sprite and the separate wings/feet.
  function summon(kind){
    const root=group(world), hop=group(root), skin=group();
    const boss=kind===3, wing=kind===1;
    const color=[0x0ebc83,0x7840d4,0xf26349,0x411c58][kind];
    const trim=[0x7bfa67,0xc478ff,0xffb92c,0xc64689][kind];
    const size=[1.14,1.1,1.28,2.29][kind];
    const feet=[];
    box(skin,color,0,.55,0,1.19,.88,.97);
    box(skin,trim,0,1.03,0,.92,.25,.8);
    box(skin,wing?ink:0xffdfbd,0,.34,.5,.65,.41,.06);
    for(const s of [-1,1]){
      box(skin,ink,s*.25,.68,.51,.19,.3,.06).rotation.z=.19*s;
      box(skin,boss?0xfa2251:0xffffff,s*.26,.73,.55,.085,.10,.038);
      box(skin,0xff819c,s*.47,.53,.5,.14,.08,.06);
      if(wing||boss){
        box(skin,cream,s*.48,1.17,0,.27,.49,.31).rotation.z=-s*.46;
      }
      if(kind===2||boss) {
        box(skin,trim,s*.65,.68,0,.35,.52,.83);
        box(skin,0xfff2ab,s*.72,.95,0,.18,.27,.3);
        box(skin,ink,s*.52,.31,.39,.23,.46,.34);
      }
      const foot=wing? box(hop,0x472371,.64*s,.8,0,.85,.22,.64):
        box(hop,ink,.3*s,.11,.16,.39,.23,.54);
      feet.push(foot);
    }
    if(!kind){
      box(skin,0x1f9040,.17,1.34,0,.53,.24,.28).rotation.z=.33;
      box(skin,0xc3f936,-.17,1.34,0,.47,.18,.24).rotation.z=-.44;
    }
    if(boss){
      box(skin,gold,0,1.19,0,.81,.3,.68);
      for (let i=-1;i<=1;i++)box(skin,gold,i*.35,1.39,0,.17,.26+(i===0 ? .25 : 0),.62);
      box(skin,0xce0243,0,1.23,.37,.19,.18,.06);
      box(skin,0x9d123d,0,.59,-.55,1.67,1.24,.21);
      for(const s of [-1,1]){
        box(skin,0x81163b,.92*s,.58,-.62,.34,1,.18).rotation.z=s*.17;
        box(skin,gold,.67*s,.61,.47,.34,.15,.13);
        box(skin,0xffede4,.207*s,.48,.566,.09,.141,.083);
      }
    }
    g.batch(skin);hop.add(skin);hop.scale.setScalar(size);
    const hp=group(root,0,(wing?2.52:1.79)*size,0);
    flat(hp,ink,0,0,0,1.55*size,.23*size,.085);
    const bar=flat(hp,boss?0xffbd17:0xff4166,0,0,.055,1.42*size,.135*size,.051);
    shadow(root,0,.27,0,.72*size);
    const monster={root,hop,feet,hp,bar,size,kind};
    enemyPool[kind].push(monster);return monster;
  }
  const particles=new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(),200);
  particles.frustumCulled=false;particles.count=0;world.add(particles);
  let replay=false;
  function sound(effect){if(!replay)g.sfx(effect);}
  function announce(message){if(!replay)g.toast(message);}
  const fx=[],dummy=new T.Object3D(),ptColor=new T.Color();
  function burst(x,y,z,color,count,r=1){
    if(replay)return;
    for(let i=0;i<count && fx.length<200;i++){
      const a=rand()*PI*2,k=(2+rand()*3)*r;
      fx.push({x,y,z,color:i%3?color:0xfff6a6,s:.12+rand()*.22,
        dx:cos(a)*k,dy:rand()*7+2,dz:sin(a)*k,life:.28+rand()*.22});
    }
  }
  function animateFx(dt){
    for(let i=fx.length-1;i>=0;i--){
      const a=fx[i];a.life-=dt;
      if(a.life<=0){fx.splice(i,1);continue;}
      a.x+=a.dx*dt;a.y+=a.dy*dt;a.z+=a.dz*dt;a.dy-=dt*19;
      dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(a.life*4,a.life*9,0);
      dummy.scale.setScalar(a.s*Math.min(1,a.life*7));dummy.updateMatrix();
      particles.setMatrixAt(i,dummy.matrix);
      particles.setColorAt(i,ptColor.setHex(a.color));
    }
    particles.count=fx.length;
    particles.instanceMatrix.needsUpdate=true;
    if(particles.instanceColor)particles.instanceColor.needsUpdate=true;
  }

  // Green sprouts, fast bats and armored guardians mix from wave one.
  // Two of the three quiz opportunities in wave one come before the castle.
  const waves=[
    [0,0,1,0,0,2,0,1,0,0],
    [0,1,0,2,0,1,1,2,0,1,0,2],
    [2,0,1,2,0,1,1,2,2,0,2,0,1,2],
    [1,1,2,0,2,1,2,2,0,1,0,2,1,0,1,2],
    [0,2,1,0,1,2,2,0,2,3,1,0,2,0,1,2,0,2]
  ];
  const wavesHp=[
    [27,21,48], [54,43,87], [80,61,137], [104,79,178], [134,101,215,580]
  ];
  const total=waves.reduce((s,w)=>s+w.length,0);
  const team=g.party;
  let selected=team?1+(team.id%9):1, goldCoins=0, health=10,wave=0,queued=0,spawnClock=0,nextWave=0;
  let over=false, defeated=0, escaped=0, clock=0,flash=0,earned=0;
  let nextQuiz=5, pulseAge=2, pulseReady=0;
  const pulse=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({
    color:0xffef71,transparent:true,side:T.DoubleSide,depthWrite:false
  }));
  pulse.rotation.x=-PI/2;pulse.visible=false;world.add(pulse);
  const mobs=[], shots=[];
  function spawn(kind,distance=0){
    const e=enemyPool[kind].find(o=>!o.root.visible)||summon(kind);
    e.root.visible=true;
    // 여러 명이 초반부터 모든 탑을 채우면 이후에 오는 무리에만 체력 보정을 준다.
    const extra=team?Math.max(0,pads.reduce((n,p)=>n+p.level,0)-3*(wave+1)):0;
    e.health=e.max=Math.round(wavesHp[wave][kind]*(1+extra*.052));
    e.speed=[3.39,4.25,2.81,1.66][kind]+wave*.112;e.angry=false;
    e.walk=distance;e.id=queued+1;e.freeze=e.hit=0;e.reserved=0;
    e.root.position.copy(road.getPointAt(distance/length));
    mobs.push(e);
    if(kind===3){
      announce('왕도깨비가 나타났어요!');sound('dash');
      if(!replay)nextQuiz=Math.max(clock,Math.min(clock+2,nextQuiz));
    }
  }
  function lineup(){
    // Two walkers already in range, so the first shot is visible immediately.
    queued=0;spawn(0,7);queued=1;spawn(0,3.4);queued=2;spawnClock=1;
  }
  function shoot(p,target){
    let s=shots.find(o=>!o.mesh.visible);
    if(!s){
      const mesh=group(world);
      const shell=flat(mesh,cream,0,0,0,.47,.47,.87);
      const tail=flat(mesh,cream,0,0,-.77,.23,.2,1.2);
      const core=flat(mesh,0xfffed0,0,0,.32,.37,.37,.31);
      core.rotation.z=.78;
      s={mesh,shell,tail}; shots.push(s);
    }
    s.shell.material.color.setHex(p.light);s.tail.material.color.setHex(p.color);
    const turn=p.aim.rotation.y;
    s.mesh.position.set(p.x+sin(turn)*1.29,top(p)-.79,p.z+cos(turn)*1.29);
    if(p.level>=2)burst(s.mesh.position.x,s.mesh.position.y,s.mesh.position.z,p.light,3,.38);
    sound('shot');
    s.mesh.visible=true;
    s.target=target;s.index=target.id;s.from=p;
    s.damage=Math.round([0,6,11,17][p.level]*(p.power||1));
    target.reserved+=s.damage;
    p.cool+=(.67-.075*p.level)*(p.reload||1);p.fire=.13;
  }
  const aim=vec();
  function fight(dt){
    for(const p of pads){
      if(!p.level)continue;
      p.cool-=dt;
      p.fire=Math.max(0,(p.fire||0)-dt);
      p.aim.scale.z=1-p.fire*2;
      let target=null;
      for(const m of mobs){
        const pos=m.root.position;
        if(m.health<=m.reserved||hypot(p.x-pos.x,p.z-pos.z)>range(p))continue;
        if(!target||target.walk<m.walk)target=m;
      }
      if(target){
        const pos=target.root.position;
        p.aim.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
        if(p.cool<=0)shoot(p,target);
      }else p.cool=Math.max(0,p.cool);
    }
    for(const s of shots){
      if(!s.mesh.visible)continue;
      const m=s.target;
      if(!m.root.visible||m.id!==s.index||m.health<=0){s.mesh.visible=false;continue;}
      aim.copy(m.root.position);aim.y=m.hop.position.y+.66*m.size;
      const dist=aim.distanceTo(s.mesh.position);
      if(!replay)s.mesh.lookAt(aim);
      s.mesh.position.lerp(aim,Math.min(1,dt*13/Math.max(dist,.01)));
      if(dist>dt*13+.18)continue;
      s.mesh.visible=false;
      m.reserved-=s.damage;m.health-=s.damage;m.hit=.14;
      if (s.from.slow)m.freeze=s.from.slow;
      if (s.from.splash)for(const near of mobs){
        if(near!==m&&Math.abs(near.walk-m.walk)<3){near.health-=s.damage*s.from.splash;near.hit=.15;}
      }
      burst(aim.x,aim.y,aim.z,s.from.light,6,.68);
      if(m.health>0)sound('hit');
    }
  }
  const cameraRight=vec();
  function advance(dt){
    cameraRight.setFromMatrixColumn(camera.matrixWorld,0);
    for(let i=mobs.length-1;i>=0;i--){
      const m=mobs[i],pos=m.root.position, wing=m.kind===1,boss=m.kind===3;
      m.hit=Math.max(0,m.hit-dt);m.freeze=Math.max(0,m.freeze-dt);
      if(boss&&!m.angry&&m.health<m.max*.45){
        m.angry=true;m.speed*=1.22;
        burst(pos.x,1.2,pos.z,0xff6925,44);
        announce('왕도깨비가 마지막 힘을 내요!');sound('boom');
      }
      m.walk+=m.speed*(m.freeze>0 ? .56 : 1)*dt;
      if(m.health<=0||m.walk>=length){
        if(m.health<=0){
          defeated++;sound(boss||m.kind===2?'boom':'pop');
          burst(pos.x,1,pos.z,boss?gold:0xeb69fb,boss?75:15);
        }else{
          escaped++;health=Math.max(0,health-(boss?10:m.kind===2?2:1));flash=.38;
          sound('fail');burst(pos.x,1,pos.z,0xff5227,28);
          announce(boss?'왕도깨비가 도착했어요!':m.kind===2?'서재 체력 -2':'서재 체력 -1');
        }
        m.root.visible=false;mobs.splice(i,1);continue;
      }
      road.getPointAt(m.walk/length,pos);
      const step=m.walk*3.36;
      m.hop.position.y=wing?1.14+.17*sin(clock*7+m.id):.27+Math.abs(sin(step))*.17;
      if(replay)continue;
      const tangent=road.getTangentAt(m.walk/length);
      // Angle the faces toward the player even on a portrait screen.
      // Their gaze and feet still lead into each turn of the winding track.
      m.hop.quaternion.copy(camera.quaternion);
      m.hop.rotateX(pitch*(wing ? .32 : .49));
      m.hop.rotateY(tangent.dot(cameraRight)*(boss ? .64 : .97));
      m.hop.rotateZ(sin(step)*.08+m.hit*1.19);
      m.feet.forEach((foot,j)=>{
        if (wing) foot.rotation.z=sin(clock*16+m.id)*(j?1:-1)*.61;
        else foot.position.z=.15+.23*(j?1:-1)*cos(step);
      });
      // Move toward screen-up so crowns and sprouts never cover the bar in a steep overhead view.
      m.hp.position.set(0,1.19*m.size,0).applyQuaternion(camera.quaternion);
      m.hp.position.y+=m.hop.position.y+.84*m.size;
      m.hp.quaternion.copy(camera.quaternion);
      m.bar.scale.x=m.health/m.max*1.42*m.size;
      m.bar.position.x=m.bar.scale.x*.5-.71*m.size;
      m.bar.material.color.setHex(m.freeze>0?0x76eeff:boss&&!m.angry?0xffbd17:0xff4166);
    }
  }

  const maxed=()=>pads.every(p=>p.level===3);
  const action=()=>maxed()?'책 폭풍':!pads[selected].level?'건설':pads[selected].level===3?'다른 탑':'강화';
  function select(i){
    selected=i;
    const p=pads[i];
    g.controls({stick:false,buttons:[['KeyE','다음 탑'],['KeyF',action()],['Space','퀴즈']]});
    ring.position.set(p.x,.34,p.z);ring.scale.setScalar(range(p));
    focus.position.set(p.x,.78,p.z);
  }
  function updateHUD(){
    const p=pads[selected];
    if(team)savePose();
    g.label?.('KeyF',action());
    ring.scale.setScalar(range(p));
    g.stats(['서재 '+health+'/10', (wave+1)+'/5 웨이브', goldCoins+' 골드']);
    g.progress((defeated+escaped)/total);
    const king=mobs.find(m=>m.kind===3);
    const left=waves[wave].length-queued+mobs.length;
    if(king)g.meter?.(king.health/king.max,'왕도깨비 '+Math.max(0,Math.ceil(king.health))+' HP');
    else {
      const teamCount=team?((team.count?.()||1)+'명 · '):'';
      g.meter?.(1-left/waves[wave].length,teamCount+'탑 '+pads.filter(p=>p.level).length+'/10 · '+(left?'몬스터 '+left+'마리':'웨이브 완료'));
    }
    const name=(selected+1)+'번 '+p.ally+'의 '+p.name+' 탑'+(p.level?' '+p.level+'단계':'');
    if(maxed())g.tip(clock<pulseReady?'책 폭풍 준비 중 · '+Math.ceil(pulseReady-clock)+'초':goldCoins?'책 폭풍 · 전체 공격 100골드':'퀴즈를 풀어 책 폭풍을 불러요!');
    else if(p.level===3)g.tip(name+' · 다른 탑을 선택해요');
    else if(goldCoins)g.tip(name+' · '+(p.level?'강화':'건설')+' 100골드');
    else if(nextWave>0)g.tip(Math.ceil(nextWave)+'초 뒤 습격 · 퀴즈로 골드를 모아요!');
    else g.tip(name+' · 퀴즈로 100골드!');
  }
  function quiz(){
    const reward=maxed()?'정답을 맞혀 책 폭풍을 준비해요!':wave===4?'왕도깨비를 막아요! 정답을 맞히면 100골드':'정답을 맞히면 탑을 키울 100골드!';
    g.ask(reward,()=>{
      goldCoins+=100;earned++;nextQuiz=clock+8;
      const next=pads[selected];
      g.toast('100골드 획득! '+(maxed()?'책 폭풍을 써 보세요':!next.level?'건설을 눌러 보세요':next.level<3?'강화를 눌러 보세요':'탑을 골라 보세요'));
      g.sfx('coin');updateHUD();
    });
  }
  function storm(){
    pulseAge=0;pulseReady=clock+(team?8:6);
    for(const m of mobs){
      m.health-=m.kind===3?125:62;m.hit=.15;
      burst(m.root.position.x,1,m.root.position.z,gold,12);
    }
    announce('책 폭풍! 모든 몬스터에게 피해를 줬어요');sound('magic');
  }
  function upgrade(p,who){
    p.level++;
    refresh(p);
    burst(p.x,top(p),p.z,p.light,28);
    sound('build');
    const heal=p.heal&&health<10;
    if(heal)health++;
    announce((who?who+' · ':'')+p.name+' 탑 '+p.level+'단계!'+(p.slow?' · 느려짐':p.splash?' · 범위 공격':heal?' · 서재 체력 +1':''));
  }
  function build(){
    const p=pads[selected];
    if(maxed()){
      if(clock<pulseReady)return;
      if(!mobs.length){g.toast('몬스터가 나타나면 사용해요');return;}
      if(!goldCoins){quiz();return;}
      if(team){
        if(!order(stormSlot))return;
      }else storm();
      goldCoins-=100;updateHUD();return;
    }
    if(p.level===3){select(pads.findIndex(o=>o.level<3));return;}
    if(goldCoins<100){quiz();return;}
    if(team){
      if(!order(selected*3+p.level))return;
    }else upgrade(p);
    goldCoins-=100;
    nextQuiz=Math.max(nextQuiz,clock+4);
    // 동시 참여자가 한 자리에 몰리지 않게 비어 있는 가까운 탑을 먼저 추천한다.
    const levels=pads.map((q,i)=>q.level+(team&&q.level<3&&orders[i*3+q.level]?1:0));
    const lowest=Math.min(...levels);
    if(lowest<3){
      for(let n=1;n<=pads.length;n++){
        const j=(selected+n)%pads.length;
        if(levels[j]===lowest){select(j);break;}
      }
    }
    updateHUD();
  }
  function end(){
    over=true;
    const won=health>0;
    g.end(won,(won?'서재를 지켰어요!':(wave+1)+'번째 습격까지 방어')+' · 몬스터 '+defeated+'마리');
  }
  let width=0,height=0,angle=0,elevation=0,pitch=0;
  const target=vec(0,.32,-.32);
  const framePoints=[[-20,0,-7],[-20,0,7],[20,0,-7],[20,0,7],[-16,-2,11],[16,-2,11],[-8,0,11],[8,0,11],
    [16,8.2,-3.7],[-16,5.4,-7],[9,5.5,-7.2],[-9,5.5,-7.2],[-19,4,2],[19,4,2]].map(p=>vec(...p).sub(target));
  function view(){
    const portrait=height>width*1.12;
    const wide=width/height>1.8;
    const yaw=angle+(portrait?-1.50:-.07);
    pitch=T.MathUtils.clamp(elevation+(portrait ? 1.06 : wide ? .76 : .84),.52,1.37);
    const front=vec(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
    const right=vec(cos(yaw),0,-sin(yaw));
    const up=front.clone().cross(right);
    camera.fov=33;
    // 세로 휴대폰에서는 서재의 지붕이 두 줄짜리 수업 현황판 아래에 들어오게 한다.
    const compact=portrait&&width<=690;
    const topEdge=compact?Math.min(height*.24,144):Math.min(height*.21,width<750?101:65);
    const bottomEdge=Math.min(height*.31,portrait?162:133);
    const f=height/(2*Math.tan(camera.fov*PI/360));
    const hw=width*(portrait ? .45 : .476);
    const hh=Math.max(80,(height-topEdge-bottomEdge)*(wide ? .60 : .55));
    let distance=0;
    for(const p of framePoints)distance=Math.max(distance,p.dot(front)+f*Math.max(Math.abs(p.dot(right))/hw,Math.abs(p.dot(up))/hh));
    scene.fog.near=distance+8;
    scene.fog.far=distance+49;
    camera.position.copy(target).addScaledVector(front,distance);
    camera.lookAt(target);
    camera.setViewOffset(width,height,0,(bottomEdge-topEdge)/2,width,height);
    camera.updateMatrixWorld();
  }
  function tap(x,y){
    let selectedPad=-1,nearest=Infinity;
    pads.forEach((p,i)=>{
      const low=vec(p.x,.58,p.z).project(camera);
      const high=vec(p.x,top(p)+.3,p.z).project(camera);
      const dx=(high.x-low.x)*width,dy=(high.y-low.y)*height;
      const rx=(x-low.x)*width,ry=(y-low.y)*height;
      const f=T.MathUtils.clamp((rx*dx+ry*dy)/(dx*dx+dy*dy||1),0,1);
      const distance=hypot(rx-f*dx,ry-f*dy)/2;
      const radius=Math.max(26,1.84*height/(.59*camera.position.distanceTo(vec(p.x,.6,p.z))));
      if(distance<=radius&&distance<nearest){selectedPad=i;nearest=distance;}
    });
    if(selectedPad>=0){select(selectedPad);g.sfx('pop');updateHUD();}
  }
  // 팀의 방어 전투는 고정 간격으로 계산한다. 모든 학생이 문제를 풀면 정지하고,
  // 한 명이라도 방어 중이면 그 학생의 전투 시각에 맞춰 돌아온 친구가 따라잡는다.
  const hz=30, lead=12, maxFrame=hz*900;
  let frame=0,fraction=0,finished=0,stormSlot=pads.length*3;
  const pose={},orders=new Uint32Array(62),paid=new Set();
  const markers=new Map(),names=new Map();
  const stampFrame=n=>Math.floor(n/64);
  let resume=team?.own;
  // 탑의 주문과 내 주머니를 함께 복구한다. 경기 시작 전의 빈 방 시간은 전투에 넣지 않는다.
  if(resume&&Number.isSafeInteger(resume.wallet)&&resume.wallet>=0){
    earned=Math.min(9999,Math.floor(resume.wallet/10000));
    goldCoins=Math.min(earned,resume.wallet%10000)*100;
    if(Number.isInteger(resume.sel)&&pads[resume.sel])selected=resume.sel;
  }
  // 탑·단계마다 한 자리, 나머지는 팀 전체의 책 폭풍 이력이다.
  // 공동 건설 순서는 전투 시각, 좌석 순으로 정한다. 늦게 도착한 중복 결제는 환불한다.
  function order(slot){
    if(slot>=orders.length||orders[slot]){
      g.toast('친구가 먼저 주문했어요. 골드는 그대로예요');return false;
    }
    pose['t'+slot]=orders[slot]=(frame+lead)*64+team.id;
    paid.add(slot);g.toast('우리 반 공동 주문!');return true;
  }
  function resetBattle(){
    for(const p of pads){
      p.cool=p.fire=0;p.level=p===pads[0]?1:0;refresh(p);
    }
    for(const m of mobs)m.root.visible=false;
    for(const s of shots)s.mesh.visible=false;
    mobs.length=fx.length=0;
    frame=finished=wave=queued=nextWave=defeated=escaped=clock=flash=pulseReady=0;
    pulseAge=2;stormSlot=pads.length*3;health=10;
    lineup();
  }
  function commands(){
    for(let i=1;i<orders.length;i++){
      const value=orders[i];
      if(!value||stampFrame(value)!==frame)continue;
      if(i>=pads.length*3){
        if(i===stormSlot&&maxed()&&clock>=pulseReady){
          storm();stormSlot++;
        }
      }else{
        const p=pads[Math.floor(i/3)];
        if(p.level===i%3)upgrade(p,names.get(value%64));
      }
    }
  }
  function savePose(){
    pose.frame=frame;pose.sel=selected;
    pose.wallet=earned*10000+goldCoins/100;
  }
  function sync(dt){
    fraction+=dt*hz*.72;
    let target=frame+Math.floor(fraction),rewind=false;
    fraction-=Math.floor(fraction);
    // 첫 송신에서도 직전 전투 이력이 빈 상태로 덮어써지지 않게 한다.
    let peers=team(resume||pose);
    if(resume){peers=[{...resume,id:team.id},...peers];resume=null;}
    const ageLimit=Math.min(maxFrame,Math.ceil((team.clock()+3)*hz));
    for(const marker of markers.values())marker.visible=false;
    const occupied=new Set();
    // 함께 선택한 탑은 이름표를 겹치지 않게 순환한다.
    for(let n=0;n<peers.length;n++){
      const peer=peers[(n+Math.floor(frame/(hz*2)))%peers.length];
      names.set(peer.id,peer.nickname);
      const p=pads[peer.sel];
      if(peer.id!==team.id&&p&&Number.isInteger(peer.sel)&&!occupied.has(p)){
        let marker=markers.get(peer.id);
        if(!marker){
          marker=group(world);markers.set(peer.id,marker);
          flat(marker,0x3bf8ff,0,0,0,.45,.45,.45).rotation.z=PI/4;
          g.nameTag?.(marker,peer.nickname,1.03,4.5);
        }
        occupied.add(p);marker.visible=true;
        marker.position.set(p.x,top(p)+(p.level?2.5:1.3)+(selected===peer.sel ? .9 : 0),p.z);
      }
      if(!Number.isInteger(peer.frame)||peer.frame<0||peer.frame>ageLimit)continue;
      target=Math.max(target,peer.frame);
      for(const key in peer){
        if(key[0]!=='t')continue;
        const slot=Number(key.slice(1)),value=peer[key];
        if(!Number.isInteger(slot)||slot<1||slot>=orders.length||!Number.isInteger(value)||
           stampFrame(value)<1||stampFrame(value)>peer.frame+lead||value%64>=60)continue;
        if(orders[slot]&&orders[slot]<=value)continue;
        if(paid.delete(slot)){
          goldCoins+=100;g.toast('친구와 주문이 겹쳐 100골드가 돌아왔어요');
        }
        if(stampFrame(value)<=frame)rewind=true;
        if(peer.id===team.id&&value%64===team.id)paid.add(slot);
        pose['t'+slot]=orders[slot]=value;
      }
    }
    // 지연된 주문과 중간 합류도 처음부터 동일한 사건을 적용한다. 재생 중 효과·소리는 생략한다.
    if(rewind)resetBattle();
    while(frame<target){
      frame++;
      if(finished)continue;
      replay=frame<target-1;
      clock=frame/hz;commands();battle(1/hz);
    }
    replay=false;
    savePose();
    if(finished&&frame-finished>=hz)end();
  }
  function battle(dt){
    if(nextWave>0){
      nextWave=Math.max(0,nextWave-dt);
      if(!nextWave){
        wave++;queued=0;spawnClock=0;sound('wave');
        announce((wave===4?'마지막':wave+1+'번째')+' 습격이 시작됐어요!');
      }
    }
    if(!nextWave&&queued<waves[wave].length&&(spawnClock-=dt)<=0){
      spawn(waves[wave][queued++]);spawnClock=1.43-wave*.09;
    }
    advance(dt);fight(dt);
    const clearWave=!nextWave&&queued===waves[wave].length&&!mobs.length;
    if(health<=0||(clearWave&&wave===waves.length-1)){
      if(team)finished=frame;else end();
      return;
    }
    if(clearWave){
      nextWave=5;
      if(!team&&!goldCoins&&earned<(wave+1)*3+1)quiz();
      else announce((wave+1)+'번째 습격 종료 · 탑을 준비하세요!');
    }
  }
  lineup();select(selected);updateHUD();
  return {
    resize(w,h){width=w;height=h;view();},
    drag(dx,dy){
      angle-=dx*.006;
      elevation=T.MathUtils.clamp(elevation+dy*.004,-.45,.56);
      view();
    },
    tap,
    update(dt,t){
      if(over||g.paused)return;
      if(team)sync(dt);else clock=t;
      if(over)return;
      if(g.press('KeyE')){select((selected+1)%pads.length);g.sfx('pop');}
      if(!finished&&g.press('Space')){quiz();return;}
      if(!finished&&g.press('KeyF')){build();if(g.paused)return;}
      flash=Math.max(0,flash-dt);
      world.position.x=flash*sin(t*46)*.55;
      water.position.x=sin(t)*.45;
      water.position.z=sin(t*.7)*.31;
      boats.forEach(({boat,x,z},i)=>{
        boat.position.x=x+sin(t*.39+i)*.77;
        boat.position.z=z+cos(t*.39+i)*.63;
        boat.rotation.z=sin(t*1.5+i)*.077;
      });
      flags.forEach((o,i)=>{o.rotation.y=.41*sin(t*4+i*.44);});
      pulseAge+=dt;
      pulse.visible=pulseAge<.75;
      if(pulse.visible){
        pulse.position.y=.67;pulse.scale.setScalar(31*pulseAge);
        pulse.material.opacity=.87*(1-pulseAge/.75);
      }
      for(const p of pads){
        p.guard.quaternion.copy(camera.quaternion);
        p.guard.rotateX(pitch*.54);
        p.guard.rotateY(sin(t*1.65+p.x)*.135);
        p.guard.rotateZ(sin(t*2.1+p.z)*.04);
        p.guard.position.y=top(p)+sin(t*3+p.x)*.072+(p.fire||0)*1.28-.20;
        p.plus.position.y=.08+.08*sin(t*4);
      }
      const p=pads[selected];
      cursor.position.set(p.x,top(p)+(p.level?(p.ally==='토끼'?2.53:2.04):1.49)+.22*sin(t*5),p.z);
      cursor.quaternion.copy(camera.quaternion);
      ring.material.opacity=.64+.25*sin(t*4);
      if(!team)battle(dt);
      animateFx(dt);updateHUD();
      if(over||finished||g.paused)return;
      // 학생마다 퀴즈 시간은 별도다. 한꺼번에 다 열리는 대신 이미 얻은 골드를 먼저 쓴다.
      const limit=wave===waves.length-1?17:(wave+1)*3;
      if(health>0&&mobs.length&&(clock>=nextQuiz||(!earned&&t>=5))&&!goldCoins&&earned<limit)quiz();
    }
  };
};
