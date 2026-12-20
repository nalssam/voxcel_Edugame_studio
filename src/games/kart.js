/* A loop through the reading village. Distances, including the quiz fuel allowance, are
   measured along the centre line so a wider corner costs exactly as much as a tight one. */
window.VoxelGames.kart = function (g) {
  'use strict';
  const {scene, camera, box} = g;
  const {sin,cos,PI,abs,min,max,floor} = Math, tau = 2*PI;
  const clamp = (x,a,b) => min(b,max(a,x));
  let seed=34203;
  const rng = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const group = (p=scene,x=0,y=0,z=0) => {
    const o = new THREE.Group();
    p.add(o); o.position.set(x,y,z); return o;
  };
  scene.background = new THREE.Color(0x89e5ff);
  scene.fog = new THREE.FogExp2(0xbfeef6,.0084);
  scene.add(new THREE.HemisphereLight(0xfffaf2,0xa9bbf4,.76));
  const sun = new THREE.DirectionalLight(0xffefcf,.74);
  sun.position.set(-4,8,3);
  scene.add(sun);
  const route = new THREE.CatmullRomCurve3([
    [0,6,53],[0,8,-55],[24,14,-113],[95,14,-146],[170,8,-132],[208,4,-69],
    [181,3,-12],[141,6,43],[180,15,121],[130,23,179],[75,14,135],[15,11,110]
  ].map(a=>new THREE.Vector3(...a)),true);
  route.arcLengthDivisions=1600;
  const len=route.getLength(), laps=3, start=21, distance=start+laps*len;
  const wrap=d=>((d%len)+len)%len;
  function frame(d) {
    const t=wrap(d)/len, p=route.getPointAt(t), f=route.getTangentAt(t);
    const r=new THREE.Vector3(-f.z,0,f.x).normalize();
    return {p,f,r,yaw:Math.atan2(-f.x,-f.z),pitch:Math.asin(f.y)};
  }
  function follow(obj,mark,x=0) {
    obj.position.copy(mark.p).addScaledVector(mark.r,x);
    obj.rotation.set(mark.pitch,mark.yaw,0,'YXZ');
  }

  // Continuous strips keep the asphalt, grass verges and curbs watertight on bends.
  const vertices=[], colors=[], ink=0x202441;
  function quad(a,b,c,d,color) {
    const rgb=new THREE.Color(color);
    for(const v of [a,b,c,a,c,d]){
      vertices.push(v.x,v.y,v.z); colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  const pieces=2*Math.round(len/4), step=len/pieces;
  let A=frame(0);
  const point=(F,x,y)=>F.p.clone().addScaledVector(F.r,x).add(new THREE.Vector3(0,y,0));
  for(let i=0;i<pieces;i++){
    const B=frame((i+1)*step), k=i/pieces,sea=k>.448&&k<.64,snow=k>.245&&k<.448;
    function strip(a,h,b,j,c) {
      quad(point(A,a,h),point(A,b,j),point(B,b,j),point(B,a,h),c);
    }
    strip(-6.25,0,6.25,0,i%2 ? 0x555577:0x585879);
    for(const side of [-1,1]){
      const edge=(a,y,b,h,c)=>strip(side*a,y,side*b,h,c);
      if(i%4<2)edge(2.03,.022,2.17,.022,0xd4daf3);
      edge(5.86,.022,6.18,.022,0xfff6cf);
      const curb=i%2?0xf03844:0xfff6ee;
      edge(6.25,0,6.25,.12,curb);
      edge(6.25,.12,7.1,.12,curb);
      edge(7.1,.12,8,.12,sea?0x35607f:snow?0x88d5eb:0x69bc42);
      const rail= (i>>1)%2 ? (snow?0x6339c7:sea?0x169aba:0xf05924) : 0xfffbe2;
      edge(7.8,.12,7.8,.75,rail);edge(7.8,.75,8.2,.75,rail);
      if(!sea){
        edge(8,.08,16,.08,snow?0xdcfaff:i%8<4?0x9adc59:0x94d351);
        edge(16,.08,24,-.25,snow?0xb7e8ff:0x7ec44c);
        edge(24,-.25,24,-32,snow?0x7689ad:0xa7794c);
      } else edge(8,.12,8,-1,0x254466);
    }
    A=B;
  }
  const road=new THREE.BufferGeometry();
  road.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  road.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  road.computeVertexNormals();
  scene.add(new THREE.Mesh(road,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  const world=group();
  box(world,0x22bcd7,96,-1.4,0,700,1,700);
  for(let i=0;i<270;i++)box(world,i%2?0x52dddc:0xbefbfb,rng()*310-65,-.89,rng()*416-210,2+rng()*6,.08,.42);
  for(let i=0;i<74;i++){
    const a=tau*i/74, x=96+258*cos(a), z=228*sin(a), h=24+floor(12*(1+cos(7*a))+22*rng());
    const ice=i%4===0||z< -110;
    for(let j=0;j<5;j++){
      const w=52-8*j;
      box(world,ice&&j>=3?0xeaffff:ice?0x839bbf:0x4dae9a,x,h*j/5,z,w,h/4+2,w);
    }
  }
  for(let i=0;i<42;i++){
    const x=320*rng()-55,y=36+rng()*42,z=rng()*397-190;
    box(world,0xfbffff,x,y,z,19,2,9);
    box(world,0xfbffff,x-3,y+2,z,8,4,6);
    box(world,0xfbffff,x+6,y+1,z+4,10,3,6);
  }
  const panels=[0xffae29,0xff5247,0x2bbed8,0xeb629a,0x8951d8];
  function tree(p,x,s,snow,bloom) {
    const tr=group(p,x,0,0); tr.scale.setScalar(s);
    box(tr,snow?0x9bcbdd:0x589b45,.6,.12,.25,3,.04,2.6);
    box(tr,0x87412c,0,1.6,0,1,3.2,1);
    for(let j=0;j<3;j++){
      const w=4-j;
      const pal=snow?[0x16707d,0x209890,0x44a994]:bloom?[0xc72b64,0xf25383,0xff97ae]:[0x118341,0x33b644,0x8fd82a];
      box(tr,pal[j],0,3+j*1.38,0,w,1.8,w);
      if(snow)box(tr,0xebfaff,0,4+j*1.38,0,w+.09,.44,w+.09);
    }
    if(!snow&&!bloom)for(let j=0;j<3;j++)
      box(tr,j===2?0xffae18:0xf83d1c,(x>0?-1:1)*(1.4+j*.25),4.65-j*.8,j-1,.55,.56,.55);
  }
  function house(p,x,c){
    const h=group(p,x,0,0);h.rotation.y=x>0?-PI/2:PI/2;
    box(h,0xffdfa1,0,2.4,0,7.8,4.8,6);
    box(h,0x9b553b,0,1.6,3,1.7,3.2,.15);
    for(const j of [-1,1]){
      box(h,0xfffbeb,j*2.5,2.6,3,1.6,1.8,.2);
      box(h,0x279fc8,j*2.5,2.6,3.12,1.2,1.4,.12);
    }
    for(let k=0;k<4;k++)box(h,c,0,4.9+k*.85,0,9-2*k,1,7.4);
    box(h,0x854433,2,6.4,-1,1,3,1);
  }
  for(let n=0;n<40;n++) {
    // Batch in small track sections for frustum culling on tablets.
    const section=group();
    const snow=n>=10&&n<18, sea=n>=18&&n<25;
    for(let i=0;i<4;i++){
      const d=len*(n+i/4)/40, F=frame(d);
      const p=group(section);follow(p,F);
      for(const j of [-1,1]){
        if(sea){
          if(i%2===0){
            box(p,0x3693b0,j*8.2,-1.5,0,.9,7,.9);
            box(p,0xffc12d,j*8.2,2.15,0,1,.5,1);
            box(p,0xfff8ae,j*8.2,2.79,0,.71,.76,.71);
          }
          continue;
        }
        const x=(11+rng()*2.6)*j;
        if(i%2===0){
          if(n<8&&(n+i+j)%3===0)house(p,16*j,panels[n%5]);
          else tree(p,x,.9+rng()*.85,snow,n>=25&&n<=34);
        } else {
          box(p,snow?0x95cfe9:0x51ad34,x,.75,0,3.2,1.5,4);
          for(let l=0;l<3;l++) box(p,snow?0xf1ffff:0x85cd3e,x+j*l,1.7,1-l,1.55,.75,1.7);
        }
        if(!snow){
          box(p,0x458d1c,j*9,.68,0,.17,1.4,.17);
          box(p,panels[(n+i+1)%5],j*9,1.4,0,.66,.66,.46);
          box(p,0xffef79,j*9,1.4,.23,.26,.26,.18);
        }
        if(i===0){
          box(p,0x884925,j*9,2.9,0,.16,6,.16);
          box(p,panels[n%5],j*9,5.41,.79,.14,1.04,1.6);
          box(p,0xfff8df,j*9,5.41,.8,.18,.42,.42);
        }
      }
    }
    g.batch(section);
  }
  // Bunting, checkerboard gates, and tall open books on either side.
  for(const d of [start,start+len*.5]){
    const gate=group(world);follow(gate,frame(d));
    const c=d===start?0xf63d30:0x7f38dc;
    for(const j of [-1,1]){
      box(gate,c,j*7,3.5,0,1.1,7,1.1);
      box(gate,0xffffe1,j*7,1,0,1.4,1.25,1.4);
      box(gate,0xf9a529,j*7,6.75,0,1.5,.64,1.6);
      for(let row=0;row<3;row++)box(gate,c,j*7,7.25+row*.54,0,2.8-.75*row,.68,2.8-.75*row);
      box(gate,0xffdf51,j*7,8.96,0,.55,.93,.55);
    }
    box(gate,c,0,6.36,0,13,2,1);
    for(let i=0;i<22;i++)for(let r=0;r<2;r++)
      box(gate,(i+r)%2?ink:0xfffded,-6.3+i*.6,6.1+r*.6,.5,.6,.6,.1);
    for(const j of [-1,1]) {
      const page=group(gate,j*.9,6.75,.8);page.rotation.z=j*.28;
      box(page,0x22c2c6,0,0,0,2,2.4,.5);
      box(page,0xfff5d5,0,.11,.2,1.75,2.1,.6);
      for(let i=-1;i<=1;i++)box(page,0xf5af36,0,.2+i*.47,.52,1.17,.14,.1);
    }
    for(let i=0;i<16;i++)for(let r=0;r<2;r++)
      box(gate,(i+r)%2?ink:0xfffded,-5.625+i*.75,.025,r*.75,.75,.045,.75);
  }
  for(let i=0;i<21;i++){
    const F=frame(11+i*len/21), ahead=frame(44+i*len/21);
    const sign=-Math.sign(ahead.f.dot(F.r));
    const board=group(world); follow(board,F,sign*7.3);
    board.rotation.y-=sign*.44;
    box(board,ink,0,1.49,0,3.2,1.44,.2);
    for(let j=-2;j<=2;j++)for(const k of [-1,1])box(board,0xffed4a,sign*(k*.67+.24*abs(j)-.2),1.49+.24*j,.13,.47,.24,.08);
  }
  // Balloons and triangular sails seen from the bridge.
  const balloons=[];
  for(let n=0;n<9;n++){
    const f=frame(65+n*len/9), b=group(), color=panels[n%5];
    const pos=f.p.clone().addScaledVector(f.r,(n%2?-1:1)*21);
    b.position.copy(pos);pos.y+=14+6*rng();
    for(let i=0;i<6;i++){
      const w=[3,5,7,7,6,4][i];
      box(b,i===2||i===4?0xfff6cc:color,0,3.6+1.25*i,0,w,1.25,w);
    }
    box(b,0x975326,0,0,0,2,1.5,2);
    for(const j of [-1,1])box(b,0x94562d,j,.9,0,.1,4,.1);
    g.batch(b);balloons.push({b,pos});
  }
  for(let i=0;i<6;i++){
    const f=frame(len*(.463+i*.026)),p=group(world);
    p.position.copy(f.p).addScaledVector(f.r,(i%2?1:-1)*20);p.position.y=0;
    box(p,panels[i%5],0,0,0,7.5,1.5,2.7);
    box(p,0x875434,-1,3.8,0,.25,8,.25);
    for(let j=0;j<7;j++)box(p,j===2?0xfa5340:0xffefcc,.9-.236*j,1.68+.83*j,0,3.5-.47*j,.86,.34);
  }
  g.batch(world);

  const oval=new THREE.CircleGeometry(1,14);
  const shade=new THREE.MeshBasicMaterial({color:0x161232,transparent:true,opacity:.54,depthWrite:false});
  function shadow(parent,w,d){
    const s=new THREE.Mesh(oval,shade);
    s.rotation.x=-PI/2;s.position.y=.073;s.scale.set(w,d,1);parent.add(s);
  }
  const cream=0xfff4d9;
  function racer(id,dist,lane,paint,fur,ears,remote=false){
    const chassis=group(), body=group(chassis), shell=group(body);
    const wheels=[], jets=[];
    shadow(chassis,1.25,1.51);
    box(shell,ink,0,.32,0,1.78,.39,2.42);
    box(shell,paint,0,.59,-.01,1.76,.54,2.51);
    box(shell,paint,0,.61,-1.15,2.15,.37,.51);
    box(shell,cream,0,.52,1.26,1.32,.28,.07);
    box(shell,ink,0,.83,.04,1.31,.32,1.32);
    box(shell,cream,0,.87,-.99,.35,.07,.43);
    for(const j of [-1,1]){
      for(const k of [-1,1]){
        const wheel=group(body,j*.98,.395,.86*k), rubber=0x141734;
        box(wheel,rubber,0,0,0,.52,.77,.55);
        box(wheel,rubber,0,0,0,.52,.55,.77);
        box(wheel,0x6c7192,.25*j,0,0,.1,.44,.43);
        box(wheel,0xffcd32,.31*j,0,0,.1,.21,.21);
        box(wheel,cream,.31*j,0,.13,.1,.07,.16);
        if(!remote){g.batch(wheel); wheels.push(wheel);}
      }
      box(shell,paint,.88*j,.57,0,.52,.4,.95);
      box(shell,cream,.93*j,.73,0,.3,.14,.73);
      box(shell,ink,.68*j,.61,1.19,.48,.48,.42);
      box(shell,0x97a4ca,.68*j,.61,1.35,.43,.43,.26);
      box(shell,ink,.68*j,.61,1.47,.31,.31,.07);
      box(shell,0xffb327,.68*j,.61,1.52,.2,.2,.06);
      const plume=group(body,.68*j,.61,1.5);
      box(plume,0x53eeff,0,0,.26,.31,.31,.64);
      box(plume,0xffffcd,0,0,.7,.22,.22,.4);
      box(plume,0xffb829,0,0,1.01,.12,.12,.27);jets.push(plume);
      box(shell,ink,j*.52,.96,1,.18,.5,.2);
      box(shell,paint,j*.98,1.17,1.13,.14,.35,.54);
      box(shell,0xfef8de,.16*j,1.19,1.13,.12,.19,.43);
    }
    box(shell,paint,0,1.16,1.13,1.96,.17,.41);
    box(shell,0xffcf38,0,.86,1.26,.48,.18,.12);
    // A little animal pilot with a scarf, driving goggles and expressive ears.
    box(shell,fur,0,1.15,-.12,.88,.73,.61);
    box(shell,0x1cd2cd,0,1.44,-.07,1.01,.28,.77);
    for(const j of [-1,1])box(shell,fur,j*.51,1.18,-.44,.32,.32,.57);
    if(!remote)g.batch(shell);
    const head=group(body,0,1.87,-.13);
    box(head,fur,0,0,0,1.24,.91,1.02);
    box(head,cream,0,-.25,0,1.34,.34,1.06);
    box(head,fur,0,.35,0,1.06,.32,.84);
    box(head,ink,0,.18,.02,1.27,.14,1.04);
    box(head,0x905037,0,.18,.54,.38,.19,.04);
    box(head,0xe7bb72,0,.18,.57,.24,.12,.06);
    box(head,cream,0,-.18,-.61,.51,.27,.21);
    box(head,ink,0,-.11,-.74,.2,.13,.1);
    for(const j of [-1,1]){
      box(head,ink,j*.31,.1,-.53,.53,.44,.14);
      box(head,0x00c8e6,j*.31,.1,-.61,.43,.31,.05);
      box(head,cream,j*.26,.19,-.65,.17,.08,.05);
      const ear=group(head,j*.42,.4,-.07);
      ear.rotation.z=-j*.17;
      const earColor=ears==='round'?ink:fur;
      if(ears==='fox'){
        box(ear,fur,0,.13,0,.41,.39,.36);
        box(ear,fur,j*.044,.38,0,.27,.28,.32);
        box(ear,ink,j*.07,.52,0,.18,.14,.26);
        box(ear,0xff8855,0,.2,-.19,.22,.32,.06);
      }else{
        const long=ears==='tall';
        box(ear,earColor,0,long?.38:.18,0,long?.27:.43,long?.93:.43,.26);
        box(ear,0xed9898,0,long?.4:.19,-.14,.14,long?.58:.19,.07);
      }
    }
    if(!remote)g.batch(head);
    const scarf=group(body,-.31,1.43,.3);
    box(scarf,0x15cbd4,0,0,.3,.29,.12,.87);
    box(scarf,cream,0,0,.6,.3,.14,.09);
    box(scarf,0x15cbd4,-.06,.04,.86,.34,.15,.25);
    const tail=group(body,.31,1.14,.45);
    if(ears==='fox'){
      box(tail,fur,.06,.16,.19,.26,.29,.38);
      box(tail,fur,.21,.32,.38,.37,.36,.37);
      box(tail,cream,.31,.51,.47,.31,.28,.29);
      box(tail,cream,.34,.68,.48,.18,.16,.15);
      if(!remote)g.batch(tail);
    }
    if(remote){
      // 친구 카트는 한 번에 그린다. 강한 가속이 붙을 때만 별도 불꽃을 표시한다.
      const flames=group(chassis,0,0,1.5);
      for(const jet of jets){jet.position.z=0;flames.add(jet);}
      g.batch(flames);g.batch(body);body.add(flames);
      return {id,chassis,body,flames,dist,lane,steer:0,air:0};
    }
    return {id,chassis,body,head,scarf,tail,wheels,jets,dist,lane,target:lane,steer:0,dizzy:0,spin:0,phase:rng()*tau};
  }
  const liveries=[
    [0xff2825,0xff7718,'fox'],[0x3764fd,0xffffff,'tall'],
    [0xffbf1e,0xfee0b9,'round'],[0xee4bb6,0xcf7453,'fox'],
    [0x32db71,0xfffaf3,'round'],[0x11b8d7,0xffc898,'fox'],
    [0x904cf9,0xffe0e2,'tall'],[0xff7240,0xffffff,'round']
  ];
  const look=seat=>liveries[seat%liveries.length];
  const player=racer(0,0,0,...look(g.party?.id??0));
  const racers=[player];
  // 혼자 놀 때만 컴퓨터와 겨룬다. 수업 중에는 접속한 친구만 레이스 순위에 포함한다.
  if(!g.race)racers.push(racer(1,4,-3.4,...look(1)),racer(2,4,3.4,...look(2)),
    racer(3,11,-1.5,...look(3)),racer(4,11,1.5,...look(4)));
  const pickups=[];
  function reward(d,x,kind){
    const base=group(), item=group(base);
    follow(base,frame(d),x);
    if(kind==='star'){
      shadow(base,.54,.56);
      for(const j of [-1,1]){
        box(item,0xff9d0b,j*.45,0,0,.54,.32,.28);
        box(item,0xffc920,j*.29,.14,0,.44,.53,.33);
        box(item,0xffbe10,j*.33,-.35,0,.42,.5,.27);
      }
      box(item,0xffdf21,0,.14,0,.49,1.07,.35);
      box(item,0xffef57,0,.6,0,.25,.28,.23);
      for(const j of [-1,1]){
        box(item,0x683619,j*.18,.05,.185,.09,.19,.035);
        box(item,0x683619,j*.18,.05,-.185,.09,.19,.035);
      }
      box(item,cream,.09,.35,.185,.14,.15,.03);
    }else if(kind==='mystery'){
      shadow(base,1,.74);
      // A pixel medallion edged with gold. Two small orbital lights flag it
      // as a question, separate from the golden star pickups.
      for(let j=-5;j<=5;j++){
        const w=Math.round(Math.sqrt(31-j*j));
        box(item,0xffc924,0,j*.19,0,w*.38,.19,.45);
        if(w>2)box(item,0x692ce6,0,j*.19,0,(w-1)*.38,.19,.49);
      }
      const face=['01110','11011','00011','00110','00100','00000','00100'];
      for(let row=0;row<face.length;row++)for(let k=0;k<5;k++){
        if(face[row][k]==='1')box(item,0xffffe8,(k-2)*.18,(3-row)*.18,0,.18,.18,.56);
      }
      for(const j of [-1,1]){
        box(item,0xffec57,j*1.24,.4*j,0,.4,.13,.16);
        box(item,0xffec57,j*1.24,.4*j,0,.13,.39,.16);
      }
    }else if(kind==='ink'){
      shadow(base,1.23,.88);
      box(item,0x341965,0,0,0,1.47,.69,1.05);
      box(item,0x6920a8,0,.38,0,1.2,.42,.78);
      box(item,0xb05ed5,-.16,.58,.23,.38,.13,.18);
      for(const j of [-1,1]){
        box(item,0xed77ff,.89*j,-.28,.09,.31,.27,.25);
        box(item,0xfdf0b7,j*.31,.05,.53,.31,.23,.09).rotation.z=j*.36;
        box(item,ink,j*.28,.03,.58,.11,.17,.06);
      }
    }else {
      box(item,0x244cad,0,.064,0,3,.1,4);
      box(item,0x08cceb,0,.125,0,2.8,.07,3.9);
      for(const k of [-1,0,1])for(let j=-2;j<=2;j++)
        box(item,0xfffed2,j*.43,.17,k*1.11+abs(j)*.24-.24,.47,.08,.41);
    }
    g.batch(item);
    pickups.push({base,item,d,x,kind,used:-1});
  }
  for(let i=0;i<8;i++){
    const d=len*i/8+40,x=[0,4,-4,0,-4,4,0,4][i];
    reward(d,x,'star');reward(d+9,x,'star');reward(d+18,x,'star');
    reward(d+41,x===0?(i%2?-4:4):0,'ink');
    reward(d+64,[4,-4,0,-4,4,0,4,-4][i],'boost');
  }

  for(const [portion,lane] of [[.156,0],[.368,4],[.654,0],[.874,-4]]){
    reward(len*portion,lane,'mystery');
  }

  // One recycled cube batch covers both golden star bursts and lap confetti.
  const confetti=Array.from({length:96},()=>({life:0,p:new THREE.Vector3(),v:new THREE.Vector3()}));
  const flakes=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),confetti.length);
  // Enable per-instance colour before the first frame, even when the pool is empty.
  flakes.setColorAt(0,new THREE.Color());
  flakes.count=0;flakes.frustumCulled=false;scene.add(flakes);
  const flake=new THREE.Object3D(), pigment=new THREE.Color();
  let nextParticle=0;
  function burst(celebrate=false){
    const f=frame(player.dist),count=celebrate?36:12;
    for(let i=0;i<count;i++){
      const angle=i*tau/count, bit=confetti[nextParticle++%confetti.length];
      bit.life=celebrate?1.15:.43;
      bit.color=celebrate?panels[i%panels.length]:i%2?0xffd514:0xfffee2;
      bit.p.copy(f.p).addScaledVector(f.r,player.lane);bit.p.y+=1;
      bit.v.copy(f.f).multiplyScalar(speed*.88);
      bit.v.x+=cos(angle)*5;bit.v.y+=3+rng()*4;bit.v.z+=sin(angle)*5;
      if(celebrate){
        bit.p.addScaledVector(f.f,5+rng()*10).addScaledVector(f.r,(rng()-.5)*12);
        bit.p.y+=2+rng()*3;
        bit.v.multiplyScalar(.6);
      }
    }
  }
  const fuelTank=distance/(2*laps), cruise=len/32;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const boostGoal=3,jumpDuration=.87;
  let chain=0, turbo=0, starRush=0, shield=0, magnet=0, jumpTime=0, height=0;
  let finishTime=0, nextFire=0, delivered=false, rush=0;
  const inventory=[], itemBag=[];
  const items={peel:'바나나',comet:'종이별',magnet:'자석',shield:'방패'};
  let fuel=0,speed=0,stars=0,started=false,finished=false,boost=0,slowed=0,raceTime=0,lap=1;
  let cameraLane=0, portrait=false, viewAngle=50, info='', message='', rank=racers.length;
  function instruction(msg){ if(msg!==message){message=msg;g.tip(msg);} }
  function stats(){
    const text=[rank+'위'+(peerCount?' · 친구 '+peerCount+'명':''),lap+'/'+laps+'바퀴','연료 '+Math.ceil(100*fuel/fuelTank)+'%'];
    if(info!==text.join('')){info=text.join('');g.stats(text);}
    g.progress(clamp(player.dist/distance,0,1));
  }
  const needsFuel=()=>fuel<.16*fuelTank&&distance-player.dist>fuel+.001;
  function completeQuestion(){
    if(chain<boostGoal)chain=g.streak>0 ? chain+1 : 0;
    g.meter(chain/boostGoal,chain===boostGoal?'부스터 준비!':'부스터 '+chain+'/'+boostGoal);
  }
  function accelerate(seconds){
    slowed=0;
    boost=max(boost,seconds);
    speed=max(speed,cruise*1.45);
    g.sfx('boost');
  }
  function charge(){
    g.ask('정답을 맞히면 반 바퀴를 달릴 연료를 얻고 가속해요.',()=>{
      fuel=fuelTank;
      started=true;
      completeQuestion();
      accelerate(1.95);
      if(!player.dist)burst(true);
      g.toast(chain===boostGoal?'연료 가득! 부스터도 준비됐어요':'연료 가득! 가속합니다');
      stats();
    });
  }

  // Draw from a shuffled bag. Keep earned items in order so a second pickup
  // never silently replaces something the player is saving for the last lap.
  const itemHint={
    peel:'바나나를 놓아 뒤따르는 카트를 늦춰요',
    comet:'종이별을 날려 선두 카트를 늦춰요',
    magnet:'자석을 쓰면 모든 차선의 별을 모아요',
    shield:'방패를 쓰면 잉크를 막아 줘요'
  };
  function labelItem(){g.label('KeyE',items[inventory[0]]||'아이템');}
  function surprise(refill){
    g.ask('정답을 맞히면 무작위 아이템과 가속을 얻어요.',()=>{
      if(!itemBag.length)itemBag.push(...Object.keys(items));
      const [prize]=itemBag.splice(floor(Math.random()*itemBag.length),1);
      inventory.push(prize);
      labelItem();
      completeQuestion();
      if(refill)fuel=fuelTank;
      accelerate(1.15);
      g.toast(items[prize]+' 획득!'+(refill?' 연료도 가득!':''));
      burst(true);
      stats();
    });
  }
  const bubble=new THREE.Mesh(new THREE.SphereGeometry(1.94,16,10),new THREE.MeshBasicMaterial({
    color:0x57eeff,transparent:true,opacity:.27,depthWrite:false,side:THREE.BackSide
  }));
  player.body.add(bubble);bubble.position.y=1.21;
  const orbit=group(player.body,0,1,0);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    box(orbit,i%2?0xffcb0a:0xf34754,1.7*cos(a),sin(3*a)*.35,1.7*sin(a),.16,.16,.16);
  }
  g.batch(orbit);
  const peel=group(), comet=group();
  for(const side of [-1,1]){
    const wing=group(comet,side*.38,0,0);
    wing.rotation.y=side*.6;wing.rotation.z=side*.28;
    box(wing,0x72e9ff,0,0,0,.45,.14,1.5);
    box(wing,0xfffeed,0,.09,0,.33,.09,1.28);
    for(let n=0;n<4;n++){
      const drop=.38-n*.1;
      box(peel,0xffdf08,side*(.24+n*.16),drop,0,.3,.18,.27);
      box(peel,0xffef64,0,drop,side*(.24+n*.16),.27,.18,.3);
    }
  }
  box(peel,0xffbd13,0,.6,0,.37,.77,.37);
  box(peel,0x643119,0,1,0,.21,.18,.2);
  box(comet,0xffe51e,0,.17,0,.25,.25,1.63);
  for(let i=0;i<10;i++){
    const w=.28-i*.018;
    box(comet,i%2?0xffde22:0xff8bbd,sin(i)*.22,.28,i*.39+.87,w,w,.27);
  }
  g.batch(peel);g.batch(comet);peel.visible=comet.visible=false;
  let trap=null, flight=null;
  // 좌석마다 카트 하나를 유지하고 잠시 연결이 끊겨도 같은 모델로 복귀한다.
  // 이미 완주한 참가자는 순위에만 남기고 화면과 아이템 대상에서 제외한다.
  let packet=null, packetAge=0, peerCount=0, outgoing, warning=null;
  const incoming=[], classmates=new Map();
  function replacePeers(peers){
    for(const r of racers)if(r.peer){r.peer=null;r.chassis.visible=false;}
    racers.length=1;
    for(const p of peers){
      let r=classmates.get(p.id);
      if(!r){
        r=racer(p.id+1,p.dist,p.lane,...look(p.id),true);
        r.tag=g.nameTag?.(r.chassis,p.nickname,3.62,2.8);
        if(r.tag)r.labelRatio=r.tag.scale.y/r.tag.scale.x;
        classmates.set(p.id,r);
      }else if(!r.active){
        r.dist=p.dist;r.lane=p.lane;r.air=0;r.drawLane=r.drawDist=undefined;
      }
      r.peer=p;
      racers.push(r);
    }
    for(const r of classmates.values())r.active=!!r.peer;
    if(trap&&!trap.r.peer)trap=null;
    if(flight&&!flight.r.peer)flight=null;
    peerCount=racers.length-1;
  }
  function syncRace(dt){
    const {peers,hits}=g.race({dist:player.dist,lane:player.lane,speed:started&&!finished?speed:0,done:finished,air:finished?0:jumpTime},outgoing);
    outgoing=undefined;
    packetAge+=dt;
    if(peers!==packet){
      packet=peers;packetAge=0;replacePeers(peers);
    }else if(peerCount&&packetAge>4.5)replacePeers([]);
    if(finished)return;
    for(const r of racers){
      if(!r.peer)continue;
      const p=r.peer;
      // 서버에 저장된 시각을 기준으로 짧게만 예측한다. 퀴즈 중인 친구는 멈춰 있어야 한다.
      const age=min(.55,packetAge+(p.since||0));
      // 점프 잔여 시간에서 수신 지연을 빼고 같은 포물선 위에서 착지한다.
      r.air=clamp((p.air||0)-(p.since||0)-packetAge,0,jumpDuration);
      const goal=p.done?distance:min(distance,p.dist+age*p.speed);
      const drift=goal-r.dist;
      r.dist+=abs(drift)>70?drift:drift*min(1,11*dt);
      r.steer=clamp((p.lane-r.lane)*.5,-1,1);
      r.lane+=(p.lane-r.lane)*min(1,9*dt);
    }
    if(!started){
      rank=1+racers.filter(r=>r.peer&&(r.peer.done||r.dist>0)).length;
      stats();return;
    }
    for(const hit of hits)if(incoming.length<4&&(hit==='peel'||hit==='comet'))incoming.push(hit);
    if(!warning&&incoming.length){
      warning={kind:incoming.shift(),time:1};
      g.sfx('pop');
    }
  }
  function resolveHit(dt){
    if(!warning)return;
    if(shield>0||turbo>0||(warning.time<.76&&jumpTime>0))warning.evaded=true;
    warning.time-=dt;
    if(warning.time>0)return;
    const kind=warning.kind;
    const evaded=warning.evaded;
    warning=null;
    if(evaded){
      g.sfx('coin');g.toast(items[kind]+' 회피 성공!');
    }else{
      slowed=kind==='peel'?1.45:1.75;
      boost=starRush=0;
      g.sfx('hit');g.toast(items[kind]+'에 맞아 잠시 느려져요');
    }
  }
  const approaching={};
  function showWarning(){
    // Incoming items have a separate model so the player can use an item
    // of the same type while dodging one from a friend.
    if(approaching.comet)approaching.comet.visible=false;
    if(approaching.peel)approaching.peel.visible=false;
    if(!warning||finished)return;
    const {kind,time}=warning;
    if(!approaching[kind]){
      approaching[kind]=(kind==='peel'?peel:comet).clone();
      scene.add(approaching[kind]);
    }
    const model=approaching[kind];
    model.visible=true;
    follow(model,frame(player.dist+time*17),player.lane+sin(PI*time)*1.8);
    model.position.y+=kind==='peel'?.1+sin(time*PI)*.8:1+time*3;
    model.rotation.y+=kind==='peel'?tau*time:PI;
  }
  function targetKart(ahead){
    const eligible=racers.filter(r=>r!==player&&!r.peer?.done&&(ahead?r.dist>player.dist:r.dist<player.dist));
    eligible.sort((a,b)=>Number(!!b.peer)-Number(!!a.peer)||b.dist-a.dist);
    return eligible[0];
  }
  function useItem(){
    const kind=inventory[0];
    if(!kind){g.toast('물음표 퀴즈를 풀어 아이템을 얻어요');return;}
    const leader=targetKart(true), follower=targetKart(false);
    if((kind==='peel'&&!follower)||(kind==='comet'&&!leader)){
      g.toast(kind==='peel'?'뒤따르는 카트가 있을 때 써요':'앞선 카트가 있을 때 써요');
      if(inventory.length>1){inventory.push(inventory.shift());labelItem();}
      return;
    }
    if(kind==='peel'){
      if(trap)return;
      if(follower.peer)outgoing={target:follower.peer.id,kind};
      trap={r:follower,remote:!!follower.peer,toss:.46,d:player.dist,lane:player.lane};
      g.toast('바나나 껍질을 놓았어요');
    }else if(kind==='comet'){
      if(flight)return;
      if(leader.peer)outgoing={target:leader.peer.id,kind};
      flight={r:leader,remote:!!leader.peer,left:.8};
      g.toast(leader.peer?'앞선 친구에게 종이별을 보냈어요':'종이별이 선두를 따라가요!');
    }else if(kind==='magnet'){
      magnet+=10;
      g.toast('10초 동안 별을 끌어당겨요');
    }else{
      shield+=12;slowed=0;
      g.toast('12초 동안 잉크를 막아요');
    }
    inventory.shift();labelItem();g.sfx('magic');
  }
  function updateItems(dt){
    if(trap){
      const r=trap.r;
      // The peel arcs over the driver's shoulder, then stays on the road
      // and slides across into the trailing kart's lane.
      if(trap.toss>0){
        trap.toss=max(0,trap.toss-dt);
        const p=trap.toss/.46;
        trap.d=player.dist-2.7+p*2;
        trap.lane=player.lane+(player.lane>0?-1:1)*sin(PI*p)*1.65;
        follow(peel,frame(trap.d),trap.lane);
        peel.position.y+=p*(2.3+height)+sin(PI*p)*1.25;
        peel.rotation.y+=tau*p;
      }else{
        const f=clamp((trap.d-r.dist)/5,0,1);
        follow(peel,frame(trap.d),trap.lane*f+r.lane*(1-f));
      }
      if(!trap.toss&&trap.remote)trap=null;
      else if(!trap.toss&&r.dist>=trap.d){
        r.dizzy=1.85;r.spin=.68;trap=null;
        g.sfx('pop');g.toast('뒤따르던 카트가 미끄러졌어요!');
      }
    }
    if(flight){
      const r=flight.r;
      flight.left=max(0,flight.left-dt);
      const m=flight.left/.8;
      follow(comet,frame(player.dist*m+r.dist*(1-m)),player.lane*m+r.lane*(1-m));
      comet.position.y+=1.4+sin(PI*m)*2.76;
      if(m===0&&flight.remote)flight=null;
      else if(m===0){
        r.dizzy=2.15;r.spin=.68;flight=null;
        g.sfx('hit');g.toast('종이별이 선두를 늦췄어요!');
      }
    }
  }
  function showItems(t){
    if(g.race)showWarning();
    peel.visible=!finished&&!!trap;comet.visible=!finished&&!!flight;
    orbit.visible=!finished&&magnet>0;orbit.rotation.y=4*t;
    bubble.visible=!finished&&shield>0;bubble.scale.setScalar(1+.035*sin(t*6));
  }


  // Reserve room for the whole pack. Resolving pairs one by one can nudge a
  // rival straight into the previous kart. First keep the minimum headway for
  // karts in the same lane, then let side-by-side karts steer within their gaps.
  function separate(axis,previous,gap,near,limit){
    const order=racers.filter(r=>!r.peer).sort((a,b)=>a[previous]-b[previous]);
    for(let i=order.length-1;i>=0;i--){
      const r=order[i];
      r.upper=limit(r);
      for(let j=i+1;j<order.length;j++){
        const other=order[j];
        if(near(r,other))r.upper=min(r.upper,other.upper-gap);
      }
    }
    for(let i=0;i<order.length;i++){
      const r=order[i];
      r[axis]=min(r[axis],r.upper);
      for(let j=0;j<i;j++){
        const other=order[j];
        if(near(r,other))r[axis]=max(r[axis],other[axis]+gap);
      }
    }
  }
  function move(dt){
    for(const r of racers){r.oldLane=r.lane;r.oldDist=r.dist;}
    const stick=g.axes(), brake=stick.y<-.55&&abs(stick.x)<.6;
    const before=player.dist;
    boost=max(0,boost-dt);slowed=max(0,slowed-dt);
    turbo=max(0,turbo-dt);starRush=max(0,starRush-dt);
    shield=max(0,shield-dt);magnet=max(0,magnet-dt);
    jumpTime=max(0,jumpTime-dt);
    height=2.22*sin(PI*jumpTime/jumpDuration);
    const power=turbo>0?2.92:slowed>0?.48:boost>0?1.96:starRush>0?1.28:1;
    const targetSpeed=brake?0:cruise*power;
    speed+=(targetSpeed-speed)*min(1,(brake?10:power>1?8:3)*dt);
    if(speed<.05&&brake)speed=0;
    const delta=min(speed*dt,fuel);
    player.dist+=delta;
    fuel-=delta;
    const steering=stick.x*min(1,speed/cruise*2);
    player.steer+=(steering-player.steer)*min(1,14*dt);
    player.lane=clamp(player.lane+player.steer*10*dt,-5.14,5.14);
    raceTime+=dt;
    const d=player.dist;
    const nowLap=min(laps,1+floor(max(0,d-start+.001)/len));
    if(nowLap!==lap){ burst(true);lap=nowLap;g.sfx('coin');g.toast(lap===laps?'마지막 한 바퀴!':lap+'바퀴째 시작!'); }
    // Leave room to overtake. Plan a few metres ahead, but enforce actual
    // spacing only at close range so a learner can always change lanes.
    for(let i=1;i<racers.length;i++){
      const r=racers[i],diff=r.dist-d;
      if(r.peer)continue;
      r.dizzy=max(0,r.dizzy-dt);r.spin=max(0,r.spin-dt);
      const pace=1.066+.066*sin(raceTime*.47+r.phase)+.029*r.id-clamp(diff/145,-.29,.21);
      r.dist+=cruise*pace*(r.dizzy>0?.3:1)*dt;
      const desired=r.target+sin(raceTime*.77+r.phase)*1.12;
      const near=racers.slice(0,i).filter(o=>abs(r.dist-o.dist)<7);
      const slots=[desired];
      for(const o of near)slots.push(o.lane+2.72,o.lane-2.72);
      let lane=r.lane,score=Infinity;
      for(const x of slots){
        if(abs(x)>5.16||near.some(o=>abs(x-o.lane)<2.68))continue;
        const cost=abs(x-desired)+.6*abs(x-r.lane);
        if(cost<score){lane=x; score=cost;}
      }
      const steer=clamp((lane-r.lane)*.6,-1,1);
      r.steer+=(steer-r.steer)*min(1,8*dt);
      r.lane=clamp(r.lane+r.steer*10*dt,-5.16,5.16);
    }
    // Keep the player's speed. A kart may yield its own steering step, but
    // cannot push a neighbour sideways or reverse that neighbour's steering.
    const width=2.57, length=3.04, eps=1e-6;
    separate('dist','oldDist',length,(a,b)=>abs(a.oldLane-b.oldLane)<width-eps,r=>r===player?d:Infinity);
    separate('lane','oldLane',width,(a,b)=>abs(a.dist-b.dist)<length-eps,r=>max(r.oldLane,r.lane));
    updateItems(dt);
    rank=1+racers.filter(r=>r!==player&&(r.peer?.done||r.dist>d)).length;
    for(const obj of pickups){
      const turn=floor((d-obj.d)/len), passed=obj.d+turn*len;
      if(turn<0||passed<=before||obj.used===turn)continue;
      const reach=obj.kind==='boost'?2:obj.kind==='mystery'?1.74:obj.kind==='star'&&magnet>0?12:1.36;
      if(abs(obj.x-player.lane)>reach)continue;
      obj.used=turn;
      if(obj.kind==='mystery'){
        // One dialog even when the kart reaches a pickup on its last drop of fuel.
        surprise(fuel<.001);
      }else if(obj.kind==='ink'){
        if(height>.53||shield>0||turbo>0){g.sfx('coin');g.toast(height>.53?'점프로 잉크를 피했어요!':'잉크를 막았어요!');}
        else{slowed=1.3;boost=0;g.sfx('hit');g.toast('잉크에 닿아 잠깐 느려져요');}
      }else if(obj.kind==='star'){
        stars++;g.sfx('coin');burst();starRush=.5;slowed=0;
        if(stars%3===0)g.toast('별 '+stars+'개 수집!');
      }else if(height<.58){
        accelerate(1.46);g.toast('가속 발판!');
      }
    }
    resolveHit(dt);
    if(before<distance-18&&d>=distance-18)burst(true);
    stats();
    if(d>=distance-.001){
      finished=true;
      turbo=boost=starRush=0;
      g.sfx('win');burst(true);instruction(rank===1?'우승! 책숲 그랑프리 1위':'완주 성공! 최종 '+rank+'위');
      return;
    } else if(fuel<.001&&!g.paused){
      fuel=0;speed=0;charge();
    }
    if(warning)instruction(items[warning.kind]+' 접근! 점프로 피해요');
    else if(brake)instruction('아래 방향을 놓으면 다시 달려요');
    else if(d<50)instruction('좌우로 움직여 별을 모아요');
    else if(d<84)instruction('보라색 잉크를 점프로 피해요!');
    else if(d<134)instruction('둥근 물음표에서 아이템 퀴즈!');
    else if(needsFuel())instruction('연료가 곧 떨어져요 · 퀴즈로 충전!');
    else if(turbo>0)instruction('슈퍼 부스터!');
    else if(chain===boostGoal)instruction(boostGoal+'연속 정답! 부스터를 눌러 보세요');
    else if(distance-d<65)instruction('결승선까지 조금만 더!');
    else if(inventory.length)instruction(itemHint[inventory[0]]);
    else instruction('');
  }

  // One batch of tapered rays in clip space. Their inner ends stay beyond
  // the driving line, and the centre remains clear even on narrow phones.
  const rayCount=72,verticesPerRay=3;
  const rays=new THREE.BufferGeometry();
  const points=new THREE.BufferAttribute(new Float32Array(rayCount*verticesPerRay*3),3);
  rays.setAttribute('position',points);
  const winds=new THREE.Mesh(rays,new THREE.ShaderMaterial({
    uniforms:{tint:{value:new THREE.Color()},strength:{value:0}},
    transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying float a;void main(){a=position.z;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying float a;uniform vec3 tint;uniform float strength; void main(){gl_FragColor=vec4(tint,a*strength);}'
  }));
  winds.frustumCulled=false;winds.renderOrder=12;scene.add(winds);
  const streams=Array.from({length:rayCount},(_,i)=>{
    const a=tau*(i+rng()*.7)/rayCount;
    const edge=max(abs(sin(a)),abs(cos(a)));
    return {x:cos(a)/edge,y:sin(a)/edge,s:rng(),size:.003+rng()*.014};
  });
  function showSpeed(t){
    winds.visible=!finished&&!reduced&&rush>.05;
    if(!winds.visible)return;
    const uniforms=winds.material.uniforms;
    uniforms.tint.value.setHex(turbo>0?0xffed65:0xafffff);
    uniforms.strength.value=min(.86,rush*1.45);
    streams.forEach(({x,y,s,size},i)=>{
      const phase=(t*(2+s*1.8)+s)%1;
      const u=.75+phase*.4-rush*.22, v=u+.28+size*6;
      points.setXYZ(i*3,x*u,y*u,0);
      points.setXYZ(i*3+1,x*v-y*size,y*v+x*size,1);
      points.setXYZ(i*3+2,x*v+y*size,y*v-x*size,1);
    });
    points.needsUpdate=true;
  }

  // Orbit the driver after crossing the finish line. Firework trails share
  // one pool of cubes and stay within the safe frame in both orientations.
  const podium=group();
  const sparks=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({fog:false}),720);
  sparks.setColorAt(0,pigment);
  sparks.count=0;sparks.frustumCulled=false;podium.add(sparks);
  const crown=group(player.body,0,3.35,0);
  box(crown,0xffac12,0,0,0,1.13,.28,.72);
  for(let j=-1;j<=1;j++){
    box(crown,0xffe532,j*.45,.23,0,.21,j===0?.62:.44,.72);
    box(crown,j===0?0xf44462:0x00c4e1,j*.45,.1,-.38,.14,.17,.11);
  }
  g.batch(crown);crown.visible=false;
  function fireworks(t){
    const spread=4*Math.tan(camera.fov*PI/360), unit=spread*min(1,camera.aspect);
    podium.position.copy(camera.position);podium.quaternion.copy(camera.quaternion);
    sparks.count=0;
    const colors=[0xffcc16,0xf64da9,0x37f5ff,0x9e5cff,0xff7447];
    for(let j=0;j<10;j++){
      const age=t-.12-j*.33;
      if(age<0||age>1.18)continue;
      if(j>=nextFire){if(j%3===0)g.sfx('boom');nextFire=j+1;}
      const x=(j%2?-1:1)*(.53+.12*cos(2*j))*camera.aspect*spread;
      const y=(.18+.32*sin(4*j))*spread;
      for(let n=0;n<36;n++){
        const a=n*tau/36+j, extent=n%2?.43:.64;
        for(let tail=0;tail<4;tail++){
          const life=age-.044*tail;
          if(life<0||life>1)continue;
          const radius=unit*extent*(1-(1-life)**3);
          flake.position.set(x+radius*cos(a),y+radius*sin(a)-unit*.41*life*life,-4+.11*cos(n*5));
          flake.rotation.set(a,life*9,a);
          flake.scale.setScalar(unit*(.048-tail*.008)*(1-life*.8));
          flake.updateMatrix();
          sparks.setColorAt(sparks.count,pigment.setHex(tail===0?0xfffff0:colors[j%colors.length]));
          sparks.setMatrixAt(sparks.count++,flake.matrix);
        }
      }
    }
    if(sparks.count){sparks.instanceMatrix.needsUpdate=true;sparks.instanceColor.needsUpdate=true;}
  }
  function celebrate(dt){
    finishTime+=dt;
    const t=finishTime, phase=min(1,t/1.72);
    const turn=reduced?PI:PI*(.5-.5*cos(phase*PI));
    const f=frame(distance+5*(1-(1-phase)**3));
    follow(player.chassis,f,player.lane*(1-phase));
    for(const r of racers)if(r!==player)r.chassis.visible=false;
    player.body.rotation.set(0,0,0);
    player.body.position.y=.29*abs(sin(5*t));
    crown.visible=rank===1;crown.position.y=3.35+.09*sin(5*t);
    const radius=portrait?8.2*(1-.39*phase):9.15*(1-.29*phase);
    camera.position.copy(player.chassis.position).addScaledVector(f.f,-cos(turn)*radius)
      .addScaledVector(f.r,(player.lane>0?-1:1)*sin(turn)*radius);
    camera.position.y+=4.7-2.32*phase;
    const aim=player.chassis.position.clone().addScaledVector(f.f,3*(1-phase));
    aim.y+=1.26+.67*phase;
    camera.lookAt(aim);
    camera.fov=viewAngle;camera.updateProjectionMatrix();
    fireworks(t);
    if(t>=4.3&&!delivered){
      delivered=true;
      g.end(true,(rank===1?'1위 우승!':rank+'위 완주!')+' · 별 '+stars+'개 · '+Math.round(raceTime)+'초');
    }
  }


  // 실제 주행 거리를 바꾸지 않고 옆 차선과 다음 줄에 차체를 나누어 그린다.
  // 좌석 번호가 큰 학생도 출발 이후 같은 트랙에서 추월하고 아이템을 쓸 수 있다.
  const lanes=[0,-2.57,2.57,-5.14,5.14];
  function spreadPeers(dt){
    const near=[];
    for(const r of racers)if(r.peer){
      r.chassis.visible=!r.peer.done&&r.dist>=player.dist-1.4&&r.dist<player.dist+160;
      if(r.chassis.visible)near.push(r);
      else r.drawLane=r.drawDist=undefined;
    }
    near.sort((a,b)=>a.dist-b.dist||a.id-b.id);
    const ends=lanes.map(x=>abs(x-player.lane)<2.5?player.dist:-Infinity);
    let grid=0;
    for(const r of near){
      // 출발선에서는 2열과 3열을 번갈아 배치해 앞쪽 진로와 친구들이 모두 보이게 한다.
      if(!player.dist&&!r.dist){
        const k=grid%5;
        r.drawDist=6+12*floor(grid/5)+(k>=2?6:0);
        r.drawLane=(k===0?-1:k===1?1:k===2?0:k===3?-2:2)*(portrait?2.05:2.42);
        grid++;continue;
      }
      const first=max(r.dist,player.dist+max(0,4-player.dist));
      let spot=0,best=Infinity;
      for(let i=0;i<lanes.length;i++){
        const wait=max(0,ends[i]+4.5-first);
        const cost=wait*2+abs(lanes[i]-r.lane);
        if(cost<best){best=cost;spot=i;}
      }
      // 차 사이의 간격이 충분할 때는 받은 좌우 조작을 그대로 보여 준다.
      const target=max(first,ends[spot]+4.5);
      const free=lanes.every((x,i)=>abs(x-r.lane)>=2.5||ends[i]+4.5<=first);
      const x=free?r.lane:lanes[spot];
      for(let i=0;i<lanes.length;i++)if(abs(lanes[i]-x)<2.5)ends[i]=target;
      r.drawDist=r.drawDist===undefined||abs(target-r.drawDist)>65?target:r.drawDist+(target-r.drawDist)*min(1,dt*15);
      r.drawLane=r.drawLane===undefined?x:r.drawLane+(x-r.drawLane)*min(1,dt*12);
    }
    return near;
  }
  // 옆 차와 겹치는 별명은 잠시 숨긴다. 휴대폰에서도 가까운 친구를 먼저 읽을 수 있다.
  function showNames(near){
    camera.updateMatrixWorld();
    const shown=[],pos=new THREE.Vector3();
    const f=1/Math.tan(camera.fov*PI/360);
    for(const r of near){
      if(!r.tag)continue;
      r.tag.visible=false;
      const depth=r.drawDist-player.dist+9;
      if(depth>62)continue;
      const w=clamp(depth*(portrait?.148:.126),1.7,5.2);
      const width=w*f/(camera.aspect*depth),h=w*r.labelRatio*f/depth;
      pos.copy(r.chassis.position);pos.y+=r.tag.position.y;pos.project(camera);
      if(abs(pos.x)+width/2>1||pos.y>.9||shown.some(a=>abs(a.x-pos.x)<(a.width+width)*.55&&abs(a.y-pos.y)<(a.h+h)*.6))continue;
      r.tag.visible=true;r.tag.scale.set(w,w*r.labelRatio,1);
      shown.push({x:pos.x,y:pos.y,width,h});
    }
  }
  function render(dt,t){
    const near=peerCount?spreadPeers(dt):[];
    for(const r of near){
      follow(r.chassis,frame(r.drawDist),r.drawLane);
      r.body.position.y=2.22*sin(PI*r.air/jumpDuration);
      if(r.tag)r.tag.position.y=3.62+r.body.position.y;
      r.body.rotation.x=-.26*sin(tau*r.air/jumpDuration);
      r.body.rotation.z=-.065*r.steer;
      r.body.rotation.y=-.24*r.steer;
      r.flames.visible=r.peer.speed>cruise*1.2;
      r.flames.scale.z=(r.peer.speed>cruise*2?3:1.6)+.2*sin(t*35);
    }
    for(const r of racers){
      if(r.peer)continue;
      r.chassis.visible=r===player||(r.dist>=player.dist-1.4&&r.dist<player.dist+160);
      if(!r.chassis.visible)continue;
      follow(r.chassis,frame(r.dist),r.lane);
      const me=r===player,gas=me&&(boost>0||turbo>0||starRush>0)&&speed>0;
      const bob=me&&slowed>0?sin(48*t)*.065:0;
      r.body.rotation.z=-.065*r.steer+bob;
      r.body.rotation.y=-.24*r.steer+r.spin/.68*tau;
      r.body.rotation.x=me&&jumpTime>0?-.26*sin(tau*jumpTime/jumpDuration):0;
      r.body.position.y=sin(t*9+r.id)*.009+(me?height:0);
      r.head.rotation.y=.1*sin(t*3+r.id)-.15*r.steer;
      r.head.rotation.z=.055*sin(t*3.7+r.id)+.17*r.steer;
      r.scarf.rotation.y=.13*sin(t*18+r.id)+.24*r.steer;
      r.scarf.rotation.x=.12*sin(t*12+r.id);
      r.tail.rotation.z=.3*sin(t*6+r.id);
      for(const wheel of r.wheels)wheel.rotation.x=-r.dist/.39;
      for(const jet of r.jets){jet.visible=gas;jet.scale.z=(turbo>0?3.45:boost>0?2.44:1.1)+.26*sin(t*35);}
    }
    for(const obj of pickups){
      obj.base.visible=obj.kind==='boost'||obj.used<0||player.dist-obj.used*len-obj.d>12;
      if(obj.kind==='mystery'){
        obj.item.rotation.y=.55*sin(t*3.4);
        obj.item.position.y=1.72+.32*sin(t*3+obj.d);
        obj.item.scale.setScalar(1+.09*sin(t*5));
      }else if(obj.kind==='star'){
        const gap=wrap(obj.d-player.dist);
        const pull=magnet>0&&gap<18?1-gap/18:0;
        obj.item.position.x=(player.lane-obj.x)*pull;
        obj.item.rotation.y=.76*sin(t*2.6+obj.d*.03);
        obj.item.position.y=1.19+.16*sin(t*4+obj.d);
      }else if(obj.kind==='ink'){
        obj.item.position.y=.56+.08*sin(t*6+obj.d);
        obj.item.scale.y=1+.14*sin(t*6+obj.d);
      }
    }
    for(const b of balloons)b.b.position.y=b.pos.y+1.15*sin(t*.65+b.pos.x);
    flakes.count=0;
    for(const c of confetti)if(c.life>0){
      c.life-=dt;c.v.y-=18*dt;c.p.addScaledVector(c.v,dt);
      flake.position.copy(c.p);
      flake.rotation.set(t*7+c.p.y,t*4+c.p.z,c.p.x);
      const size=clamp(.55*c.life,0,.18);
      flake.scale.set(size,size*1.5,size*.36);flake.updateMatrix();
      flakes.setColorAt(flakes.count,pigment.setHex(c.color));
      flakes.setMatrixAt(flakes.count++,flake.matrix);
    }
    if(flakes.count){
      flakes.instanceMatrix.needsUpdate=true;
      flakes.instanceColor.needsUpdate=true;
    }
    showItems(t);
    const peak=clamp((speed/cruise-1)/1.65,0,1);
    rush+=(peak-rush)*min(1,dt*10);
    showSpeed(t);
    if(finished){celebrate(dt);return;}
    // Let the camera turn with the road, but lag behind changes of lane.
    const f=frame(player.dist);
    cameraLane+=(player.lane-cameraLane)*min(1,dt*5.2);
    const chase=portrait?8.2:9.15;
    camera.position.copy(f.p).addScaledVector(f.f,-chase).addScaledVector(f.r,.45*cameraLane+.55*player.lane);
    camera.position.y+=(portrait?4.65:4.93)+height*.42;
    const ahead=frame(player.dist+9.2);
    const aim=ahead.p.addScaledVector(ahead.r,cameraLane*.69+player.lane*.31);
    aim.y+=(portrait?-.48:-.17)+height*.24;
    camera.lookAt(aim);
    camera.rotateZ(-player.steer*.018);
    const want=viewAngle+min(1,speed/cruise)*2+(reduced?0:rush*(portrait?16:23));
    if(abs(want-camera.fov)>.04){camera.fov+=(want-camera.fov)*min(1,dt*10);camera.updateProjectionMatrix();}
    if(near.length)showNames(near);
  }
  g.controls({stick:true,buttons:[['KeyQ','퀴즈'],['KeyE','아이템'],['ShiftLeft','부스터'],['Space','점프']]});
  g.meter(0,'부스터 0/'+boostGoal);
  instruction('퀴즈를 풀어 연료를 채우고 출발해요');
  stats();
  return {
    resize(w,h){
      portrait=w/h<.9;
      viewAngle=portrait?min(79,54+(.9-w/h)*47):50;
      camera.fov=viewAngle;camera.updateProjectionMatrix();
      render(0,g.time||0);
    },
    update(dt,t){
      if(g.paused)return;
      if(g.race)syncRace(dt);
      if(finished){render(dt,t);return;}
      const jump=g.press('Space');
      if(g.press('KeyQ')||(!started&&jump)){
        if(!started||needsFuel()){charge();return;}
        g.toast(distance-player.dist<=fuel+.001?'결승선까지 연료가 충분해요':'연료가 16% 미만이면 충전할 수 있어요');
      }
      if(g.press('KeyE'))useItem();
      if(g.press('ShiftLeft')){
        if(chain<boostGoal)g.toast('문제 '+boostGoal+'개를 연속으로 한 번에 맞혀요');
        else {
          chain=0;g.meter(0,'부스터 0/'+boostGoal);
          turbo=2.56;accelerate(.6);burst(true);g.toast('슈퍼 부스터!');
        }
      }
      if(jump&&started&&jumpTime<=0){jumpTime=jumpDuration;g.sfx('jump');}
      if(started)move(dt);
      render(dt,t);
    }
  };
};
