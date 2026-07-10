/* 전역 게임 상태(G) 및 게임 시작/재시작/화면 전환 */
let G={},selCharId='warrior',deckMode=null;


function changeAsc(delta){
  const maxUnlocked=parseInt(localStorage.getItem('spire_asc_'+selCharId)||'0');
  const prev=G_ASC;
  G_ASC=Math.max(0,Math.min(maxUnlocked,G_ASC+delta));
  Audio_.init();
  if(G_ASC!==prev)Audio_.sfx('click');
  else Audio_.sfx('click'); // 한계에 도달해도 클릭감은 줌
  updateAscUI();
}
function updateAscUI(){
  const el=document.getElementById('asc-level');
  const desc=document.getElementById('asc-desc');
  const unlock=document.getElementById('asc-unlock');
  if(!el)return;
  const maxUnlocked=parseInt(localStorage.getItem('spire_asc_'+selCharId)||'0');
  el.textContent=G_ASC===0?'승천 없음':`승천 ${G_ASC}`;
  el.style.color=G_ASC===0?'#7060a0':G_ASC>=10?'#ff8040':'#c886ff';
  desc.textContent=G_ASC===0?'기본 난이도':(ASCENSION_EFFECTS[G_ASC-1]?.d||'');
  unlock.textContent=maxUnlocked<20?`클리어하면 승천 ${maxUnlocked+1} 해금`:
    (maxUnlocked===0?'클리어하면 승천 1 해금':'승천 20 달성! 전부 해금됨');
}

function selChar(el){
  Audio_.init();Audio_.sfx('select');
  document.querySelectorAll('.char-card').forEach(e=>e.classList.remove('sel'));
  el.classList.add('sel');selCharId=el.dataset.c;
  loadAscension();G_ASC=0;updateAscUI();
  if(!G_MUTATOR)rollMutator();
  renderMutatorCard();
}
function rerollMutator(){
  Audio_.sfx('click');
  rollMutator();
  renderMutatorCard();
}
function renderMutatorCard(){
  const card=document.getElementById('mutator-card');
  if(!card||!G_MUTATOR)return;
  card.style.display='block';
  document.getElementById('mut-ico').textContent=G_MUTATOR.i;
  document.getElementById('mut-name').textContent=G_MUTATOR.id==='none'?'이번 런: 변이 없음':`이번 런 변이: ${G_MUTATOR.n}`;
  document.getElementById('mut-desc').textContent=G_MUTATOR.desc;
  document.getElementById('mut-risk').textContent=G_MUTATOR.risk?`⚠ ${G_MUTATOR.risk}`:'';
  document.getElementById('mut-reward').textContent=G_MUTATOR.reward?`✦ ${G_MUTATOR.reward}`:'';
}
function startGame(mode){
  Audio_.init();Audio_.resume();Audio_.startMusic();Audio_.sfx('relic');
  const ch=CHARS[selCharId];
  const dc=DIFF_CFG[G_DIFF];
  const startHp=Math.round(ch.hp*dc.startHp);
  G={charId:selCharId,diff:G_DIFF,
    p:{hp:startHp,maxHp:startHp,block:0,str:0,dex:0,statuses:{},loseStr:0,painStacks:0,demonForm:0,zapStacks:0},
    deck:ch.deck.map(id=>({...C[id]})),draw:[],disc:[],hand:[],
    en:ch.en,maxEn:ch.en,gold:Math.max(0,99+dc.goldBonus),floor:0,
    relics:[{...RELICS[ch.relic],id:ch.relic}],potions:[null,null,null],
    enemy:null,turn:0,ramp:0,combo:0,nibCount:0,flowerCnt:0,smithUsed:false,rewardGold:0,phase:'map'};
  // 업적 초기화
  Object.values(ACHIEVEMENTS).forEach(a=>{a.done=false;if(a.bosses)a.bosses=new Set();});
  STORE.render();
  MAP_LAYOUT=genMap();
  // 보스 러시 모드: 보스 3연전 전용 맵 + 시작 보너스 (유물 1개 + 골드 80)
  if(mode==='rush'){
    MAP_LAYOUT=genBossRushMap();
    G._bossRush=true;
    G.gold+=80;
    addRandRelic(G);
    lg('👑 보스 러시! 보스 3연전을 돌파하세요');
  }
  applyAscension(G);
  // 영혼의 제단: 영구 업그레이드 적용
  {
    const m=loadMeta();
    if(m.hp){G.p.maxHp+=5*m.hp;G.p.hp+=5*m.hp;}
    if(m.gold)G.gold+=25*m.gold;
    if(m.potion)addPotion(G);
    if(m.crit)G._metaCrit=.03*m.crit;
    if(m.rest)G._metaRest=.1*m.rest;
  }
  // 현상금 2개 무작위 배정
  G.bounties=shuffle([...BOUNTIES]).slice(0,2).map(b=>({...b,prog:0,done:false}));
  setTimeout(()=>lg(`💰 현상금: ${G.bounties.map(b=>`${b.i}${b.n}`).join(' · ')} (맵에서 확인)`),600);
  // 변이 적용 (이번 런의 고유 조건)
  if(G_MUTATOR&&G_MUTATOR.onStart){
    G_MUTATOR.onStart(G);
    G.mutatorId=G_MUTATOR.id;
    if(G_MUTATOR.id!=='none')lg(`${G_MUTATOR.i} ${G_MUTATOR.n} 적용!`);
  }
  showScreen('map-screen');renderMap();updHUD();
  // HUD 툴팁 초기화
  const hudTips=[
    ['hhp','체력','현재 HP / 최대 HP','0이 되면 게임 오버'],
    ['hen','에너지','현재 에너지 / 최대 에너지','매 턴 초기화, 카드 사용 시 소비'],
    ['hdk','덱','덱 총 카드 수','클릭하면 덱 확인'],
    ['hgd','골드','보유 골드','상점에서 카드·유물·포션 구매'],
    ['hfl','층','현재 층 / '+MAP_LAYOUT.length+'층',mode==='rush'?'보스 러시: 보스 3연전':'Act1: 1~9 · Act2: 10~15 · Act3: 16~21층'],
    ['hasc','승천','현재 승천 레벨','높을수록 게임이 어려워집니다'],
  ];
  hudTips.forEach(([id,n,d,s])=>{const el=document.getElementById(id);if(el?.parentElement)GT.bind(el.parentElement,n,d,s)});
}
function restart(again){
  Audio_.sfx('click');Audio_.stopMusic();
  ['ov','boss-intro','inspect','help-panel'].forEach(id=>document.getElementById(id)?.classList.remove('show'));
  const _ch=G.charId||selCharId, _rush=!!G._bossRush;
  G={};
  G_MUTATOR=null;
  STORE.render();
  if(window.__REACT_SHELL__){
    // React 셸: 타이틀 페이지 복귀(또는 같은 캐릭터 즉시 재도전)를 셸에 위임
    window.dispatchEvent(new CustomEvent('spire:exit',{detail:{again:!!again,charId:_ch,rush:_rush}}));
  }else{
    showScreen('title-screen');
    if(again)setTimeout(()=>document.querySelector('.char-card[data-c='+_ch+']')?.click(),100);
  }
}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active')}

