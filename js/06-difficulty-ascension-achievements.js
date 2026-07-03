/* 난이도, 업적, 상점, 보스 인트로, 승천(Ascension) 시스템 */
let G_DIFF=0; // 0=쉬움 1=보통 2=어려움 3=지옥
const DIFF_CFG=[
  {n:'쉬움',   emMul:.8,  goldBonus:30, startHp:1.15, desc:'적이 약하고, 시작 골드 +30'},
  {n:'보통',   emMul:1,   goldBonus:0,  startHp:1,    desc:'기본 밸런스'},
  {n:'어려움', emMul:1.2, goldBonus:-10,startHp:.9,   desc:'적이 강하고, 보상 골드 소폭 감소'},
  {n:'지옥',   emMul:1.45,goldBonus:-25,startHp:.75,  desc:'모든 적 HP+45%, 시작 골드 감소'},
];
function selDiff(el){
  Audio_.init();Audio_.sfx('select');
  G_DIFF=parseInt(el.dataset.d);
  document.querySelectorAll('.diff-btn').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('diff-desc').textContent=DIFF_CFG[G_DIFF].desc;
}

/* ═══ 업적 시스템 ═══ */
const ACHIEVEMENTS={
  perfect_kill:{n:'퍼펙트 처치',d:'한 대도 안 맞고 전투 승리',ico:'✨',done:false},
  speed_run:   {n:'속공 달인',  d:'3턴 이내 전투 종료',      ico:'⚡',done:false},
  poison_master:{n:'독 마스터', d:'독 20 이상 쌓기',          ico:'☠️',done:false},
  big_hit:     {n:'대폭발',    d:'한 방에 50 이상 피해',      ico:'💥',done:false},
  block_tower: {n:'철벽',      d:'막기 40 이상 한 번에',       ico:'🏰',done:false},
  combo_king:  {n:'콤보왕',    d:'콤보 5 달성',               ico:'🔥',done:false},
  relic_hoarder:{n:'유물 수집가',d:'유물 5개 이상 보유',       ico:'🏺',done:false},
  boss_slayer: {n:'보스 사냥꾼',d:'보스 3종 모두 처치',        ico:'👑',done:false,bosses:new Set()},
  curse_bearer:{n:'저주 감내자',d:'저주 3장 이상 덱에 유지하며 승리',ico:'💀',done:false},
  miser:       {n:'수전노',    d:'골드 300 이상 보유',         ico:'💰',done:false},
};
let _achieveTimer=null;
function checkAchieve(key,...args){
  const a=ACHIEVEMENTS[key];
  if(!a||a.done)return;
  let earned=false;
  switch(key){
    case 'perfect_kill': earned=!G._tookDamage; break;
    case 'speed_run':    earned=G.turn<=3; break;
    case 'poison_master':earned=(G.enemy?.statuses?.poison||0)>=20; break;
    case 'big_hit':      earned=(args[0]||0)>=50; break;
    case 'block_tower':  earned=G.p.block>=40; break;
    case 'combo_king':   earned=G.combo>=5; break;
    case 'relic_hoarder':earned=G.relics.length>=5; break;
    case 'boss_slayer':
      if(G.enemy?.t==='boss')a.bosses.add(G.enemy.id);
      earned=a.bosses.size>=3; break;
    case 'curse_bearer': earned=G.deck.filter(c=>c.t==='curse').length>=3; break;
    case 'miser':        earned=G.gold>=300; break;
  }
  if(earned){
    a.done=true;
    showAchieve(a);
  }
}
function showAchieve(a){
  const pop=document.getElementById('achieve-pop');
  if(!pop)return;
  Audio_.sfx('relic');
  const stageEl=document.getElementById('stage');
  if(stageEl){const r=stageEl.getBoundingClientRect();FX.burst(r.width-60,r.height-100,'#ffd84a',20,{speed:5,gravity:.08});}
  document.getElementById('achieve-name').textContent=a.ico+' '+a.n;
  document.getElementById('achieve-desc').textContent=a.d;
  pop.style.display='block';pop.style.animation='slideIn .4s';
  clearTimeout(_achieveTimer);
  _achieveTimer=setTimeout(()=>{
    pop.style.animation='slideOut .4s';
    setTimeout(()=>{pop.style.display='none';},380);
  },3000);
}

/* ═══ 기록판 (localStorage) ═══ */
const STORE={
  load(){try{return JSON.parse(localStorage.getItem('spire_stats')||'{}')}catch{return{}}},
  save(d){try{localStorage.setItem('spire_stats',JSON.stringify(d))}catch{}},
  record(won,floor,score,charId,diff){
    const d=this.load();
    d.runs=(d.runs||0)+1;
    d.wins=(d.wins||0)+(won?1:0);
    d.bestScore=Math.max(d.bestScore||0,won?score:0);
    d.bestFloor=Math.max(d.bestFloor||0,floor);
    d.chars=d.chars||{};
    d.chars[charId]=(d.chars[charId]||0)+(won?1:0);
    d.lastDiff=diff;
    this.save(d);return d;
  },
  render(){
    const d=this.load();const el=document.getElementById('run-history');
    if(!el)return;
    if(!d.runs){el.style.display='none';return;}
    el.style.display='block';
    const wr=d.wins&&d.runs?Math.round(d.wins/d.runs*100):0;
    el.innerHTML=`🏃 ${d.runs}런 · 🏆 ${d.wins}승 (${wr}%) · 🌟 최고점수 ${d.bestScore} · 🏰 최고층 ${d.bestFloor}층`+
      (d.chars?` · ${Object.entries(d.chars).map(([c,w])=>({warrior:'🧙',rogue:'🥷',mage:'🔮'}[c]+w).replace('undefined',c)).join(' ')}` :'');
  }
};

