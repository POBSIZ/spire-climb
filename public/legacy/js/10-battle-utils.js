/* 전투 보조 함수: 셔플, 상태이상, 방어막, 피해 계산, 로그, 카드 효과 미리보기/업그레이드 */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function SE(t,k,v){t.statuses=t.statuses||{};t.statuses[k]=Math.max(0,(t.statuses[k]||0)+v);if(t.statuses[k]===0)delete t.statuses[k];
  if(k==='poison'&&t===G.enemy)checkAchieve('poison_master');}
function BL(g,n){
  let base=n+(g.p.dex||0);
  if(g.p.perks?.tank)base=Math.floor(base*1.25);
  const total=Math.max(0,base);g.p.block=(g.p.block||0)+total;lg(`🛡 막기 ${total}`);
  if(total>0&&g===G)floatTxt('p-sprite','🛡+'+total,'#78c8ff',{size:16});
  if(g===G)setTimeout(()=>checkAchieve('block_tower'),50);Audio_.sfx('block');FX.rel('p-sprite','#52a4e8',8,{speed:2,up:1})}
function BLE(e,n){e.block=(e.block||0)+n}
/* 카드 소각 공통 처리: 버림더미로 보내지 않고, 소각 반응(유물·무통증)을 발동 */
function exhaustCard(g){
  g.relics.filter(r=>r.ev==='exhaust').forEach(r=>r.fn&&r.fn(g));
  if(g.p.painStacks)BL(g,g.p.painStacks*3);
}
function DR(g,n){
  for(let i=0;i<n;i++){
    if(!g.draw.length){g.draw=shuffle([...g.disc]);g.disc=[];}
    if(!g.draw.length)break;
    const drawn={...g.draw.pop()};
    // curse_clumsy: 손패에 있으면 드로우한 카드를 버림더미로
    // corruption: 스킬카드 0코스트
    if(g.p?.corruption && drawn.t==='skl'){drawn.c=0;}
    if(g.hand.some(c=>c.id==='curse_clumsy')){
      g.disc.push(drawn);
      lg('🐢 둔함: 드로우한 카드 버려짐!');
    } else {
      g.hand.push(drawn);
    }
  }
  Audio_.sfx('draw');
}

