/* 전투 핵심 로직: 턴 진행, 카드 사용, 적 턴, 승리 처리 */
function startBattle(eid,isTreasure,isEmpowered,empPrefix){
  const def=ENEMIES[eid];
  if(def?.t==='boss'){
    showBossIntro(eid,()=>_doBattle(eid,isTreasure,isEmpowered,empPrefix),isEmpowered,empPrefix);
  } else {
    _doBattle(eid,isTreasure,isEmpowered,empPrefix);
  }
}
function _doBattle(eid,isTreasure,isEmpowered,empPrefix){
  G.phase='battle';const def=ENEMIES[eid];
  G._treasureBattle=!!isTreasure;
  G._empoweredBattle=!!isEmpowered;
  // 보물방 변형: 적 HP+30%, 처치시 확정 유물+추가골드
  const treasureHpMul=isTreasure?1.3:1;
  // 정예화 변이: HP+35%, 공격력+20%, 보상 골드+40%
  const empHpMul=isEmpowered?1.35:1;
  const empDmgMul=isEmpowered?1.2:1;
  // 난이도·승천·변이 배율 — 맵 툴팁에 표기만 되고 실제 전투엔 미적용이던 것을 적용
  const diffMul=DIFF_CFG[G.diff||0]?.emMul||1;
  const ascMul=getAscEnemyMul(def.t==='boss'?'boss':def.t==='e'?'e':'n');
  const mutMul=G._mutantHpMul||1;
  const totalHpMul=treasureHpMul*empHpMul*diffMul*ascMul*mutMul;
  G.enemy={...def,id:eid,hp:Math.round(def.hp*totalHpMul),maxHp:Math.round(def.hp*totalHpMul),block:0,statuses:{},patIdx:0,str:0,intent:def.pat[0],
    dmg:def.dmg?Math.round(def.dmg*empDmgMul*getAscDmgMul()):def.dmg,
    n:isEmpowered?`${empPrefix||'강화된'} ${def.n}`:def.n};
  G.p.block=0;G.p.statuses={};G.ramp=0;G.combo=0;G.turn=0;
  G.cardsPlayedThisTurn=0;G.glassCount=0;
  // 파워/전투 자원은 전투 단위로 초기화 — 이전엔 악마형태·부패 등이 영구 지속되어
  // 파워 하나로 이후 모든 전투가 무의미해졌음. 영구 효과(근력·permZap)는 유지.
  G.p.demonForm=0;G.p.berserk=0;G.p.corruption=false;G.p.caltrops=0;
  G.p.painStacks=0;G.p.zapStacks=0;G.p.predator=0;G.p.loseStr=0;
  G.puzzleUsed=false;G.attackedThisTurn=false;G._winPending=false;G._caltropsAppliedThisTurn=false;
  G._overkillGold=0;G._rerollUsed=false;G._cardsThisBattle=0;
  // 전장 효과: 일반 전투(비보물·비정예화)의 20%에 무작위 필드 적용
  G.fieldFx=null;
  if(!isTreasure&&!isEmpowered&&def.t==='n'&&Math.random()<.2){
    const pool=FIELD_FX.filter(f=>!f.mageOnly||G.charId==='mage');
    G.fieldFx=pool[Math.floor(Math.random()*pool.length)];
    setTimeout(()=>lg(`${G.fieldFx.i} 전장 효과: ${G.fieldFx.n} — ${G.fieldFx.d}`),400);
  }
  // ice_cream 유물: 이월 에너지는 maxEn이 아닌 첫 턴 en 보너스로만 적용
  G._iceCreamBonus=G.p.savedEn||0;G.p.savedEn=0;
  G.draw=shuffle([...G.deck]);G.disc=[];G.hand=[];
  // (부패의 0코스트화는 DR()의 드로 복사본에서 처리 — 덱 원본을 변조하면 안 됨)
  G._battleStartBlock=0;
  G.relics.filter(r=>r.ev==='battleStart').forEach(r=>r.fn&&r.fn(G));
  // 퍼크 효과
  const pk=G.p.perks||{};
  if(pk.scholar){DR(G,1);lg('📚 학자: +1장!')}
  if(pk.fortress){G._battleStartBlock+=12;lg('🏰 요새: 막기12!')}
  if(pk.cursed){const cn=G.deck.filter(c=>c.t==='curse').length;if(cn>0){G.p.str+=cn*2;lg('💀 저주의힘: 근력+'+cn*2+'!')}}
  if(G._ironWillBlock){G._battleStartBlock+=G._ironWillBlock;}
  const ez=document.getElementById('enemy-zone');ez.className='enemy-zone'+(def.t==='boss'?' boss-z':def.t==='e'?' elite-z':'')+(isTreasure?' treasure-z':'');
  document.getElementById('e-sprite').classList.remove('dead');
  showScreen('battle-screen');
  document.getElementById('p-sprite').textContent=CHARS[G.charId].icon;
  document.getElementById('p-name-b').textContent=CHARS[G.charId].name;
  const isBoss=ENEMIES[eid]?.t==='boss';
  if(isBoss){Audio_.stopMusic();setTimeout(()=>Audio_.startMusic(true),200);}
  else Audio_.sfx('click');
  // 첫 전투 1회: 상세보기 기능 안내
  if(!localStorage.getItem('spire_hint_inspect')){
    localStorage.setItem('spire_hint_inspect','1');
    setTimeout(()=>showToast('💡 카드/유물을 길게 누르거나 우클릭하면 상세 설명과 용어 풀이를 볼 수 있어요'),1200);
  }
  startTurn();
}
function startTurn(){
  G._turnBusy=false;
  G.turn++;G.en=G.maxEn;G.p.block=0;G.combo=0;G.cardsPlayedThisTurn=0;G.p._duelistUsed=false;
  G.attackedThisTurn=false;
  // 전투 시작 막기 보너스 (유물/퍼크/변이) - 첫 턴 막기 리셋 이후 적용
  if(G.turn===1&&G._battleStartBlock){
    BL(G,G._battleStartBlock);
    G._battleStartBlock=0;
  }
  // art_of_war 보너스 에너지
  if(G._artOfWarBonus){G.en=Math.min(G.maxEn+G._artOfWarBonus,G.en+G._artOfWarBonus);G._artOfWarBonus=0;}
  // ice_cream: 첫 턴에만 이월 에너지 추가 (maxEn 변경 없음)
  if(G.turn===1&&G._iceCreamBonus){G.en=Math.min(G.maxEn+G._iceCreamBonus,G.en+G._iceCreamBonus);G._iceCreamBonus=0;}
  if(G.p.demonForm){const _d=(G.p.demonForm===2?3:2);G.p.str+=_d;gainFx('😈 악마형태: 근력 +'+_d,'#ff9090');Audio_.sfx('buff')}
  // 광폭화 파워: 매턴 에너지 추가
  if(G.p.berserk){G.en=Math.min(G.maxEn+G.p.berserk,G.en+G.p.berserk);lg('🤬광폭화: 에너지+'+G.p.berserk);gainFx('🤬 에너지 +'+G.p.berserk,'#ffd060')}
  // predator 이월 드로
  if(G.p.predator){DR(G,G.p.predator);lg('🐆 포식자: +'+G.p.predator+'장!');G.p.predator=0}
  // 영구 마나 (consume 카드)
  if(G.p.permZap){G.p.zapStacks=(G.p.zapStacks||0)+G.p.permZap}
  G.relics.filter(r=>r.ev==='turnStart').forEach(r=>r.fn&&r.fn(G));
  // 전장 효과 (턴 시작)
  if(G.fieldFx){
    if(G.fieldFx.id==='ember'){SE(G.p,'burn',1);if(G.enemy)SE(G.enemy,'burn',1);lg('🌋 화염지대: 양측 화상+1');}
    if(G.fieldFx.id==='mana_storm'){G.p.zapStacks=(G.p.zapStacks||0)+1;}
  }
  DR(G,5-(G._drawPenalty||0)+(G.fieldFx?.id==='tailwind'?1:0));
  // 저주 처리
  G.hand.filter(c=>c.id==='curse_pain').forEach(()=>{G.p.block=Math.max(0,G.p.block-1)});
  G.hand.filter(c=>c.id==='curse_wound').forEach(()=>{G.p.hp=Math.max(0,G.p.hp-1);updHUD()});
  // caltrops 패시브
  if(G.p.caltrops){/* 적 공격시 발동 - enemyTurn에서 처리 */}
  renderBattle();lg(`── 턴 ${G.turn} ──`);updCombo();
  showTurnBanner(`턴 ${G.turn}`,'#c8b0ff');
}
function playCard(i,el){
  if(_inspecting)return;
  const c=G.hand[i];if(!c)return;
  let cost=c.c===-1?G.en:c.c;
  // blood_for_blood: 받은 피해 12당 코스트 -1
  if(c.id==='blood_for_blood'){
    const dmgTaken=Math.round(G.p.maxHp-G.p.hp);
    cost=Math.max(0,4-Math.floor(dmgTaken/12));
    c._realCost=cost; // 툴팁용
  }
  // 부패: 스킬카드 0코스트+소멸
  if(G.p.corruption&&c.t==='skl'){cost=0;c.exhaust=true}
  if(G.en<cost){lg('⚡ 에너지 부족!');Audio_.sfx('click');return}
  Audio_.sfx('card');
  G.xEnergy=cost;
  G.en-=cost;G.hand.splice(i,1);
  G.cardsPlayedThisTurn=(G.cardsPlayedThisTurn||0)+1;
  G._cardsThisBattle=(G._cardsThisBattle||0)+1;
  if(G._cardsThisBattle>=12)addBountyProgress('cards12');
  if(c.exhaust)exhaustCard(G);
  else G.disc.push({...c});
  const _cb={str:G.p.str||0,dex:G.p.dex||0,hp:G.p.hp,zap:G.p.zapStacks||0};
  G.relics.filter(r=>r.ev==='cardPlayed').forEach(r=>r.fn&&r.fn(G));
  // strike_dummy: 이름에 '강타' 포함 카드 피해+3
  if(G.relics.find(r=>r.id==='strike_dummy')&&c.t==='atk'&&(c.n||'').includes('강타')){
    G._strikeDummyBonus=3;
  } else {G._strikeDummyBonus=0;}
  const fn=c.fn||C[c.id]?.fn;if(fn)fn(G,G.enemy);
  G._strikeDummyBonus=0;
  // 이로운 효과 상승 피드백 (카드+유물 효과 합산, 막기는 BL()에서 자체 처리)
  if((G.p.str||0)>_cb.str)gainFx('💪 근력 +'+((G.p.str||0)-_cb.str),'#ff9090');
  if((G.p.dex||0)>_cb.dex)gainFx('🦶 민첩 +'+((G.p.dex||0)-_cb.dex),'#90b0ff');
  if((G.p.zapStacks||0)>_cb.zap)gainFx('💠 마나 +'+((G.p.zapStacks||0)-_cb.zap),'#60b0ff');
  if(G.p.hp>_cb.hp)gainFx('💚 HP +'+Math.round(G.p.hp-_cb.hp),'#a4ffb8');
  if(c.t==='atk'){g_atkAnim();}
  if(G.enemy&&G.enemy.hp>0){renderBattle();updCombo()}
}
function g_atkAnim(){const ps=document.getElementById('p-sprite');if(ps){ps.classList.remove('atk-anim');void ps.offsetWidth;ps.classList.add('atk-anim')}}
function endTurn(){
  // 연타(버튼/E키) 방지 — 적 턴이 중복 실행되면 피해가 두 번 들어감
  if(G._turnBusy||G.phase!=='battle')return;
  G._turnBusy=true;
  Audio_.sfx('click');
  if(G.p.loseStr){G.p.str=Math.max(0,G.p.str-G.p.loseStr);G.p.loseStr=0}
  // art_of_war: 공격 카드를 사용하지 않은 턴 종료 시 다음 턴 에너지+1
  if(G.relics.find(r=>r.id==='art_of_war')&&!G.attackedThisTurn){
    G._artOfWarBonus=(G._artOfWarBonus||0)+1;
    lg('📖 병법서: 다음 턴 에너지+1!');
  }
  G.relics.filter(r=>r.ev==='turnEnd').forEach(r=>r.fn&&r.fn(G));
  // 후회 저주: 턴 종료 시 손패에 있으면 장당 HP-1 (손패를 비우기 전에 판정해야 함)
  const _regrets=G.hand.filter(c=>c.id==='curse_regret').length;
  if(_regrets){
    G.p.hp=Math.max(0,G.p.hp-_regrets);
    lg(`💀 후회: HP-${_regrets}`);floatTxt('p-sprite','-'+_regrets,'#c060ff',{size:18});updHUD();
    if(G.p.hp<=0){setTimeout(gameOver,400);return}
  }
  G.disc.push(...G.hand);G.hand=[];G.combo=0;
  enemyTurn();
}
function enemyTurn(){
  const e=G.enemy;if(!e||e.hp<=0)return;
  // 지난 턴 막기 만료 — 이번 행동으로 얻는 막기는 플레이어 턴 동안 유지되어야 하므로
  // 리셋은 반드시 행동 전에 해야 함 (기존엔 턴 끝에서 리셋되어 적 방어가 무의미했음)
  e.block=0;
  e.intent=e.pat[e.patIdx%e.pat.length];e.patIdx++;
  lg('── 적 턴 ──');
  const def=ENEMIES[e.id];if(def&&def.onIntent)def.onIntent(G,e);
  if(e.intent==='atk'||e.intent==='maul'||e.intent==='laser'){
    let d=(e.dmg||10)+(e.str||0);
    if(G.p.statuses&&G.p.statuses.vuln)d=Math.floor(d*1.5);
    // 전장 효과: 양측 공통 피해 배율
    if(G.fieldFx?.id==='mist')d=Math.floor(d*.8);
    if(G.fieldFx?.id==='blood_moon')d=Math.floor(d*1.25);
    let act=d;if(G.p.block>0){const ab=Math.min(G.p.block,d);G.p.block-=ab;act-=ab}
    const liz=G.relics.find(r=>r.ev==='special'&&!r.used);
    if(liz&&act>=G.p.hp){act=Math.max(0,G.p.hp-1);liz.used=true;lg('🦎 도마뱀 꼬리!');Audio_.sfx('relic')}
    G.p.hp=Math.max(0,G.p.hp-act);
    if(act>0)G._tookDamage=true;
    lg(`👹 ${act} 피해!`);
    Audio_.sfx(act>=16?'heavy':'hit');
    const ps=document.getElementById('p-sprite');if(ps){ps.classList.remove('hit-anim');void ps.offsetWidth;ps.classList.add('hit-anim')}
    FX.rel('p-sprite','#e04040',12,{speed:3});
    floatTxt('p-sprite','-'+Math.round(act),'#ff5252',{size:Math.min(34,20+Math.floor(act/3))});
    if(act>=16)flashScreen('rgba(255,40,40,.25)',200);
    if(act>=12)shakeStage(true);else if(act>0)shakeStage(false);
    if(act===0&&d>0){floatTxt('p-sprite','막음!','#78c8ff',{size:18});Audio_.sfx('block')}
    if(G.p.statuses&&G.p.statuses.thorns){e.hp=Math.max(0,e.hp-G.p.statuses.thorns);lg('🌵 가시!')}
    // caltrops (이번 턴에 건 독은 이번 턴 틱에서 제외하기 위해 별도 플래그 사용)
    if(G.p.caltrops&&act>0){SE(e,'poison',G.p.caltrops);G._caltropsAppliedThisTurn=true;lg('🔩쇠못!독+'+G.p.caltrops)}
    // centennial puzzle
    if(!G.puzzleUsed){G.relics.filter(r=>r.ev==='firstHit').forEach(r=>r.fn&&r.fn(G));G.puzzleUsed=true}
  }else if(e.intent==='def'||e.intent==='defend2'){BLE(e,(e.bAmt||6)*(e.intent==='defend2'?2:1));Audio_.sfx('block')}
  // 상태이상 틱
  if(e.statuses){
    if(e.statuses.poison&&!G._caltropsAppliedThisTurn){e.hp=Math.max(0,e.hp-e.statuses.poison);e.statuses.poison=Math.max(0,e.statuses.poison-1);lg('☠ 독 피해!');FX.rel('e-sprite','#60e060',6,{speed:2});Audio_.sfx('poison')}
    G._caltropsAppliedThisTurn=false;
    if(e.statuses.burn){e.hp=Math.max(0,e.hp-e.statuses.burn*2);e.statuses.burn=Math.max(0,e.statuses.burn-1);lg('🔥 화상 피해!');FX.rel('e-sprite','#ff8040',5,{speed:2})}
    ['frozen','vuln','weak'].forEach(k=>{if(e.statuses[k]){e.statuses[k]--;if(e.statuses[k]<=0)delete e.statuses[k]}});
  }
  if(G.p.statuses){
    if(G.p.statuses.poison){G.p.hp=Math.max(0,G.p.hp-G.p.statuses.poison);G.p.statuses.poison=Math.max(0,G.p.statuses.poison-1)}
    if(G.p.statuses.burn){G.p.hp=Math.max(0,G.p.hp-G.p.statuses.burn*2);G.p.statuses.burn=Math.max(0,G.p.statuses.burn-1);lg('🔥 화상!');Audio_.sfx('fire')}
    ['vuln','weak'].forEach(k=>{if(G.p.statuses[k]){G.p.statuses[k]--;if(G.p.statuses[k]<=0)delete G.p.statuses[k]}});
  }
  updHUD();
  if(e.hp<=0){setTimeout(()=>winBattle(),300);return}
  if(G.p.hp<=0){setTimeout(gameOver,400);return}
  e.intent=e.pat[e.patIdx%e.pat.length];
  setTimeout(startTurn,300);
}
function winBattle(){
  if(G._winPending)return; G._winPending=true;
  const def=ENEMIES[G.enemy?.id];if(def&&def.onDeath)def.onDeath(G);
  const spr=document.getElementById('e-sprite');if(spr)spr.classList.add('dead');
  FX.rel('e-sprite','#ffd060',30,{speed:5,gravity:.15});
  Audio_.sfx('enemyDie');
  if(G.p.perks?.vampire){G.p.hp=Math.min(G.p.maxHp,G.p.hp+6);updHUD();lg('🧛 흡혈: HP+6!');}
  // 지옥 난이도 보상: 골드 +20%
  if((G.diff||0)===3){G.rewardGold=Math.round(G.rewardGold*1.3);lg('😈 지옥 보너스: 골드 +30%');}
  // 변이: 상흔 (전투 승리마다 영구 근력+1)
  if(G._scarredStr){G.p.str=(G.p.str||0)+1;lg('🩸 상흔: 근력 영구+1!');}
  checkAchieve('perfect_kill');
  checkAchieve('speed_run');
  checkAchieve('boss_slayer');
  checkAchieve('relic_hoarder');
  // 현상금 진행
  if(G.enemy?.t==='e')addBountyProgress('elite2');
  if(G.turn<=4)addBountyProgress('fast');
  // 라가불린 디버프 복구
  if(G.p._lagaStr){G.p.str=(G.p.str||0)+G.p._lagaStr;G.p._lagaStr=0;}
  G.relics.filter(r=>r.ev==='battleEnd').forEach(r=>r.fn&&r.fn(G));
  let _bonusGold=0,_bonusLog=[];
  if(G.p.block>0){const b=Math.min(G.p.block,20);_bonusGold+=b;_bonusLog.push(`🛡 막기 +${b}`);}
  if(G.turn<=4){_bonusGold+=15;_bonusLog.push('⚡ 속공(4턴) +15');}
  else if(G.turn<=6){_bonusGold+=8;_bonusLog.push('⚡ 속공(6턴) +8');}
  if(!G._tookDamage){_bonusGold+=20;_bonusLog.push('✨ 퍼펙트 +20');}
  if(G.enemy?.t==='e'){_bonusGold+=10;_bonusLog.push('💀 엘리트 +10');G._eliteRelic=true;/* 맵 툴팁의 '유물 확정' 약속 이행 */}
  if(G.enemy?.t==='boss'){_bonusGold+=25;_bonusLog.push('👑 보스 +25');}
  if(G._overkillGold){_bonusGold+=G._overkillGold;_bonusLog.push(`💥 오버킬 +${G._overkillGold}`);}
  // 보물방 보너스: 확정 유물 + 추가 골드
  if(G._treasureBattle){
    _bonusGold+=30;_bonusLog.push('💎 보물방 +30');
    G._eliteRelic=true; // 보상화면에서 유물 선택 UI 트리거 재사용
  }
  // 정예화 보스 보너스: 확정 추가 유물 + 골드 대폭 증가
  if(G._empoweredBattle){
    _bonusGold+=40;_bonusLog.push('⚠ 정예화 +40');
    addRandRelic(G); // 보스는 퍼크선택/승리화면으로 직행하므로 즉시 확정 유물 지급
  }
  G.rewardGold=(G.enemy?.rw||10)+Math.floor(Math.random()*8)+_bonusGold;
  // 변이: 질주 (전투 보상 골드 +25%)
  if(G._fastTrackGold){G.rewardGold=Math.round(G.rewardGold*G._fastTrackGold);lg('⚡ 질주: 보상 골드 증가!');}
  if(_bonusLog.length)lg('🏆 보너스: '+_bonusLog.join(' | '));
  if(Math.random()<.45)addPotion(G);
  if(Math.random()<.2)addRandRelic(G);
  setTimeout(()=>{
    const nextFloorIdx=G.floor+1;
    if(nextFloorIdx>=MAP_LAYOUT.length){showVictory();return}
    // Act 경계(Act1/Act2 보스 클리어)에서 퍼크 선택
    const isBossFloor=MAP_LAYOUT[G.floor]?.some(n=>n.t==='boss');
    const nextIsAct2=nextFloorIdx===9;  // Act1 보스(index 8) 클리어 후
    const nextIsAct3=nextFloorIdx===15; // Act2 보스(index 14) 클리어 후
    if(G._bossRush&&isBossFloor){
      // 보스 러시: 보스마다 골드 자동 지급 + 퍼크 선택으로 즉시 강화
      G.gold+=G.rewardGold;updHUD();lg(`💰 골드 +${G.rewardGold}!`);
      Audio_.sfx('win');
      showPerkSelect();
    } else if(isBossFloor&&nextIsAct2&&!G.p.perks?.act1done){
      G.p.perks=G.p.perks||{};G.p.perks.act1done=true;
      Audio_.sfx('win');
      showPerkSelect();
    } else if(isBossFloor&&nextIsAct3&&!G.p.perks?.act2done){
      G.p.perks=G.p.perks||{};G.p.perks.act2done=true;
      Audio_.sfx('win');
      showPerkSelect();
    } else {
      Audio_.sfx('victory');showReward();
    }
  },600);
}
