/* 별빛 잉크 대작전 · 네 광장의 표적, 별빛 장비, 함께 정화하기 */
window.VoxelGames.spark = function(g) {
  'use strict';
  const T = THREE, scene = g.scene, camera = g.camera, box = g.box;
  const vec = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const group = (parent,x=0,y=0,z=0) => {
    const o = new T.Group(); parent.add(o); o.position.set(x,y,z); return o;
  };
  const pi = Math.PI, tau = 2*pi;
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  let seed = 84123;
  const rand = () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  const unit = new T.BoxGeometry(1,1,1);
  const flat = new Map();
  function glow(parent,c,x,y,z,w,h,d){
    if(!flat.has(c)) flat.set(c,new T.MeshBasicMaterial({color:c}));
    const m = new T.Mesh(unit,flat.get(c)); parent.add(m);
    m.position.set(x,y,z); m.scale.set(w,h,d); return m;
  }
  const shine = 0xffe06b, gold=0xee9e39, cyan=0x48ffe6, teal=0x177882, tealDeep=0x245066;
  const wood=0x8a493c, cream=0xfff0cf, coral=0xf66a70;
  function star(parent,x,y,z,s,c,bright=false) {
    const o=group(parent,x,y,z), b=bright?glow:box;
    b(o,c,0,0,0,s*.29,s,s*.22);
    b(o,c,0,0,0,s*.82,s*.28,s*.23);
    b(o,c,0,0,0,s*.58,s*.58,s*.25).rotation.z=pi/4;
    return o;
  }
  const shadowGeo = new T.CircleGeometry(1,16);
  const shadowMat = new T.MeshBasicMaterial({color:0x542256,transparent:true,opacity:.23,depthWrite:false});
  function shadow(x,z,w,d){
    const m=new T.Mesh(shadowGeo,shadowMat);
    m.rotation.x=-pi/2; m.position.set(x,.075,z); m.scale.set(w,d,1);
    scene.add(m); return m;
  }
  scene.background=new T.Color(0x7bd4ff);
  scene.fog=new T.FogExp2(0xf1f5fc,.0087);
  scene.add(new T.HemisphereLight(0xfff8ff,0xffd9c4,.77));
  const sun=new T.DirectionalLight(0xffedce,.74);
  sun.position.set(-20,35,17); scene.add(sun,camera);
  // Amber leaves drift above the library, packed into a single animated draw call.
  const motes=new T.InstancedMesh(unit,new T.MeshBasicMaterial(),90);
  const moteOrigin=[],moteFrame=new T.Object3D();
  for(let i=0;i<motes.count;i++){
    const a=rand()*tau,r=7+rand()*10;
    moteOrigin.push(vec(Math.cos(a)*r,rand()*10,Math.sin(a)*r));
    motes.setColorAt(i,new T.Color(pick([0xffe57c,0xffffeb,0xff98aa])));
  }
  motes.frustumCulled=false;scene.add(motes);
  function drift(t){
    for(let i=0;i<motes.count;i++){
      const p=moteOrigin[i],r=t+i*1.7;
      moteFrame.position.set(origin.x+p.x+.63*Math.sin(r),10-(p.y+t*.58)%10,origin.z+p.z);
      moteFrame.rotation.set(r,.6*r,r*.22);
      const near=Math.min(1,moteFrame.position.distanceToSquared(camera.position)/18);
      moteFrame.scale.set(.08*near,.15*near,.044*near);
      moteFrame.updateMatrix();motes.setMatrixAt(i,moteFrame.matrix);
    }
    motes.instanceMatrix.needsUpdate=true;
  }
  seed=84123;
  // A continuous 98 × 98 world. The four open streets meet at the village
  // crossroads. All scenery, creatures and navigation use the same coordinates.
  const powers=[
    {name:'별비',color:0xffbf38,title:'별빛 다섯 갈래'},
    {name:'달빛 렌즈',color:0x42f9ee,title:'강한 빛과 먼 거리 확대'},
    {name:'번개',color:0xf998ff,title:'이웃 요정까지 이어져요'}
  ];
  const towns=[
    {name:'꽃책숲',x:0,z:0,animal:'rabbit',sky:0x7bd4ff,fog:0xf1f5fc,
      path:[0xf2d6b3,0xf4e3c5,0xffe9cc,0xf1dfbd],grass:[0x87ca57,0x95d465,0xb0dc63],trim:0x30aa9d,roof:0x16858a,petal:0xff9db3,goal:5},
    {name:'노을풍차',x:48,z:0,animal:'bear',sky:0xff9c6f,fog:0xffce9e,
      path:[0xffbd73,0xf09d65,0xfcaf67,0xf8b677],grass:[0xdb9237,0xeab14c,0xffd458],trim:0xbc483b,roof:0xad3928,petal:0xffda4f,goal:7},
    {name:'얼음별',x:48,z:-48,animal:'penguin',sky:0x243b82,fog:0x879ce9,
      path:[0xe8faff,0xafccff,0xc9e5ff,0xdaeeff],grass:[0xcbeeff,0xfaeeff,0xb3dcf8],trim:0x627ccf,roof:0x604cac,petal:0x8cffff,goal:8},
    {name:'산호항',x:0,z:-48,animal:'fox',sky:0x37cef3,fog:0xc0f5f1,
      path:[0xe9ae82,0xffdb9c,0xe8c395,0xfed2ac],grass:[0xeede9e,0xffefbd,0xffcf77],trim:0x33cabc,roof:0xea5349,petal:0x57fff7,goal:9}
  ];
  const total=towns.reduce((sum,v)=>sum+v.goal,0);
  for(const [i,v] of towns.entries()){
    v.id=i;v.saved=0;v.sky=new T.Color(v.sky);v.fog=new T.Color(v.fog);
  }
  const obstacles=[], animated=[], companions=[], loot=[];
  const border=24.95;
  function fence(x,z,halfX,halfZ=halfX){obstacles.push([x,z,halfX+.37,halfZ+.37]);}
  function clear(x,z,pad=0){
    return x>=-border&&x<=48+border&&z>=-48-border&&z<=border&&
      !obstacles.some(b=>Math.abs(x-b[0])<b[2]+pad&&Math.abs(z-b[1])<b[3]+pad);
  }
  let garden;
  // The reading garden sits under a gateway among flowering trees.
  function cherry(x,z,s,cols){
    const o=group(garden,x,0,z); o.scale.setScalar(s);o.rotation.y=rand()*tau;
    box(o,wood,0,2.35,0,.86,5,.86);
    for(let side of [-1,1]){
      box(o,wood,side*.87,3,0,2,.63,.62);
      box(o,wood,side*1.5,3.8,0,.61,1.8,.61);
      box(o,gold,side*2.52,3.92,0,.07,1.6,.07);
      box(o,wood,side*2.52,3.1,0,.35,.7,.35);
      box(o,shine,side*2.52,3.1,0,.45,.49,.45);
    }
    for(let k=0;k<7;k++){
      const x=k?2.1*Math.sin(k*pi/3):0,z=k?2.1*Math.cos(k*pi/3):0;
      const y=k?4.3+rand()*1.6:6.4;
      box(o,cols[0],x,y,z,2.7,1.3,2.7);
      box(o,cols[1],x,y+.72,z,2.84,.9,2.84);
      box(o,cols[2],x,y+1.43,z,2,.65,2);
      for(let i=0;i<4;i++)box(o,pick(cols),x+rand()*3-1.5,y+rand()*2,z+rand()*3-1.5,.62,.64,.66);
    }
  }
  function bookshelf(o,x,y,z){
    box(o,wood,x,y+1.4,z,3.4,2.8,.73);
    for(let j=0;j<3;j++){
      const bottom=y+.12+j*.9;
      box(o,cream,x,bottom,z,3.56,.14,.95);
      for(let i=0;i<10;i++){
        const h=.4+rand()*.32;
        box(o,pick([teal,shine,coral,cream,0x5498c4]),x-1.38+i*.30,bottom+.08+h/2,z+.22,.27,h,.4);
      }
    }
    box(o,gold,x,y+2.82,z,3.61,.14,1);
  }
  function gateway(angle){
    const o=group(garden); o.rotation.y=angle;
    box(o,cream,0,-.7,-18,18,1.1,8);
    box(o,cream,0,-.36,-15,8,.55,6);
    for(let j=0;j<2;j++)box(o,j?0xefd3a8:cream,0,-.12-j*.13,-13.6-j*.6,8-j*.4,.17,.8);
    for(const side of [-1,1]){
      const x=side*3.35;
      bookshelf(o,side*6.45,0,-17.2);
      box(o,tealDeep,x,3.5,-17,1.12,7.5,1.12);
      box(o,teal,x,3.5,-17,.76,7.53,1.26);
      box(o,shine,x,3.5,-16.36,.17,7,.04);
      for(const y of [.15,.6,5.72,6.3]){
        box(o,y<1?cream:gold,x,y,-17,1.68,.32,1.68);
      }
      box(o,wood,side*4.85,5,-17,.1,2.5,.1);
      box(o,wood,side*4.85,3.9,-17,.76,1.5,.76);
      box(o,0xffc445,side*4.85,3.9,-17,.94,1.14,.94);
      box(o,coral,side*4.85,2.79,-17,.15,.82,.15);
    }
    for(let j=0;j<6;j++){
      box(o,[wood,gold,tealDeep,teal,0x22a899,shine][j],0,6.52+.42*j,-17,12-j*1.45,.45,3.5-j*.26);
    }
    const med=box(o,tealDeep,0,7,-15.19,2.1,2.1,.15);med.rotation.z=pi/4;
    star(o,0,7,-15,1.62,shine);
    box(o,gold,0,5.46,-17,.1,1.3,.1);
    star(o,0,4.58,-17,1.7,shine);
  }
  function cottage(v,x,z){
    const o=group(garden,x,0,z);
    fence(x+v.x,z+v.z,3.35);
    o.rotation.y=Math.atan2(-x,-z);
    box(o,v.id===2?0xc3dbff:cream,0,1.8,0,4.8,3.6,4.6);
    for(let i=0;i<5;i++){
      box(o,i===4?gold:v.roof,0,3.78+i*.56,0,5.8-i*1.04,.61,5.38-i*.27);
    }
    box(o,wood,0,1.15,2.35,1.16,2.33,.14);
    box(o,shine,.34,1.1,2.45,.16,.16,.16);
    for(const s of [-1,1]){
      box(o,wood,1.49*s,2.04,2.35,1.08,1.38,.15);
      box(o,0xffca64,1.49*s,2.04,2.45,.87,1.07,.12);
      box(o,wood,1.49*s,2.04,2.55,.065,1.16,.09);
      box(o,wood,1.49*s,2.04,2.56,.94,.065,.1);
      box(o,wood,2.33*s,1.8,2.36,.24,3.6,.24);
    }
    box(o,wood,1.7,5.2,-1.2,.77,2.7,.8);
    box(o,cream,1.7,6.6,-1.2,1,.4,1);
  }
  function landmark(v,x,z){
    const o=group(garden,x,0,z);
    o.rotation.y=Math.atan2(-x,-z);
    fence(x+v.x,z+v.z,2.6);
    if(v.id===1){
      for(let j=0;j<4;j++){
        box(o,j%2?0xffe9b7:0xf3c894,0,1.5+j*3,0,5-j*.5,3,5-j*.5);
        box(o,wood,0,2.99+j*3,0,5.16-j*.5,.28,5.16-j*.5);
      }
      for(let j=0;j<5;j++)box(o,v.roof,0,12.4+j*.65,0,4.8-j*.92,.68,4.8-j*.92);
      const rotor=group(scene,x+v.x,9,z+v.z);rotor.rotation.y=o.rotation.y;
      const blades=group(rotor,0,0,3.25);
      for(let j=0;j<4;j++){
        const b=group(blades);b.rotation.z=j*pi/2;
        box(b,wood,0,3,0,.26,6.3,.24);
        box(b,cream,.70,3.96,.12,1.26,4.4,.12);
        for(let k=0;k<5;k++)box(b,gold,.70,2+k,.22,1.32,.1,.06);
      }
      box(blades,wood,0,0,.2,1,1,.7);g.batch(blades);
      animated.push(t=>{blades.rotation.z=.57*t+x;});
    }else if(v.id===2){
      for(let i=-2;i<=2;i++){
        const h=i?11-Math.abs(i)*2:13;
        box(o,0x7cc9ff,1.42*i,h/2,0,1.36,h,2.1);
        box(o,0xeeffff,1.42*i,h,0,1.52,.5,2.36);
        box(o,0xa9fcff,1.42*i,h+1,0,1,2,.91).rotation.z=pi/4;
        box(o,0x4754ae,1.42*i,h*.47,1.14,.56,h*.43,.16);
      }
      const halo=group(scene,x+v.x,16,z+v.z);
      star(halo,0,0,0,3.4,shine,true);
      animated.push(t=>{halo.position.y=16+Math.sin(t);halo.rotation.y=t;});
    }else{
      for(let i=0;i<5;i++)box(o,i%2?0xff5347:cream,0,1.4+i*2.8,0,5-i*.52,2.8,5-i*.52);
      box(o,tealDeep,0,14,0,4.5,.8,4.5);
      box(o,shine,0,15.5,0,3.4,2.2,3.4);
      for(let i=0;i<3;i++)box(o,v.roof,0,16.9+.64*i,0,4.6-1.48*i,.74,4.6-1.48*i);
      box(o,wood,0,18.9,0,.25,2.3,.25);
      box(o,teal,1.26,19.48,0,2.4,.98,.18);
    }
  }
  function grove(v,x,z){
    const s=1+rand()*.62,o=group(garden,x,0,z);
    fence(x+v.x,z+v.z,.58);
    o.scale.setScalar(s);
    if(!v.id){
      cherry(x,z,s,rand()>.5?[0xce527d,0xff88a3,0xffbebe]:[0x188d78,0x62c460,0xa8e86b]);
    }else if(v.id===1){
      box(o,wood,0,2.5,0,.69,5,.69);
      for(let i=0;i<4;i++)box(o,[0xbf412b,0xeb6026,0xff9035,0xffc547][i],0,4.2+i*.88,0,3.7-i*.78,1.18,3.7-i*.78);
    }else if(v.id===2){
      box(o,tealDeep,0,2.5,0,.69,5,.69);
      for(let i=0;i<4;i++){
        box(o,i%2?0x225795:0x247b9d,0,4.38+i*1.28,0,4.8-i,1.2,4.8-i);
        box(o,0xf4fbff,0,5.04+i*1.28,0,4.94-i,.45,4.94-i);
      }
    }else{
      box(o,wood,0,3,0,.69,6,.69);
      for(let i=0;i<7;i++){
        const branch=group(o);branch.rotation.y=i*tau/7;
        for(let j=0;j<4;j++)box(branch,j%2?0x3dc680:0x158d65,0,6.6-.25*(j-1)**2,j*.94,1.37-j*.14,.53,1.18);
      }
      box(o,0xff8244,.43,5.57,.36,.73,.73,.73);
    }
  }
  function plaza(v){
    garden=group(scene,v.x,0,v.z);
    box(garden,0xb49a88,0,-.58,0,48,1,48);
    for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
      const x=i*2+1,z=j*2+1,d=Math.hypot(x,z),edge=Math.min(Math.abs(x),Math.abs(z));
      const lawn=d>12&&edge>4;
      let c=pick(lawn?v.grass:v.path);
      if((d>9&&d<11)||d<4||edge===3&&d>12)c=v.trim;
      if((d<6&&d>=4)||(edge===1&&d<4))c=0xffcf71;
      box(garden,c,x,-.11,z,1.991,.22,1.991);
      if(lawn&&rand()<.31){
        const y=.16+rand()*.35;
        box(garden,v.id===1?0xfbd064:0x56aa74,x,y/2,z,.086,y,.084);
        box(garden,pick([0xffffff,0xff8354,v.petal]),x,y,z,.26,.25,.26);
      }else if(edge===3&&d>12){
        box(garden,v.id===2?0x9edff9:0xffedb4,x,.006,z,.32,.02,.32).rotation.y=pi/4;
      }
    }
    const edgeX=v.x>0?1:-1,edgeZ=v.z<0?-1:1;
    if(v.id===0){
      gateway(0);
      for(const s of [-1,1]){
        fence(3.35*s,-17,.76);
        fence(6.45*s,-17,1.83,.5);
      }
    }else{
      landmark(v,edgeX*8,edgeZ*18);
      landmark(v,edgeX*18,-edgeZ*9);
    }
    for(const sx of [-1,1])for(const sz of [-1,1]){
      cottage(v,sx*16,sz*16);
      grove(v,sx*11,sz*10);
      grove(v,sx*21,sz*22);
      if(v.id===1||v.id===2)grove(v,sx*6,sz*15.4);
      if(v.id===3){
        const umbrella=group(garden,sx*11,0,sz*17);
        box(umbrella,wood,0,1.62,0,.13,3.24,.13);
        for(let k=-2;k<=2;k++)box(umbrella,k%2?coral:cream,.77*k,3.4-.23*Math.abs(k),0,.8,.3,3.86);
        fence(v.x+sx*11,v.z+sz*17,.15);
      }
    }
    if(v.id===1){
      for(let j=0;j<3;j++){
        const balloon=group(scene,v.x-18+j*12,14,22),h=15+rand()*6;
        for(let k=0;k<7;k++){
          const w=5-.32*(k-3)**2;
          box(balloon,k%2?coral:cream,0,k*.87,0,w,.9,w);
        }
        box(balloon,wood,0,-2,0,1.52,1,1.52);
        box(balloon,gold,0,-1,0,.18,2,.18);g.batch(balloon);
        animated.push(t=>{balloon.position.y=h+Math.sin(t+j);});
      }
    }
    if(v.id===2){
      for(let j=0;j<115;j++){
        const x=rand()*62-31,z=rand()*62-31;
        box(garden,0xfdfbfe,x,15+rand()*20,z,.22,.22,.22);
      }
      for(let j=0;j<37;j++)box(garden,j%3?0x66f4e9:0x96d6f7,j-18,12+2*Math.sin(j*.24),-25,1.1,1+rand()*4,.72);
    }
    g.batch(garden);
    companion(v);
    for(let i=0;i<3;i++)crystal(v,i);
  }
  // Forest friends greet the player and match their portraits on the map.
  function companion(v){
    const o=group(scene,v.x-4.15,1.04,v.z+2.16),body=group(o),arm=group(o,.66,0,.14);
    o.scale.setScalar(.88);
    const fur=[0xfff5ef,0xb86d36,tealDeep,0xf98229][v.id];
    box(body,fur,0,.65,0,1.43,1.31,1.19);
    box(body,cream,0,.32,.53,1.23,.57,.28);
    box(body,v.trim,0,-.37,0,1,.95,.82);
    box(body,coral,0,.08,0,1.19,.24,1);
    for(const k of [-1,1]){
      if(v.id!==2){
        const h=v.id===0?1.28:.55;
        box(body,fur,.46*k,1.12+h/2,0,.41,h,.39).rotation.z=-k*.18;
        box(body,0xffac9d,k*.49,1.16+h/2,.21,.21,h*.61,.07).rotation.z=-k*.18;
      }
      if(v.id===2)box(body,cream,.28*k,.73,.54,.54,.72,.2);
      box(body,0x32243e,.33*k,.72,.656,.18,.23,.09);
      box(body,0xffffff,.33*k-.038,.77,.711,.057,.06,.022);
      box(body,0xff978b,.49*k,.48,.696,.19,.094,.053);
      box(body,fur,.31*k,-.92,.12,.42,.33,.71);
      box(body,0x824e40,.35*k,-.38,.42,.092,.78,.1);
    }
    box(body,v.id===2?gold:0x46203b,0,.47,.71,.2,.11,.14);
    box(body,0x673732,0,.32,.71,.16,.053,.14);
    star(body,0,-.36,.46,.36,shine);
    box(body,fur,-.6,-.29,0,.33,.59,.4);
    box(arm,fur,.25,.19,0,.35,.62,.35);
    g.batch(body);g.batch(arm);
    const shade=shadow(o.position.x,o.position.z,.82,.52);
    companions.push({o,shade,arm,v});
  }
  function crystal(v,i){
    const p=powers[i],a=v.id*pi/2;
    const x=[-4.9,4.9,8.9][i],z=[-5.6,-5.6,3.2][i];
    const o=group(scene,v.x+x*Math.cos(a)-z*Math.sin(a),1.48,v.z+z*Math.cos(a)+x*Math.sin(a));
    const crystal=group(o);
    box(crystal,p.color,0,0,0,.74,.74,.74).rotation.z=pi/4;
    for(const sign of [-1,1])box(crystal,cream,sign*.59,0,0,.14,.16,.14);
    g.batch(crystal);
    const halo=new T.Mesh(new T.TorusGeometry(.77,.048,4,12),new T.MeshBasicMaterial({color:p.color}));
    o.add(halo);
    if(i===0)star(o,0,0,.46,.63,0xffffff,true);
    if(i===1){
      const lens=new T.Mesh(new T.RingGeometry(.148,.23,8),new T.MeshBasicMaterial({color:tealDeep}));
      lens.position.set(-.046,.046,.46);o.add(lens);
      glow(o,tealDeep,.15,-.15,.46,.09,.28,.064).rotation.z=.75;
    }
    if(i===2){
      for(const k of [-1,1])glow(o,0xffffff,k*.032,k*.145,.46,.118,.35,.1).rotation.z=-.61;
      glow(o,0xffffff,0,0,.46,.28,.08,.07);
    }
    const shade=shadow(o.position.x,o.position.z,.6,.39);
    loot.push({o,shade,halo,i,v,used:false});
  }
  for(const town of towns)plaza(town);
  const sea=group(scene);
  box(sea,0x1caabd,24,-1.23,-24,260,.3,260);
  // A shoreline boardwalk connects all four districts around the outside.
  for(let k=0;k<4;k++){
    const pier=group(sea,24,0,-24);pier.rotation.y=k*pi/2;
    for(let x=-48;x<48;x+=2){
      box(pier,x%4?0xe69869:0xe9a677,x+1,-.24,49,1.984,.48,2);
      if(x%8===0){
        box(pier,wood,x,.16,49.59,.38,1.91,.38);
        box(pier,shine,x,1.16,49.59,.45,.29,.45);
      }
    }
    box(pier,wood,0,.69,49.62,100,.16,.17);
    box(pier,0xe69869,49,-.24,49,2,.48,2);
  }
  for(let j=0;j<22;j++){
    const a=j*tau/22+.21,d=81+rand()*11;
    const x=24+d*Math.sin(a),z=-24+d*Math.cos(a),y=16+rand()*16;
    for(let k=-3;k<=3;k++)box(sea,0xfffcf5,x+k*3,y,z,5,1+(4-Math.abs(k))*rand(),5);
    box(sea,0x596c9b,x,2,z,9,11,9);box(sea,0x81e4ad,x,8,z,10,1,10);
  }
  g.batch(sea);
  // 모든 총이 별빛 탄창을 공유한다. 총을 바꿔도 퀴즈 보상과 잔탄량은 유지한다.
  const weapons=[
    {name:'별콩총',info:'가벼운 단발',color:0x2edcc0,rate:.30,reach:1.12},
    {name:'달빛 저격총',info:'6배 확대와 강한 한 발',color:0x64deff,rate:.7,reach:2,damage:3},
    {name:'꽃잎 산탄총',info:'한 번에 세 갈래',color:0xff788c,rate:.53,reach:.98,fan:3},
    {name:'소다 연사총',info:'누르고 있으면 빠른 연사',color:0x57f6ac,rate:.113,reach:1.28},
    {name:'천둥 연결총',info:'가까운 요정까지 번개 연결',color:0xc788ff,rate:.54,reach:1.42,chain:3},
    {name:'폭죽 발사기',info:'맞은 곳을 중심으로 별꽃 폭발',color:0xff8c49,rate:.72,reach:1.21,splash:6.4},
    {name:'혜성 관통총',info:'일직선으로 여러 요정 정화',color:0x7a9dff,rate:.49,reach:1.81,beam:true},
    {name:'쌍둥이 별총',info:'주변 표적 두 곳 동시 조준',color:0xffbb32,rate:.31,reach:.85,dual:true},
    {name:'은하 파동총',info:'앞쪽에 넓은 파동 발사',color:0x63e3fc,rate:.76,reach:1.04,fan:6},
    {name:'무지개 별포',info:'강한 한 발에 무지개 폭발',color:0xff93ed,rate:.85,reach:1.5,damage:2,splash:9}
  ];
  const owned=[0],crates=[],weaponMount=group(camera),gunBodies=[];
  let gun=0,third=false,reload=0,swap=0,zoom=false;
  // 별 모양 탄창과 총몸은 분리해 급탄 동작을 보여 준다. 총구는 -Z 방향이다.
  function model(id){
    const o=group(weaponMount),w=weapons[id],c=w.color,len=w.reach;
    const dark=0x283755,edge=0xfdeec3;
    box(o,dark,0,0,.13,.75,.66,1.48);
    box(o,c,0,.11,.14,.82,.43,1.52);
    box(o,edge,0,.15,.87,.68,.31,.12);
    box(o,dark,0,-.47,.42,.37,.79,.38).rotation.x=.17;
    box(o,gold,0,-.12,.88,.73,.058,.083);
    box(o,edge,0,.35,-.15,.4,.08,1.18);
    for(const side of [-1,1]){
      box(o,gold,side*.404,.074,-.47,.055,.49,.14);
      for(let j=0;j<3;j++)box(o,dark,side*.414,.14,.46-j*.19,.04,.26,.067).rotation.x=.25;
    }
    const count=[1,1,3,2,1,1,1,2,1,1][id],radius=w.splash?.44:w.fan&&count===1?.5:count>1?.19:.29;
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*.42;
      box(o,dark,x,.05,-.55-len/2,radius*1.44,radius*1.42,len);
      box(o,c,x,.05,-.56-len,radius*2,radius*2,.3);
      box(o,edge,x,.05,-.73-len,radius*1.32,radius*1.32,.04);
      box(o,gold,x,.05,-.36-len,radius*1.86,radius*1.86,.1);
    }
    if(id===1||id===6){
      box(o,dark,0,.57,.06,.28,.53,.52);
      box(o,tealDeep,0,.72,.09,.41,.42,1.23);
      for(const s of [-1,1])box(o,gold,0,.72,.09+s*.6,.54,.54,.18);
      box(o,cyan,0,.72,.805,.36,.36,.036);
      box(o,0xffffff,.072,.8,.834,.072,.08,.034);
    }else{
      for(const s of [-1,1])box(o,edge,s*.193,.51,.22,.083,.24,.16);
      box(o,c,0,.46,-.61,.09,.18,.13);
    }
    if(id===9||id===4||id===8){
      for(let j=0;j<3;j++)box(o,[coral,shine,cyan][j],0,.05,-.7-j*.2,.83,.84,.1).rotation.z=pi/4;
    }
    if(id===7)for(const s of [-1,1])box(o,c,s*.55,.11,-.58,.23,.56,1.18);
    star(o,0,.096,.95,.34,shine);
    return g.batch(o);
  }
  for(let i=0;i<weapons.length;i++){
    const body=model(i);gunBodies.push(body);body.parent.visible=i===0;
  }
  const magazine=group(weaponMount),muzzle=group(weaponMount);
  box(magazine,tealDeep,0,-.26,0,.42,.73,.48);
  for(let j=0;j<3;j++)box(magazine,cyan,0,-.17-.145*j,0,.455,.075,.495);
  box(magazine,shine,0,-.68,0,.51,.22,.52);g.batch(magazine);
  star(muzzle,0,0,0,1.24,0xffffc4,true);
  star(muzzle,0,0,.17,.77,0xffffff,true).rotation.z=.62;
  // 십자로와 각 마을 광장에 놓인 아홉 개의 장비. 다른 참가자가 획득해도 내 몫은 남는다.
  for(const [i,[x,z]] of [[3.42,4.2],[-7,1],[26,0],[50,4],[48,-23],[44,-51],[23,-48],[-6,-45],[0,-25]].entries()){
    const id=i+1,o=group(scene,x,1,z),platform=group(scene,x,.16,z),body=gunBodies[id].clone();
    box(platform,tealDeep,0,0,0,1.94,.24,1.94);
    box(platform,weapons[id].color,0,.14,0,1.74,.13,1.74);
    for(const s of [-1,1])box(platform,shine,s*.85,.14,0,.11,.22,1.92);
    g.batch(platform);
    body.rotation.y=pi*.5;body.scale.setScalar(.55);body.position.x=.28;o.add(body);
    const halo=new T.Mesh(new T.TorusGeometry(1.06,.044,4,20),new T.MeshBasicMaterial({color:shine}));
    o.add(halo);
    star(o,0,1.16,0,.51,shine,true);
    crates.push({id,o,platform});
  }
  function equip(id,acquired=false){
    gunBodies[gun].parent.visible=false;gun=id;swap=1;
    gunBodies[id].parent.visible=true;g.sfx(acquired?'coin':'build');
    g.toast((acquired?'획득! ':'')+weapons[id].name+' · '+weapons[id].info);
  }
  function acquire(c){
    if(owned.includes(c.id))return;
    c.o.visible=c.platform.visible=false;owned.push(c.id);
    burst(c.o.position,20,[shine,cyan,weapons[c.id].color]);
    equip(c.id,true);
  }
  function switchGun(){
    if(owned.length>1){equip(owned[(owned.indexOf(gun)+1)%owned.length]);return;}
    const nearest=crates.reduce((a,b)=>dist(a.o.position)<dist(b.o.position)?a:b);
    travel({...nearest.o.position,name:weapons[nearest.id].name,crate:nearest});
  }
  // 시점 전환과 친구 표시에는 같은 고양이 모형을 사용한다.
  function explorer(id,name){
    const root=group(scene),body=group(root),feet=[],arm=group(root,.57,1.15,-.18);
    const tint=[0x159f94,0x5c81cd,0xe95675,0x954bad,0x30af71][id%5];
    const fur=[0xff9148,0xf3d6aa,0xd39965,0xfff2df,0x7998ae][id%5];
    box(body,tint,0,.92,0,.9,.88,.66);
    box(body,0xef5b50,0,1.28,0,.99,.2,.79);
    box(body,fur,0,1.83,0,1.24,1.05,1.01);
    box(body,cream,0,1.61,-.51,.93,.43,.19);
    box(body,0x46203b,0,1.74,-.615,.15,.12,.04);
    for(const s of [-1,1]){
      box(body,fur,s*.41,2.31,0,.32,.46,.32).rotation.z=-s*.17;
      box(body,coral,s*.41,2.34,-.166,.16,.23,.06);
      box(body,0x312638,s*.28,1.92,-.528,.14,.19,.07);
      box(body,id%5===4?0x476574:0xc45630,s*.477,2.018,.52,.15,.17,.04);
      box(body,0xf4be6c,s*.29,.95,.33,.084,.76,.083);
      const leg=group(root,s*.26,.56,.01);
      box(leg,fur,0,-.19,0,.31,.43,.34);
      box(leg,tealDeep,0,-.42,-.068,.36,.24,.51);
      g.batch(leg);feet.push(leg);
    }
    box(body,0x8c4233,0,.92,.46,.68,.68,.33);box(body,0x8c4233,0,1.31,.58,.44,.12,.13);
    star(body,0,.945,.65,.4,shine);
    box(body,fur,-.54,.98,-.23,.24,.29,.64);
    box(body,cream,-.54,.98,-.55,.26,.31,.22);
    g.batch(body);
    box(arm,fur,0,-.13,-.11,.28,.28,.62);box(arm,cream,0,-.13,-.47,.31,.28,.27);
    g.batch(arm);
    const tool=group(arm,0,.04,-.49);
    const marker=name&&g.nameTag?.(root,name,3.02,2.75);
    return {root,body,feet,arm,tool,marker,shade:shadow(0,0,.74,.57),steps:0,models:new Map()};
  }
  function animateExplorer(a,x,z,turn,tilt,pace,gunID,show){
    a.root.visible=a.shade.visible=show;
    if(!show)return;
    if(a.gun!==gunID){
      if(!a.models.has(gunID)){
        const tool=gunBodies[gunID].clone();tool.scale.setScalar(.41);
        a.tool.add(tool);a.models.set(gunID,tool);
      }
      if(a.gun!==undefined)a.models.get(a.gun).visible=false;
      a.gun=gunID;a.models.get(gunID).visible=true;
    }
    a.root.position.set(x,.018,z);a.root.rotation.y=turn;
    a.shade.position.set(x,.05,z);a.arm.rotation.x=tilt;
    a.body.position.y=.059*Math.abs(Math.sin(pace));
    a.feet[0].rotation.x=.57*Math.sin(pace);a.feet[1].rotation.x=-a.feet[0].rotation.x;
  }
  const player=explorer(g.party?.id||0),friends=new Map();
  // Paired pages inscribed with luminous runes float above the left paw.
  const spell=group(camera), book=group(spell);
  for(const side of [-1,1]){
    const page=group(book);
    page.rotation.z=side*.19;
    box(page,tealDeep,side*.48,0,0,.99,.15,1.28);
    box(page,gold,side*.5,.09,0,.99,.06,1.28);
    box(page,cream,side*.47,.18,0,.89,.14,1.19);
    box(page,0xfffbe0,side*.47,.26,0,.89,.04,1.15);
    for(let i=0;i<6;i++)box(page,teal,side*.45,.288,.05+i*.078,.38+rand()*.22,.012,.031);
    star(page,side*.46,.29,-.257,.45,side>0?gold:coral).rotation.x=-pi/2;
    if(side>0)box(page,coral,.76,.23,.515,.13,.04,.68);
  }
  box(book,tealDeep,0,.04,0,.14,.21,1.35);
  g.batch(book);
  const prism=group(spell,0,1,0);
  star(prism,0,0,0,.78,shine,true);
  glow(prism,0xfffef1,0,0,.12,.32,.32,.1).rotation.z=pi/4;
  for(let k=0;k<5;k++){
    const a=k*tau/5;
    glow(prism,cyan,.57*Math.sin(a),.57*Math.cos(a),0,.11,.11,.11).rotation.z=pi/4;
  }
  const corona=new T.Mesh(new T.RingGeometry(.52,.557,8),
    new T.MeshBasicMaterial({color:0xffef8f,side:T.DoubleSide,transparent:true,opacity:.77,depthWrite:false}));
  prism.add(corona);
  const glyphs=group(spell);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    box(glyphs,i%2?0x7cebdd:0xffef7b,Math.cos(a)*.65,.56,Math.sin(a)*.56,.16,.035,.042).rotation.y=-a+pi/2;
  }
  g.batch(glyphs);
  // The left paw holds the spellbook. The right paw reaches out, opens and
  // casts the selected spell. Elbows stay outside the viewport at every aspect.
  function catPaw(side){
    const hand=group(camera),arm=group(camera),fingers=group(camera);
    box(arm,tealDeep,0,0,0,1,1,1);
    box(arm,teal,0,.16,0,.87,.84,.98);
    box(arm,gold,0,0,-.44,1.12,1.1,.13);
    box(arm,cream,0,0,-.33,1.11,1.09,.115);
    box(arm,0xf07b25,0,0,-.59,.88,.9,.27);
    for(let j=0;j<2;j++)box(arm,0x9d391b,0,.461,-.63+.094*j,.77,.036,.047);
    g.batch(arm);
    box(hand,0xe97220,0,0,.06,1.12,.86,.93);
    box(hand,0xfd943e,0,.15,0,1.16,.8,.93);
    box(hand,cream,-side*.622,.28,.075,.42,.61,.58).rotation.z=side*.42;
    for(let j=-1;j<=1;j++){
      const y=j?.55:.67;
      box(fingers,cream,j*.395,y,-.089,.346,.62,.5).rotation.z=-j*.1;
      box(fingers,0xf69182,j*.405,y+.12,.176,.172,.17,.05);
    }
    box(hand,0xffc494,0,.12,.555,.49,.31,.055);
    g.batch(hand);g.batch(fingers);
    return {hand,arm,fingers,side};
  }
  const reader=catPaw(-1),caster=catPaw(1),armAxis=vec(0,0,1),elbow=vec();
  function pose(paw,x,y,z,r){
    const {hand,fingers,arm,side}=paw;
    hand.position.set(x,y,z);
    const size=bookSize*(side>0?.984:.9);
    hand.scale.setScalar(size);
    hand.rotation.set(-.12+r*.32,-side*.24,side*(.31-r*.54));
    fingers.position.copy(hand.position);fingers.scale.copy(hand.scale);
    fingers.scale.x*=1+r*.21;
    fingers.rotation.copy(hand.rotation);fingers.rotation.x+=.29-r*.71;
    elbow.set(side*sight*camera.aspect*.61,-sight*1.06,-.57);
    arm.position.lerpVectors(hand.position,elbow,.62);
    arm.scale.set(size*.98,size*.94,elbow.distanceTo(hand.position)*.75);
    arm.quaternion.setFromUnitVectors(armAxis,elbow.sub(hand.position).normalize());
  }
  const conduit=Array.from({length:9},()=>glow(camera,0xffffcc,0,0,0,.01,.01,.01));
  function paws(t){
    const first=!third&&!zoom;
    for(const part of [spell,reader.hand,reader.arm,reader.fingers,caster.hand,caster.arm,caster.fingers,weaponMount])part.visible=first;
    if(!first){for(const mote of conduit)mote.visible=false;return;}
    const width=sight*camera.aspect, bob=.024*Math.sin(3*t)+.043*Math.sin(walk);
    const bookX=-width*(camera.aspect<.9?.55:.46),y=-sight*(bookDepth-bob);
    const load=Math.sin(reload*pi),recoil=reduced?0:kick,tilt=reduced?0:load;
    spell.position.set(bookX+tilt*bookSize*.54,y+bookSize*(.14+tilt),-1+tilt*.09);
    spell.scale.setScalar(bookSize*.91);
    spell.rotation.set(.21+tilt*.19,.28,.15-.04*Math.sin(walk));
    prism.position.y=.82+.09*Math.sin(t*3)+load*.4;
    prism.rotation.z=.17*Math.sin(t*4);prism.scale.setScalar(charges?.71+flareTime*.29:.18);
    glyphs.rotation.y=t*1.85;glyphs.visible=charges>0;
    corona.rotation.z=t*.93;
    pose(reader,spell.position.x*.97,spell.position.y-.52*bookSize,-.855,load);
    const gunX=width*(camera.aspect<.9?.51:.36),gunY=y+bookSize*.43;
    weaponMount.position.set(gunX-tilt*width*.12,gunY+bookSize*(tilt*1.58+.26*recoil-.93*swap),-.94+.067*recoil);
    weaponMount.rotation.set(.19+recoil*.23+tilt*.18,.26+tilt*.92,-tilt*.73+swap*.27);
    weaponMount.scale.setScalar(bookSize*1.7);
    const px=weaponMount.position;
    pose(caster,px.x+.21*bookSize,px.y-bookSize*1.11,px.z+.076,0);
    const out=reload>.52?(1-reload)/.48:reload/.52;
    magazine.position.set(-out*.78,-out*1.04,-.15-out*.35);
    magazine.rotation.z=out*.58;
    muzzle.position.set(0,.06,-weapons[gun].reach-.89);
    muzzle.visible=kick>.48;muzzle.rotation.z=t*14;muzzle.scale.setScalar(.4+kick*.93);
    for(let j=0;j<conduit.length;j++){
      const mote=conduit[j],f=(j/9+t*1.47)%1;
      mote.visible=load>0||flareTime>0;
      mote.position.lerpVectors(spell.position,px,f);
      mote.position.y+=bookSize*(.91-.52*f+.23*Math.sin(13*f));
      mote.rotation.z=j+t*4;
      mote.scale.setScalar(bookSize*(.048+.088*Math.sin(pi*f)));
    }
  }
  // Cross-shaped flash draws attention to a hit even if audio is off.
  const hitMark=group(camera,0,0,-.129);
  for(let i=0;i<4;i++){
    const n=i*pi/2+pi/4;
    marker(hitMark,17*Math.cos(n),17*Math.sin(n),11,3,0xffed5c).rotation.z=n;
  }
  // Reticle and edge cue in camera space, independent of device pixel ratio.
  const reticle=group(camera,0,0,-.13),cue=group(camera);
  function marker(parent,x,y,w,h,c){
    const m=new T.Mesh(unit,new T.MeshBasicMaterial({color:c,depthTest:false,depthWrite:false}));
    parent.add(m);m.position.set(x,y,0);m.scale.set(w,h,.01);m.renderOrder=900;
    return m;
  }
  const reticleInks=[];
  for(const sign of [-1,1])for(const vertical of [false,true]){
    const x=vertical?0:sign*10,y=vertical?sign*10:0;
    marker(reticle,x,y,vertical?5:10,vertical?10:5,0x222244);
    const m=marker(reticle,x,y,vertical?2.5:7,vertical?7:2.5,0xffffff);
    m.renderOrder++;reticleInks.push(m);
  }
  marker(reticle,0,0,4,4,tealDeep);
  for(const side of [-1,1]){
    marker(cue,0,side*5,18,9,tealDeep).rotation.z=-side*.69;
    const m=marker(cue,0,side*5,16,5,shine);m.rotation.z=-side*.69;m.renderOrder++;
  }
  const confetti=[], shots=[];
  const sparks=new T.InstancedMesh(unit,new T.MeshBasicMaterial(),80);
  sparks.frustumCulled=false;scene.add(sparks);
  for(let i=0;i<sparks.count;i++){
    confetti.push({m:new T.Object3D(),v:vec(),life:0,color:new T.Color()});
  }
  let particle=0;
  function burst(p,n,colors){
    for(let i=0;i<n;i++){
      const f=confetti[particle++%confetti.length],a=rand()*tau;
      f.color.set(pick(colors));
      f.m.position.copy(p); f.life=.44+.43*rand();
      f.v.set(Math.cos(a)*3,rand()*5,Math.sin(a)*3);
    }
  }
  // 광선과 충격 고리의 그리기 비용을 제한한다.
  for(let i=0;i<14;i++){
    const o=group(scene),point=group(o);
    star(point,0,0,0,.67,0xffffff,true);
    const trail=new T.Mesh(unit,new T.MeshBasicMaterial({color:shine,transparent:true,opacity:.84,depthWrite:false}));
    const beam=group(o);
    for(let j=0;j<7;j++)beam.add(new T.Mesh(unit,trail.material));
    const halo=new T.Mesh(new T.RingGeometry(.79,1,14),new T.MeshBasicMaterial({color:shine,transparent:true,side:T.DoubleSide,depthWrite:false}));
    const spokes=group(o);
    for(let k=0;k<12;k++){
      const angle=k*tau/12,r=k%2?1.19:1.38;
      box(spokes,k%2?0xffffff:shine,r*Math.sin(angle),r*Math.cos(angle),0,.087,k%2?.45:.8,.07).rotation.z=-angle;
    }
    g.batch(spokes);
    o.add(trail,halo);o.visible=false;
    shots.push({o,point,beam,trail,halo,spokes,age:1});
  }
  function flash(a,b,type,c,remote=false){
    const s=shots.find((s,i)=>s.age>=.34&&(remote?i>=8:i<8));
    if(!s)return;
    s.o.visible=true;s.age=0;s.type=type;
    s.halo.material.color.setHex(c);s.trail.material.color.setHex(c);
    s.halo.position.copy(b).addScaledVector(facing,-1.05);
    s.halo.quaternion.copy(camera.quaternion);
    s.spokes.position.copy(s.halo.position);
    s.spokes.quaternion.copy(camera.quaternion);
    s.trail.visible=type!==2;s.beam.visible=type===2;
    s.trail.position.lerpVectors(a,b,.5);s.trail.lookAt(b);
    s.trail.scale.set(.11,.11,a.distanceTo(b));
    if(type===2){
      let last=a;
      s.beam.children.forEach((part,i)=>{
        const p=a.clone().lerp(b,(i+1)/7);
        if(i<6)p.y+=i%2?.39:-.39;
        part.position.lerpVectors(last,p,.5);part.scale.set(.12,.12,last.distanceTo(p));
        part.lookAt(p);last=p;
      });
    }
    s.a=a;s.b=b;
    s.size=clamp(a.distanceTo(b)/20,1,2.45);
  }
  const coats=[[0x35136b,0x6725b9,0x944fe2],[0x82253e,0xd64c23,0xffab2d],[0x073480,0x1464c6,0x52d5fe],[0x6d185b,0xc92c82,0xff6dad]];
  // 캐릭터 한 몸을 한 묶음으로 그린다.
  function wisp(i,v){
    const o=group(scene),head=group(o),kind=v.id,c=coats[kind];
    if(kind===0){
      box(head,c[0],0,0,0,1.42,1.24,1.06);
      box(head,c[1],0,.15,0,1.7,.77,.97);
      box(head,c[1],0,.51,0,1.31,.56,1.02);
      box(head,c[2],0,.82,0,.83,.18,.77);
      box(head,c[2],.23,.908,0,.24,.27,.23);
      for(const side of [-1,1])box(head,c[0],.55*side,-.62,0,.37,.32,.66);
    }else if(kind===1){
      // Windmill pumpkins with a rotating flower mane.
      for(let j=-2;j<=2;j++)box(head,j%2?c[2]:c[1],.37*j,0,0,.4,1.68-.4*Math.abs(j),1.01);
      box(head,0x498952,0,.87,0,.21,.62,.27).rotation.z=-.4;
      box(head,0x98df54,.35,1,0,.62,.26,.34).rotation.z=.28;
      for(let j=0;j<8;j++)box(head,shine,Math.sin(j*pi/4),Math.cos(j*pi/4),-.17,.5,.5,.48).rotation.z=pi/4;
    }else if(kind===2){
      // Ice golems wear pointed crystal helmets.
      box(head,c[1],0,.16,0,1.67,1.44,1.02);
      box(head,c[2],0,-.59,0,1.14,.46,.72);
      box(head,0xcdffff,0,.73,0,1.85,.26,1.15);
      for(const side of [-1,1])box(head,cyan,side*.62,1,0,.38,.8,.44).rotation.z=-side*.47;
    }else{
      // Jelly spirits bob along the harbour.
      box(head,c[2],0,.52,0,1.86,.52,1.09);
      box(head,c[1],0,.94,0,1.25,.32,.99);
      box(head,c[1],0,0,0,1.42,.91,1.12);
      for(let j=-2;j<=2;j++)box(head,j%2?c[1]:c[2],j*.28,-.72,0,.21,j%2?.99:.65,.37);
    }
    box(head,c[0],0,-.05,.505,1.33,.91,.2);
    for(const s of [-1,1]){
      box(head,0xff8d9a,.5*s,-.185,.62,.22,.09,.06);
      box(head,0xffffff,.285*s,.105,.62,.285,.4,.081);
      box(head,0x111539,.262*s,.07,.68,.136,.29,.065);
      box(head,0xffffff,.278*s,.164,.72,.093,.093,.04);
    }
    box(head,0xff91a6,0,-.246,.617,.19,.131,.045);
    box(head,0xd6c3ff,-.4,.64,.529,.23,.11,.061);
    g.batch(head);
    const crown=group(o,0,1.44,0);
    box(crown,shine,0,0,0,1.16,.26,.79);
    for(let j=-1;j<=1;j++)box(crown,shine,j*.47,.18,0,.23,j===0?.63:.48,.72);
    box(crown,coral,0,.1,.42,.23,.23,.06).rotation.z=pi/4;
    g.batch(crown);
    const wings=[];
    for(const s of [-1,1]){
      const wing=group(o,.72*s,-.16,0);
      box(wing,c[2],.24*s,0,0,.69,.34,.32);
      box(wing,c[1],.5*s,.26,0,.37,kind===2?.76:.34,.33);
      g.batch(wing);wings.push(wing);
    }
    const life=[];
    for(let j=0;j<3;j++) life.push(glow(o,shine,(j-1)*.29,2.2,0,.17,.17,.17));
    const shade=shadow(0,0,1,1);
    o.visible=shade.visible=false;
    return {o,crown,head,wings,life,shade,i};
  }
  // 네 광장은 한 좌표계를 쓴다. 입장과 무관하게 모든 표적이 정해진 길을 순찰한다.
  const wisps=[],up=vec(0,1,0);
  const spots=[
    [[-2.3,0],[2.4,-2],[-6,4],[6,4],[-5,-7]],
    [[-9,0],[-4,-5],[4,-6],[7,-1],[6,6],[-5,6],[0,1]],
    [[-9,-1],[-5,5],[-1,9],[6,4],[8,-1],[4,-6],[-4,-7],[0,0]],
    [[0,9],[-5,5],[4,6],[9,0],[6,-6],[0,-9],[-6,-5],[-9,0],[0,0]]
  ];
  for(const v of towns){
    v.pool=spots[v.id].map(([x,z],i)=>{
      const w=wisp(i,v),royal=i===v.goal-1;
      w.active=w.o.visible=w.shade.visible=true;
      w.index=wisps.length;w.village=v;w.crown.visible=royal;w.scale=royal?1.23:1;
      w.hp=w.maxHp=royal?(v.id===3?3:2):1;w.hurt=0;w.age=0;
      w.x=x+v.x;w.z=z+v.z;
      wisps.push(w);return w;
    });
  }
  let active=null,wave=0,clean=0,charges=8,nextWave=0,won=false;
  let power=0,powerLeft=0,quizCount=0;
  let yaw=0,pitch=-.036,walk=0,cooldown=0,kick=0,flareTime=0,impact=0;
  let sight=.5,lookScale=.003,bookSize=.1,bookDepth=.68,baseFov=55;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const origin=vec(0,2.42,9.15),ray=new T.Ray(),scratch=vec(),facing=vec();
  // 동시 입장해도 서로 몸이 겹치지 않게 출발선을 나눈다.
  if(g.party){
    const seat=g.party.id||0;
    origin.x=((seat%7+3)%7-3)*1.62;origin.z+=Math.floor(seat/7)*1.62;
    yaw=Math.atan2(origin.x,origin.z);
  }
  const dist=v=>Math.hypot(v.x-origin.x,v.z-origin.z);
  const closestTown=()=>towns.reduce((a,b)=>dist(a)<=dist(b)?a:b);
  const done=v=>v.saved===v.goal;
  function enter(v,initial=false){
    source=guided=null;ink.visible=false;windup=3;
    active=v;
    if(!v)return;
    if(!initial)g.toast(v.name+'에 도착했어요!');
    wave=v.id;
  }
  // 건물과 기둥 뒤의 적은 확대해도 맞지 않는다. 발사와 자동 정렬이 같은 판정을 사용한다.
  function lineClear(a,b){
    const dx=b.x-a.x,dz=b.z-a.z;
    for(const [x,z,hx,hz] of obstacles){
      const minX=x-hx+.32,maxX=x+hx-.32,minZ=z-hz+.32,maxZ=z+hz-.32;
      const ix=Math.abs(dx)<1e-7,iz=Math.abs(dz)<1e-7;
      if(ix&&(a.x<minX||a.x>maxX)||iz&&(a.z<minZ||a.z>maxZ))continue;
      const x1=ix?0:(minX-a.x)/dx,x2=ix?1:(maxX-a.x)/dx;
      const z1=iz?0:(minZ-a.z)/dz,z2=iz?1:(maxZ-a.z)/dz;
      if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<=Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return false;
    }
    return true;
  }
  function aim(x,y){
    ray.origin.copy(camera.position);
    ray.direction.set(x*sight*camera.aspect,y*sight,-1).applyQuaternion(camera.quaternion).normalize();
    let closest=null,best=Infinity;
    for(const w of wisps)if(w.active&&w.o.visible){
      const pos=w.o.position;
      if(scratch.copy(pos).sub(ray.origin).dot(ray.direction)<=0)continue;
      const d=pos.distanceTo(ray.origin),r=1.07*w.scale+(zoom?.004:.014)*d;
      if(d<best&&ray.distanceSqToPoint(pos)<r*r&&lineClear(origin,pos)){
        closest=w;best=d;
      }
    }
    return closest;
  }
  function enchant(i,n){
    power=i;powerLeft=n;
    flareTime=1;g.sfx('boost');
    g.toast(powers[i].name+' · '+powers[i].title);
    burst(origin.clone().addScaledVector(facing,2),18,[powers[i].color,shine,0xffffff]);
  }
  function charge(advance=false){
    const i=quizCount%3;
    const finish=advance&&clean===total;
    g.ask(finish?'마지막 퀴즈를 풀어 네 마을에 빛을 돌려줘요':'정답 보상 · 별빛 12개와 '+powers[i].name+' 마법',()=>{
      if(finish){won=true;g.end(true,'네 마을의 잉크 요정 '+clean+'마리 정화');return;}
      quizCount++;reload=1;zoom=false;g.sfx('hit');
      enchant(i,4+Math.min(4,g.streak||0));
      if(advance){
        nextWave=0;zoom=false;
        if(active&&done(active))enter(null);
      }
    });
  }
  function take(item){
    item.used=true;item.o.visible=item.shade.visible=false;
    enchant(item.i,6);
  }
  function collect(t){
    for(const c of crates){
      if(owned.includes(c.id))continue;
      const d=dist(c.o.position);
      if(d<1.81){acquire(c);if(destinationTown?.crate===c)stopTravel();continue;}
      c.o.visible=c.platform.visible=d<38;
      c.o.position.y=1.22+.15*Math.sin(t*2+c.id);
      c.o.rotation.y=Math.atan2(origin.x-c.o.position.x,origin.z-c.o.position.z)+.26*Math.sin(2*t);
    }
    for(const item of loot)if(!item.used){
      const {o,shade,halo}=item;
      const d=dist(o.position);
      o.visible=shade.visible=d<26;
      if(d<1.55&&!nextWave){take(item);continue;}
      if(!o.visible)continue;
      o.position.y=1.19+.16*Math.sin(t*2+item.i);
      o.rotation.y=Math.atan2(origin.x-o.position.x,origin.z-o.position.z);
      halo.rotation.z=t;halo.rotation.y=.79*Math.sin(t*2);
    }
  }
  function rescue(target,dmg,remote=false){
    if(!target.active||!dmg)return;
    const p=target.o.position,v=target.village;
    if(!remote){
      impact=1;
      if(target.maxHp>1)v.mine=Math.min(target.maxHp,(v.mine||0)+dmg);
    }
    target.hurt=.24;
    target.hp=Math.max(0,target.hp-dmg);
    if(target.hp){burst(p,16,[shine,0xffffff]);return;}
    target.active=false;target.o.visible=target.shade.visible=false;
    if(guided===target)guided=null;
    if(source===target&&bubbleTime<1.1){source=null;ink.visible=false;windup=4;}
    clean++;v.saved++;
    burst(p,25,[0xffffff,cyan,shine,0xff97c1]);
    if(done(v)){
      if(!nextWave&&(!remote||v===active||clean===total)){
        nextWave=1.5;zoom=false;
      }
      g.toast(v.name+'에 빛이 돌아왔어요!');
    }
  }
  const shotLog={seq:0,tx:0,ty:0,tz:0};
  function cast(x,y){
    if(won||nextWave||reload||cooldown>0||g.paused)return;
    if(cue.visible&&Math.hypot(x*.13*sight*camera.aspect-cue.position.x,y*.13*sight-cue.position.y)<.13*sight*.14){
      focus();return;
    }
    const target=aim(x,y);
    if(!zoom&&(x!==0||y!==0)){
      const near=o=>o.visible&&dist(o.position)<10&&ray.distanceToPoint(o.position)<1.15&&lineClear(origin,o.position);
      const item=loot.find(q=>!q.used&&near(q.o));
      if(item&&(!target||dist(item.o.position)<dist(target.o.position))){take(item);return;}
      const crate=crates.find(c=>near(c.o));
      if(crate&&(!target||dist(crate.o.position)<dist(target.o.position))){acquire(crate);return;}
    }
    if(charges===0){charge();return;}
    if(clean===total)return;
    const weapon=weapons[gun];
    charges--;cooldown=weapon.rate;kick=1;
    const magic=powerLeft>0?power:-1;
    if(powerLeft>0)powerLeft--;
    const a=zoom?origin.clone().addScaledVector(facing,.55).add(vec(0,-.15,0)):
      third?player.tool.getWorldPosition(vec()):muzzle.getWorldPosition(vec());
    const dir=ray.direction.clone(),b=target?target.o.position.clone():ray.origin.clone().addScaledVector(dir,64);
    shotLog.seq++;shotLog.tx=b.x;shotLog.ty=b.y;shotLog.tz=b.z;
    const color=magic>=0?powers[magic].color:weapon.color;
    flash(a,b,magic,color);
    if(target){
      rescue(target,Math.max(weapon.damage||1,magic===1?2:1));
      if(zoom&&dist(b)>25)g.toast(Math.round(dist(b))+' m · 먼 거리 명중!');
    }
    const hit=new Set([target]);
    const others=()=>wisps.filter(w=>w.active&&!hit.has(w));
    const strike=(start,w,type=magic,c=color)=>{
      hit.add(w);flash(start,w.o.position.clone(),type,c);rescue(w,1);
    };
    const fan=weapon.fan||(weapon.dual?2:0);
    if(fan||magic===0){
      const n=Math.max(fan,magic===0?5:0);
      const cone=gun===8?.62:gun===7?.93:.87;
      const choices=others().filter(w=>scratch.copy(w.o.position).sub(origin).normalize().dot(dir)>cone&&
        (gun!==8||dist(w.o.position)<18)&&lineClear(origin,w.o.position))
        .sort((u,v)=>dist(u.o.position)-dist(v.o.position));
      for(let j=0;j<n-1;j++){
        if(choices.length){strike(a,choices.shift());continue;}
        const angle=(j%2?1:-1)*(Math.floor(j/2)+1)*.16;
        flash(a,origin.clone().addScaledVector(dir.clone().applyAxisAngle(up,angle),16),magic,color);
      }
    }
    if(weapon.beam){
      for(const w of others())if(ray.distanceToPoint(w.o.position)<1.9&&lineClear(origin,w.o.position))strike(a,w,1);
    }
    if(weapon.splash&&target){
      burst(b,34,[shine,color,0xffffff,0xff9d92]);
      for(const w of others())if(w.o.position.distanceTo(b)<weapon.splash&&lineClear(b,w.o.position)){
        strike(b,w,1,gun===9?pick([coral,cyan,shine,0xab8bff]):color);
      }
    }
    if((magic===2||weapon.chain)&&target){
      let last=target;
      for(let n=0;n<(weapon.chain||2);n++){
        const p=last.o.position,choices=others().filter(w=>w.o.position.distanceTo(p)<12&&lineClear(p,w.o.position));
        if(!choices.length)break;
        const other=choices.sort((u,v)=>u.o.position.distanceTo(p)-v.o.position.distanceTo(p))[0];
        strike(p.clone(),other,2);last=other;
      }
    }
    g.sfx(weapon.splash?'boom':gun===1?'hit':'shot');
    if(impact>.9)g.sfx(nextWave?'boom':magic>=0?'magic':'coin');
  }
  function move(w,dt,t){
    if(!w.active)return;
    w.hurt=Math.max(0,w.hurt-dt);w.age+=dt;
    const p=w.o.position,k=w.village.id,osc=t*(1.89+.1*k)+w.i*1.37;
    const turn=t*(.59+.06*k)+w.index*2.14;
    p.x=w.x+1.12*Math.sin(turn);p.z=w.z+1.27*Math.cos(turn*.75);
    p.y=2+.17*k+.43*Math.sin(osc)+.11*w.i;
    if(k===2)p.y+=.55*Math.abs(Math.sin(osc));
    if(k===3&&!w.i)p.y+=.7;
    w.o.visible=w.shade.visible=p.distanceTo(camera.position)>1.03;
    w.o.rotation.y=Math.atan2(origin.x-p.x,origin.z-p.z);
    w.o.rotation.z=(k===1?.31:.085)*Math.sin(osc*1.6)+w.hurt;
    w.o.scale.setScalar(w.scale*(1-w.hurt));
    if(k===3)w.o.scale.y*=1+.18*Math.sin(osc*2);
    w.wings.forEach((v,j)=>v.rotation.z=(j?1:-1)*(.2+.65*Math.sin(osc*(4-k))));
    w.life.forEach((v,j)=>{v.visible=w.crown.visible&&j<w.hp;v.rotation.z=pi/4;});
    w.shade.position.set(p.x,.065,p.z);
    w.shade.scale.set(w.scale,w.scale*.75,1);
  }
  // 같은 도전에 다시 들어오면 총과 잔탄, 정화가 끝난 표적을 복원한다.
  function restore(p){
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!clear(p.x,p.z))return;
    origin.set(p.x,2.42,p.z);yaw=p.yaw||0;pitch=clamp(p.pitch||0,-.72,.71);third=!!p.view;
    for(const c of crates)if((p.inventory>>c.id)&1){
      owned.push(c.id);c.o.visible=c.platform.visible=false;
    }
    if(owned.includes(p.gun)){
      gunBodies[gun].parent.visible=false;gun=p.gun;gunBodies[gun].parent.visible=true;
    }
    for(const [i,c] of loot.entries())if((p.crystals>>i)&1){
      c.used=true;c.o.visible=c.shade.visible=false;
    }
    charges=clamp(Math.floor(p.ammo??8),0,12);
    power=clamp(Math.floor(p.magic||0),0,2);powerLeft=clamp(Math.floor(p.remaining||0),0,8);
    quizCount=Math.max(0,Math.floor(p.quizCount||0));
    shotLog.seq=p.seq||0;
    for(const v of towns){
      const bits=p['saved'+v.id]||0;
      v.mine=clamp(Math.floor(p['crown'+v.id]||0),0,3);
      for(const w of v.pool){
        w.hp=Math.max(0,w.maxHp-((bits>>>(w.i*2))&3));
        if(!w.hp){
          w.o.visible=w.shade.visible=w.active=false;
          clean++;v.saved++;
        }
      }
    }
    if(clean===total)nextWave=1;
  }
  const labels=[];
  // 친구가 가까이 지나가도 표적과 이름표가 화면 전체를 가리지 않게 한다.
  function teammate(a,weapon,tilt){
    const d=Math.hypot(a.x-camera.position.x,a.z-camera.position.z);
    const size=clamp(d*.14,.43,.72);
    a.root.scale.setScalar(size);a.shade.scale.set(.74*size,.57*size,1);
    animateExplorer(a,a.x,a.z,a.yaw,tilt,a.steps,weapon,d>1.38&&!zoom);
    if(!a.marker)return;
    a.marker.visible=false;
    if(!a.root.visible||d>24)return;
    scratch.set(a.x,3.02*size,a.z).project(camera);
    if(Math.abs(scratch.x)>1||Math.abs(scratch.y)>1||Math.abs(scratch.z)>1)return;
    const x=scratch.x*width*.5,y=scratch.y*height*.5;
    if(Math.abs(x)<64&&Math.abs(y)<32||labels.some(p=>Math.abs(x-p.x)<96&&Math.abs(y-p.y)<26))return;
    const image=a.marker.material.map.image;
    const h=Math.min(.65,2*sight*d*22/height)/size;
    a.marker.scale.set(h*image.width/image.height,h,1);
    a.marker.visible=true;labels.push({x,y});
  }
  // 정화한 표적은 2비트씩 마을별로 묶는다. 늦게 온 친구도 현재의 진행 상태를 이어받는다.
  // 왕관 표적은 좌석별 누적 타격을 합산해 동시 명중도 반영하고, 중복 수신은 무시한다.
  function together(dt){
    if(!g.party)return;
    const pose={x:origin.x,z:origin.z,yaw,pitch,gun,...shotLog,view:Number(third),ammo:reload?12:charges,
      inventory:owned.reduce((bits,id)=>bits|(1<<id),0),magic:power,remaining:powerLeft,quizCount,
      crystals:loot.reduce((bits,c,i)=>bits|(Number(c.used)<<i),0)};
    for(const v of towns){
      pose['saved'+v.id]=v.pool.reduce((bits,w)=>bits|((w.maxHp-w.hp)<<(2*w.i)),0);
      pose['crown'+v.id]=v.mine||0;
    }
    const peers=g.party(pose);
    labels.length=0;
    for(const a of friends.values())a.current=false;
    for(const p of peers){
      if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||Math.abs(p.x)>74||Math.abs(p.z)>74)continue;
      const weapon=Number.isInteger(p.gun)&&weapons[p.gun]?p.gun:0;
      let a=friends.get(p.id);
      if(!a){
        a=explorer(p.id,p.nickname);
        a.x=p.x;a.z=p.z;a.yaw=p.yaw||0;a.seq=p.seq;
        friends.set(p.id,a);
      }
      a.current=true;
      const f=1-Math.exp(-14*dt),delta=(p.yaw||0)-a.yaw;
      a.steps+=f*Math.hypot(p.x-a.x,p.z-a.z)*2.3;
      a.x+=(p.x-a.x)*f;a.z+=(p.z-a.z)*f;a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*f;
      teammate(a,weapon,p.pitch||0);
      if(a.seq!==p.seq&&Number.isFinite(p.tx)&&Number.isFinite(p.ty)&&Number.isFinite(p.tz)){
        a.seq=p.seq;flash(vec(a.x,1.32*a.root.scale.y,a.z),vec(p.tx,p.ty,p.tz),-1,weapons[weapon].color,true);
      }
      for(const v of towns){
        const hits=v.hits??=new Map();
        hits.set(p.id,Math.max(hits.get(p.id)||0,clamp(Math.floor(p['crown'+v.id]||0),0,3)));
        const bits=p['saved'+v.id]||0;
        for(const w of v.pool)if(w.active){
          const damage=(bits>>>(2*w.i))&3;
          const lost=damage-(w.maxHp-w.hp);
          if(lost>0)rescue(w,lost,true);
        }
      }
    }
    for(const a of friends.values())if(!a.current)a.root.visible=a.shade.visible=false;
    for(const v of towns)if(v.hits){
      const boss=v.pool[v.goal-1];
      let sum=v.mine||0;for(const count of v.hits.values())sum+=count;
      const delta=sum-(boss.maxHp-boss.hp);
      if(boss.active&&delta>0)rescue(boss,delta,true);
    }
  }
  function feedback(dt){
    for(const s of shots)if(s.age<.34){
      s.age+=dt;s.o.visible=s.age<.34;
      if(s.type!==2){
        s.trail.position.lerpVectors(s.a,s.b,.5);s.trail.lookAt(s.b);
        const r=s.type===1?.093:.044;
        s.trail.scale.set(r,r,s.a.distanceTo(s.b));
      }
      s.point.position.lerpVectors(s.a,s.halo.position,Math.min(1,s.age/.109));
      s.point.rotation.z+=10*dt;
      s.point.scale.setScalar(Math.max(0,1-s.age/.33));
      s.trail.material.opacity=Math.max(0,1-(s.age-.025)/.22);
      s.halo.material.opacity=Math.max(0,1-s.age/.34);
      s.halo.scale.setScalar((.13+1.87*s.age/.34)*s.size);
      s.spokes.scale.setScalar((.19+1.68*s.age/.21)*s.size);
      s.spokes.visible=s.age<.21;
    }
    hitMark.visible=impact>.23;
    hitMark.scale.setScalar(cue.scale.x*(1.53-impact*.65));
    sparks.count=0;
    for(const f of confetti)if(f.life>0){
      f.life=Math.max(0,f.life-dt);f.v.y-=10*dt;
      f.m.position.addScaledVector(f.v,dt);
      f.m.rotation.x+=dt*5;f.m.rotation.z+=dt*7;
      f.m.scale.setScalar(Math.min(.17,f.life*.46));
      f.m.updateMatrix();sparks.setMatrixAt(sparks.count,f.m.matrix);
      sparks.setColorAt(sparks.count++,f.color);
    }
    sparks.visible=!!sparks.count;
    if(sparks.visible)sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true;
  }
  // The second chapter introduces a slow ink bubble. The player can clear its
  // source before release or move off the marked trajectory. A hit costs one star.
  const ink=group(scene),warning=group(ink),orb=group(ink);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    glow(warning,i%2?0xff7d39:shine,Math.cos(a)*1.56,Math.sin(a)*1.56,0,.18,.31,.19).rotation.z=a;
  }
  box(orb,0x7d13a9,0,0,0,.66,.7,.56);
  box(orb,0xe42cb3,0,0,0,.82,.46,.47);
  box(orb,0xff96ed,0,.3,0,.54,.18,.4);
  box(orb,cream,.13,.12,.29,.16,.14,.04);
  g.batch(orb);
  let source=null,bubbleTime=0,windup=3;
  const launch=vec(),destination=vec();
  ink.visible=false;
  function inkBurst(dt){
    if(!active||!wave||nextWave||reload){
      source=null;ink.visible=false;windup=3;
      return;
    }
    if(!source){
      if(charges===0||(windup-=dt)>0)return;
      source=active.pool.find(w=>w.active&&w.age>.6&&scratch.copy(w.o.position).sub(origin).normalize().dot(facing)>.94);
      if(!source)return;
      destination.copy(origin);bubbleTime=0;ink.visible=true;
      g.sfx('dash');
    }
    if(bubbleTime<1.1&&!source.active){
      source=null;ink.visible=false;windup=4;return;
    }
    bubbleTime+=dt;
    ink.quaternion.copy(camera.quaternion);
    warning.visible=bubbleTime<=1.1;orb.visible=!warning.visible;
    if(warning.visible){
      launch.copy(source.o.position);ink.position.copy(launch);warning.rotation.z=bubbleTime*2;
      return;
    }
    const progress=Math.min(1,(bubbleTime-1.1)/1.16);
    ink.position.lerpVectors(launch,destination,progress);
    ink.position.y+=.72*Math.sin(progress*pi);
    orb.rotation.z=progress*5;
    if(progress<1&&origin.distanceTo(ink.position)>.79)return;
    source=null;ink.visible=false;windup=5-wave*.59;
    if(origin.distanceTo(destination)<1.18&&charges){
      charges--;g.toast('잉크가 묻었어요! 별빛 −1');g.sfx('hit');
      burst(scratch.copy(origin).addScaledVector(facing,2),15,[0xd65cf9,0xfe99ee]);
    }else{g.toast('피했어요!');}
  }
  // Wayfinding uses the same blocking volumes as free walking. A short grid
  // search runs only when selecting a destination, never per animation frame.
  const route=[];
  let destinationTown=null;
  const waypoint=group(scene);
  waypoint.visible=false;
  for(let i=0;i<8;i++)for(const side of [-1,1]){
    box(waypoint,0xffca34,side*.23,.07,i*1.46,.69,.07,.18).rotation.y=-side*.55;
  }
  g.batch(waypoint);
  function pathOpen(a,b){
    const d=Math.hypot(a.x-b.x,a.z-b.z);
    for(let j=.25;j<d;j+=.25)if(!clear(a.x+(b.x-a.x)*j/d,a.z+(b.z-a.z)*j/d))return false;
    return true;
  }
  function travel(v){
    if(nextWave||won)return;
    const start={x:origin.x,z:origin.z};
    const queue=[],visited=new Set();
    if(!pathOpen(origin,v)){
      for(let x=-24;x<=72;x+=2)for(let z=-72;z<=24;z+=2){
        if(Math.hypot(x-start.x,z-start.z)<4&&clear(x,z)&&pathOpen(start,{x,z})){
          queue.push({x,z,prev:start});visited.add(x*128+z);
        }
      }
      for(let i=0;i<queue.length;i++){
        const a=queue[i];
        if(pathOpen(a,v)){
          queue.length=0;
          for(let p=a;p.prev;p=p.prev)queue.unshift(p);
          break;
        }
        for(const [dx,dz] of [[2,0],[0,2],[-2,0],[0,-2]]){
          const x=a.x+dx,z=a.z+dz,id=x*128+z;
          if(visited.has(id)||!clear(x,z)||!pathOpen(a,{x,z}))continue;
          visited.add(id);queue.push({x,z,prev:a});
        }
      }
      if(!queue.length||!pathOpen(queue[queue.length-1],v)){
        g.toast('길 쪽으로 조금 움직여 주세요');return;
      }
    }
    queue.push(v);route.length=0;
    let prev=start;
    for(let i=1;i<queue.length;i++){
      if(!pathOpen(prev,queue[i])){prev=queue[i-1];route.push(prev);}
    }
    route.push(v);destinationTown=v;guided=null;zoom=false;
    g.sfx('dash');g.toast(v.name+'으로 출발!');
  }
  function suggest(){
    const near=closestTown();
    for(let n=0;n<4;n++){
      const v=towns[(near.id+n)%4];
      if(!done(v))return v;
    }
  }
  // 같은 좌표로 미니맵에 이동 경로와 친구 위치를 표시한다.
  const map=document.createElement('canvas');
  map.width=map.height=256;
  map.style.cssText='position:fixed;pointer-events:none;right:max(11px,env(safe-area-inset-right));border-radius:17%;box-shadow:0 3px 12px #102d4359;';
  map.setAttribute('aria-label','마을 지도. 마을을 누르면 길을 따라 이동해요.');
  g.renderer.domElement.parentElement.append(map);
  const ctx=map.getContext('2d');
  for(const v of towns){
    const img=new Image(); img.src='assets/art-v1/avatar-'+v.animal+'.webp';v.img=img;
  }
  const mapX=x=>128+(x-24)*2.5,mapY=z=>128+(z+24)*2.5;
  let mapTimer=0;
  function drawMap(dt){
    if((mapTimer-=dt)>0||!ctx)return;
    mapTimer=.08;
    ctx.fillStyle='#163349';ctx.fillRect(0,0,256,256);
    for(const v of towns){
      const x=mapX(v.x),y=mapY(v.z);
      ctx.fillStyle=['#a0eec0','#ffbd81','#abc9ff','#6ae0ea'][v.id];
      ctx.fillRect(x-58,y-58,116,116);
      if(v===(destinationTown||active||suggest())){
        ctx.strokeStyle='#fffba6';ctx.lineWidth=7;ctx.strokeRect(x-54,y-54,108,108);
      }
      if(v.img.naturalWidth){
        ctx.save();ctx.beginPath();ctx.arc(x,y,39,0,tau);ctx.clip();
        ctx.drawImage(v.img,x-42,y-42,84,84);ctx.restore();
      }
      if(done(v)){
        ctx.beginPath();ctx.arc(x+30,y-28,19,0,tau);ctx.fillStyle='#127959';ctx.fill();
        ctx.beginPath();ctx.moveTo(x+19,y-29);ctx.lineTo(x+27,y-19);ctx.lineTo(x+41,y-36);
        ctx.strokeStyle='white';ctx.lineWidth=6;ctx.stroke();
      }
    }
    ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(mapX(origin.x),mapY(origin.z));
    for(const p of route)ctx.lineTo(mapX(p.x),mapY(p.z));
    ctx.strokeStyle='#d04b35';ctx.stroke();
    for(const w of wisps)if(w.active){
      ctx.beginPath();ctx.arc(mapX(w.o.position.x),mapY(w.o.position.z),6,0,tau);
      ctx.fillStyle='#912369';ctx.fill();
    }
    for(const c of crates)if(!owned.includes(c.id)){
      const x=mapX(c.o.position.x),y=mapY(c.o.position.z);
      ctx.fillStyle='#75400a';ctx.fillRect(x-6,y-6,12,12);
      ctx.fillStyle='#ffdc57';ctx.fillRect(x-4,y-4,8,8);
    }
    for(const a of friends.values())if(a.current){
      ctx.beginPath();ctx.arc(mapX(a.x),mapY(a.z),5,0,tau);
      ctx.fillStyle='#127a8c';ctx.fill();
    }
    ctx.save();
    ctx.translate(mapX(origin.x),mapY(origin.z));ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(14,12);
    ctx.lineTo(0,7);ctx.lineTo(-14,12);ctx.closePath();
    ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#153750';ctx.stroke();ctx.restore();
  }
  function tap(x,y){
    const r=map.getBoundingClientRect();
    const px=(x+1)*width/2-r.left,py=(1-y)*height/2-r.top;
    if(px>=0&&py>=0&&px<r.width&&py<r.height){
      travel(towns[py<r.height/2?(px<r.width/2?3:2):(px<r.width/2?0:1)]);return;
    }
    cast(x,y);
  }
  function stopTravel(){
    route.length=0;destinationTown=null;waypoint.visible=false;
  }
  function wander(dt){
    const {x,y}=g.axes();
    let dx=x*Math.cos(yaw)-y*Math.sin(yaw),dz=-x*Math.sin(yaw)-y*Math.cos(yaw);
    if(x||y)stopTravel();
    if(route.length){
      let p=route[0],d=dist(p);
      if(d<.37){route.shift();p=route[0];}
      if(p){
        d=dist(p);dx=(p.x-origin.x)/d;dz=(p.z-origin.z)/d;
        const theta=Math.atan2(-dx,-dz)-yaw;
        yaw+=Math.atan2(Math.sin(theta),Math.cos(theta))*Math.min(1,dt*6);
        pitch+=(-.078-pitch)*Math.min(1,dt*6);
        waypoint.visible=true;waypoint.rotation.y=Math.atan2(dx,dz);
        waypoint.scale.z=Math.min(1,d/12);
        waypoint.position.set(origin.x+dx*1.5,0,origin.z+dz*1.5);
      }else{
        stopTravel();
        if(active&&!done(active))focus();
      }
    }
    const speed=(route.length?11:zoom?4.9:8.45)*dt;
    walk+=dt*Math.hypot(dx,dz)*9;
    if(clear(origin.x+dx*speed,origin.z))origin.x+=dx*speed;
    if(clear(origin.x,origin.z+dz*speed))origin.z+=dz*speed;
    origin.y=2.42+(reduced?0:.056*Math.sin(walk));
  }
  function visit(dt,t){
    const v=closestTown();
    if(!nextWave){
      if(active&&(dist(active)>15.5||done(active)))enter(null);
      if(!active&&dist(v)<(route.length?11.8:14)&&!done(v)&&(!route.length||destinationTown===v)){
        const navigate=!!route.length;
        enter(v);if(navigate){stopTravel();focus();}
      }
    }
    const cloudy=v.id===2;
    scene.background.lerp(v.sky,Math.min(1,dt*3));
    scene.fog.color.lerp(v.fog,Math.min(1,dt*3));
    sun.intensity+=((cloudy?.36:.74)-sun.intensity)*Math.min(1,dt*3);
    for(const fn of animated)fn(t);
    for(const p of companions){
      const d=dist(p.o.position);
      p.o.visible=p.shade.visible=d<33&&d>1.15;
      if(!p.o.visible)continue;
      p.o.scale.setScalar(.88*clamp((d-1.15)/1.67,0,1));
      p.o.position.y=1.16+.085*Math.sin(3*t);
      p.o.rotation.y=Math.atan2(origin.x-p.o.position.x,origin.z-p.o.position.z);
      p.arm.rotation.z=-.17+.57*Math.sin(t*5.1);
    }
    collect(t);
  }
  const edge=vec(),inverse=new T.Quaternion();
  let guided=null,focusTime=0;
  function focus(){
    const targets=wisps.filter(w=>w.active&&w.o.visible&&lineClear(origin,w.o.position));
    if(!zoom&&!active){
      const v=suggest();
      if(v)travel(v);
      return;
    }
    stopTravel();
    guided=null;
    const distant=zoom&&targets.some(w=>dist(w.o.position)>=28);
    let best=-Infinity;
    for(const w of targets){
      const d=dist(w.o.position);
      if(distant&&d<28||!zoom&&w.village!==active)continue;
      let value=scratch.copy(w.o.position).sub(origin).normalize().dot(facing);
      if(distant){
        ray.origin.copy(origin);ray.direction.copy(scratch);
        if(targets.some(other=>other!==w&&dist(other.o.position)<d&&
          ray.distanceToPoint(other.o.position)<1.48*other.scale))value-=3;
      }
      if(value>best){best=value;guided=w;focusTime=zoom?1.15:.85;}
    }
    if(!guided&&targets.length){guided=targets[0];focusTime=.8;}
    if(!guided)g.toast('길 쪽으로 움직이면 멀리까지 보여요.');
  }
  function steer(dt){
    if(!guided?.active||(focusTime-=dt)<=0){guided=null;return;}
    const p=scratch.copy(guided.o.position).sub(origin);
    const delta=Math.atan2(-p.x,-p.z)-yaw;
    const speed=Math.min(1,dt*17);
    yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*speed;
    pitch+=(Math.atan2(p.y,Math.hypot(p.x,p.z))-pitch)*speed;
  }
  // 조준경 안쪽은 투명하게 둬서 퀴즈, 조이스틱과 동시에 사용할 수 있다.
  const scope=document.createElement('div'),distanceLabel=document.createElement('b');
  scope.id='spark-scope';scope.hidden=true;
  scope.style.cssText='position:fixed;pointer-events:none;left:50%;top:50%;transform:translate(-50%,-50%);width:76vmin;aspect-ratio:1;border:3px solid #ffe6a2;border-radius:50%;box-shadow:0 0 0 7px #1f364e,0 0 0 125vmax #0b214792,inset 0 0 32px #0d355e55';
  distanceLabel.style.cssText='position:absolute;top:64%;left:50%;transform:translateX(-50%);font-size:clamp(12px,1.72vmin,17px);background:#0d2943dd;color:#ffe9a0;padding:4px 11px;border-radius:10px;white-space:nowrap';
  scope.append(distanceLabel);
  for(let i=0;i<4;i++){
    const line=document.createElement('i');
    line.style.cssText='position:absolute;left:50%;top:50%;width:50%;height:2px;transform-origin:left;transform:rotate('+90*i+'deg);background:linear-gradient(to right,transparent 12%,#183854 12%)';
    for(let j=2;j<10;j++){
      const dash=document.createElement('i');
      dash.style.cssText='position:absolute;left:'+j*10+'%;top:50%;transform:translateY(-50%);width:2px;height:'+(j%2?1:2)+'vmin;background:#183854';
      line.append(dash);
    }
    scope.append(line);
  }
  distanceLabel.style.zIndex='1';
  g.renderer.domElement.after(scope);
  const magnification=()=>gun===1?6:powerLeft&&power===1?5:3;
  function point(){
    let best=Infinity,visible=false;
    inverse.copy(camera.quaternion).invert();
    for(const w of wisps)if(w.active&&w.o.visible){
      const p=w.o.position;
      if(!zoom&&active&&w.village!==active)continue;
      scratch.copy(p).sub(camera.position).applyQuaternion(inverse);
      if(-scratch.z>0&&Math.abs(scratch.x)<-.91*scratch.z*sight*camera.aspect&&Math.abs(scratch.y)<-.67*scratch.z*sight&&lineClear(origin,p)){visible=true;break;}
      const score=Math.abs(Math.atan2(scratch.x,-scratch.z));
      if(score<best){best=score;edge.copy(scratch);}
    }
    cue.visible=!visible&&Number.isFinite(best);
    if(cue.visible){
      let dx=edge.x,dy=edge.y;
      if(edge.z>=0){dy=0;dx=dx>=0?1:-1;}
      const f=.13*sight/Math.max(Math.abs(dx)/(.8*camera.aspect),Math.abs(dy)/.52,1e-6);
      cue.position.set(dx*f,dy*f,-.13);cue.rotation.z=Math.atan2(dy,dx);
    }
    const lock=aim(0,0);
    for(const m of reticleInks)m.material.color.set(lock?shine:0xffffff);
    reticle.scale.setScalar(cue.scale.x*(lock?1.14:.85));
    scope.hidden=!zoom;
    if(zoom){
      const label=magnification()+'×'+(lock?'  ·  '+Math.round(lock.o.position.distanceTo(origin))+' m':'');
      if(distanceLabel.textContent!==label)distanceLabel.textContent=label;
    }
  }
  let width=0,height=0,ready=false;
  function projection(dt){
    const targetFov=(zoom?Math.atan(Math.tan(baseFov*pi/360)/magnification())*360/pi:baseFov)+
      (reduced?0:(impact*1.66+kick*1.1)*(zoom?.32:1));
    camera.fov+=((targetFov-camera.fov)*(dt?Math.min(1,dt*17):1));
    camera.updateProjectionMatrix();sight=Math.tan(camera.fov*pi/360);
    lookScale=2*sight/height;
    cue.scale.setScalar(.26*sight/height);
    bookSize=sight*Math.min(.193,.29*camera.aspect);
    bookDepth=camera.aspect<.85?clamp(1-427/height,.39,.59):.66;
  }
  function resize(w,h){
    width=w;height=h;
    baseFov=clamp(74-22*(w/h-.45),54,76);
    const mapSize=clamp(Math.min(w,h)*.196,72,123);
    map.style.width=map.style.height=mapSize+'px';
    map.style.top='calc(env(safe-area-inset-top) + '+(h>500&&w<=690?115:69)+'px)';
    projection(0);mapTimer=0;
    if(!ready){
      ready=true;restore(g.party?.own);
      const v=closestTown();enter(dist(v)<15.5&&!done(v)?v:null,true);
      update(0,0);
    }
  }
  const lookAt=vec(),behind=vec();
  function cursor(){
    camera.position.copy(origin);
    camera.rotation.set(pitch+(reduced?0:kick*(zoom?.003:.024)),yaw,reduced?0:Math.sin(impact*9)*impact*.022,'YXZ');
    camera.getWorldDirection(facing);
    // 어깨 너머 카메라가 벽 안으로 들어갈 때는 가까이 당긴다.
    if(third&&!zoom){
      const target=aim(0,0);
      if(target)lookAt.copy(target.o.position);
      else lookAt.copy(origin).addScaledVector(facing,13);
      const offset=clamp(camera.aspect*1.48,1.14,2.43);
      behind.set(offset*Math.cos(yaw)+7.66*Math.sin(yaw),.89,7.66*Math.cos(yaw)-offset*Math.sin(yaw));
      for(let f=.1;f<=1.001;f+=.1){
        const x=origin.x+behind.x*f,z=origin.z+behind.z*f;
        if(!clear(x,z))break;
        camera.position.copy(origin).addScaledVector(behind,f);
      }
      camera.lookAt(lookAt);
      camera.updateMatrixWorld();
    }
    animateExplorer(player,origin.x,origin.z,yaw,pitch+kick*.19,walk,gun,third&&!zoom&&camera.position.distanceTo(origin)>1.52);
    player.tool.rotation.z=-.79*Math.sin(pi*reload);
  }
  function drag(x,y){
    if(g.paused||won)return;
    guided=null;stopTravel();
    yaw-=x*lookScale*1.52;pitch=clamp(pitch-y*lookScale*1.25,-.72,.71);cursor();
  }
  function hud(){
    const town=active||closestTown();
    g.stats([town.name,'정화 '+clean+'/'+total,'별빛 '+charges]);
    g.progress(clean/total);
    const extra=powerLeft?' · '+powers[power].name+' '+powerLeft:' · '+owned.length+'/10';
    g.meter?.(reload?1-reload:charges/12,reload?'별빛 탄창 충전 중':weapons[gun].name+extra);
    g.label?.('KeyQ',zoom?'해제':'확대');
    g.label?.('KeyV',third?'1인칭':'3인칭');
    let tip='';
    if(route.length)tip=destinationTown.name+' 가는 길 · 움직이면 멈춰요';
    else if(charges===0)tip='충전 퀴즈를 풀고 별빛을 채워요';
    else if(ink.visible)tip='빛나는 방울을 맞히거나 옆으로 피해요';
    else if(zoom)tip='찾기로 먼 표적 정렬 · 화면을 끌어 조준';
    else if(!active||done(active))tip='지도나 찾기로 다음 마을에 가요';
    else if(cue.visible)tip='찾기를 눌러 요정 쪽으로 돌아요';
    else if(clean===0)tip='확대로 멀리 있는 요정도 맞혀 보세요';
    else if(owned.length===1)tip='금빛 고리에서 새 총을 얻어요';
    else if(clean<5)tip='총 교체로 모은 장비를 바꿔요';
    g.tip(nextWave||reload?'':tip);
  }
  function update(dt,t){
    if(won)return;
    cooldown=Math.max(0,cooldown-dt);
    if(nextWave){
      if(nextWave<=dt){charge(true);return;}
      nextWave-=dt;
    }
    if(!nextWave&&!reload&&g.press('KeyR'))switchGun();
    if(g.press('KeyV')){
      third=!third;zoom=false;g.sfx('dash');
      g.toast(third?'3인칭 시점':'1인칭 시점');
    }
    if(!nextWave&&!reload&&g.press('KeyQ')){
      zoom=!zoom;g.sfx('dash');
      if(zoom){stopTravel();focus();}
      else guided=null;
    }
    if(!nextWave&&g.press('KeyF'))focus();
    wander(dt);visit(dt,t);
    const time=g.party?g.party.clock():t;
    for(const w of wisps)move(w,dt,time);
    steer(dt);
    kick=Math.max(0,kick-dt*4.36);flareTime=Math.max(0,flareTime-dt);
    swap=Math.max(0,swap-dt*3.7);
    if(reload){
      const before=reload;
      reload=Math.max(0,reload-dt*1.21);
      if(before>.56&&reload<=.56)g.sfx('build');
      if(!reload){g.sfx('coin');kick=.63;charges=12;}
    }
    impact=Math.max(0,impact-dt*3.65);
    projection(dt);cursor();paws(t);
    together(dt);
    point();feedback(dt);drift(t);inkBurst(dt);drawMap(dt);
    if(!nextWave&&!reload&&g.press('KeyE')){
      charge();return;
    }
    if(g.press('Space')||g.down('Space'))cast(0,0);
    hud();
  }
  g.controls({stick:true,buttons:[['KeyV','3인칭'],['KeyR','총 교체'],['KeyF','찾기'],['KeyQ','확대'],['KeyE','충전'],['Space','별빛']]});
  cursor();
  return {resize,update,drag,tap,dispose(){map.remove();scope.remove();}};
};