function D(g,e,base,doLog=true,ret=false){
  let d=Math.max(0,base+(g.p.str||0)+(g._strikeDummyBonus||0));
  if(e.statuses&&e.statuses.vuln){const vMul=g.relics?.find(r=>r.id==='papers')?1.75:1.5;d=Math.floor(d*vMul);}
  if(g.p.statuses&&g.p.statuses.weak)d=Math.floor(d*.75);
  if(e.statuses&&e.statuses.frozen)d=Math.floor(d*1.25);
  // 전장 효과: 양측 공통 피해 배율
  if(g.fieldFx?.id==='mist')d=Math.floor(d*.8);
  if(g.fieldFx?.id==='blood_moon')d=Math.floor(d*1.25);
  const pn=g.relics.find(r=>r.ev==='attack');if(pn&&pn.fn(g))d*=2;
  // 크리티컬: 10% 확률로 1.5배 (콤보 3 이상 +10%, 변이 '광폭한 세계' +10%)
  let crit=false;
  if(d>0&&Math.random()<(.1+((g.combo||0)>=3?.1:0)+(g._critBoost?.1:0)+(g._metaCrit||0))){d=Math.floor(d*1.5);crit=true;}
  let act=d;
  if(e.block>0){const ab=Math.min(e.block,d);e.block-=ab;act-=ab}
  const _hpBefore=e.hp;
  e.hp=Math.max(0,e.hp-act);
  // 오버킬: 처치 시 초과 피해의 절반을 보너스 골드로 (최대 20)
  if(_hpBefore>0&&e.hp<=0&&act-_hpBefore>=8&&g===G){
    const ov=Math.min(20,Math.floor((act-_hpBefore)/2));
    g._overkillGold=(g._overkillGold||0)+ov;
    floatTxt('e-sprite',`💥오버킬 +${ov}G`,'#ffd84a',{size:20});
  }
  if(doLog)lg(crit?`💥 크리티컬! ${act} 피해!`:`⚔ ${act} 피해!`);
  if(g===G&&act>=25)addBountyProgress('bighit');
  checkAchieve('big_hit',act);
  Audio_.sfx(crit?'crit':act>=18?'heavy':'attack');
  const spr=document.getElementById('e-sprite');
  if(spr){spr.classList.remove('shk');void spr.offsetWidth;spr.classList.add('shk')}
  FX.rel('e-sprite',e.t==='boss'?'#ff4040':'#ff7838',Math.min(8+Math.floor(act/4),26),{speed:3});
  FX.rel('e-sprite','#ffd060',4,{speed:5,size:2});
  if(crit){
    FX.rel('e-sprite','#ffe040',22,{speed:6,size:3,up:2});
    FX.rel('e-sprite','#fff0a0',10,{speed:8,size:2});
    flashScreen('rgba(255,220,80,.28)',180);
    floatTxt('e-sprite','💥'+Math.round(act)+'!','#ffe040',{crit:true,size:34});
    shakeStage(true);
  }else{
    // 피해량에 비례해 숫자 크기 확대 (20→24px, 40+→36px)
    const sz=Math.min(36,20+Math.floor(act/3));
    floatTxt('e-sprite','-'+Math.round(act),e.t==='boss'?'#ff5252':'#ff8a3a',{size:sz});
    if(act>=25)flashScreen('rgba(255,80,50,.18)',140);
  }
  if(act>=15&&!crit)shakeStage(false);
  // strike_dummy 유물: 강타 포함 카드 피해+3
  // (playCard에서 c.n에 '강타' 포함 여부로 체크 — 직접 D호출 전에 적용)
  // 퍼크: 베서커 (HP 50% 이하 공격+50%)
  if(g.p.perks?.berserker&&g.p.hp<=g.p.maxHp/2&&act>0){
    const bonus=Math.floor(act*.5);
    g.enemy.hp=Math.max(0,g.enemy.hp-bonus);
    floatTxt('e-sprite','⚔+'+bonus,'#ff2020');
    FX.rel('p-sprite','#ff3030',6,{speed:4,up:2});
  }
  // 퍼크: 결투사 (첫 공격 +8)
  if(g.p.perks?.duelist&&!g.p._duelistUsed&&act>0){
    g.enemy.hp=Math.max(0,g.enemy.hp-8);g.p._duelistUsed=true;
    floatTxt('e-sprite','🤺+8','#ffd060');
    FX.rel('e-sprite','#ffd060',8,{speed:4});
  }
  g.attackedThisTurn=true;
  if(e.specialHp)e.specialHp(g,e);
  if(e.hp<=0)setTimeout(()=>winBattle(),350);
  if(ret)return act;
}
const _logHist=[];
function lg(msg){
  // 전투 화면: 기존 로그 히스토리 박스
  const el=document.getElementById('blog');
  if(el && G.phase==='battle'){
    _logHist.unshift(msg);if(_logHist.length>3)_logHist.pop();
    el.innerHTML=_logHist.map((m,i)=>`<div style="opacity:${1-i*.3};font-size:${12-i}px">${m}</div>`).join('');
  }
  // 이벤트 화면: 결과 박스에 누적 표시
  if(G.phase==='event'){
    const evr=document.getElementById('ev-result');
    if(evr){
      evr.style.display='block';
      evr.innerHTML=(evr.innerHTML?evr.innerHTML+'<br>':'')+msg;
    }
  }
  // 모닥불/상점/보상/퍼크/덱: 토스트로 표시
  if(G.phase==='rest'||G.phase==='shop'||G.phase==='reward'||G.phase==='perk'||G.phase==='map'){
    showToast(msg);
  }
}
let _toastTimer=null;
function showToast(msg){
  let t=document.getElementById('toast-msg');
  if(!t){
    t=document.createElement('div');
    t.id='toast-msg';
    t.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:rgba(14,8,38,.95);border:1px solid #5838a8;border-radius:10px;padding:9px 16px;font-size:12.5px;color:#d8c8ff;z-index:9994;box-shadow:0 8px 24px rgba(0,0,0,.6);max-width:80%;text-align:center;pointer-events:none';
    (document.getElementById('stage')||document.body).appendChild(t);
  }
  t.textContent=msg;
  t.style.opacity='0';t.style.display='block';
  t.style.animation='none';void t.offsetWidth;
  t.style.animation='toastIn .3s forwards';
  t.style.opacity='1';
  clearTimeout(_toastTimer);
  _toastTimer=setTimeout(()=>{
    t.style.animation='toastOut .3s forwards';
    setTimeout(()=>{t.style.display='none';},280);
  },2200);
}
/* ═══════════════ 카드 효과 드라이런(미리보기) 엔진 ═══════════════
   카드의 fn()을 가짜 상태에서 실행해 D()/BL()/SE()/DR() 호출을 가로채고,
   실제로 게임 상태를 바꾸지 않으면서 "지금 쓰면 정확히 얼마가 나오는지"를 계산한다.
   모든 카드에 자동으로 적용되므로 카드 추가/수정 시 별도 매핑이 필요 없다. */
