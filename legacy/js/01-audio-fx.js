/* 오디오 엔진(Web Audio API) 및 화면 이펙트(흔들림, 플로팅 텍스트) */
/* ═══════════════ AUDIO ENGINE (Web Audio API, fully procedural) ═══════════════ */
const Audio_={
  ctx:null,master:null,musicGain:null,enabled:true,musicNodes:[],musicTimer:null,
  init(){
    if(this.ctx)return;
    try{
      this.ctx=new (window.AudioContext||window.webkitAudioContext)();
      this.master=this.ctx.createGain();this.master.gain.value=.35*__VOL;this.master.connect(this.ctx.destination);
      this.musicGain=this.ctx.createGain();this.musicGain.gain.value=.18;this.musicGain.connect(this.master);
    }catch(e){this.enabled=false}
  },
  resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
  tone(freq,dur,type='sine',vol=.3,attack=.005,decay=null){
    if(!this.enabled||!this.ctx)return;
    const t=this.ctx.currentTime;
    const o=this.ctx.createOscillator();const g=this.ctx.createGain();
    o.type=type;o.frequency.value=freq;o.connect(g);g.connect(this.master);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+(decay||dur));
    o.start(t);o.stop(t+(decay||dur)+.02);
  },
  noise(dur,vol=.3,filterFreq=1000,type='lowpass'){
    if(!this.enabled||!this.ctx)return;
    const t=this.ctx.currentTime;
    const buf=this.ctx.createBuffer(1,this.ctx.sampleRate*dur,this.ctx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const src=this.ctx.createBufferSource();src.buffer=buf;
    const filt=this.ctx.createBiquadFilter();filt.type=type;filt.frequency.value=filterFreq;
    const g=this.ctx.createGain();
    src.connect(filt);filt.connect(g);g.connect(this.master);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.start(t);src.stop(t+dur);
  },
  sweep(f1,f2,dur,type='sawtooth',vol=.25){
    if(!this.enabled||!this.ctx)return;
    const t=this.ctx.currentTime;
    const o=this.ctx.createOscillator();const g=this.ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    o.connect(g);g.connect(this.master);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.start(t);o.stop(t+dur+.02);
  },
  sfx(name){
    if(!this.enabled||!this.ctx)return;this.resume();
    switch(name){
      case 'attack':this.sweep(800,200,.12,'sawtooth',.2);this.noise(.08,.15,2000);break;
      case 'heavy':this.sweep(400,60,.25,'square',.25);this.noise(.18,.25,800);break;
      case 'block':this.tone(300,.1,'triangle',.25);this.tone(450,.08,'sine',.15,.005,.1);break;
      case 'hit':this.noise(.12,.3,600);this.sweep(200,80,.15,'sawtooth',.2);break;
      case 'card':this.tone(600,.05,'triangle',.12);this.tone(900,.04,'sine',.08,.002,.06);break;
      case 'draw':this.tone(500,.04,'sine',.08);setTimeout(()=>this.tone(700,.04,'sine',.06),40);break;
      case 'heal':this.tone(523,.12,'sine',.18);setTimeout(()=>this.tone(659,.12,'sine',.16),80);setTimeout(()=>this.tone(784,.15,'sine',.14),160);break;
      case 'buff':this.tone(440,.1,'triangle',.18);setTimeout(()=>this.tone(660,.12,'triangle',.16),70);break;
      case 'poison':this.sweep(300,500,.2,'sine',.12);this.noise(.15,.08,400);break;
      case 'coin':this.tone(1200,.06,'square',.12);setTimeout(()=>this.tone(1600,.08,'square',.1),50);break;
      case 'gold':this.tone(880,.05,'square',.1);setTimeout(()=>this.tone(1100,.05,'square',.09),40);setTimeout(()=>this.tone(1400,.08,'square',.08),80);break;
      case 'potion':this.sweep(400,1200,.15,'sine',.15);break;
      case 'relic':this.tone(659,.1,'sine',.16);setTimeout(()=>this.tone(880,.1,'sine',.15),80);setTimeout(()=>this.tone(1318,.18,'sine',.13),160);break;
      case 'select':this.tone(700,.06,'triangle',.14);break;
      case 'click':this.tone(440,.04,'square',.1);break;
      case 'victory':[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.tone(f,.3,'triangle',.18),i*120));break;
      case 'win':[392,523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>this.tone(f,.35,'sine',.16),i*100));break;
      case 'death':this.sweep(400,40,.7,'sawtooth',.25);this.noise(.5,.2,300);break;
      case 'enemyDie':this.sweep(300,50,.4,'square',.2);this.noise(.3,.15,500);break;
      case 'levelup':[659,784,1047].forEach((f,i)=>setTimeout(()=>this.tone(f,.2,'square',.15),i*80));break;
      case 'phase':this.sweep(150,600,.3,'sawtooth',.2);setTimeout(()=>this.noise(.2,.2,1500),100);break;
      case 'fire':this.noise(.3,.2,1200,'bandpass');this.sweep(600,150,.3,'sawtooth',.18);break;
      case 'freeze':this.sweep(1200,400,.25,'sine',.15);this.tone(2000,.1,'triangle',.08);break;
      case 'crit':this.sweep(1400,180,.22,'sawtooth',.3);this.noise(.16,.3,3000,'highpass');setTimeout(()=>this.tone(220,.18,'square',.22),40);break;
    }
  },
  startMusic(boss=false){
    if(!this.enabled||!this.ctx||this.musicTimer)return;
    this.resume();
    const scale=boss?[277.18,329.63,369.99,440,554.37,659.25]:[220,261.63,293.66,329.63,392,440,523.25];
    const bass=boss?[55,73.42,55,82.41,55,73.42,65.41,82.41]:[55,55,73.42,82.41];let beat=0;
    const interval=boss?200:340;
    const tick=()=>{
      if(!this.enabled)return;
      const t=this.ctx.currentTime;
      const bf=bass[Math.floor(beat/4)%bass.length];
      const bo=this.ctx.createOscillator();const bg=this.ctx.createGain();
      bo.type='triangle';bo.frequency.value=bf;bo.connect(bg);bg.connect(this.musicGain);
      bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(.5,t+.02);bg.gain.exponentialRampToValueAtTime(.001,t+.4);
      bo.start(t);bo.stop(t+.45);
      if(beat%2===0){
        const nf=scale[Math.floor(Math.random()*scale.length)];
        const o=this.ctx.createOscillator();const g=this.ctx.createGain();
        o.type='sine';o.frequency.value=nf;o.connect(g);g.connect(this.musicGain);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.6);
        o.start(t);o.stop(t+.65);
      }
      beat++;
    };
    this.musicTimer=setInterval(tick,interval);
  },
  stopMusic(){if(this.musicTimer){clearInterval(this.musicTimer);this.musicTimer=null}},
};
function toggleSound(){
  Audio_.enabled=!Audio_.enabled;
  document.getElementById('snd-toggle').textContent=Audio_.enabled?'🔊':'🔇';
  if(Audio_.enabled){Audio_.startMusic()}else{Audio_.stopMusic()}
}

