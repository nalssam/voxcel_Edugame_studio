window.VoxelGames = {};
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const { title: studioTitle, roundSeconds, firstGame, games: gameList } = window.VoxelStudio;
  const categories = {meaning:'낱말 뜻',word:'어휘',synonym:'비슷한 말',antonym:'반대말',native:'순우리말',spelling:'맞춤법',spacing:'띄어쓰기',idiom:'사자성어',inference:'독해와 추론'};
  const levels = [3,5,7,10], canvas=$('#field'), sheet=$('#sheet');
  let selected=firstGame || Object.keys(gameList)[0], level=3, run=null, transition=0, renderer;
  const scripts = new Map();
  function script(src) {
    if (!scripts.has(src)) scripts.set(src,new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src=src; el.onload=resolve; el.onerror=()=>{scripts.delete(src);reject(Error(src))};
      document.head.append(el);
    }));
    return scripts.get(src);
  }
  async function questions(src) {
    const r=await fetch(src);
    if(!r.ok) throw Error(src);
    return r.json();
  }
  function shuffle(items){
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  // Deal one of each major skill in a round. Refill only after the
  // whole grade band has appeared. This also works for shorter games.
  function deck(items,grade){
    const max=levels[levels.indexOf(grade)+1]||13;
    const pool=items.filter(q=>q.grade>=grade&&q.grade<max);
    if(!pool.length)throw Error('quiz');
    const themes=['idiom','inference','spelling','spacing','vocabulary'];
    const category=q=>themes.includes(q.type)?q.type:'vocabulary';
    let bag=[],round=[],last;
    return ()=>{
      if(!bag.length)bag=shuffle(pool.slice());
      if(!round.length){
        const remaining=new Set(bag.map(category));
        round=shuffle(themes.filter(t=>remaining.has(t)));
        if(round.length>1&&round[0]===last)round.push(round.shift());
      }
      last=round.shift();
      return bag.splice(bag.findIndex(q=>category(q)===last),1)[0];
    };
  }

  const wake=()=>window.VoxelSound?.wake();
  const sfx=id=>window.VoxelSound?.sfx(id);
  function feedback(g,first){
    g.streak=first?g.streak+1:0;
    g.solved++;
    if(first)g.perfect++;
    const el=$('#combo');
    if(!first){el.hidden=true;return;}
    const word=g.streak>=3?'PERFECT!':'GREAT!';
    el.textContent=word+(g.streak>1?'  '+g.streak+'연속':'');
    el.hidden=false;
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:0,transform:'translate(-50%,20px) scale(.6)'},{opacity:1,transform:'translate(-50%,0) scale(1.1)',offset:.22},
      {opacity:1,transform:'translate(-50%,0)',offset:.74},{opacity:0,transform:'translate(-50%,-22px)'}],
      {duration:1250,fill:'forwards'});
  }
  const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  function choose(id){
    selected=id;
    const { name, title, description, cover } = gameList[id];
    $('#poster .tag').textContent=name;
    $('#poster h2').textContent=title;$('#poster p').textContent=description;
    $('.cover').src=cover;
    $('#launch').setAttribute('aria-label',name+' 바로 시작');
    for(const b of $('#games').children)b.setAttribute('aria-pressed',String(b.dataset.game===id));
  }
  function button(text,fn,cls=''){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.className=cls;b.onclick=fn;
    return b;
  }
  function menu(){
    for(const [id,{ name, cover }] of Object.entries(gameList)){
      const b=button(name,()=>{sfx('pop');choose(id)});
      b.dataset.game=id;
      const img=new Image();img.alt=''; img.src=cover;b.prepend(img);
      $('#games').append(b);
    }
    $('#level').onchange=e=>{level=+e.target.value};
    $('#launch').onclick=()=>{
      wake();sfx('coin');
      history.pushState({fromLobby:true},'','?game='+selected+'&level='+level);
      route();
    };
  }
  function leave(){
    if(history.state?.fromLobby)history.back();
    else{history.replaceState({}, '', location.pathname);route();}
  }
  function route(){
    const p=new URLSearchParams(location.search);
    const id=p.get('game');
    const grade=+p.get('level');
    if(Number.isInteger(grade)&&grade>=3&&grade<=12)level=levels.filter(lo=>lo<=grade).pop();
    if(Object.hasOwn(gameList,id)){selected=id;startGame(id);return;}
    transition++;dispose();
    if(!$('#games').children.length)menu();
    $('#level').value=String(level);choose(selected);
    document.title=studioTitle;
    $('#wait').hidden=true;$('#lobby').hidden=false;
    window.scrollTo(0,0);
  }

  // The track, scenery and props can share one draw per batch of colored cubes.
  function geometry(g){
    const cube=new THREE.BoxGeometry(),mats=new Map();
    g.box=(parent,color,x,y,z,w,h,d)=>{
      if(!mats.has(color))mats.set(color,new THREE.MeshLambertMaterial({color}));
      const mesh=new THREE.Mesh(cube,mats.get(color));
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
    };
    g.batch=group=>{
      group.updateWorldMatrix(true,true);
      const inv=group.matrixWorld.clone().invert(), meshes=[];
      group.traverse(o=>{if(o.isMesh)meshes.push(o)});
      if(!meshes.length)return;
      const packed=new THREE.InstancedMesh(cube,new THREE.MeshLambertMaterial(),meshes.length);
      const local=new THREE.Matrix4();
      meshes.forEach((o,i)=>{
        packed.setMatrixAt(i,local.multiplyMatrices(inv,o.matrixWorld));
        packed.setColorAt(i,o.material.color);
      });
      packed.computeBoundingSphere();
      group.clear();group.add(packed);return packed;
    };
    // 이름표는 한 플레이어당 한 번만 그린다. 제거된 캐릭터의 텍스처도 종료 시 정리한다.
    const labels=new Set();
    g.nameTag=(parent,nickname,height,width=2.8)=>{
      const tag=document.createElement('canvas'),ctx=tag.getContext('2d');
      const text=String(nickname).slice(0,12),font='bold 34px "Pretendard Variable",sans-serif';
      ctx.font=font;
      tag.width=Math.min(480,Math.max(132,Math.ceil(ctx.measureText(text).width)+42));tag.height=58;
      ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(2,2,tag.width-4,54,24);else ctx.rect(2,2,tag.width-4,54);
      ctx.fillStyle='rgba(12,48,55,.93)';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#a9f9cc';ctx.stroke();
      ctx.fillStyle='#fff';ctx.fillText(text,tag.width/2,31,tag.width-24);
      const map=new THREE.CanvasTexture(tag);map.colorSpace=THREE.SRGBColorSpace;
      const mat=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false});
      const sprite=new THREE.Sprite(mat);
      sprite.position.y=height;sprite.scale.set(width,width*tag.height/tag.width,1);
      sprite.name='friend-label';sprite.userData.nickname=text;parent.add(sprite);
      labels.add(map);labels.add(mat);return sprite;
    };
    g.free=()=>{
      const resources=new Set([cube,...mats.values(),...labels,g.scene.background,g.scene.environment]);
      g.scene.traverse(o=>{
        if(o.isInstancedMesh)resources.add(o);
        if(o.geometry)resources.add(o.geometry);
        if(o.material)for(const m of [].concat(o.material)){
          resources.add(m);
          for(const v of Object.values(m))if(v?.isTexture)resources.add(v);
        }
      });
      for(const r of resources)r?.dispose?.();
    };
  }
  function dispose(){
    sheet.close();
    const g=run;run=null;
    sheet.replaceChildren();
    $('#combo').hidden=true;$('#meter').hidden=true;
    if(g){
      window.VoxelSound?.stop();
      cancelAnimationFrame(g.frame);clearTimeout(g.noteTimer);
      g.abort.abort();g.game?.dispose?.();g.free();
      renderer.renderLists.dispose();
    }
    $('#time b').textContent=duration(roundSeconds);
    $('#stage').hidden=true;$('#toast').hidden=true;$('#buttons').replaceChildren();
    $('#stats div').replaceChildren();$('#stats i').style.width='0%';
    $('#tip').textContent='';$('#stick').hidden=true;
    document.body.classList.remove('playing');
  }
  function modal(title,kicker,copy){
    const h=document.createElement('h2'),label=document.createElement('strong'),p=document.createElement('p');
    h.id='headline';h.textContent=title;label.className='kicker';label.textContent=kicker;p.textContent=copy;
    const row=document.createElement('div');row.className='actions';
    sheet.replaceChildren(label,h,p,row);sheet.className='';
    sheet.showModal();
    sheet.scrollTop=0;
    return row;
  }
  function hold(g,mode){
    window.VoxelSound?.pause(true);
    g.paused=true;g.mode=mode;g.clear();
  }
  function resume(g){
    if(run!==g)return;
    sheet.close();g.clear();g.last=performance.now();
    window.VoxelSound?.pause(false);
    g.paused=false;g.mode='';canvas.focus({preventScroll:true});
  }
  function pause(exiting=false){
    const g=run;
    if(!g||g.paused)return;
    hold(g,'pause');
    const row=modal(exiting?'게임 목록으로 돌아갈까요?':'잠깐 쉬어 가요',gameList[g.id].name,
      exiting?'지금 판을 종료하면 목록으로 돌아가요.':gameList[g.id].help);
    if(!exiting&&!$('#stick').hidden){
      const how=document.createElement('p');
      how.className='movement';how.textContent='이동은 조이스틱, 방향키 또는 W A S D 키를 사용해요.';
      row.before(how);
    }
    row.append(button('목록으로',leave),button('이어 하기',()=>resume(g),'primary'));
    row.lastChild.focus();
  }
  function finish(g,won,summary,timeout=false){
    if(run!==g||g.mode==='end')return;
    hold(g,'end');sheet.close();sfx(won?'win':'fail');
    const row=modal(timeout?'오늘의 도전을 마쳤어요':won?'도전 성공!':'다시 도전해 볼까요?',gameList[g.id].name,summary);
    const stats=document.createElement('div');stats.className='results';
    for(const [l,v] of [['해결한 문제',g.solved+'개'],['한 번에 정답',g.perfect+'개'],['다시 푼 문제',(g.solved-g.perfect)+'개']]){
      const a=document.createElement('div'),b=document.createElement('b');b.textContent=v;a.append(l,b);stats.append(a);
    }
    row.before(stats);
    if(g.review.length){
      const review=document.createElement('details'),label=document.createElement('summary');
      label.textContent='다시 푼 문제와 해설 보기';review.append(label);
      for(const q of g.review){
        const prompt=document.createElement('p'),answer=document.createElement('b');
        answer.textContent='정답 · '+q.choices[q.answer];
        prompt.append(q.prompt,answer,q.explanation);review.append(prompt);
      }
      row.before(review);
    }
    row.append(button('다른 게임',leave),button('한 번 더',()=>startGame(g.id),'primary'));
    row.firstChild.focus();
  }
  function quiz(g,reward,onCorrect){
    if(g.paused||run!==g)return false;
    hold(g,'quiz');
    const q = g.next();
    const choices = shuffle(q.choices.map((_, i) => i));
    const heading = (categories[q.type] || '퀴즈') + ' · ' + (g.solved + 1) + '번째 문제';
    const row=modal(q.prompt,heading,reward);
    sheet.className='question';
    const grid=document.createElement('div'),message=document.createElement('div');
    grid.className='choices';message.className='meaning';message.role='status';
    row.before(grid,message);
    const friend=new Image();
    friend.alt='';friend.src=gameList[g.id].companion;
    friend.width=40;friend.height=40;friend.className='companion';
    sheet.prepend(friend);
    let missed=false,done=false;
    const confirm=button('여기서 마치기',()=>finish(g,false,'여기까지 도전한 기록이에요.'),'exit');
    confirm.hidden=true;
    const exit=button('게임 끝내기',()=>{
      confirm.hidden=!confirm.hidden;
      exit.textContent=confirm.hidden?'게임 끝내기':'계속 풀기';
    },'exit');
    row.append(exit,confirm);
    choices.forEach((index,n)=>{
      const b=button(q.choices[index],()=>{
        if(done||b.disabled||run!==g)return;
        if(index!==q.answer){
          g.streak=0;missed=true;b.disabled=true;b.classList.add('wrong');sfx('fail');
          message.textContent='아쉬워요. 다른 보기를 골라 보세요.';return;
        }
        done=true;if(missed)g.review.push(q);
        b.classList.add('correct');sfx('coin');
        for(const a of grid.children)a.disabled=true;
        message.textContent='정답이에요! '+(q.explanation||'');
        const next=button('계속하기',()=>{
          if(run!==g||g.mode!=='quiz')return;
          resume(g);feedback(g,!missed);onCorrect?.();
        },'primary');
        row.replaceChildren(next);next.focus({preventScroll:true});
        next.scrollIntoView({block:'nearest'});
      });
      const num=document.createElement('span');num.textContent=n+1;b.prepend(num);grid.append(b);
    });
    grid.querySelector('button:enabled')?.focus({preventScroll:true});
    return true;
  }
  function inputs(g){
    const held=new Map(),pressed=new Set(),stick=$('#stick'),pad=$('#buttons');
    let thumb=null,drag=null,x=0,y=0;
    const listen=(el,type,f)=>el.addEventListener(type,f,{signal:g.abort.signal});
    function resetStick(){thumb=null;x=y=0;stick.firstChild.style.transform='';}
    g.clear=()=>{held.clear();pressed.clear();resetStick();drag=null;for(const b of pad.children)b.classList.remove('held')};
    const down=g.down=code=>{for(const c of held.values())if(c===code)return true;return false};
    g.press=code=>pressed.delete(code);
    g.axes=()=>{
      const a=x+Number(down('ArrowRight')||down('KeyD'))-Number(down('ArrowLeft')||down('KeyA'));
      const b=y+Number(down('ArrowUp')||down('KeyW'))-Number(down('ArrowDown')||down('KeyS'));
      const l=Math.max(1,Math.hypot(a,b));
      return {x:a/l,y:b/l};
    };
    const start=(e,code)=>{
      if(g.paused)return;
      wake();
      if(!down(code))pressed.add(code);
      held.set(e.pointerId??code,code);
    };
    listen(window,'keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey)return;
      if(e.code==='Escape'&&!g.paused){e.preventDefault();pause();return;}
      if(g.paused){
        if(g.mode==='quiz'&&!e.repeat&&/^Digit[1-4]$/.test(e.code))sheet.querySelectorAll('.choices button')[+e.code.slice(-1)-1]?.click();
        return;
      }
      if(!/^(Key[A-Z]|Space|Arrow(Up|Left|Down|Right)|ShiftLeft)$/.test(e.code))return;
      if(e.code==='Space'&&e.target.closest('button'))return;
      e.preventDefault();
      if(!e.repeat)start(e,e.code);
    });
    listen(window,'keyup',e=>held.delete(e.code));
    listen(window,'blur',g.clear);
    function moveStick(e){
      const r=stick.getBoundingClientRect(),d=r.width*.34,dx=e.clientX-r.x-r.width*.5,dy=e.clientY-r.y-r.height*.5;
      const l=Math.max(d,Math.hypot(dx,dy));
      x=dx/l;y=-dy/l;
      stick.firstChild.style.transform='translate('+x*d+'px,'+(-y*d)+'px)';
    }
    listen(stick,'pointerdown',e=>{
      if(g.paused||thumb!==null)return;
      e.preventDefault();wake();stick.setPointerCapture(e.pointerId);thumb=e.pointerId;moveStick(e);
    });
    listen(stick,'pointermove',e=>{if(e.pointerId===thumb)moveStick(e)});
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(stick,ev,e=>{if(e.pointerId===thumb)resetStick()});
    g.label=(code,text)=>{
      const b=Array.from(pad.children).find(x=>x.dataset.key===code);
      if(b&&b.firstChild.nodeValue!==text)b.firstChild.nodeValue=text;
    };
    g.controls=({stick:show,buttons=[]})=>{
      stick.hidden=!show;
      g.clear();pad.replaceChildren();
      for(const [code,text] of buttons){
        const b=button(text,e=>{if(e.detail===0&&!g.paused)pressed.add(code)});
        const k=document.createElement('kbd');k.textContent=code.replace(/^Key/,'').replace('ShiftLeft','Shift');
        b.append(k);b.dataset.key=code;
        b.onpointerdown=e=>{
          if(e.button!==0||g.paused)return;
          e.preventDefault();b.setPointerCapture(e.pointerId);start(e,code);b.classList.add('held');
        };
        b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
          held.delete(e.pointerId);
          if(!down(code))b.classList.remove('held');
        };
        pad.append(b);
      }
    };
    listen(canvas,'pointerdown',e=>{
      if(e.button!==0||g.paused||drag)return;
      wake();canvas.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};
    });
    listen(canvas,'pointermove',e=>{
      if(drag?.id!==e.pointerId||g.paused)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.hypot(dx,dy);
      if(drag.d>4)g.game.drag?.(dx,dy);
    });
    listen(canvas,'pointerup',e=>{
      if(drag?.id!==e.pointerId||g.paused)return;
      if(drag.d<9){
        const r=canvas.getBoundingClientRect();
        g.game.tap?.((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
      }
      drag=null;
    });
    for(const ev of ['pointercancel','lostpointercapture'])listen(canvas,ev,e=>{if(drag?.id===e.pointerId)drag=null});
  }
  function hud(g){
    const stats=$('#stats div'),tip=$('#tip'),bar=$('#stats i'),toast=$('#toast');
    let last='';
    g.stats=a=>{
      const key=a.join('|');if(key===last)return;last=key;
      stats.replaceChildren(...a.map(v=>{const b=document.createElement('b');b.textContent=v;return b}));
    };
    g.tip=text=>{if(tip.textContent!==text)tip.textContent=text};
    g.progress=value=>{bar.style.width=Math.round(1000*Math.max(0,Math.min(value,1)))/10+'%'};
    g.toast=text=>{
      toast.hidden=false;toast.textContent=text;
      clearTimeout(g.noteTimer);g.noteTimer=setTimeout(()=>toast.hidden=true,1800);
    };
    const meter=$('#meter'),fill=$('#meter i'),text=$('#meter span');
    g.meter=(value,label)=>{
      meter.hidden=false;const percent=Math.round(Math.min(1,Math.max(0,value))*100);
      if(text.textContent!==label)text.textContent=label;
      if(fill.style.width!==percent+'%')fill.style.width=percent+'%';
      meter.classList.toggle('charged',percent>=100);
    };
    g.openPanel=(title,kicker,copy)=>{
      if(g.paused||run!==g)return;
      hold(g,'panel');return modal(title,kicker,copy);
    };
    g.closePanel=()=>{if(g.mode==='panel')resume(g)};
    g.ask=(reward,cb)=>quiz(g,reward,cb);
    g.end=(won,summary)=>finish(g,won,summary);
  }
  function resize(){
    const g=run;if(!g?.game)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(2200000/(w*h))));
    renderer.setSize(w,h,false);
    g.camera.aspect=w/h;g.camera.updateProjectionMatrix();
    g.game.resize?.(w,h);
    renderer.render(g.scene,g.camera);
  }
  function frame(now){
    const g=run;if(!g)return;
    g.frame=requestAnimationFrame(frame);
    const seconds=Math.max(0,(now-g.last)/1000);
    g.last=now;
    if(document.hidden||g.mode==='end'||g.mode==='pause')return;
    g.remaining-=seconds;
    if(g.remaining<=0){finish(g,false,'제한 시간이 지났어요. 다음 모험을 골라 보세요.',true);return;}
    const n=Math.ceil(g.remaining);
    if(g.tick!==n){g.tick=n;$('#time b').textContent=duration(n)}
    if(g.paused)return;
    // Bound physics steps even when a tablet briefly drops frames.
    let left=Math.min(.1,seconds);
    while(left>0&&!g.paused){
      const dt=Math.min(.033,left);
      g.time+=dt;g.game.update(dt,g.time);left-=dt;
    }
    renderer.render(g.scene,g.camera);
  }
  async function startGame(id){
    const seq=++transition;
    dispose();
    $('#lobby').hidden=true;$('#wait').hidden=false;
    document.title=gameList[id].title+' · '+studioTitle;
    try{
      const [items] = await Promise.all([
        questions('assets/data/questions.json'),
        script('vendor/three-r152.min.js').then(() => script(gameList[id].module))
      ]);
      if(seq!==transition)return;
      if(!renderer)renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
      $('#stage').hidden=false;document.body.classList.add('playing');
      const g=run={id,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.08,450),
        next:deck(items,level),renderer,paused:false,mode:'',abort:new AbortController(),solved:0,perfect:0,review:[],
        time:0,remaining:roundSeconds,streak:0,sfx};
      geometry(g);inputs(g);hud(g);
      window.VoxelSound?.start(id);
      g.game=window.VoxelGames[id](g);
      resize();$('#wait').hidden=true;
      canvas.focus({preventScroll:true});
      g.last=performance.now();g.frame=requestAnimationFrame(frame);
    }catch(err){
      if(seq!==transition)return;
      console.error(err);dispose();$('#wait').hidden=true;
      const row=modal('놀이터를 열지 못했어요',gameList[id].name,'프로젝트를 로컬 서버로 열었는지 확인하고 WebGL을 지원하는 브라우저에서 다시 시도해 주세요.');
      row.append(button('다른 게임',leave),button('다시 시도',()=>location.reload(),'primary'));
    }
  }
  sheet.oncancel=e=>{
    e.preventDefault();
    if(run?.mode==='pause'||run?.mode==='panel')resume(run);
    else if(!run||run.mode==='end')leave();
  };
  $('#pauseBtn').onclick=()=>pause();
  $('#back').onclick=()=>pause(true);
  for(const [id,kind,name] of [['audio','effects','효과음'],['music','music','배경음악']]){
    const b=$('#'+id),sound=window.VoxelSound;
    if(!sound){b.hidden=true;continue;}
    const paint=()=>{
      const on=sound[kind+'On'];
      b.classList.toggle('muted',!on);b.setAttribute('aria-pressed',String(on));
      b.title=name+(on?' 끄기':' 켜기');b.setAttribute('aria-label',b.title);
      if(id==='audio')$('#audio use').setAttribute('href',on?'#volume':'#mute');
    };
    b.onclick=()=>{sound[kind](!sound[kind+'On']);paint();canvas.focus({preventScroll:true})};
    paint();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
  window.addEventListener('resize',resize);
  window.addEventListener('popstate',route);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    if(run)run.last=performance.now();
  });
  route();
})();
