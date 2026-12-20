// Original sequenced game scores. One local audio graph per document, no media requests.
(function (root) {
  'use strict';
  if (root.VoxelSound) return;

  // Eight bars per phrase. Negative roots indicate minor chords. A dash rests,
  // the other digits pick a note from this bar's voicing. Different instruments,
  // accents and drum parts keep the games distinct even on small tablet speakers.
  const themes={
    defense:{bpm:124,lead:'triangle',drums:'march',chords:[48,55,-57,53,48,-52,53,55],
      tune:['0-224-52','41-20---','024-5-42','31--2---','02-45-54','20-24-52','311-024-','12-40---']},
    kart:{bpm:156,lead:'square',drums:'race',chords:[50,57,-59,55,50,57,55,57],
      tune:['04-25-42','142-4-32','0-254-42','242-1012','452-452-','4-21-02-','31412542','1-240---']},
    dungeon:{bpm:103,lead:'sine',drums:'cave',chords:[-50,-50,46,48,-50,53,48,-45],
      tune:['2--4--10','-4-21---','0-4-21--','-24---1-','2-4-51-2','40---2--','521-2-1-','20------']},
    spark:{bpm:136,lead:'triangle',drums:'race',chords:[-52,48,55,50,-52,48,50,-59],
      tune:['024-542-','2-01-42-','54--2-14','0--24---','-24-5-42','14-20-12','41-25241','0-14-2--']},
    tower:{bpm:116,lead:'sine',drums:'bells',chords:[53,48,-50,46,53,-50,46,48],
      tune:['0--2-4--','51-2-40-','0--24-52','4-1-0---','42-5--42','0--2--1-','12-424-5','2-10----']}
  };
  const midi=n=>440*2**((n-69)/12);
  const pref='voxel.studio.sound.v1.';
  function read(key){try{return localStorage.getItem(pref+key)!=='off';}catch{return true;}}
  function write(key,val){try{localStorage.setItem(pref+key,val?'on':'off');}catch{}}
  let musicOn=read('music'),effectsOn=read('effects');
  let audio,score,fx,noise,theme,owner,listeners,loop,rest,paused=false,quiet=false,step=0,at=0;
  const last=new Map(),sources=new Set();
  function init(){
    const Context=root.AudioContext||root.webkitAudioContext;
    if(!Context)return false;
    const c=new Context();
    score=c.createGain();fx=c.createGain();
    const master=c.createDynamicsCompressor();
    master.threshold.value=-11;master.ratio.value=5;master.attack.value=.004;master.release.value=.19;
    score.gain.value=0;fx.gain.value=effectsOn?1:0;
    score.connect(master);fx.connect(master);master.connect(c.destination);
    noise=c.createBuffer(1,Math.ceil(c.sampleRate*.54),c.sampleRate);
    const wave=noise.getChannelData(0);
    let seed=151;
    for(let i=0;i<wave.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      wave[i]=seed/2147483648-1;
    }
    audio=c;
    audio.onstatechange=sync;
    return true;
  }
  function envelope(node,bus,t,duration,volume,attack=.006){
    const e=audio.createGain();
    e.gain.setValueAtTime(0,t);
    e.gain.linearRampToValueAtTime(volume,t+attack);
    e.gain.exponentialRampToValueAtTime(.0001,t+duration);
    node.connect(e);e.connect(bus);
  }
  function schedule(src,t,duration,bus){
    const event={src,bus};
    sources.add(event);
    src.onended=()=>{sources.delete(event);src.disconnect();};
    src.start(t);src.stop(t+duration+.004);
  }
  function note(bus,t,f,d,vol,type='sine',end=f,attack=.006){
    const src=audio.createOscillator();
    src.type=type;src.frequency.setValueAtTime(f,t);
    if(end!==f)src.frequency.exponentialRampToValueAtTime(end,t+d*.85);
    envelope(src,bus,t,d,vol,attack);schedule(src,t,d,bus);
  }
  function hiss(bus,t,f,d,vol,filter='bandpass'){
    const src=audio.createBufferSource(),band=audio.createBiquadFilter();
    src.buffer=noise;band.type=filter;band.frequency.value=f;band.Q.value=.74;
    src.connect(band);
    envelope(band,bus,t,d,vol,.003);schedule(src,t,d,bus);
  }
  function beat(n,t){
    const {chords,bpm,tune,lead,drums}=theme;
    const b=(n>>3)%8, k=n%8, phrase=(n>>6)%4, root=chords[b], unit=30/bpm;
    const base=Math.abs(root), third=root<0?3:4;
    const chord=[base+12,base+12+third,base+19,base+21,base+24,base+24+third];
    const fast=drums==='race',quiet=drums==='cave'||drums==='bells';
    if(k===0||k===4||(fast&&(k===3||k===7))){
      const bass=midi(base-12+(k===4||k===7?7:0));
      note(score,t,bass,unit*2.5,.104,'triangle');
      note(score,t,bass*2,unit*1.35,.049);
    }
    if(!k){
      // A soft chord underneath the rhythm.
      for(const offset of [third,7,12])note(score,t,midi(base+offset),unit*7.5,.025,'sine',midi(base+offset),.106);
    }
    if(k%2===1||phrase===2){
      const f=midi(chord[[0,1,2,4,2,1,0,2][k]]-12);
      note(score,t,f,unit*1.4,quiet ? .046 : .026,'triangle');
    }
    const index=tune[b][k];
    if(index!=='-'&&!(phrase===3 && b<2)){
      const f=midi(chord[+index]);
      const length=unit*(tune[b][k+1]==='-'?2.58:1.38);
      note(score,t,f,length,lead==='square' ? .028 : .084,lead);
      if(!fast)note(score,t+.009,f*2.003,length*.63,.019);
      if(phrase%2)note(score,t+unit*.68,f*.5,length,.027);
    }
    if(k===0||k===4||(fast&&k%2===0)||(!quiet&&k===7&&b%2))
      note(score,t,155,.22,quiet ? .07 : .14,'sine',42);
    if((k===2||k===6)&&(!quiet||b%2)){
      hiss(score,t,2350,.13,quiet ? .028 : .067);
      note(score,t,235,.11,.042,'triangle',135);
    }else if(k%2&&!quiet)hiss(score,t,6200,.078,.037,'highpass');
    if(k===7&&b===7)hiss(score,t,4600,.36,.062);
  }
  function pump(){
    if(at<audio.currentTime-.05)at=audio.currentTime+.015;
    while(at<audio.currentTime+.22){
      beat(step,at);step=(step+1)%256;at+=30/theme.bpm;
    }
  }
  function gain(bus,level){
    const t=audio.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(level,t,.012);
  }
  function silence(bus){
    gain(bus,0);
    for(const ev of sources)if(ev.bus===bus)ev.src.stop(audio.currentTime+.034);
  }
  function sync(){
    if(!audio)return;
    const audible=owner&&!document.hidden;
    if(audible&&!paused&&musicOn&&audio.state==='running'){
      if(!loop){
        gain(score,quiet ? .23 : 1);at=audio.currentTime+.022;
        pump();loop=setInterval(pump,72);
      }
    }else if(loop){
      clearInterval(loop);loop=null;silence(score);
    }
    if(audible&&effectsOn)gain(fx,1);
    else silence(fx);
  }
  function wake(){
    if(document.hidden||(!musicOn&&!effectsOn))return;
    clearTimeout(rest);
    try{
      if(!audio&&!init())return;
      if(audio.state==='suspended'||audio.state==='interrupted')audio.resume()?.catch(()=>{});
      if(owner&&musicOn&&!paused&&!loop&&audio.state==='running')sync();
      if(!owner)park(2500);
    }catch{} // Continue playing when audio is unavailable.
  }
  function park(after=110){
    clearTimeout(rest);
    rest=setTimeout(()=>{
      if(audio&&(document.hidden||!owner||(!musicOn&&!effectsOn))){
        try{audio.suspend()?.catch(()=>{});}catch{}
      }
    },after);
  }
  function start(id){
    if(owner)stop();
    owner={};theme=themes[id]||themes.defense;
    paused=false;quiet=false;step=0;last.clear();
    listeners=new AbortController();
    const opt={capture:true,passive:true,signal:listeners.signal};
    for(const type of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(type,wake,opt);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){sync();park();}else{wake();sync();}
    },opt);
    wake();sync();
    return owner;
  }
  function pause(flag){
    if(paused===!!flag)return;
    paused=!!flag;
    if(!paused)wake();
    sync();
  }
  function stop(){
    listeners?.abort();listeners=null;
    owner=null;paused=false;sync();park();
  }
  function music(value){
    musicOn=!!value;write('music',musicOn);
    if(musicOn)wake();else if(!effectsOn)park();
    sync();
  }
  function effects(value){
    effectsOn=!!value;write('effects',effectsOn);
    if(effectsOn)wake();else if(!musicOn)park();
    sync();
  }
  function sfx(id){
    if(!effectsOn||!owner||document.hidden||audio?.state!=='running')return;
    const t=audio.currentTime;
    // Limit overlapping impacts during team battles.
    if(t-(last.get(id)??-1)<(id==='hit'||id==='pop' ? .105 : .055))return;
    last.set(id,t);
    const tone=(f,end,d,vol,type='sine',delay=0)=>note(fx,t+delay,f,d,vol,type,end);
    const run=(notes,spacing=.068,d=.29,vol=.13)=>notes.forEach((n,i)=>{
      const f=midi(n);
      tone(f,f,d,vol,'triangle',spacing*i);
      tone(f*2,f*2,d*.55,vol*.36,'sine',spacing*i);
    });
    switch(id){
      case 'jump':tone(282,922,.19,.16,'triangle');tone(507,1220,.105,.08,'sine',.055);break;
      case 'boost':case 'dash':
        hiss(fx,t,1800,.29,.16);tone(113,670,.29,.125,'triangle');
        if(id==='boost')tone(280,935,.42,.09,'triangle',.064);break;
      case 'coin':run([83,88],.071,.39);break;
      case 'magic':run([64,71,76,83],.043,.36,.09);break;
      case 'win':run([67,72,76,79,84],.102,.64);tone(261,262,.8,.11,'triangle',.24);break;
      case 'fail':run([63,60,55],.106,.37,.113);break;
      case 'pop':tone(478,787,.095,.148);tone(840,1136,.12,.087,'sine',.044);break;
      case 'boom':hiss(fx,t,425,.44,.37,'lowpass');tone(158,37,.36,.27);break;
      case 'hit':hiss(fx,t,1120,.096,.136);tone(218,72,.126,.156,'triangle');break;
      case 'shot':tone(654,242,.116,.069,'triangle');break;
      case 'build':run([55,62,71],.058,.28,.106);hiss(fx,t,412,.17,.136);break;
      case 'wave':run([57,64,69],.109,.39,.108);break;
      default:tone(510,710,.092,.09,'triangle');
    }
  }

  // Authenticated activities own their session. Late cleanup from a recalled room
  // cannot stop the audio or trigger effects in a newer room.
  function attach(id,host){
    const token=start(id);
    const bar=document.createElement('span');
    bar.className='forest-sound';bar.setAttribute('role','group');bar.setAttribute('aria-label','소리 설정');
    function toggle(name,set,get,icon){
      const b=document.createElement('button');
      b.type='button';b.setAttribute('aria-label',name);
      b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icon+'"/><path class="sound-off" d="M3 3l18 18"/></svg>';
      const caption=document.createElement('span');caption.textContent=name;b.append(caption);
      const draw=()=>{
        b.title=name+(get()?' 끄기':' 켜기');
        b.setAttribute('aria-pressed',String(get()));
      };
      b.onclick=()=>{if(owner===token){set(!get());draw();if(get())sfx('pop');}};
      draw();bar.append(b);
    }
    toggle('배경음악',music,()=>musicOn,'M9 17V5l11-2v12M9 9l11-2M9 17a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0');
    toggle('효과음',effects,()=>effectsOn,'M11 4 5 9H2v6h3l6 5ZM15 9q3 3 0 6M18 6q6 6 0 12');
    host.append(bar);
    return {
      sfx(name){if(token===owner&&!paused)sfx(name);},
      pause(value){if(token===owner)pause(value);},
      quiet(value){
        if(token!==owner)return;
        quiet=!!value;
        if(loop)gain(score,quiet ? .23 : 1);
      },
      dispose(){bar.remove();if(token===owner)stop();}
    };
  }
  root.VoxelSound={wake,start,stop,sfx,music,effects,pause,attach,get musicOn(){return musicOn;},get effectsOn(){return effectsOn;}};
})(window);