function previewCardEffect(card,kindAcrossUpgrade){
  if(!G||!G.p)return null;
  const fn=card.fn||C[card.id]?.fn;
  if(!fn)return null;
  // 현재 플레이어/적 상태를 복제 (실제 G를 건드리지 않기 위함)
  // 주의: draw/disc/deck 배열과 손패 카드 객체까지 복사해야 함 — 이전엔 실제 배열을
  // 참조해서, 전력방출·곡예·무모돌격 등의 미리보기가 렌더링될 때마다 진짜 버림더미에
  // 카드를 밀어 넣어 리셔플 후 손패에 카드가 반복 증식하는 버그가 있었음
  const gClone={
    ...G,
    p:{...G.p,statuses:{...(G.p.statuses||{})}},
    hand:(G.hand||[]).map(c=>({...c})),
    deck:[...(G.deck||[])],
    draw:(G.draw||[]).map(c=>({...c})),
    disc:(G.disc||[]).map(c=>({...c})),
    potions:[...(G.potions||[])],
    relics:G.relics||[],
  };
  const eClone=G.enemy?{...G.enemy,statuses:{...(G.enemy.statuses||{})}}:
    {hp:999,maxHp:999,block:0,statuses:{},str:0,t:'n'};
  const events=[]; // 기록된 효과들
  // D()/BL()/SE()/DR()를 가로채는 로컬 버전 — 전역 함수는 건드리지 않음
  const origD=window._origD||D, origBL=window._origBL||BL, origSE=window._origSE||SE, origDR=window._origDR||DR;
  let totalDmg=0, totalBlock=0, drawCount=0;
  const fakeD=(g,e,base,doLog,ret)=>{
    let d=Math.max(0,base+(gClone.p.str||0)+(gClone._strikeDummyBonus||0));
    let vulnApplied=false, weakApplied=false, frozenApplied=false;
    if(eClone.statuses&&eClone.statuses.vuln){const vMul=gClone.relics?.find(r=>r.id==='papers')?1.75:1.5;d=Math.floor(d*vMul);vulnApplied=true;}
    if(gClone.p.statuses&&gClone.p.statuses.weak){d=Math.floor(d*.75);weakApplied=true;}
    if(eClone.statuses&&eClone.statuses.frozen){d=Math.floor(d*1.25);frozenApplied=true;}
    if(G.fieldFx?.id==='mist')d=Math.floor(d*.8);
    if(G.fieldFx?.id==='blood_moon')d=Math.floor(d*1.25);
    let act=d;
    if(eClone.block>0){const ab=Math.min(eClone.block,d);eClone.block-=ab;act-=ab;}
    eClone.hp=Math.max(0,eClone.hp-act);
    totalDmg+=act;
    events.push({type:'dmg',base,str:gClone.p.str||0,raw:base+(gClone.p.str||0),final:act,vuln:vulnApplied,weak:weakApplied,frozen:frozenApplied,blocked:d-act});
    return act;
  };
  const fakeBL=(g,n)=>{
    let base=n+(gClone.p.dex||0);
    let tankApplied=false;
    if(gClone.p.perks?.tank){base=Math.floor(base*1.25);tankApplied=true;}
    const total=Math.max(0,base);
    gClone.p.block=(gClone.p.block||0)+total;
    totalBlock+=total;
    events.push({type:'block',base:n,dex:gClone.p.dex||0,tank:tankApplied,final:total});
  };
  const fakeSE=(t,k,v)=>{
    events.push({type:'status',key:k,val:v,target:t===eClone?'enemy':'player'});
  };
  const fakeDR=(g,n)=>{drawCount+=n;events.push({type:'draw',n});};
  // 전역 함수를 임시 교체 (function 선언은 식별자 재할당, const 객체는 메서드만 교체)
  // updHUD/renderHand/renderBattle도 반드시 스텁 — 미리보기 중 실제 렌더가 돌면
  // renderHand→미리보기→updHUD→renderBattle→renderHand… 재귀로 화면이 반복 갱신됨
  const g_D=D, g_BL=BL, g_SE=SE, g_DR=DR, g_lg=lg;
  const g_updHUD=updHUD, g_renderHand=renderHand, g_renderBattle=renderBattle, g_updCombo=updCombo;
  const g_exhaust=typeof exhaustCard==='function'?exhaustCard:null;
  const g_shake=shakeStage, g_flash=typeof flashScreen==='function'?flashScreen:null;
  const g_AudioSfx=Audio_.sfx, g_FXRel=FX.rel, g_FXBurst=FX.burst;
  try{
    D=fakeD; BL=fakeBL; SE=fakeSE; DR=fakeDR;
    lg=()=>{}; // 로그 억제
    updHUD=()=>{};renderHand=()=>{};renderBattle=()=>{};updCombo=()=>{};
    shakeStage=()=>{};if(g_flash)flashScreen=()=>{};
    if(g_exhaust)exhaustCard=()=>{events.push({type:'exhaust'})}; // 유물 부수효과(죽은가지 등) 차단
    Audio_.sfx=()=>{};
    FX.rel=()=>{};FX.burst=()=>{};
    fn(gClone,eClone);
  }catch(err){
    // 일부 카드는 DOM 의존 때문에 실패할 수 있음 — 조용히 무시
  }finally{
    D=g_D; BL=g_BL; SE=g_SE; DR=g_DR; lg=g_lg;
    updHUD=g_updHUD; renderHand=g_renderHand; renderBattle=g_renderBattle; updCombo=g_updCombo;
    shakeStage=g_shake;if(g_flash)flashScreen=g_flash;
    if(g_exhaust)exhaustCard=g_exhaust;
    Audio_.sfx=g_AudioSfx; FX.rel=g_FXRel; FX.burst=g_FXBurst;
  }
  return {events,totalDmg,totalBlock,drawCount};
}