/* ═══════════════ PARTICLE / FX ENGINE ═══════════════ */
const FX={
  canvas:null,ctx:null,parts:[],raf:null,
  init(){
    // React 셸에서는 게임 화면 마운트 시점에 재호출됨 — 캔버스가 없으면 조용히 대기
    this.canvas=document.getElementById('fx-canvas');
    if(!this.canvas)return;
    this.ctx=this.canvas.getContext('2d');
    this.resize();
    if(!this._bound){this._bound=true;window.addEventListener('resize',()=>this.resize());}
    if(!this.raf)this.loop();
  },
  resize(){
    const s=document.getElementById('stage');if(!s||!this.canvas)return;
    const r=s.getBoundingClientRect();
    this.canvas.width=r.width;this.canvas.height=r.height;
  },
  burst(x,y,color,count=14,opts={}){
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2;const sp=(opts.speed||3)+Math.random()*(opts.speed||3);
      this.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(opts.up||0),life:1,decay:.02+Math.random()*.02,size:(opts.size||3)+Math.random()*3,color,gravity:opts.gravity!==undefined?opts.gravity:.1});
    }
  },
  slash(x,y,color){
    for(let i=0;i<10;i++){
      this.parts.push({x:x-30+Math.random()*60,y:y-20+Math.random()*40,vx:6+Math.random()*4,vy:-2+Math.random()*4,life:1,decay:.05,size:2+Math.random()*4,color,gravity:.05,streak:true});
    }
  },
  rel(elId,color,count=14,opts={}){
    const el=document.getElementById(elId);if(!el)return;
    const r=el.getBoundingClientRect();const sr=document.getElementById('stage').getBoundingClientRect();
    this.burst(r.left-sr.left+r.width/2,r.top-sr.top+r.height/2,color,count,opts);
  },
  loop(){
    if(!this.ctx){this.raf=requestAnimationFrame(()=>this.loop());return;}
    this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
    for(let i=this.parts.length-1;i>=0;i--){
      const p=this.parts[i];
      p.x+=p.vx;p.y+=p.vy;p.vy+=p.gravity;p.life-=p.decay;
      if(p.life<=0){this.parts.splice(i,1);continue}
      this.ctx.globalAlpha=Math.max(0,p.life);
      this.ctx.fillStyle=p.color;
      if(p.streak){this.ctx.fillRect(p.x,p.y,p.size*3,p.size)}
      else{this.ctx.beginPath();this.ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);this.ctx.fill()}
    }
    this.ctx.globalAlpha=1;
    this.raf=requestAnimationFrame(()=>this.loop());
  }
};
function shakeStage(big){
  if(__REDUCE)return;
  const s=document.getElementById('stage');if(!s)return;
  s.classList.remove('shake','shakeBig');void s.offsetWidth;
  s.classList.add(big?'shakeBig':'shake');
}
function floatTxt(elId,txt,color,opts={}){
  const el=document.getElementById(elId);if(!el)return;
  const r=el.getBoundingClientRect();const sr=document.getElementById('stage').getBoundingClientRect();
  const f=document.createElement('div');f.className='float'+(opts.crit?' crit':'');f.textContent=txt;f.style.color=color;
  if(opts.size)f.style.fontSize=opts.size+'px';
  f.style.left=(r.left-sr.left+r.width/2-20+(Math.random()*30-15))+'px';
  f.style.top=(r.top-sr.top+10)+'px';
  document.getElementById('stage').appendChild(f);
  setTimeout(()=>f.remove(),opts.crit?1300:1000);
}
/* ═══ 사용자 설정: 볼륨 · 모션 줄이기 (localStorage 유지) ═══ */
let __VOL=(()=>{const v=parseFloat(localStorage.getItem('spire_vol'));return isNaN(v)?1:v})();
let __REDUCE=localStorage.getItem('spire_reduce')==='1';
function setGameVolume(v){__VOL=v;try{localStorage.setItem('spire_vol',String(v))}catch{};if(Audio_.master)Audio_.master.gain.value=.35*v;}
function setReduceMotion(on){__REDUCE=on;try{localStorage.setItem('spire_reduce',on?'1':'0')}catch{};}