/* ═══ 보스 인트로 ═══ */
function showBossIntro(eid, cb, isEmpowered, empPrefix){
  const def=ENEMIES[eid];if(!def)return cb();
  const panel=document.getElementById('boss-intro');
  if(!panel)return cb();
  document.getElementById('boss-intro-ico').textContent=def.i;
  document.getElementById('boss-intro-name').textContent=isEmpowered?`${empPrefix||'강화된'} ${def.n}`:def.n;
  document.getElementById('boss-intro-name').style.color=isEmpowered?'#ff7030':'#ff5050';
  const baseDesc={
    guardian:'고대 문명의 수호자. 분노할수록 강해진다.',
    hexaghost:'저주의 망령. 덱을 타락시킨다.',
    slime_boss:'거대 슬라임. 분열로 더 강해진다.',
    mirror_wraith:'거울 속 존재. 플레이어의 힘을 모방한다.',
    time_eater:'시간을 먹는 자. 기력을 갉아먹는다.',
    collector:'불멸의 수집가. 뒤늦게 진가를 드러낸다.',
    automaton:'기계 자동인형. 다단 페이즈로 강화된다.',
    rift_lord:'균열의 지배자. 차원을 찢어 공격한다.',
    wraith_king:'망령들의 왕. 끝없이 부하를 불러낸다.',
    corrupt_heart:'첨탑의 심장. 모든 타락의 근원 — 최후의 시련.',
    awakened_one:'잠들어 있던 고대의 존재. 깨우면 돌이킬 수 없다.',
  }[eid]||'강적이 나타났다!';
  document.getElementById('boss-intro-sub').textContent=isEmpowered?`⚠ 정예화됨! HP+35%, 공격력+20% (보상 대폭 증가) — ${baseDesc}`:baseDesc;
  panel.classList.add('show');
  Audio_.sfx('phase');
  if(isEmpowered){
    const stageEl=document.getElementById('stage');
    if(stageEl){const r=stageEl.getBoundingClientRect();FX.burst(r.width/2,r.height/2,'#ff5020',24,{speed:6,gravity:.05});}
  }
  const dismiss=()=>{panel.classList.remove('show');panel.removeEventListener('click',dismiss);cb();};
  setTimeout(()=>panel.addEventListener('click',dismiss),600);
}


/* ═══ 승천 시스템 ═══ */
const ASCENSION_EFFECTS=[
  {n:'승천 1',  d:'상점 카드 가격 +25%'},
  {n:'승천 2',  d:'저주 카드 1장으로 시작'},
  {n:'승천 3',  d:'엘리트 적 HP +10%'},
  {n:'승천 4',  d:'보스 HP +10%'},
  {n:'승천 5',  d:'시작 금화 -20'},
  {n:'승천 6',  d:'일반 적 HP +10%'},
  {n:'승천 7',  d:'보상 카드 선택지 -1'},
  {n:'승천 8',  d:'저주 카드 2장으로 시작'},
  {n:'승천 9',  d:'모든 적 공격력 +10%'},
  {n:'승천 10', d:'보스가 더 강화됨'},
  {n:'승천 11', d:'상점 포션 없음'},
  {n:'승천 12', d:'엘리트 HP +20%'},
  {n:'승천 13', d:'시작 HP -5'},
  {n:'승천 14', d:'저주 카드 3장으로 시작'},
  {n:'승천 15', d:'보상 카드 모두 저하'},
  {n:'승천 16', d:'모든 적 HP +25%'},
  {n:'승천 17', d:'보스 HP +20%'},
  {n:'승천 18', d:'시작 유물 없음'},
  {n:'승천 19', d:'포션 슬롯 2개로 축소'},
  {n:'승천 20', d:'HP 회복 불가 (모닥불 업그레이드만)'},
];
let G_ASC=0; // 현재 승천 레벨 (localStorage에서 불러옴)

function loadAscension(){
  try{G_ASC=parseInt(localStorage.getItem('spire_asc_'+selCharId)||'0');}catch{G_ASC=0;}
}
function unlockNextAscension(charId){
  try{
    const cur=parseInt(localStorage.getItem('spire_asc_'+charId)||'0');
    const next=Math.min(20,cur+1);
    localStorage.setItem('spire_asc_'+charId,next);
    return next;
  }catch{return 0;}
}
function applyAscension(g){
  const lvl=G_ASC;
  if(lvl<=0)return;
  if(lvl>=2){const curses=[{...C.curse_regret},{...C.curse_regret}];g.deck.push(curses[0]);if(lvl>=8)g.deck.push(curses[1]);if(lvl>=14)g.deck.push({...C.curse_clumsy});}
  if(lvl>=5)g.gold=Math.max(0,g.gold-20);
  if(lvl>=13)g.p.hp=Math.max(1,g.p.hp-5);
  if(lvl>=18)g.relics=[];
  if(lvl>=19){g.potions=[null,null];}
}
function getAscEnemyMul(type){
  const lvl=G_ASC;
  if(type==='boss')return 1+(lvl>=4?.1:0)+(lvl>=10?.1:0)+(lvl>=17?.2:0);
  if(type==='e')  return 1+(lvl>=3?.1:0)+(lvl>=12?.2:0);
  return 1+(lvl>=6?.1:0)+(lvl>=16?.25:0);
}
function getAscDmgMul(){return 1+(G_ASC>=9?.1:0);}

/* ═══════════════ GAME LOGIC ═══════════════ */