/* 드라이런 결과를 사람이 읽는 문장으로 변환 */
function explainCardEffect(card){
  const result=previewCardEffect(card);
  if(!result||!result.events.length)return null;
  const lines=[];
  result.events.forEach(ev=>{
    if(ev.type==='dmg'){
      let parts=[`${ev.base}`];
      if(ev.str)parts.push(`근력 ${ev.str>0?'+':''}${ev.str}`);
      let line=`피해 ${parts.join(' ')} = ${ev.raw}`;
      const mods=[];
      if(ev.vuln)mods.push('취약(×1.5~1.75)');
      if(ev.weak)mods.push('약화(×0.75)');
      if(ev.frozen)mods.push('빙결(×1.25)');
      if(mods.length)line+=` → ${mods.join('+')} 적용`;
      if(ev.blocked>0)line+=` → 적 막기 -${ev.blocked}`;
      line+=` → 최종 ${ev.final} 피해`;
      lines.push({icon:'⚔',text:line,highlight:ev.final});
    } else if(ev.type==='block'){
      let parts=[`${ev.base}`];
      if(ev.dex)parts.push(`민첩 ${ev.dex>0?'+':''}${ev.dex}`);
      let line=`막기 ${parts.join(' ')}`;
      if(ev.tank)line+=' → 탱커 퍼크(×1.25)';
      line+=` → 최종 ${ev.final} 막기`;
      lines.push({icon:'🛡',text:line,highlight:ev.final});
    } else if(ev.type==='status'){
      const nm=STATUS_INFO[ev.key]?.n||ev.key;
      lines.push({icon:'✨',text:`${ev.target==='enemy'?'적':'나'}에게 ${nm} ${ev.val>0?'+':''}${ev.val} 부여`,highlight:null});
    } else if(ev.type==='draw'){
      lines.push({icon:'🎴',text:`카드 ${ev.n}장 드로우`,highlight:null});
    }
  });
  return lines;
}

function upCard(c){const def=C[c.id];if(!def||c.upgraded)return;
  if(def.up){if(def.up.n)c.n=def.up.n;if(def.up.d)c.d=def.up.d;if(def.up.c!==undefined)c.c=def.up.c}
  else if(def.upfn){c.n=(def.n)+'+'}
  if(def.upfn)c.fn=def.upfn;
  c.upgraded=true;}
function isUpgradeable(c){return !c.upgraded&&(C[c.id]?.up||C[c.id]?.upfn)}
function updCombo(){const bar=document.getElementById('combo-bar');if(!bar)return;if(G.combo>0){bar.innerHTML=`<span class="combo-glow">🔥 콤보 ×${G.combo} — 베기 +${G.combo*2} 피해!</span>`;checkAchieve('combo_king');}else bar.innerHTML='';}