/* 이로운 효과 획득 공통 연출: 플레이어 스프라이트 위 플로팅 + 반짝임 */
function gainFx(txt,color='#a4ffb8'){
  floatTxt('p-sprite',txt,color,{size:17});
  FX.rel('p-sprite',color,10,{speed:2.5,up:1.5,size:2});
}
/* 전리품(유물/포션) 획득 연출: 토스트 + 화면 파티클 */
function lootFx(msg,color='#ffd84a'){
  if(typeof showToast==='function')showToast(msg);
  const st=document.getElementById('stage');
  if(st){const r=st.getBoundingClientRect();FX.burst(r.width/2,r.height*.35,color,22,{speed:5,gravity:.08});}
}
/* 턴 전환 배너 */
function showTurnBanner(txt,color){
  const b=document.getElementById('turn-banner');if(!b)return;
  b.textContent=txt;b.style.color=color||'#e8d8ff';
  b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
}
/* 한글 조사 자동 선택: josa('심장','을/를') → '을' */
function josa(w,pair){
  const[a,b]=pair.split('/');
  const code=(w||'').charCodeAt((w||'').length-1);
  if(isNaN(code)||code<0xAC00||code>0xD7A3)return b;
  return (code-0xAC00)%28>0?a:b;
}
/* 화면 전체 플래시 (강타/크리티컬 연출) */
function flashScreen(color='rgba(255,255,255,.22)',dur=140){
  if(__REDUCE)return;
  let fl=document.getElementById('screen-flash');
  if(!fl){
    fl=document.createElement('div');fl.id='screen-flash';
    fl.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:88;opacity:0;transition:opacity .08s';
    document.getElementById('stage').appendChild(fl);
  }
  fl.style.background=color;fl.style.opacity='1';
  setTimeout(()=>{fl.style.transition=`opacity ${dur}ms`;fl.style.opacity='0';},50);
}

/* ═══════════════ GAME DATA ═══════════════ */
