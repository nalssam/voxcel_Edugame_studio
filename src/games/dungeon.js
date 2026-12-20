// 잠긴 서재. 동료와 요정을 구하고 각자 문제를 풀어 문을 연다.
window.VoxelGames.dungeon = function (g) {
  'use strict';
  const {scene,camera,box:b,batch}=g;
  const {sin,cos,PI,hypot,abs,min,max}=Math;
  const clamp=(n,a,c)=>max(a,min(n,c));
  const group=(parent=scene,x=0,y=0,z=0)=>{
    const node=new THREE.Group();
    node.position.set(x,y,z);parent.add(node);return node;
  };
  // Seed the masonry and the floating dust so that all devices get the same maze.
  let seed=172;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const G=0xffbf47, ivory=0xfff0b9, cyan=0x50fff6, night=0x24305a, edge=0x374771;
  // One floor plan drives the masonry, collision, tap-to-walk and guide lights.
  // # solid wall, . walkable tile, S checkpoint, E ink spirit, B book, K guardian.
  const cell=3.32,half=cell/2,sides=[-1,1];
  const layouts=[
    {title:'푸른 수정 서재',x:0,z:0,rows:[
      '#########',
      '#B..#...#',
      '###.#.E..',
      '#.E...###',
      '#.###...#',
      '#..#..E.#',
      '##.E...##',
      '#...S...#',
      '#########'
    ],bridge:[[9,2],[10,2],[10,1],[10,0],[10,-1],[11,-1],[12,-1],[13,-1]]},
    {title:'반딧불이 정원',x:14,z:-3,rows:[
      '#####.###',
      '#...#..B#',
      '.S#E###.#',
      '#.#..E..#',
      '#.##.##.#',
      '#..#.#..#',
      '##E..#E##',
      '#..#....#',
      '#########'
    ],bridge:[[19,-4],[19,-5],[20,-5],[21,-5],[22,-5],[22,-6],[22,-7],[21,-7],[20,-7],[20,-8]]},
    {title:'용암 기록관',x:13,z:-17,rows:[
      '#########',
      '#...E..B#',
      '#E####.##',
      '#...#...#',
      '###.#E#.#',
      '#.E.#.#.#',
      '...##.#E#',
      '#......S#',
      '#######.#'
    ],bridge:[[12,-11],[11,-11],[10,-11],[10,-12],[10,-13],[10,-14],[9,-14]]},
    {title:'별빛 왕좌',x:0,z:-17,rows:[
      '#########',
      '##.....##',
      '#.......#',
      '#..K..#..',
      '#.....#S#',
      '#.......#',
      '#.......#',
      '##.....##',
      '#########'
    ]}
  ];
  const themes=[
    {mist:0x313e85,rim:0x24658a,floor:0x416d9c,stone:0x243d71,trim:0x53fff9},
    {mist:0x16685e,rim:0x247345,floor:0x519477,stone:0x175348,trim:0xb9ff5a},
    {mist:0x883441,rim:0x895458,floor:0x92635d,stone:0x5b3849,trim:0xff9f2c},
    {mist:0x4d2d8c,rim:0x70418a,floor:0x724e98,stone:0x3a255a,trim:0xff79e3}
  ];
  const accent=themes.map(theme=>theme.trim);
  const grid=new Map(),floors=[],spawn=[],bookSites=[],foeSites=[];
  // All x coordinates are in 0..22, leaving a gap between rows for adjacency.
  const keyAt=(x,z)=>x+32*z;
  const tileAt=(x,z)=>grid.get(keyAt(Math.round(x/cell),Math.round(z/cell)));
  const at=p=>tileAt(p.x,p.z);
  const distance=(a,c)=>hypot(a.x-c.x,a.z-c.z);
  const tile=(i,x,z,char,bridge=-1)=>{
    const node={i,x:x*cell,z:z*cell,id:keyAt(x,z),char,bridge};
    grid.set(node.id,node);
    if(char!=='#')floors.push(node);
    if(char==='S')spawn[i]=node;
    if(char==='B')bookSites[i]=node;
    if(char==='E'||char==='K')foeSites.push(node);
    return node;
  };
  layouts.forEach((plan,i)=>{
    plan.rows.forEach((row,z)=>[...row].forEach((c,x)=>tile(i,plan.x+x,plan.z+z,c)));
    plan.bridge?.forEach(([x,z],n)=>tile(i,x,z,'+',n));
  });
  for(const node of floors)node.links=[1,-1,32,-32].map(n=>grid.get(node.id+n)).filter(o=>o&&o.char!=='#');
  let open=0;
  const passable=node=>node&&node.char!=='#'&&node.i<=open&&(node.bridge<0||node.i<open);
  function height(node){
    if(!node||node.bridge<0)return 0;
    const amount=(node.bridge+1)/(layouts[node.i].bridge.length+1);
    return .84*sin(PI*amount);
  }
  // Four contact points and axis sliding make every wall and railing solid during
  // a dash, diagonal jump, click-to-walk or knockback. Flying enemies obey them too.
  function fits(x,z,r,zone){
    for(const dx of sides)for(const dz of sides){
      const n=tileAt(x+r*dx,z+r*dz);
      if(!passable(n)||(zone!==undefined&&(n.i!==zone||n.bridge>=0)))return false;
    }
    return true;
  }
  function move(p,dx,dz,r=.41,zone){
    if(fits(p.x+dx,p.z,r,zone))p.x+=dx;
    if(fits(p.x,p.z+dz,r,zone))p.z+=dz;
    p.y=height(at(p));
  }
  function clearLine(from,to,r=0){
    const steps=max(1,Math.ceil(distance(from,to)/.33));
    for(let j=1;j<=steps;j++){
      const x=from.x+(to.x-from.x)*j/steps,z=from.z+(to.z-from.z)*j/steps;
      if(r ? !fits(x,z,r) : !passable(tileAt(x,z)))return false;
    }
    return true;
  }
  // Search actual reachable passages. Never point at a book through a wall.
  function route(origin,goals){
    const start=at(origin),nodes=new Map(goals.map(q=>[at(q),q]));
    const parents=new Map([[start,null]]),queue=[start];
    for(let idx=0;idx<queue.length;idx++){
      const n=queue[idx];
      if(nodes.has(n)){
        const path=[nodes.get(n)];
        for(let p=n;p!==start;p=parents.get(p))path.push(p);
        return path.reverse();
      }
      for(const adj of n.links)if(passable(adj)&&!parents.has(adj)){
        parents.set(adj,n);queue.push(adj);
      }
    }
    return [];
  }
  function nextPoint(p,path){
    if(!path.length)return null;
    // Line of sight around a corner can be diagonal even when a player's
    // next cardinal step would hit the wall. Guide them into the corridor first.
    const here=at(p);
    const aligned=abs(here.x-p.x)<.93&&abs(here.z-p.z)<.93;
    if(!aligned&&at(path[0])!==here){
      const dx=path[0].x-here.x,dz=path[0].z-here.z;
      if((dx&&abs(p.z-here.z)>.93)||(dz&&abs(p.x-here.x)>.93))return here;
    }
    let end=0;
    while(end+1<path.length&&end<4&&(path[end+1].x===here.x||path[end+1].z===here.z))end++;
    for(let j=end;j>=0;j--)if(clearLine(p,path[j],.41))return path[j];
    return here;
  }
  scene.background=new THREE.Color(themes[0].mist);
  scene.fog=new THREE.FogExp2(themes[0].mist,.0305);
  scene.add(new THREE.HemisphereLight(0xf2fcff,0xb6a0ff,1.03));
  const key=new THREE.DirectionalLight(0xffefe3,.72);
  key.position.set(-7,14,6);scene.add(key);
  const glowCanvas=document.createElement('canvas');
  glowCanvas.width=glowCanvas.height=64;
  const ctx=glowCanvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'rgba(255,255,255,.88)');grad.addColorStop(.32,'rgba(255,255,255,.33)');grad.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
  const glowMap=new THREE.CanvasTexture(glowCanvas);
  function glow(parent,color,x,y,z,w,h=w,alpha=.7){
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:alpha}));
    sprite.scale.set(w,h,1);sprite.position.set(x,y,z);parent.add(sprite);return sprite;
  }
  const disk=new THREE.CircleGeometry(1,24),rim=new THREE.RingGeometry(.9,1,48);
  function circle(node,color,r,alpha,ring=false){
    const o=new THREE.Mesh(ring?rim:disk,new THREE.MeshBasicMaterial({color,opacity:alpha,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
    o.rotation.x=-PI/2;o.position.y=.05;o.scale.setScalar(r);node.add(o);return o;
  }
  function crystal(p,x,y,z,scale,c){
    for(const dir of [0,-1,1]){
      const spike=group(p,x+dir*.38*scale,y,z);
      spike.rotation.z=-dir*.35;
      const h=scale*(dir?1.16:2);
      b(spike,c,0,h*.42,0,.44*scale,h*.84,.48*scale);
      b(spike,c,0,h*.9,0,.28*scale,h*.18,.31*scale);
      b(spike,0xddffff,-.115*scale,h*.54,.245*scale,.065*scale,h*.57,.02);
    }
  }
  function column(p,x,z,h,c){
    b(p,night,x,h/2,z,1.1,h,1.1);
    b(p,edge,x,h/2,z,.84,h,1.17);
    for(const s of sides)b(p,0x607299,x+s*.47,h/2,z+.56,.13,h,.14);
    for(const y of [.32,h-.3]){
      b(p,0x52658d,x,y,z,1.53,.57,1.53);
      b(p,G,x,y+.11,z,1.57,.1,1.57);
    }
    b(p,c,x,h*.61,z+.616,.16,h*.41,.04);
    b(p,G,x,h*.42,z+.67,.4,.4,.11).rotation.z=PI/4;
    crystal(p,x,h,z,.86,c);
  }
  const rooms=[],tomes=[],gates=[],lanterns=[],ornaments=[];
  const book=(parent,color)=>{
    const o=group(parent);
    for(const s of sides){
      const page=group(o,s*.46,0,0);page.rotation.z=s*.26;
      b(page,color,0,0,0,.96,.15,1.35);
      b(page,ivory,0,.128,0,.86,.15,1.25);
      for(let k=0;k<4;k++)b(page,0xcf8851,s*.045,.21,k*.19-.21,k===3 ? .32 : .52,.02,.048);
      b(page,G,0,.085,.64,.95,.065,.087);
    }
    b(o,0xe65140,.19,.2,.53,.13,.05,.61);return o;
  };
  const shade=(color,lum)=>new THREE.Color(color).multiplyScalar(lum).getHex();
  const offsets=[[1,0],[0,1],[-1,0],[0,-1]];
  function pavement(p,n,light){
    const {x,z,i}=n,{trim,rim,stone,floor}=themes[i],y=height(n),bridge=n.bridge>=0;
    b(p,stone,x,y-.51,z,cell,1,cell);
    const width=cell/3;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const tx=x+u*width,tz=z+v*width;
      const edgeOfPath=(u&&grid.get(n.id+u)?.char==='#')||(v&&grid.get(n.id+32*v)?.char==='#');
      const c=shade(bridge?rim:floor,(edgeOfPath ? .46 : .76)+rand()*.3);
      b(p,c,tx,y-.07,tz,width-.03,.14,width-.03);
      if(rand()<.37)b(p,shade(c,.54),tx+rand()*.35,y+.004,tz+rand()*.38,.16+rand()*.16,.014,.098);
    }
    if(n.char==='S'||n.char==='B'){
      // A star compass marks each checkpoint and the book plinths.
      const detail=n.char==='S'?trim:G;
      for(let k=0;k<16;k++){
        const a=k*PI/8,ring=group(p,x+1.23*cos(a),.029,z+1.23*sin(a));
        ring.rotation.y=-a;
        b(ring,detail,0,0,0,.079,.025,.384);
        if(k%4===0){
          b(ring,detail,-.25,.008,0,.28,.03,.28).rotation.y=PI/4;
          b(ring,ivory,-.25,.024,0,.1,.04,.1).rotation.y=PI/4;
        }
      }
    }
    for(const [a,d] of offsets){
      const near=grid.get(n.id+keyAt(a,d));
      if(near&&near.char!=='#')continue;
      const stripe=group(p,x+a*half,y,z+d*half);
      stripe.rotation.y=Math.atan2(a,d);
      b(stripe,rim,0,.017,-.23,cell,.05,.46);
      b(stripe,light,0,.05,-.42,cell,.025,.052);
      b(stripe,light,0,.06,-.23,.17,.03,.17).rotation.y=PI*.25;
      if(bridge){
        b(stripe,stone,0,.13,-.03,cell,.37,.24);
        b(stripe,G,0,.34,-.03,cell,.075,.25);
        b(stripe,trim,0,.415,-.03,cell*.82,.067,.19);
        for(const s of sides)b(stripe,rim,s*1.47,.27,-.04,.31,.69,.29);
      }
    }
  }
  function shelf(p,x,y,z,width,rows){
    b(p,0x693543,x,y+rows*.33,z,width,rows*.66,.74);
    const count=Math.floor(width/.28);
    for(let r=0;r<rows;r++){
      const top=y+.66*r;
      b(p,0xcf7950,x,top,z,width+.12,.092,.84);
      for(let j=0;j<count;j++){
        if(rand()<.1)continue;
        const h=.32+rand()*.24,col=[0x34cabb,0x4997f7,0x9e5bcd,0xffb847,0xd45375][Math.floor(rand()*5)];
        const bx=x+((j+.5)/count-.5)*(width-.1);
        b(p,col,bx,top+h/2+.05,z+.37,.24,h,.32);
        if(rand()<.4)b(p,ivory,bx,top+.15,z+.53,.195,.045,.02);
      }
    }
    b(p,0xfdba67,x,y+rows*.66,z,width+.12,.088,.89);
  }
  function wall(p,n,plan,anchor){
    const {x,z,i}=n,{trim,rim,stone}=themes[i];
    const outer=onEdge(n,plan),north=z===plan.z*cell;
    const h=north?3.62:outer?1.28:1.15;
    b(p,stone,x,h*.5-.74,z,cell,h+1.41,cell);
    for(const dy of [0,h-.18]){
      b(p,rim,x,dy,z,cell-.018,.22,cell-.018);
      b(p,shade(rim,1.9),x,dy+.1,z,cell,.065,cell);
    }
    if(i===0&&tileAt(x,z+cell)&&grid.get(n.id+32).char!=='#'){
      shelf(p,x,.016,z+1.32,2.8,north?5:1);
    }else{
      for(const [a,d] of offsets){
        const near=grid.get(n.id+keyAt(a,d));
        if(!near||near.char==='#')continue;
        const relief=group(p,x+a*half,0,z+d*half);
        relief.rotation.y=Math.atan2(a,d);
        b(relief,shade(rim,.76),0,h*.44,0,2.77,h*.57,.09);
        for(const side of sides)b(relief,shade(rim,1.55),side*1.43,h*.44,.04,.15,h*.6,.12);
        b(relief,trim,0,h*.51,.09,.31,.31,.075).rotation.z=PI/4;
      }
    }
    b(p,shade(rim,1.34),x,h,z,cell-.074,.175,cell-.074);
    for(const s of sides)for(const t of sides)
      b(p,stone,x+1.25*s,h+.11,z+1.25*t,.44,.072,.44);
    const scale=(outer ? .84 : .64)+rand()*.15;
    if(i===0){
      if(rand()>.22)crystal(p,x,h,z,scale*.75,trim);
      else{
        for(let j=0;j<4;j++){
          const spin=group(p,x,h+.22+j*.11,z);
          spin.rotation.y=.48*sin(x+j);
          b(spin,j%2?G:0xe05349,0,0,0,.96,.14,.77);
          b(spin,ivory,0,.008,.03,.94,.074,.77);
        }
      }
      if(north||rand()<.28)glow(anchor,trim,x,h+.59,z,2.36);
    }else if(i===1){
      // Moss platforms, flowering shrubs and red-capped mushrooms.
      b(p,0x568340,x,h+.13,z,cell-.06,.17,cell-.08);
      for(let k=0;k<7;k++){
        const mx=x-1.16+rand()*2.32,mz=z-1.21+rand()*2.42;
        const ht=rand()*.62;
        b(p,k%2?0x709e39:0x477e42,mx,h+.22+ht*.5,mz,.79,ht+.12,.76);
        if(k%2)b(p,k%3?0xff88a9:ivory,mx,h+.37+ht,mz,.24,.21,.25);
      }
      const sz=.73*scale;
      b(p,ivory,x,h+.51,z+.06,.24,.71,.22);
      b(p,0xdb4451,x,h+.86,z+.06,sz*1.78,.24,sz*1.62);
      b(p,0xff8855,x,h+1.04,z+.06,sz,.14,sz);
      b(p,0xfff3db,x,h+1.14,z+.06,sz*.44,.07,sz*.44);
    }else if(i===2){
      // Glowing magma runs between basalt slabs.
      b(p,0xf36624,x,h+.107,z,2.3,.09,cell);
      b(p,0xffc23b,x,h+.16,z,.58,.04,cell);
      for(const s of sides)for(let j=0;j<3;j++){
        const ht=.26+rand()*.67;
        b(p,0x47273b,x+s*(.62+rand()*.31),h+.15+ht/2,z+(j-1)*1.07,1.06,ht,.98);
      }
      if(north||rand()<.38)glow(anchor,0xff5917,x,h+.59,z,4.87,3.8,.94);
    }else{
      const stone=group(p,x,h+.42,z);
      for(let j=0;j<8;j++){
        const t=j*PI/4;
        b(stone,j%2?trim:ivory,cos(t)*.69,0,sin(t)*.69,.22,.13,.25);
      }
      b(stone,G,0,0,0,.56,.56,.56).rotation.z=PI/4;
      glow(anchor,trim,x,h+.7,z,3.22);
    }
  }
  function onEdge(n,plan){
    return n.x===plan.x*cell||n.x===(plan.x+8)*cell||n.z===plan.z*cell||n.z===(plan.z+8)*cell;
  }
  function monument(parent,p,i,x,z){
    const c=accent[i];
    if(i===0){
      shelf(p,x,0,z,6.4,9);
      b(p,G,x,6.13,z,6.86,.27,1.1);
      crystal(p,x,6.23,z,1.45,c);
    }else if(i===1){
      b(p,0x67353c,x,2,z,1.76,9,1.8);
      for(const s of sides)b(p,0x984935,x+s*1.17,3.76,z,.9,3.29,1.03).rotation.z=-s*.84;
      for(let j=0;j<9;j++){
        const x1=x+rand()*5-2.5,z1=z+rand()*3-1.5;
        b(p,[0x4d9747,0x478751,0x91b434][j%3],x1,4.49+rand()*1.32,z1,2.77,1.68,2.37);
        const len=.65+rand()*2.4;
        b(p,0x63823b,x1,4-len*.5,z1+.62,.19,len,.19);
        b(p,ivory,x1,4-len,z1+.62,.34,.36,.34);
      }
    }else{
      b(p,themes[i].stone,x,1.35,z,3.69,8.8,3.69);
      b(p,G,x,4.3,z,3.84,.31,3.84);
      if(i===2){
        for(const s of sides){
          b(p,0xeb501c,x+s*.68,1,z+1.83,1.43,9.01,.38);
          b(p,0xffb536,x+s*.67,1,z+2,.79,8.98,.27);
        }
      }else crystal(p,x,5.67,z,1.8,c);
    }
    glow(parent,c,x,5.4,z+.89,6,7,.9);
  }
  function halo(parent,i,x,z){
    const ring=group(parent,x,4.72,z),art=group(ring);
    for(let k=0;k<24;k++){
      const a=k*PI/12;
      b(art,G,2.46*cos(a),2.46*sin(a),0,.65,.27,.29).rotation.z=a+PI/2;
      if(k%3===0)b(art,accent[i],1.91*cos(a),1.91*sin(a),0,.41,.41,.39).rotation.z=a+PI/4;
    }
    b(art,ivory,0,0,0,.45,2.9,.29);
    b(art,ivory,0,0,0,2.9,.45,.29);
    b(art,accent[i],0,0,.16,1.16,1.16,.35).rotation.z=PI/4;
    batch(art);
    glow(ring,accent[i],0,0,0,7.3,7.3,.87);
    ornaments.push(ring);
  }
  function portal(anchor,i,n){
    // The bars occupy exactly the threshold that blocks the next bridge.
    const prev=n.links.find(other=>other.bridge<0);
    const root=group(anchor,(prev.x+n.x)/2,0,(prev.z+n.z)/2);
    if(n.x!==prev.x)root.rotation.y=PI/2;
    const columns=group(root),door=group(root);
    for(const s of sides){
      const x=1.88*s;
      b(columns,night,x,1.31,0,.53,3.96,.85);
      b(columns,accent[i],x,1.69,.46,.18,2.27,.082);
      for(const y of [.1,3.05])b(columns,G,x,y,0,.82,.27,1.04);
      b(columns,accent[i],x,3.71,0,.6,.6,.46).rotation.z=PI/4;
      glow(root,accent[i],x,3.71,.15,2.2);
    }
    for(let j=-3;j<=3;j++)b(door,0xa37848,j*.43,1.43,0,.18,2.95,.34);
    for(const y of [.32,2.41])b(door,G,0,y,0,3.32,.24,.45);
    for(const s of sides){
      b(door,night,0,1.42,.29*s,1.28,1.28,.21).rotation.z=PI/4;
      b(door,G,0,1.42,.41*s,.84,.84,.19).rotation.z=PI/4;
      b(door,night,0,1.46,.52*s,.19,.42,.087);
    }
    batch(columns);batch(door);
    gates.push(door);
  }
  function suspension(p,n,c){
    const {x,z}=n;
    const y=height(n);
    b(p,0x171938,x,y-1.76,z,2.82,1.68,2.82);
    b(p,G,x,y-1.17,z,2.91,.14,2.91);
    b(p,c,x,y-2.64,z,2.17,.16,2.17);
    b(p,edge,x,y-3.29,z,1.25,1.29,1.25);
    // Beacons stand on both sides of a turning, never in the walking corridor.
    const dx=n.links.reduce((sum,w)=>sum+Math.sign(w.x-x),0);
    const dz=n.links.reduce((sum,w)=>sum+Math.sign(w.z-z),0);
    if(!dx||!dz)return;
    const fx=x-1.63*dx,fz=z-1.63*dz;
    b(p,edge,fx,y+.51,fz,.49,1.46,.49);
    b(p,G,fx,y+1.26,fz,.68,.18,.68);
    b(p,c,fx,y+1.64,fz,.45,.59,.45);
    b(p,ivory,fx,y+2.01,fz,.27,.24,.27);
    for(let j=0;j<3;j++)b(p,c,x+.21*j*dx,y+.023,z-.21*j*dz,.19,.021,.19);
  }
  function room(plan,i){
    const anchor=group(),p=group(anchor),c=accent[i];
    rooms.push(anchor);
    for(const n of grid.values()){
      if(n.i!==i)continue;
      if(n.char==='#')wall(p,n,plan,anchor);
      else pavement(p,n,n.bridge>=0?G:c);
      if(n.bridge===0)portal(anchor,i,n);
      if(n.bridge>=0)suspension(p,n,c);
    }
    // Tall scenery sits outside all walkable routes.
    const cx=(plan.x+4)*cell,cz=(plan.z+4)*cell;
    for(const s of sides){
      for(const t of sides)column(p,cx+14.3*s,cz+14.3*t,t>0?3.04:6.53,c);
      if(i!==1||s<0)monument(anchor,p,i,cx+10.6*s,cz-15.32);
    }
    if(i!==1)halo(anchor,i,cx,cz-13.76);
    if(i===3){
      // The royal seal and its 12 facets mark the centre of the guardian's court.
      for(let k=0;k<48;k++){
        const a=k*PI/24,rune=group(p,cx+cos(a)*5.1,.04,cz+sin(a)*5.1);
        rune.rotation.y=-a;
        b(rune,0xbf73db,0,0,0,.11,.043,.6);
        b(rune,G,.57,0,0,.085,.041,.68);
        if(k%4===0){
          b(rune,ivory,-.69,.014,0,.5,.057,.51).rotation.y=PI/4;
          b(rune,c,-.69,.05,0,.32,.046,.32).rotation.y=PI/4;
        }
      }
      for(const s of sides){
        b(p,0xbb5882,cx+s*3.9,2.31,cz-11.52,1.72,4.83,.1);
        b(p,0xec9759,cx+s*3.9,3.64,cz-11.37,2.16,.2,.19);
        b(p,ivory,cx+s*3.9,2.7,cz-11.42,.79,.79,.14).rotation.z=PI/4;
      }
    }
    if(i<3){
      const {x,z}=bookSites[i];
      const plinth=group(p,x,0,z);
      for(let j=0;j<4;j++)b(plinth,[edge,G,night,G][j],0,.1+j*.18,0,1.9-j*.17,.2,1.9-j*.17);
      const tome=group(anchor,x,1.5,z);
      book(tome,0xd04548).rotation.x=.72;
      glow(tome,0xffd85d,0,.22,0,4.2,4.2,.96);
      const beacon=group(anchor,x,0,z);
      lanterns.push(beacon);
      glow(beacon,0xffdd86,0,1,0,2.2,7,.8);
      glow(beacon,G,0,.07,.49,5.1,1.3,.64);
      const marker=group(tome,0,1.45,0);
      for(const s of sides)b(marker,0xffdc30,s*.19,0,0,.56,.22,.25).rotation.z=s*.64;
      batch(tome.children[0]);batch(marker);
      tomes.push(tome);
    }
    batch(p);
  }
  layouts.forEach(room);
  const backdrop=group();
  for(let j=0;j<195;j++){
    const x=-19+rand()*117,z=-82+rand()*121;
    if(tileAt(x,z)||floors.some(n=>distance(n,{x,z})<8))continue;
    // Columns within the follow-camera corridor stay below the walking plane.
    const nearCamera=floors.some(n=>abs(n.x-x)<6.6&&z>=n.z-2&&z<n.z+19);
    const h=rand()*18-(nearCamera?18:0);
    const col=[0x26376a,0x233466,0x203260][j%3];
    b(backdrop,col,x,h-16,z,2+rand()*3,25,2+rand()*3);
    if(j%3===0)crystal(backdrop,x,h-3.5,z,.9+rand(),accent[j%4]);
    if(j%6===0)b(backdrop,0x47b9ce,x,h-16,z+1.9,1.12,23,.28);
  }
  // A second, deeper layer of terrain is visible through the ravines.
  for(let j=0;j<108;j++){
    const k=j%3,road=layouts[k].bridge;
    const [cx,cz]=road[j%road.length];
    const x=cx*cell+sin(j*7.4)*9,z=cz*cell+cos(j*12.03)*11;
    const depth=-12-(j%7)*1.56,r=1.2+(j%5)*.65;
    b(backdrop,themes[k].stone,x,depth,z,r,11,r);
    b(backdrop,themes[k].rim,x,depth+5.5,z,r+.17,.55,r+.17);
    if(j%5===0)crystal(backdrop,x,depth+5.8,z,1.12,accent[k]);
  }
  batch(backdrop);
  const specks=group();
  for(let n=0;n<284;n++){
    const size=.023+rand()*.058;
    b(specks,n%3===0?ivory:cyan,rand()*28-14,rand()*9,rand()*36-18,size,size,size).rotation.z=PI/4;
  }
  batch(specks);
  const drift=group();
  for(let j=0;j<100;j++){
    const x=12*sin(j*7.91),z=12*cos(j*2.33),y=(j%20)*.21+.53;
    b(drift,0xffdc76,x,y,z,.037,.21,.037);
    b(drift,ivory,x,y,z,.14,.035,.035);
  }
  batch(drift);

  // A scarf-wearing fennec with an animated tail, paws and feet.
  const hero=group(),fox=group(hero),fur=0xff8133,cream=0xffedcc,scarf=0x00c49b;
  circle(hero,0x171738,.65,.5);
  const charged=circle(hero,cyan,.78,.64,true);
  const body=group(fox);
  b(body,fur,0,.71,0,.67,.84,.57);
  b(body,cream,0,.76,.22,.45,.48,.19);
  b(body,scarf,0,1.02,0,.93,.18,.83);
  b(body,0x0d9b95,0,.73,-.32,.49,.52,.18);
  b(body,fur,0,1.46,0,1.04,.83,.9);
  b(body,cream,0,1.26,.3,1.06,.35,.33);
  b(body,cream,0,1.3,.5,.5,.26,.28);
  b(body,night,0,1.39,.65,.19,.12,.11);
  for(const s of sides){
    b(body,fur,s*.39,1.98,0,.28,.32,.29);
    b(body,night,s*.39,2.19,0,.26,.12,.28);
    b(body,0xfa9983,s*.39,2,.15,.16,.24,.035);
    b(body,night,s*.292,1.55,.465,.105,.21,.045);
    b(body,0xffffff,s*.28,1.61,.494,.05,.056,.024);
  }
  batch(body);
  const tail=group(fox,0,.58,-.24);
  b(tail,fur,0,0,-.4,.36,.4,.66);
  b(tail,cream,0,0,-.84,.4,.41,.29);
  const legs=[],arms=[];
  for(const s of sides){
    const arm=group(fox,s*.411,.98,0);
    b(arm,fur,0,-.22,0,.218,.43,.28);b(arm,cream,0,-.46,0,.234,.18,.29);arms.push(arm);
    const leg=group(fox,s*.191,.42,0);
    b(leg,fur,0,-.15,0,.26,.29,.28);b(leg,0x743743,0,-.33,.03,.26,.16,.36);legs.push(leg);
  }
  const arrow=group(hero);
  // A high marker remains legible even when the goal is directly behind the avatar.
  const arrowBody=group(arrow);
  const jewels=[];
  for(const c of accent.slice(0,3)){
    const star=group(hero);
    b(star,c,0,0,0,.19,.19,.19).rotation.z=PI/4;
    glow(star,c,0,0,0,.93,.93,.83);jewels.push(star);
    star.visible=false;
  }
  for(const s of sides){
    b(arrowBody,0xcc760f,s*.235,.01,1.74,.79,.14,.34).rotation.y=s*.63;
    b(arrowBody,0xffed65,s*.235,.088,1.74,.71,.105,.27).rotation.y=s*.63;
  }
  batch(arrowBody);
  glow(arrow,G,0,.19,1.74,1.36,1.36,.61);

  const critters=[];
  function guardian(i,x,z,boss=false){
    const node=group(scene,x,0,z),fly=group(node),shell=group(fly);
    const s=boss?2.6:1.1, color=boss?0x462871:[0x7643bc,0xd8478e,0xe97a4f][i];
    const dark=boss?0x221e4a:0x392666;
    const eyeColor=boss?0xffb132:0xffffc9;
    fly.scale.setScalar(s);
    b(shell,color,0,.68,0,1.18,1.05,.94);
    b(shell,color,0,.68,0,1.41,.71,.84);
    b(shell,color,0,.68,0,.97,1.27,.8);
    b(shell,dark,0,.69,.456,1.01,.58,.15);
    b(shell,G,0,.39,.564,.17,.17,.12).rotation.z=PI/4;
    const wings=[];
    for(const d of sides){
      b(shell,eyeColor,d*.258,.74,.56,.134,.24,.1);
      b(shell,0xffffff,d*.258,.81,.619,.065,.065,.029);
      b(shell,dark,d*.45,1.24,0,.27,.47,.3).rotation.z=-d*.35;
      b(shell,dark,d*.38,.121,.11,.24,.25,.34);
      const wing=group(fly,d*.55,.77,0);wings.push(wing);
      b(wing,dark,d*.21,.04,0,.46,.45,.185);
      b(wing,dark,d*.51,.21,0,.195,.39,.19);
      b(wing,color,d*.236,.02,.1,.34,.19,.05);
      if(boss){
        b(shell,0xff8b43,d*.28,.937,.59,.42,.089,.055).rotation.z=.28*d;
        b(shell,G,d*.44,1.43,0,.188,.48,.21).rotation.z=-d*.42;
        b(shell,G,d*.28,1.368,0,.18,.23,.21);
      }
    }
    if(i===1||i===2)for(const d of sides){
      b(shell,i===1?0xf184ff:G,d*.51,1.29,0,.34,.12,.32);
      b(shell,i===1?0xf7abff:G,d*.57,1.49,0,.18,.23,.23).rotation.z=-d*.39;
    }
    if(i===2){
      b(shell,0x872d4b,0,1.11,.4,1.43,.16,.26);
      b(shell,ivory,0,1.14,.59,.23,.23,.14).rotation.z=PI/4;
    }
    if(boss){
      b(shell,G,0,1.38,0,1,.16,.27);
      b(shell,G,0,1.627,0,.37,.37,.32).rotation.z=PI/4;
      b(shell,cyan,0,1.627,.17,.19,.19,.05).rotation.z=PI/4;
    }
    batch(shell);
    circle(node,0x261846,.64*s,.48);
    const bar=group(node,0,2*s+.36,0);
    b(bar,0x201c43,0,0,0,1.17*s,.145,.088);
    const hp=b(bar,0xff5768,0,.018,.053,1.09*s,.101,.038);
    const radius=boss?4.55:2.25;
    const area=circle(node,0xff3e66,radius,.35),warning=circle(node,0xffb24d,radius,.9,true);
    area.visible=warning.visible=false;
    const flash=glow(fly,ivory,0,.73,.71,2.7,2.7,0);
    const life=boss?88:[4,8,12][i];
    critters.push({node,fly,wings,bar,hp,flash,area,warning,radius,s,i,life,total:life,boss,
      id:critters.length,personal:0,team:0,observed:0,turn:0,
      ice:0,phase:rand()*6,charge:0,next:1.6+rand()*2,hurt:0});
  }
  for(const n of foeSites)guardian(n.i,n.x,n.z,n.char==='K');

  // A tiny white owl emerges as the guardian's ink spell breaks.
  const owl=group(),white=0xfff2d9;
  owl.visible=false;
  b(owl,white,0,.6,0,1.18,1.18,1);
  b(owl,0xffe8be,0,.62,0,1.4,.91,.76);
  b(owl,G,0,.4,.57,.17,.17,.12).rotation.z=PI/4;
  b(owl,G,0,1.29,0,.94,.26,.49);
  b(owl,G,0,1.59,0,.36,.36,.23).rotation.z=PI/4;
  b(owl,cyan,0,1.59,.15,.19,.19,.1).rotation.z=PI/4;
  for(const s of sides){
    b(owl,night,s*.28,.77,.52,.15,.23,.08);
    b(owl,0xffffff,s*.28,.83,.57,.065,.065,.03);
    b(owl,0xff9a8a,s*.4,.55,.53,.204,.079,.08);
    b(owl,G,s*.43,1.45,0,.14,.36,.24);
    b(owl,white,s*.86,.75,0,.64,.37,.27).rotation.z=s*.64;
    b(owl,G,s*.29,.038,.29,.29,.14,.41);
  }
  batch(owl);glow(owl,G,0,.66,-.77,6,6,.96);

  // Reuse one ring buffer for the little exploding cubes and expanding ripples.
  const motes=Array.from({length:48},()=>{
    const mesh=b(scene,[ivory,G,cyan,0xff97ff][Math.floor(rand()*4)],0,0,0,1,1,1);
    mesh.visible=false;return {mesh,time:0};
  });
  const ripples=Array.from({length:5},()=>{
    const ring=circle(scene,ivory,1,0,true);ring.visible=false;
    return {ring,time:0};
  });
  let pNext=0,wNext=0;
  function burst(pos,count=13){
    for(let j=0;j<count;j++){
      const m=motes[pNext++%motes.length],a=rand()*PI*2,v=1.2+rand()*4;
      m.mesh.visible=true;m.mesh.position.copy(pos);m.mesh.position.y+=.72;
      m.mesh.rotation.y=a;m.dx=v*cos(a);m.dz=v*sin(a);m.dy=rand()*6;
      m.time=.32+rand()*.25;
    }
  }
  function pulse(pos,color,radius){
    const w=ripples[wNext++%ripples.length];
    w.ring.position.copy(pos);w.ring.position.y+=.17;
    w.ring.visible=true;w.ring.material.color.set(color);
    w.time=.43;w.radius=radius;
  }
  function particles(dt){
    for(const m of motes)if(m.time>0){
      m.time-=dt;m.dy-=12*dt;
      m.mesh.position.x+=m.dx*dt;m.mesh.position.y+=m.dy*dt;m.mesh.position.z+=m.dz*dt;
      m.mesh.rotation.x+=dt*9;m.mesh.scale.setScalar(max(0,m.time*.37));m.mesh.visible=m.time>0;
    }
    for(const w of ripples)if(w.time>0){
      w.time-=dt;w.ring.visible=w.time>0;w.ring.material.opacity=max(0,w.time*2.2);
      w.ring.scale.setScalar(w.radius*(1-Math.pow(w.time/.43,2)));
    }
  }
  // 기본 세 주문은 처음부터, 나머지는 책·회복·보호막·마법서 문제를 풀 때마다 하나씩 배운다.
  const spells=['얼음꽃','번개사슬','별똥비','새싹샘','불새','달빛방패','회오리','별토끼'];
  const lessons=[
    '가까운 요정을 잠시 얼려요','최대 다섯 마리에 번개가 튀어요','별이 세 번 떨어져요','주변 친구와 하트 2개를 회복해요',
    '불새가 날아가며 길을 뚫어요','주변 친구와 6초간 보호받아요','3초 동안 돌며 주변을 공격해요','7초간 토끼가 함께 공격해요'
  ];
  const energyColors=[cyan,0xd5aaff,0xffba4a,0x6dff9b,0xff6837,0x80aaff,0x79fff3,0xffa8d1];
  let spell=0,known=3,cycling=true,cool=0,starTime=0;
  const manual=document.createElement('button');
  manual.id='dungeon-book';manual.setAttribute('aria-haspopup','dialog');
  manual.style.cssText='pointer-events:auto;min-height:42px;margin:-5px -10px -7px;padding:4px 10px;color:#fff7af;font-weight:800';
  manual.innerHTML='<svg aria-hidden="true"><use href="#book"/></svg><strong></strong><kbd>R</kbd>';
  manual.onclick=showBook;
  const meter=document.querySelector('#meter');
  meter.append(manual);
  g.abort.signal.addEventListener('abort',()=>manual.remove());
  function bookMeter(){
    g.meter(known/spells.length,'');
    manual.querySelector('strong').textContent=known<spells.length?'마법 배우기 '+known+'/8':'마법서 8/8';
  }
  bookMeter();
  function study(message,reward){
    const learn=known<spells.length;
    g.ask(message+(learn?' · 새 마법 '+spells[known]:' · 마법 즉시 충전'),()=>{
      cool=0;
      if(learn){
        spell=known++;
        bookMeter();
      }
      reward?.();
      if(!cheer)g.toast((learn?spells[spell]+' 획득! ':'마법 충전! ')+lessons[spell]);
    });
  }
  function showBook(){
    if(cheer||g.paused)return;
    const row=g.openPanel('나의 책마법','배운 마법 '+known+' / 8',
      '원하는 마법을 고르고 책마법(Q)을 눌러요. '+(known<spells.length?'문제를 맞히면 새 주문이 열려요.':'문제를 맞히면 기다리지 않고 쓸 수 있어요.'));
    if(!row)return;
    const list=document.createElement('div');
    list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(146px,100%),1fr));gap:7px;margin-top:14px';
    // 작은 화면에서도 마법의 역할과 잠금 여부를 색 이외의 문구로 구별한다.
    spells.forEach((name,i)=>{
      const card=document.createElement('button'),title=document.createElement('strong'),description=document.createElement('small');
      const active=i===spell,locked=i>=known;
      card.type='button';card.disabled=locked;
      card.setAttribute('aria-pressed',String(active));
      card.style.cssText='display:grid;justify-items:start;justify-content:stretch;text-align:left;gap:4px;border-radius:13px;padding:9px;line-height:1.3;border:1.5px solid #d8e6e6;background:white;min-height:60px';
      title.textContent=(active?'✓ ':'')+name;
      description.textContent=lessons[i];
      if(active){card.style.background='#ddf8e8';card.style.borderColor='#148575'}
      if(locked){
        title.textContent=name+(i===known?' · 다음':' · 잠김');
        card.style.background='#eef2f1';card.style.color='#52616a';
      }
      card.append(title,description);
      card.onclick=()=>{
        cycling=false;spell=i;
        g.closePanel();g.toast(name+' 선택 · '+lessons[i]);
      };
      list.append(card);
    });
    row.before(list);
    row.style.flexWrap='wrap';
    const done=document.createElement('button'),auto=document.createElement('button'),quiz=document.createElement('button');
    done.textContent='닫기';done.onclick=()=>g.closePanel();
    auto.textContent=cycling?'✓ 순서대로':'순서대로';
    auto.onclick=()=>{cycling=true;g.closePanel();g.toast('배운 마법을 차례로 써요')};
    quiz.className='primary';quiz.style.flexBasis='100%';
    quiz.textContent=known<spells.length?'퀴즈로 '+spells[known]+' 배우기':'퀴즈로 마법 충전';
    quiz.onclick=()=>{g.closePanel();study('정답을 맞혀 책마법을 강화해요')};
    row.append(auto,done,quiz);row.style.marginTop='14px';
    done.focus({preventScroll:true});
  }
  const stormAt=new THREE.Vector3(),shockMarks=[];
  const freeze=Array.from({length:6},()=>{
    const petal=group(),art=group(petal);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      const pet=group(art,cos(a)*.83,0,sin(a)*.83);
      pet.rotation.y=-a;
      const petal=group(pet);petal.rotation.z=-.63;
      b(petal,0x34dcff,0,.58,0,.39,1.09,.41);
      b(petal,0xdbffff,0,1.23,0,.19,.36,.19);
      b(petal,0xd8ffff,.158,.67,.19,.08,.64,.06);
    }
    batch(art);
    const snow=circle(petal,0x62e8ff,1.83,.5,true);
    glow(petal,cyan,0,.74,0,3.49,2.83);
    petal.visible=false;
    return {petal,snow,time:0};
  });
  const bolts=Array.from({length:5},()=>{
    const root=group();
    const links=Array.from({length:9},()=>{
      const node=group(root);
      b(node,0x985fff,0,0,0,.18,.18,1);
      b(node,0xfffbd0,0,.059,.03,.104,.154,1);
      return node;
    });
    root.visible=false;
    return {root,links,time:0};
  });
  const starRain=group(),meteors=[];
  const impact=circle(starRain,0xffbb41,3.66,.69,true);
  circle(starRain,0xff774d,3.61,.17);
  starRain.visible=false;
  for(let i=0;i<9;i++){
    const star=group(starRain),art=group(star);
    b(art,G,0,0,0,.52,.52,.53).rotation.z=.78;
    b(art,ivory,0,0,0,.22,1.14,.25);
    b(art,ivory,0,0,0,1.14,.22,.25);
    b(art,0xff7533,0,1.51,0,.23,2.33,.23);
    b(art,0xffce86,0,1.03,.16,.13,1.78,.13);
    batch(art);art.rotation.z=-.42;
    glow(star,G,0,0,.31,2.7);
    const r=i%3===0 ? .24 : i%3===1 ? 1.46 : 2.46;
    meteors.push({star,x:r*cos(i*2.4),z:r*sin(i*2.4),delay:i*.11});
  }
  function frost(foes){
    const visible=foes.filter(m=>dist(m.node.position)<6.5&&clearLine(pos,m.node.position));
    for(let i=0;i<max(visible.length,1);i++){
      const m=visible[i],flower=freeze[i];
      flower.time=m?.boss?1.12:2.62;
      flower.petal.position.copy(m?m.node.position:pos);
      flower.petal.visible=true;flower.petal.scale.setScalar(.1);
      if(m){
        m.ice=flower.time;m.charge=0;m.next=1.4;
        strike(m,damage()+1);
      }
    }
    pulse(pos,cyan,6.5);g.sfx('magic');
    g.toast(visible.length?'얼음꽃 · 잠시 얼렸어요!':'얼음꽃 · 가까이서 쓰면 얼어요');
  }
  function arc(index,a,z){
    const bolt=bolts[index],p=a.clone(),q=new THREE.Vector3();
    bolt.root.visible=true;bolt.time=.51;
    bolt.links.forEach((node,i)=>{
      q.lerpVectors(a,z,(i+1)/bolt.links.length);
      if(i!==bolt.links.length-1){q.x+=rand()-.5;q.y+=1.3*(rand()-.5);q.z+=rand()-.5;}
      node.position.lerpVectors(p,q,.5);node.lookAt(q);
      node.scale.z=p.distanceTo(q)+.06;
      p.copy(q);
    });
  }
  function lightning(foes){
    let source=pos,link=0;
    const targets=foes.slice(),rainbow=0xc87aff;
    while(targets.length&&link<bolts.length){
      targets.sort((a,b)=>distance(source,a.node.position)-distance(source,b.node.position));
      const j=targets.findIndex(m=>distance(source,m.node.position)<(link?7.1:8.4)&&clearLine(source,m.node.position));
      if(j<0)break;
      const m=targets.splice(j,1)[0],spot=m.node.position;
      const from=source.clone(),to=spot.clone();
      from.y+=1.46;to.y+=m.s;
      arc(link++,from,to);source=spot;
      pulse(spot,rainbow,2.08);
      strike(m,2*damage()+1);
    }
    if(!link){
      const from=pos.clone(),to=pos.clone();
      from.y+=10;to.y+=1;arc(0,from,to);pulse(pos,rainbow,2.1);
    }
    g.sfx('boost');
    g.toast(link?'번개사슬 · '+link+'명에게 번쩍!':'번개사슬 · 가까운 요정을 찾아요');
  }
  function rain(foes){
    const target=foes.filter(m=>dist(m.node.position)<8.8&&clearLine(pos,m.node.position))
      .sort((a,b)=>dist(a.node.position)-dist(b.node.position))[0];
    stormAt.copy(target?target.node.position:pos);
    starRain.position.copy(stormAt);starRain.visible=true;starTime=1.69;
    shockMarks.splice(0,shockMarks.length,.38,.72,1.04);
    g.toast('별똥비 · 별이 세 번 쏟아져요');
    g.sfx('magic');
  }
  // 배운 주문의 소품은 한 번만 만들고 다음 시전에 다시 쓴다.
  let blossom=0,ward=0,wind=0,bunny=0,windTick=0,bunnyTick=0,flight=0;
  const spring=group(),shieldBall=group(hero),swirl=group(hero),bird=group(),rabbit=group();
  const birdPath=new THREE.Vector3(),pierced=new Set();
  const springRing=circle(spring,0x64ff92,5,.74,true);
  for(let i=0;i<8;i++){
    const a=i*PI/4,bud=group(spring,1.72*cos(a),0,1.72*sin(a));
    b(bud,0x42e390,0,.64,0,.24,.94,.18);
    b(bud,0x42e390,0,.64,0,.94,.24,.18);
    b(bud,ivory,0,.64,.09,.17,.73,.12);
    b(bud,ivory,0,.64,.09,.73,.17,.12);
    for(const side of sides)b(bud,0xc8ff56,side*.29,.17,0,.49,.19,.31).rotation.z=side*.52;
    batch(bud);
  }
  const wardMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1.42,1),
    new THREE.MeshBasicMaterial({transparent:true,opacity:.24,color:0x84baff,depthWrite:false}));
  wardMesh.position.y=1.17;shieldBall.add(wardMesh);
  const wardRing=circle(shieldBall,0xe4faff,1.36,.86,true);wardRing.position.y=1;
  const runes=group(shieldBall);
  for(let i=0;i<10;i++){
    const a=i*PI/5;
    b(runes,i%2?0xabcfff:ivory,1.43*sin(a),1,1.43*cos(a),.27,.27,.24).rotation.z=PI*.25;
  }
  batch(runes);
  const spiral=group(swirl);
  for(let i=0;i<42;i++){
    const a=i*.33,r=.95+i*.046;
    b(spiral,i%4?cyan:ivory,r*sin(a),.16+i*.052,r*cos(a),.41+i*.006,.12,.14).rotation.y=a;
  }
  batch(spiral);
  const birdBody=group(bird);
  b(birdBody,0xff5727,0,.12,0,.64,.57,1.5);
  b(birdBody,G,0,.35,.61,.62,.56,.63);
  b(birdBody,ivory,0,.28,1.03,.37,.19,.31);
  b(birdBody,G,0,.09,-.94,.39,.19,1.33);
  for(const s of sides)b(birdBody,night,.31*s,.39,.72,.086,.16,.16);
  batch(birdBody);glow(bird,0xff8945,0,.26,-.12,4.55);
  const flaps=sides.map(side=>{
    const wing=group(bird,side*.26,.16,0);
    for(let j=0;j<4;j++)b(wing,[0xff913a,0xfd512e,G,ivory][j],side*(.23+j*.4),j*.094,-.12-j*.163,.45,.19,1.3-.17*j);
    batch(wing);return wing;
  });
  const pet=group(rabbit);
  b(pet,ivory,0,.04,0,.76,.62,.58);
  b(pet,0xff83ab,0,-.05,.32,.12,.094,.08);
  b(pet,0xcb5d9d,0,-.29,0,.67,.12,.6);
  for(const s of sides){
    b(pet,ivory,s*.217,.51,0,.21,.53,.19).rotation.z=-s*.17;
    b(pet,0xff85b5,s*.217,.51,.11,.12,.41,.05).rotation.z=-s*.17;
    b(pet,night,s*.2,.031,.315,.074,.13,.058);
    b(pet,G,s*.49,.014,0,.32,.32,.13).rotation.z=PI*.25;
  }
  batch(pet);glow(rabbit,0xff80d0,0,.12,0,2.24);
  for(const effect of [spring,shieldBall,swirl,bird,rabbit])effect.visible=false;
  function garden(){
    aid(3,pos);
    g.sfx('coin');g.toast('새싹샘 · 곁에 있는 친구와 하트 2개 회복!');
  }
  function moonWard(){
    aid(5,pos);
    g.sfx('magic');g.toast('달빛방패 · 함께 6초 동안 안전해요');
  }
  function aid(kind,center){
    if(kind===3){
      hearts=min(5,hearts+2);
      spring.position.copy(center);blossom=1.42;
    }else ward=6;
    pulse(center,energyColors[kind],5);
  }
  function nearest(foes,origin,limit){
    let chosen=null;
    for(const foe of foes){
      const spot=foe.node.position,d=distance(origin,spot);
      if(d<limit&&clearLine(origin,spot)){chosen=foe;limit=d}
    }
    return chosen;
  }
  function firebird(foes){
    const goal=nearest(foes,pos,11)?.node.position;
    bird.position.copy(pos);
    birdPath.set(goal?goal.x-pos.x:vx,0,goal?goal.z-pos.z:vz).normalize();
    bird.rotation.y=Math.atan2(birdPath.x,birdPath.z);
    flight=.72;bird.visible=true;pierced.clear();
    g.sfx('dash');g.toast('불새 · 한 줄로 선 요정들을 관통해요');
  }
  function whirlwind(){
    wind=3;windTick=0;g.sfx('boost');g.toast('회오리 · 달리면서 주위를 휩쓸어요');
  }
  function summon(){
    bunny=7;bunnyTick=0;g.sfx('magic');g.toast('별토끼 · 7초간 가까운 요정을 맞혀요');
  }
  function learnedEffects(dt,t){
    if(cheer)return;
    if(blossom>0){
      blossom-=dt;spring.visible=blossom>0;spring.position.y=(1.42-blossom)*1.65;
      springRing.material.opacity=.5*blossom;
      spring.scale.setScalar(min(1,max(0,blossom)*2));
    }
    if(ward>0){
      ward-=dt;shieldBall.visible=ward>0;shieldBall.rotation.y+=dt*1.8;
      wardMesh.material.opacity=.23+sin(t*(ward<1.5?21:5))*.09;
    }
    if(flight>0){
      flight-=dt;
      const p=bird.position;
      p.addScaledVector(birdPath,dt*17);p.y=1+.42*sin(flight*PI/.72);
      flaps.forEach((w,i)=>w.rotation.z=sin(24*t)*sides[i]*.66);
      if(!passable(at(p)))flight=0;
      if(flight>0)for(const foe of alive()){
        if(pierced.has(foe)||distance(p,foe.node.position)>1.63||!clearLine(p,foe.node.position))continue;
        pierced.add(foe);pulse(p,0xff803e,1.86);g.sfx('boom');
        strike(foe,damage()*3);
        if(g.paused||cheer)return;
      }
      bird.visible=flight>0;
      if(!bird.visible)burst(p,8);
    }
    if(wind>0){
      wind-=dt;windTick-=dt;
      swirl.visible=wind>0;swirl.rotation.y+=dt*6;swirl.scale.setScalar(min(1,max(0,wind)*2));
      if(windTick<=0){
        windTick+=.5;pulse(pos,0x79fff3,3.8);
        for(const foe of alive())if(dist(foe.node.position)<3.8&&clearLine(pos,foe.node.position)){
          strike(foe,max(1,damage()-1));
          if(g.paused||cheer)return;
        }
      }
    }
    if(bunny>0){
      bunny-=dt;bunnyTick-=dt;rabbit.visible=bunny>0;
      rabbit.position.set(pos.x+cos(t*2.4)*1.26,1.66+.24*sin(7*t)+pos.y,pos.z+sin(t*2.4)*1.26);
      if(bunnyTick<=0){
        const foe=nearest(alive(),pos,6.2);
        bunnyTick=foe?1.3:.16;
        if(foe){
          const spot=foe.node.position.clone();spot.y+=foe.s;
          arc(bolts.length-1,rabbit.position,spot);pulse(spot,0xff93d9,1.8);
          g.sfx('pop');strike(foe,damage());
        }
      }
    }
  }
  function castBook(foes){
    if(cool>0||at(pos).i!==level)return;
    const index=spell;
    if(!foes.length&&index!==3&&index!==5)return;
    announce(index);
    [frost,lightning,rain,garden,firebird,moonWard,whirlwind,summon][index](foes);
    casts++;
    if(cycling)spell=(index+1)%known;
    // A reading streak lets the player use their next school of magic sooner.
    cool=3.72-min(4,g.streak||0)*.33;
  }
  function effects(dt,t){
    for(const flower of freeze)if(flower.time>0){
      flower.time-=dt;
      const {petal,snow}=flower;
      petal.visible=flower.time>0;
      petal.scale.setScalar(min(1,petal.scale.x+dt*5,max(.01,flower.time*5)));
      petal.rotation.y+=dt*.72;snow.material.opacity=.61+.31*sin(t*11);
    }
    for(const arc of bolts)if(arc.time>0){
      arc.time-=dt;
      arc.root.visible=arc.time>0;
      for(const link of arc.links)link.scale.x=link.scale.y=max(.035,arc.time*(2.3+sin(t*54)));
    }
    learnedEffects(dt,t);
    if(starTime<=0||g.paused||cheer)return;
    starTime-=dt;starRain.visible=starTime>0;
    const elapsed=1.69-starTime;
    impact.material.opacity=.56+.28*cos(13*t);
    for(const {star,x,z,delay} of meteors){
      const age=elapsed-delay;
      star.visible=age>=0&&age<.46;
      if(star.visible)star.position.set(x+(.46-age)*8,(.46-age)*18,z);
    }
    if(shockMarks.length&&elapsed>=shockMarks[0]){
      shockMarks.shift();g.sfx('boom');burst(stormAt,10);pulse(stormAt,G,3.66);
      for(const m of critters){
        if(!m.life||m.i!==level||distance(m.node.position,stormAt)>3.66||!clearLine(m.node.position,stormAt))continue;
        strike(m,damage()+1);
        if(g.paused||cheer>0)break;
      }
    }
  }
  const pos=hero.position,owlGoal=new THREE.Vector3();
  const victorySpot=new THREE.Vector3(3.18*cell,0,-11.52*cell);
  pos.set(spawn[0].x,0,spawn[0].z);
  const xpNames=['물빛','숲빛','불빛'];
  let hearts=5,level=0,nBooks=0,fall=0,alt=0,safe=1,pace=0,cast=0,flash=0;
  let dash=0,recharge=0,vx=0,vz=-1,cheer=0,shield=false;
  let num=0,awake=false,lastTip='',lastStat='',casts=0;
  const dist=o=>distance(pos,o);
  const alive=()=>critters.filter(m=>m.i===level&&m.life>0);
  const damage=()=>nBooks+1;
  const reach=()=>3.75+nBooks*.42;
  const ray=new THREE.Raycaster(),target=new THREE.Vector3();
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const destination=circle(scene,ivory,.37,.87,true);
  destination.visible=false;
  // 전투는 같은 방의 친구와 함께, 문 열기·수호자 보호막 퀴즈는 각자 푼다.
  // 같은 패킷이 여러 번 도착해도 좌석마다 증가한 타격량만 합산한다.
  const party=g.party,team=new Map(),formation=layouts.map((_,i)=>critters.filter(m=>m.i===i));
  const short=n=>Math.round(n*100)/100;
  let leader=null,magicAt=-10,waveAt=-10,magic=-1,mx=0,mz=0;
  function announce(kind){
    if(!party)return;
    if(kind===-1){waveAt=party.clock();return}
    magic=kind;magicAt=party.clock();mx=pos.x;mz=pos.z;
  }
  function snapshot(now,t){
    const pose={x:short(pos.x),z:short(pos.z),y:short(pos.y+alt),yaw:short(fox.rotation.y),
      zone:level,books:nBooks,learned:known,spell,seal:+shield,hearts,
      beat:short(now),t:short(t),magic,magicAt:short(magicAt),waveAt:short(waveAt),mx:short(mx),mz:short(mz)};
    // 하위 두 자리는 파티 전체 피해, 상위 자리는 이번 좌석이 보탠 피해다.
    for(const m of critters)pose['h'+m.id]=m.personal*100+m.total-m.life;
    formation[level].forEach((m,j)=>{
      pose['x'+j]=short(m.node.position.x);pose['z'+j]=short(m.node.position.z);
      pose['c'+j]=m.turn*10+short(max(0,m.charge));
    });
    return pose;
  }
  function restore(){
    const saved=party.own;
    if(!saved){
      // 출발 통로 폭 안에서 첫 줄과 앞뒤 줄에 간격을 두고 선다.
      const slot=party.id%11,row=Math.floor(party.id/11)%3;
      pos.x+=(slot%2?1:-1)*Math.ceil(slot/2)*2+[0,.65,-.65][row];
      pos.z+=[0,-1.15,1.15][row];
      return;
    }
    const solved=party.solved||0;
    // 세 문항짜리 수업도 이후의 추가 연습으로 끝까지 오를 수 있다.
    nBooks=open=clamp(Math.floor(saved.books||0),0,min(3,solved));
    level=clamp(Math.floor(saved.zone||0),0,nBooks);
    known=clamp(Math.floor(saved.learned||3),3,solved>=3?8:3+solved);
    spell=clamp(Math.floor(saved.spell||0),0,known-1);
    hearts=clamp(Math.floor(saved.hearts||5),1,5);
    shield=level===3&&saved.seal===1;
    for(let i=0;i<nBooks;i++){
      tomes[i].visible=lanterns[i].visible=gates[i].visible=false;gates[i].position.y=-3.4;
    }
    for(const m of critters){
      const v=saved['h'+m.id]||0;
      m.personal=clamp(Math.floor(v/100),0,m.total);
      m.observed=clamp(Math.floor(v%100),0,m.total);
      if(m.i<nBooks){m.life=0;m.node.visible=false;num++}
    }
    pos.set(spawn[level].x,0,spawn[level].z);
    if(abs(saved.x)<90&&abs(saved.z)<90&&at(saved)?.i===level&&fits(saved.x,saved.z,.41)){
      pos.set(saved.x,height(at(saved)),saved.z);
    }
    bookMeter();
  }
  // 한 반이 모여도 몸과 바닥 표시는 각각 한 번씩만 그린다.
  const crowdMatrix=new THREE.Matrix4(),template=body.children[0];
  let crowd,rings;
  if(party){
    restore();
    crowd=new THREE.InstancedMesh(template.geometry,template.material,60*(template.count+8));
    rings=new THREE.InstancedMesh(rim,new THREE.MeshBasicMaterial({transparent:true,opacity:.68,depthWrite:false}),60);
    for(const mesh of [crowd,rings]){
      mesh.setColorAt(0,new THREE.Color(0xffffff));
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(mesh);
    }
  }
  function partner(p){
    // 몸통과 얼굴은 한 번에 그리고 팔다리는 대각선으로 묶어 반대 위상으로 걷는다.
    const root=group(),model=group(root);
    const skin=[0xef9265,0xd2734a,0xb98afe,0xffbd57,0xd390a3,0x60e3d5][p.id%6];
    const shirt=[0x36dfc3,0xffcb5c,0x89ff78,0xf06f99,0x7cdbff,0xed92fc][p.id%6];
    const blocks=[];
    for(let j=0;j<template.count;j++){
      const matrix=new THREE.Matrix4(),color=new THREE.Color();
      template.getMatrixAt(j,matrix);template.getColorAt(j,color);
      if(color.getHex()===fur)color.setHex(skin);
      else if(color.getHex()===scarf)color.setHex(shirt);
      blocks.push({bone:model,matrix,color});
    }
    const gait=sides.map(s=>{
      const bone=group(model,0,.76,0);
      const part=(c,x,y,z,w,h,d)=>blocks.push({bone,
        matrix:new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new THREE.Color(c)});
      part(skin,.44*s,-.07,0,.23,.56,.28);
      part(cream,.44*s,-.34,0,.25,.16,.3);
      part(skin,-s*.19,-.39,0,.29,.41,.28);
      part(night,-s*.19,-.62,.06,.31,.19,.4);
      return bone;
    });
    const ring=group(root,0,.05,0);ring.rotation.x=-PI/2;ring.scale.setScalar(.62);
    const label=g.nameTag(root,p.nickname,2.84,clamp(p.nickname.length*.48,2.12,3.3));
    model.scale.setScalar(.86);root.position.set(p.x,p.y,p.z);
    root.name='dungeon-friend';
    return {root,model,gait,label,blocks,ring,tint:new THREE.Color(shirt),personal:new Uint8Array(critters.length),wave:-1,fx:-1,stride:0};
  }
  const aim=new THREE.Vector3();
  function renderPartner(mate,p,dt,now,labels){
    const {root,model,gait,label}=mate;
    const spot=root.position;
    aim.set(p.x,clamp(p.y||0,0,3),p.z);
    const d=distance(spot,aim);
    spot.lerp(aim,d>5?1:1-Math.exp(-13*dt));
    const range=dist(spot);
    root.visible=range<19&&range>.66;
    if(!root.visible)return;
    const delta=(p.yaw||0)-model.rotation.y;
    model.rotation.y+=Math.atan2(sin(delta),cos(delta))*min(1,dt*14);
    if(d>.04)mate.stride+=dt*13;
    const step=sin(mate.stride)*min(1,d*5);
    gait.forEach((limb,i)=>limb.rotation.x=sides[i]*step*.65);
    model.position.y=abs(step)*.081;
    root.updateMatrixWorld(true);
    for(const part of mate.blocks){
      crowd.setMatrixAt(crowd.count,crowdMatrix.multiplyMatrices(part.bone.matrixWorld,part.matrix));
      crowd.setColorAt(crowd.count++,part.color);
    }
    rings.setMatrixAt(rings.count,mate.ring.matrixWorld);rings.setColorAt(rings.count++,mate.tint);
    // 머리 위 이름표가 내 캐릭터나 같은 줄의 다른 이름표를 덮지 않게 한다.
    const overlaps=abs(pos.x-spot.x)<1.38&&spot.z>pos.z+.25&&spot.z<pos.z+3.4;
    label.visible=!overlaps&&range<13&&labels.length<8&&!labels.some(q=>abs(q.x-spot.x)<2.8&&abs(q.z-spot.z)<1.42);
    if(label.visible)labels.push(spot);
    if(p.waveAt>mate.wave&&now-p.waveAt<1.2){
      pulse(spot,0xa2daff,3.7);mate.wave=p.waveAt;
    }
  }
  function allySpell(mate,p,now){
    if(!(p.magicAt>mate.fx&&now-p.magicAt<1.6&&p.magicAt<=now+1))return;
    mate.fx=p.magicAt;
    const kind=p.magic;
    if(!Number.isInteger(kind)||!energyColors[kind]||abs(p.mx)>90||abs(p.mz)>90)return;
    const center=aim.set(p.mx,0,p.mz);
    if(at(center)?.i!==level)return;
    pulse(center,energyColors[kind],4.8);burst(center,7);
    if((kind===3||kind===5)&&dist(center)<=5&&clearLine(pos,center)){
      aid(kind,center);g.toast(p.nickname+'의 '+spells[kind]+' 효과를 함께 받았어요!');
    }
    if(kind===0)for(const m of alive()){
      if(distance(center,m.node.position)>6.5||!clearLine(center,m.node.position))continue;
      m.ice=m.boss?1.12:2.62;m.charge=0;m.next=1.4;
    }
  }
  function syncParty(dt,t){
    const now=party.clock(),peers=party(snapshot(now,t)),labels=[];
    for(const mate of team.values())mate.root.visible=mate.present=false;
    leader=null;crowd.count=rings.count=0;
    for(const p of peers){
      if(abs(p.x)>90||abs(p.z)>90||!at(p)||at(p).char==='#')continue;
      let mate=team.get(p.id);
      if(!mate){mate=partner(p);team.set(p.id,mate)}
      mate.present=true;mate.peer=p;
      mate.active=p.zone===level&&abs(now-p.beat)<1.35;
      if(mate.active&&p.id<party.id&&(!leader||p.id<leader.id))leader=p;
      renderPartner(mate,p,dt,now,labels);
      if(p.zone===level)allySpell(mate,p,now);
      if(p.t===mate.last)continue;
      mate.last=p.t;
      for(const m of critters){
        if(!m.life)continue;
        const v=p['h'+m.id]||0,n=clamp(Math.floor(v/100),0,m.total);
        const delta=n-mate.personal[m.id];
        if(delta>0){mate.personal[m.id]=n;m.team+=delta}
        m.observed=max(m.observed,Math.floor(v%100));
      }
    }
    for(const mesh of [crowd,rings])if(mesh.count){
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
    }
    for(const m of formation[level]){
      applyDamage(m);
      if(g.paused||cheer)break;
    }
  }
  // 구역마다 먼저 입장한 활성 좌석 한 명이 적 위치와 공격 시점을 보낸다.
  // 그 친구가 퀴즈를 풀 때는 다음 좌석에서 같은 위치를 이어받는다.
  function follow(m,dt,slot){
    if(!leader)return false;
    const x=leader['x'+slot],z=leader['z'+slot],c=leader['c'+slot],r=m.boss?1.27:.65;
    if(!Number.isFinite(c)||abs(x)>90||abs(z)>90||!fits(x,z,r,m.i))return false;
    const spot=m.node.position,k=min(1,dt*14);
    const nx=spot.x+(x-spot.x)*k,nz=spot.z+(z-spot.z)*k;
    if(fits(nx,nz,r,m.i))spot.set(nx,0,nz);else spot.set(x,0,z);
    const turn=Math.floor(c/10);
    if(m.driver===leader.id&&turn>m.turn){
      pulse(spot,0xff6080,m.radius);g.sfx('pop');
      if(dist(spot)<m.radius&&clearLine(pos,spot))hit();
    }
    m.turn=turn;m.driver=leader.id;m.charge=clamp(c%10,0,1.16);
    return true;
  }
  function tap(x,y){
    if(cheer||g.paused)return;
    ray.setFromCamera({x,y},camera);
    plane.constant=-pos.y;
    if(!ray.ray.intersectPlane(plane,target))return;
    let tile=at(target);
    if(!passable(tile)||!fits(target.x,target.z,.43)){
      tile=floors.filter(passable).reduce((a,c)=>distance(a,target)<distance(c,target)?a:c);
      if(distance(tile,target)>2.42){destination.visible=false;return;}
      target.set(tile.x,0,tile.z);
    }
    destination.visible=true;
    destination.position.set(target.x,height(tile)+.058,target.z);
  }
  function hit(){
    if(safe>0||dash>0||alt>.44||ward>0)return;
    safe=1.35;flash=.22;hearts--;
    g.sfx('fail');burst(pos,5);
    if(!hearts){
      g.report?.('end');
      hearts=5;safe=3;pos.set(spawn[level].x,0,spawn[level].z);
      destination.visible=false;dash=0;alt=fall=0;
      study('회복 퀴즈를 풀고 하트 다섯 개로 다시 출발해요',()=>{
        pulse(pos,cyan,3);g.toast('하트 회복 · 여기까지 지운 잉크는 그대로예요');
      });
    }else g.toast('붉은 원은 점프로 피할 수 있어요');
  }
  function askBook(){
    const i=level;
    study(xpNames[i]+' 마법책을 열고 빛파동을 강화해요',()=>{
      nBooks=i+1;hearts=5;safe=1.6;tomes[i].visible=false;
      destination.visible=false;cool=0;
      g.toast('빛파동 '+damage()+'단계 · 문이 열렸어요');
      g.sfx('coin');burst(pos,25);pulse(pos,G,6);
    });
  }
  function strike(m,power){
    if(!m.life)return;
    power=min(m.life,power);
    m.personal+=power;
    m.observed=m.total-m.life+power;
    applyDamage(m);
  }
  function applyDamage(m){
    if(!m.life)return;
    const next=max(0,m.total-max(m.personal+m.team,m.observed));
    if(next>=m.life)return;
    m.hurt=.24;m.life=next;
    if(m.boss&&m.life<=m.total/2&&!shield){
      m.life=m.total/2;
      study('문제를 풀어 수호자의 보호막을 걷어 내요',()=>{
        pulse(m.node.position,cyan,7);burst(m.node.position,27);hearts=5;safe=2;
        shield=true;applyDamage(m);
      });
    }
    if(m.life===0){
      num++;burst(m.node.position);m.node.visible=false;
      if(m.boss){
        cheer=2.6;g.sfx('coin');pulse(m.node.position,G,9);
        owl.visible=true;owl.position.copy(m.node.position);
        destination.visible=false;
        g.toast('수호자의 저주가 풀렸어요!');
      }
    }
  }
  function attack(foes,fire){
    cast=.71;announce(-1);
    pulse(pos,[cyan,0xec93ff,G,0xffffff][nBooks],reach());
    burst(pos,7);
    let hits=0;
    for(const m of foes){
      if(!m.life||dist(m.node.position)>reach()+m.s*.41||!clearLine(pos,m.node.position))continue;
      hits++;strike(m,damage());
    }
    g.sfx(hits?'hit':'pop');
    if(!hits&&foes.length&&fire)g.toast('요정 가까이 가서 빛파동!');
  }
  function moving(dt,t){
    const axes=g.axes();
    if(destination.visible){
      const waypoint=nextPoint(pos,route(pos,[target]));
      if(dist(target)<.24||hypot(axes.x,axes.y)>.03||!waypoint)destination.visible=false;
      else{
        const d=max(.16,dist(waypoint));
        axes.x=(waypoint.x-pos.x)/d;
        axes.y=(pos.z-waypoint.z)/d;
      }
    }
    const active=hypot(axes.x,axes.y)>.03;
    const jump=g.press('Space'),sprint=g.press('KeyE');
    if(active||sprint||jump)awake=true;
    if(active&&!dash){vx=axes.x;vz=-axes.y;}
    if(sprint&&recharge<=0){
      const v=hypot(vx,vz)||1;vx/=v;vz/=v;
      dash=.19;recharge=1.16;g.sfx('dash');burst(pos,6);
    }
    if(jump&&!alt){fall=8;g.sfx('jump');}
    if(active||dash){
      const speed=dash?17:5.17;
      pace+=dt*speed*2.45;
      move(pos,vx*speed*dt,vz*speed*dt);
      const n=at(pos);
      if(n.i>level){
        level=n.i;safe=1.7;
        g.toast((level+1)+'번째 방 · '+layouts[level].title);
      }
      const angle=Math.atan2(vx,vz)-fox.rotation.y;
      fox.rotation.y+=Math.atan2(sin(angle),cos(angle))*min(1,dt*17);
    }
    fall-=21*dt;alt=max(0,alt+fall*dt);
    if(!alt)fall=0;
    const step=active||dash?sin(pace):0;
    fox.position.y=alt+abs(step)*.071+sin(t*3)*.022;
    fox.rotation.x=active?(dash ? .31 : .095):0;
    tail.rotation.x=.35+sin(t*5)*.18;tail.rotation.y=cos(5*t)*.26;
    for(let j=0;j<2;j++){
      legs[j].rotation.x=step*sides[j]*.85;
      arms[j].rotation.x=cast>.54?-1.57:-step*sides[j]*.77;
      arms[j].rotation.z=alt?sides[j]*1.06:0;
    }
    fox.scale.setScalar(1-.69*flash);
    dash=max(0,dash-dt);recharge=max(0,recharge-dt);safe=max(0,safe-dt);flash=max(0,flash-dt);
  }
  function ink(m,dt,t){
    const spot=m.node.position,range=dist(spot);
    m.node.visible=range<22;
    const remote=follow(m,dt,formation[level].indexOf(m));
    const free=clearLine(pos,spot),a=m.phase+t*3;
    let prey=pos,nearest=free?range:Infinity;
    if(!remote)for(const mate of team.values()){
      if(!mate.active||!mate.present)continue;
      const d=distance(mate.peer,spot);
      if(d<nearest&&clearLine(mate.peer,spot)){prey=mate.peer;nearest=d}
    }
    m.hurt=max(0,m.hurt-dt);m.ice=max(0,m.ice-dt);
    const radius=m.boss?1.27:.65;
    const minGap=m.boss?2.57:1.22;
    if(!remote&&range<minGap&&range>.01&&!m.ice){
      const k=(minGap-range)*min(1,7*dt)/range;
      move(spot,(spot.x-pos.x)*k,(spot.z-pos.z)*k,radius,m.i);
    }
    m.flash.material.opacity=m.hurt*4;
    m.fly.position.y=.27+sin(a)*.123+(m.boss ? .24 : 0);
    m.fly.rotation.z=sin(a)*.073+m.hurt*1.2;
    m.fly.rotation.y=Math.atan2(pos.x-spot.x,pos.z-spot.z)*.64;
    m.wings.forEach((wing,i)=>wing.rotation.z=sin(t*11+m.phase)*sides[i]*.55);
    m.bar.quaternion.copy(camera.quaternion);
    m.hp.scale.x=1.09*m.s*m.life/m.total;
    m.hp.position.x=(m.hp.scale.x-1.09*m.s)*.5;
    if(!remote)m.driver=party?.id;
    if(!remote&&(awake||prey!==pos)&&!m.ice){
      if(m.charge>0){
        m.charge-=dt;
        if(m.charge<=0){
          m.turn++;pulse(spot,0xff6080,m.radius);g.sfx('pop');
          if(range<m.radius&&free)hit();
          m.next=m.boss ? .9 : 2.35+rand();
        }
      }else{
        m.next-=dt;
        if(m.next<0&&nearest<m.radius+.7)m.charge=1.16;
        if(nearest>(m.boss?2.45:1.54)&&nearest<(m.boss?17:6.46)){
          const k=(m.boss?1.56:1.17)*dt/nearest;
          move(spot,(prey.x-spot.x)*k,(prey.z-spot.z)*k,radius,m.i);
        }
      }
    }
    m.area.visible=m.warning.visible=m.charge>0;
    m.warning.scale.setScalar(m.radius*(1-max(0,m.charge)/1.16));
    m.area.material.opacity=.37+sin(16*t)*.11;
  }
  // Luminous paw prints bend around corners to the nearest reachable objective.
  const prints=Array.from({length:9},()=>{
    const node=group(),art=group(node);
    b(art,0xffd23d,0,.085,0,.24,.072,.19);
    for(let i=-1;i<=1;i++)b(art,0xfff0a3,i*.128,.085,i===0 ? .236 : .17,.086,.084,.105);
    batch(art);return node;
  });
  const footprints=Array.from({length:9},()=>new THREE.Vector3());
  let guide=[],nextGuide=0;
  function guidance(foes,t){
    let tip,goals;
    const nearby=foes.find(m=>dist(m.node.position)<reach()+m.s*.41&&clearLine(pos,m.node.position));
    if(foes.length){
      goals=foes.map(m=>m.node.position);
      const warning=foes.some(m=>m.charge>0&&dist(m.node.position)<m.radius&&clearLine(pos,m.node.position));
      tip=warning?'붉은 원 밖으로 피하거나 점프해요':!awake?'금빛 발자국을 따라 요정을 찾아요':
        nearby?(casts?'빛파동을 길게 눌러요':'책마법으로 '+spells[spell]+' 사용!'):
        '발자국을 따라가 빛파동을 길게 눌러요';
    }else if(nBooks>level){
      goals=[spawn[level+1]];tip='열린 문을 지나 발자국을 따라가요';
    }else if(level<3){
      goals=[bookSites[level]];tip='반짝이는 마법책에 가까이 가세요';
      if(dist(goals[0])<1.55&&at(pos).i===level&&clearLine(pos,goals[0]))askBook();
    }
    // Replan ten times per second, never in the middle of an input callback.
    if(t>=nextGuide||!goals){
      guide=goals?route(pos,goals):[];nextGuide=t+.1;
    }
    const waypoint=nextPoint(pos,guide);
    arrow.visible=!!waypoint&&!nearby;
    if(arrow.visible){
      const a=Math.atan2(waypoint.x-pos.x,waypoint.z-pos.z);
      arrow.rotation.y=a;
      arrow.position.y+=max(0,-cos(a))*1.73;
    }
    let index=0,prev=pos,gap=.63;
    for(const next of guide){
      if(index===prints.length||nearby)break;
      const len=distance(prev,next);
      const a=Math.atan2(next.x-prev.x,next.z-prev.z);
      while(gap<len&&index<prints.length){
        const p=prints[index],out=footprints[index],u=gap/len;
        const side=(index%2?1:-1)*.144;
        out.set(prev.x*(1-u)+next.x*u+cos(a)*side,0,prev.z*(1-u)+next.z*u-sin(a)*side);
        out.y=height(at(out))+.031;
        p.position.copy(out);p.rotation.y=a;
        p.scale.setScalar(1+.25*sin(t*5-index));p.visible=true;
        index++;gap+=.8;
      }
      gap-=len;prev=next;
    }
    while(index<prints.length)prints[index++].visible=false;
    if(tip!==lastTip){lastTip=tip;g.tip(tip||'');}
    const stats=['♥ '+hearts,level<3?'책 '+nBooks+'/3 · 요정 '+foes.length:'수호자 '+(foes[0]?.life||0),spells[spell]+(cool>0?' '+Math.ceil(cool)+'초':'')];
    if(stats.join()!==lastStat){
      lastStat=stats.join();g.stats(stats);
      g.progress(level===3 ? .75+.25*(1-(foes[0] ? foes[0].life/foes[0].total : 0)) : nBooks/4);
    }
  }
  g.controls({stick:true,buttons:[['Space','점프'],['KeyE','대시'],['KeyQ','책마법'],['KeyF','빛파동']]});
  function resize(w,h){
    camera.aspect=w/h;
    camera.fov=w/h<.82?57:51;
    camera.updateProjectionMatrix();
  }
  const mists=themes.map(t=>new THREE.Color(t.mist));
  let camY=0;
  function update(dt,t){
    if(party)syncParty(dt,t);
    if(g.paused)return;
    if(!cheer&&g.press('KeyR')){showBook();return}
    arrow.position.y=.17+sin(t*5)*.13;
    jewels.forEach((star,j)=>{
      star.visible=nBooks>j;
      const phi=j*2.093+t*1.7;
      star.position.set(cos(phi)*1.17,alt+1.2+.32*sin(2*phi),sin(phi)*1.17);
      star.rotation.y=phi;
    });
    cool=max(0,cool-dt);
    charged.visible=!cool&&!cheer;
    charged.material.color.set(energyColors[spell]);
    charged.material.opacity=.54+.24*sin(4*t);
    effects(dt,t);
    if(g.paused)return;
    if(cheer>0){
      cheer-=dt;
      const smile=2.6-cheer;
      alt=0;
      owl.scale.setScalar(min(1.45,.02+smile*3));
      pos.lerp(victorySpot,min(1,dt*2.65));
      owl.position.lerp(owlGoal.set(pos.x+2.26,pos.y+.44,pos.z-.44),min(1,dt*4));
      owl.rotation.z=.19*cos(smile*5);
      fox.rotation.set(0,fox.rotation.y*(1-min(1,dt*6)),0);
      fox.position.y=.58*abs(sin(smile*5));fox.scale.setScalar(1);
      arms.forEach((arm,i)=>arm.rotation.set(0,0,sides[i]*2.1));
      if(Math.floor(smile*4)!==Math.floor((smile-dt)*4))burst(owl.position,6);
      if(cheer<=0){g.end(true,'마법책 3권 · 요정과 수호자 '+num+'명 구출');return;}
    }else{
      moving(dt,t);
      const foes=alive();
      cast=max(0,cast-dt);
      if((g.press('KeyQ')||g.down('KeyQ'))&&(nBooks===level||spell===3||spell===5)){
        awake=true;castBook(foes);
      }
      if(g.paused)return;
      const fire=g.press('KeyF');
      if((fire||g.down('KeyF'))&&!cast&&nBooks===level&&!cheer){
        awake=true;attack(foes,fire);
      }
      if(g.paused)return;
      for(let i=0;i<foes.length;i++){
        const m=foes[i];
        if(!m.life)continue;
        for(let j=0;!leader&&j<i;j++){
          const a=m.node.position,z=foes[j].node.position;
          const r=hypot(a.x-z.x,a.z-z.z);
          if(r<1.8&&r>.01){
            const k=(1.8-r)*min(.5,dt*5)/r;
            const dx=(a.x-z.x)*k,dz=(a.z-z.z)*k;
            if(!m.ice)move(a,dx,dz,.65,level);
            if(!foes[j].ice)move(z,-dx,-dz,.65,level);
          }
        }
        ink(m,dt,t);
        if(g.paused)return;
      }
      guidance(foes.filter(m=>m.life>0),t);
    }
    for(let i=0;i<4;i++){
      const plan=layouts[i];
      rooms[i].visible=hypot((plan.x+4)*cell-pos.x,(plan.z+4)*cell-pos.z)<39;
      if(i!==level)for(const other of critters)if(other.i===i)other.node.visible=false;
      if(i<3){
        if(nBooks>i){
          gates[i].position.y=max(-3.4,gates[i].position.y-5*dt);
          gates[i].visible=gates[i].position.y>-3.25;
          if(!gates[i].visible)open=max(open,i+1);
          lanterns[i].visible=false;
        }
        tomes[i].position.y=1.51+sin(3*t)*.15;
        tomes[i].rotation.y=.33*sin(1.8*t);
      }
    }
    for(const halo of ornaments)halo.rotation.z=t*.17;
    scene.fog.color.lerp(mists[at(pos).i],min(1,dt*2));
    scene.background.copy(scene.fog.color);
    particles(dt);
    specks.position.set(pos.x+.35*sin(.65*t),.41*sin(t),pos.z);
    drift.position.set(pos.x+sin(t*.7),.52*sin(1.36*t),pos.z+cos(.7*t));
    drift.rotation.y=t*.08;
    const portrait=clamp((1-camera.aspect)*1.6,0,1);
    const zoom=cheer>0?min(1,(2.6-cheer)*.68):0;
    const z=pos.z+9.08+portrait*1.76-zoom*1.37;
    const x=pos.x+1.1*zoom;
    camY+=(pos.y-camY)*min(1,dt*8);
    camera.position.set(x+flash*.55*sin(t*70),camY+12.92+portrait*3.1-zoom*8.07,z);
    camera.lookAt(x,camY+alt*.25,pos.z-1.24-zoom*1.72);
  }
  update(0,0);
  return {update,resize,tap};
};
