/* 이벤트, 특전(PERKS), 변이(MUTATORS) 데이터 및 선택 UI */
const EVENTS=[
  {title:'악마의 거래',ico:'😈',desc:'악마가 황금을 내밀었다.\n"당신의 피 조금만..."',opts:[
    {l:'수락 (HP-10, 골드+60)',fn:g=>{g.p.hp=Math.max(1,g.p.hp-10);g.gold+=60;updHUD();Audio_.sfx('gold')}},
    {l:'거절',fn:()=>lg('악마가 떠났다')}]},
  {title:'신비한 제단',ico:'⛩️',desc:'고대 제단 앞에 섰다.\n무언가 바치면 보상을 받을 것 같다.',opts:[
    {l:'카드 제거 (무작위)',fn:g=>{if(g.deck.length>1){const i=Math.floor(Math.random()*g.deck.length);const rm=g.deck.splice(i,1)[0];lg(`✂${rm.n}제거`)}}},
    {l:'골드 바치기 (-30, 유물)',fn:g=>{if(g.gold>=30){g.gold-=30;addRandRelic(g);updHUD()}else lg('골드부족!')}},
    {l:'지나치기',fn:()=>{}}]},
  {title:'고대의 샘',ico:'💧',desc:'맑은 기운이 흐르는 샘.\n마시면 강해질 것 같지만...',opts:[
    {l:'마시기 (최대HP+10)',fn:g=>{g.p.maxHp+=10;g.p.hp=Math.min(g.p.maxHp,g.p.hp+10);updHUD();Audio_.sfx('heal')}},
    {l:'씻기 (저주제거+HP+8)',fn:g=>{const b=g.deck.length;g.deck=g.deck.filter(c=>c.t!=='curse');g.p.hp=Math.min(g.p.maxHp,g.p.hp+8);updHUD();lg(`💧저주${b-g.deck.length}장제거+HP+8!`)}}]},
  {title:'운명의 선택',ico:'🎲',desc:'도박꾼이 주사위를 내밀었다.\n승리하면 전설 카드, 패배하면 저주를...',opts:[
    {l:'도전! (50%)',fn:g=>{if(Math.random()<.5){const rare=Object.values(C).filter(c=>c.t!=='curse'&&c.r==='r');const cards=rare.length>0?rare:Object.values(C).filter(c=>c.t!=='curse');const c={...cards[Math.floor(Math.random()*cards.length)]};upCard(c);g.deck.push(c);lg(`🎲승리! 희귀: ${c.n}+강화!`);Audio_.sfx('relic')}else{g.deck.push({...C.curse_pain});lg('🎲패배...저주');Audio_.sfx('death')}}},
    {l:'거절',fn:()=>lg('현명한 판단')}]},
  {title:'죽은 전사의 영혼',ico:'💀',desc:'전장터에서 전사한 영웅의 영혼.\n그의 기억을 이어받겠는가?',opts:[
    {l:'기억 흡수 (강화카드획득)',fn:g=>{const cards=Object.values(C).filter(c=>c.t!=='curse');const c={...cards[Math.floor(Math.random()*cards.length)]};upCard(c);g.deck.push(c);lg(`💀${c.n}계승!`);Audio_.sfx('relic')}},
    {l:'거절 (골드+30)',fn:g=>{g.gold+=30;updHUD();lg('💰+30')}},]},
  {title:'황금 우상',ico:'🗿',desc:'황금빛 우상이 빛을 발하고 있다.\n건드리면 뭔가 일어날 것 같다.',opts:[
    {l:'건드리기 (유물 획득 or 저주)',fn:g=>{if(Math.random()<.6){addRandRelic(g)}else{g.deck.push({...C.curse_clumsy});lg('🗿저주!');Audio_.sfx('death')}}},
    {l:'무시',fn:()=>lg('우상을 지나쳤다')}]},
  {title:'신비한 구체',ico:'🔮',desc:'공중에 떠있는 빛나는 구체.\n마시면 엄청난 힘을 얻을 수 있을 것 같다.',opts:[
    {l:'흡수 (강력한 마법 부여)',fn:g=>{const effects=[()=>{g.p.str+=3;lg('💪근력+3')},()=>{g.p.dex=(g.p.dex||0)+2;lg('🦶민첩+2')},()=>{g.p.maxHp+=12;g.p.hp=Math.min(g.p.maxHp,g.p.hp+12);updHUD();lg('❤최대HP+12')},()=>{g.p.zapStacks=(g.p.zapStacks||0)+4;g.p.permZap=(g.p.permZap||0)+1;lg('⚡마나+4(영구+1)')}];effects[Math.floor(Math.random()*effects.length)]()}},
    {l:'무시',fn:()=>lg('구체를 지나쳤다')}]},
  {title:'쓰러진 용사',ico:'🛡️',desc:'중상을 입은 용사가 쓰러져있다.\n도움의 손길이 필요해 보인다.',opts:[
    {l:'치료 (HP-10, 카드제거+골드+45)',fn:g=>{g.p.hp=Math.max(1,g.p.hp-10);g.gold+=45;if(g.deck.length>1){const i=Math.floor(Math.random()*g.deck.length);g.deck.splice(i,1)}updHUD();lg('🛡️덕분에살았다!')}},
    {l:'무시 (골드+15)',fn:g=>{g.gold+=15;updHUD();lg('💰고마운금화')}},]},
  {title:'마법 거울',ico:'🪞',desc:'자신의 모습을 비추는 거울.\n거울 속 자신이 무언가를 건네려 한다.',opts:[
    {l:'받기 (포션+카드강화)',fn:g=>{const keys=Object.keys(POTIONS);const k=keys[Math.floor(Math.random()*keys.length)];const slot=g.potions.indexOf(null);if(slot>=0){g.potions[slot]={...POTIONS[k],id:k};}const upg=g.deck.filter(c=>!c.upgraded&&(C[c.id]?.up||C[c.id]?.upfn));if(upg.length){upCard(upg[Math.floor(Math.random()*upg.length)]);}lg('🪞포션+카드강화!')}},
    {l:'무시',fn:()=>lg('거울을 지나쳤다')}]},
  {title:'마왕의 협상',ico:'🔱',desc:'마왕이 나타나 협상을 제안했다.\n강함을 얻는 대신, 대가를 치러야 한다.',opts:[
    {l:'수락 (근력+3, HP-10)',fn:g=>{g.p.str+=3;g.p.hp=Math.max(1,g.p.hp-10);updHUD();lg('🔱마왕과거래! 근력+3')}},
    {l:'거절',fn:()=>lg('현명한 거절')}]},
  {title:'뒤틀린 제단',ico:'💠',desc:'형태가 뒤틀린 제단이다.\n덱을 바꿀 수 있을 것 같다.',opts:[
    {l:'덱 재편 (덱전체복사본추가)',fn:g=>{const copy=g.deck.slice(0,3).map(c=>({...c}));g.deck.push(...copy);lg(`💠카드+${copy.length}!`)}},
    {l:'카드 제거 2장 (무료)',fn:g=>{for(let i=0;i<2;i++){if(g.deck.length>1){const idx=Math.floor(Math.random()*g.deck.length);g.deck.splice(idx,1)}}lg('💠2장제거!')}},]},
  {title:'하늘에서 내린 은총',ico:'☀️',desc:'빛이 쏟아져 내려온다.\n무언가 좋은 일이 일어날 것 같다.',opts:[
    {l:'받아들이기',fn:g=>{const r=Math.random();if(r<.33){g.p.hp=Math.min(g.p.maxHp,g.p.hp+20);updHUD();lg('☀️HP+20!')}else if(r<.66){g.gold+=50;updHUD();lg('☀️골드+50!')}else{addRandRelic(g)}}},]},
  {title:'카드 장인',ico:'🛠️',desc:'떠돌이 장인이 작업대를 펼쳤다.\n"덱을 다듬어 드리지. 원하는 쪽을 고르게."',opts:[
    {l:'카드 1장 선택 제거',fn:g=>{
      if(g.deck.length<=1){lg('덱이 너무 얇습니다');return}
      openCardPicker('🛠️ 제거할 카드 선택',c=>{g.deck.splice(g.deck.indexOf(c),1);lg(`✂️ ${c.n} 제거!`);Audio_.sfx('coin');updHUD();nextFloor()},()=>nextFloor());
      return 'defer'}},
    {l:'카드 1장 복제',fn:g=>{
      openCardPicker('📋 복제할 카드 선택',c=>{g.deck.push({...c});lg(`📋 ${c.n} 복제!`);Audio_.sfx('card');updHUD();nextFloor()},()=>nextFloor());
      return 'defer'}}]},
  {title:'수상한 상인',ico:'🕵️',desc:'후드를 뒤집어쓴 상인이 속삭인다.\n"가진 금화의 절반... 그만한 가치는 있소."',opts:[
    {l:'골드 절반 → 유물 획득',fn:g=>{const cost=Math.floor(g.gold/2);if(cost<10){lg('상인이 코웃음쳤다... (골드 부족)');return}g.gold-=cost;addRandRelic(g);updHUD();lg(`🕵️ -${cost}골드`)}},
    {l:'골드 30% → 포션 2개',fn:g=>{const cost=Math.floor(g.gold*.3);if(cost<10){lg('상인이 코웃음쳤다... (골드 부족)');return}g.gold-=cost;addPotion(g);addPotion(g);updHUD();lg(`🕵️ -${cost}골드`)}},
    {l:'거절',fn:()=>lg('상인이 어둠 속으로 사라졌다')}]},
  {title:'시간의 균열',ico:'🌌',desc:'공간이 갈라진 틈으로 다른 시간대가 보인다.\n뛰어들면 더 강해진 자신이 될 수 있을 것 같다.',opts:[
    {l:'뛰어들기 (최대HP-7, 카드 2장 강화)',fn:g=>{
      g.p.maxHp=Math.max(10,g.p.maxHp-7);g.p.hp=Math.min(g.p.maxHp,g.p.hp);
      let n=0;const upg=()=>{const arr=g.deck.filter(isUpgradeable);if(arr.length){upCard(arr[Math.floor(Math.random()*arr.length)]);n++}};upg();upg();
      updHUD();lg(n?`🌌 카드 ${n}장 강화! (최대HP-7)`:'🌌 강화할 카드가 없었다... (최대HP-7)')}},
    {l:'무시',fn:()=>lg('균열이 닫혔다')}]},
];


// ── 퍼크 시스템 ──
const PERKS=[
  {id:'berserker',n:'광전사',i:'⚔️',d:'HP가 50% 이하일 때 공격 카드 피해 +50%',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.berserker=true}},
  {id:'scholar',n:'학자',i:'📚',d:'매 전투 시작 카드 1장 추가 드로',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.scholar=true}},
  {id:'alchemist',n:'연금술사',i:'⚗️',d:'포션 효과 50% 강화',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.alchemist=true}},
  {id:'fortress',n:'요새',i:'🏰',d:'매 전투 시작 막기 12 획득',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.fortress=true}},
  {id:'vampire',n:'흡혈귀',i:'🧛',d:'적 처치 시 HP +6 회복',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.vampire=true}},
  {id:'merchant',n:'상인',i:'💰',d:'상점 카드 가격 30% 할인',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.merchant=true}},
  {id:'cursed',n:'저주받은 자',i:'💀',d:'덱의 저주 카드 1장당 근력 +2',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.cursed=true}},
  {id:'duelist',n:'결투사',i:'🤺',d:'매 턴 첫 번째 공격 피해 +8',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.duelist=true}},
  {id:'phoenix',n:'불사조',i:'🔥',d:'최대 HP +15, HP 전액 회복',fn:g=>{g.p.maxHp+=15;g.p.hp=g.p.maxHp;g.p.perks=g.p.perks||{};g.p.perks.phoenix=true}},
  {id:'arcane',n:'비술사',i:'🌌',d:'에너지 +1 영구 증가',fn:g=>{g.maxEn++;g.p.perks=g.p.perks||{};g.p.perks.arcane=true}},
  {id:'lucky',n:'행운아',i:'🍀',d:'모든 보상에서 카드 선택지 +1',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.lucky=true}},
  {id:'tank',n:'탱커',i:'🛡',d:'막기 수치 25% 증가',fn:g=>{g.p.perks=g.p.perks||{};g.p.perks.tank=true}},
];
function showPerkSelect(){
  G.phase='perk';showScreen('perk-screen');
  const cont=document.getElementById('perk-picks');cont.innerHTML='';
  const pool=PERKS.filter(p=>!G.p.perks?.[p.id]);
  const picks=shuffle([...pool]).slice(0,3);
  picks.forEach(perk=>{
    const el=document.createElement('div');
    el.className='perk-card';
    el.innerHTML=`<div class="perk-ico">${perk.i}</div><div class="perk-name">${perk.n}</div><div class="perk-desc">${perk.d}</div>`;
    GT.bind(el,perk.n,perk.d,'퍼크 (영구 효과)');
    el.onclick=()=>{
      if(el.classList.contains('chosen'))return;
      Audio_.sfx('relic');
      perk.fn(G);
      G.p.perkList=G.p.perkList||[];G.p.perkList.push(perk);
      updHUD();
      // 선택 결과를 명확히 보여줌
      document.querySelectorAll('.perk-card').forEach(c=>{if(c!==el){c.style.opacity='.25';c.style.pointerEvents='none';}});
      el.classList.add('chosen');
      el.style.borderColor='#ffd84a';el.style.boxShadow='0 0 24px rgba(255,216,74,.6)';el.style.transform='translateY(-8px) scale(1.05)';
      el.innerHTML+='<div style="margin-top:8px;color:#ffd84a;font-size:12px;font-weight:800">✓ 선택됨!</div>';
      setTimeout(nextFloor,1100);
    };
    cont.appendChild(el);
  });
}


/* ═══ 변이(Mutator) 시스템: 매 런마다 위험+보상이 함께 따라오는 무작위 조건 ═══ */
const MUTATORS=[
  {id:'none',n:'평범한 등반',i:'🧭',risk:'',reward:'',desc:'이번 런은 변이 없이 진행됩니다.',
    onStart:g=>{}},
  {id:'glass_cannon',n:'유리 대포',i:'💥',risk:'최대 HP -15%',reward:'근력 +3로 시작',
    desc:'시작부터 강하지만 위태롭습니다.',
    onStart:g=>{g.p.maxHp=Math.round(g.p.maxHp*.85);g.p.hp=g.p.maxHp;g.p.str+=3;}},
  {id:'rich_start',n:'부유한 시작',i:'💰',risk:'덱에 저주 1장 추가',reward:'시작 골드 +80',
    desc:'금화는 두둑하지만 빚도 함께 따라옵니다.',
    onStart:g=>{g.gold+=80;g.deck.push({...C.curse_pain});}},
  {id:'fast_track',n:'질주',i:'⚡',risk:'모닥불 회복량 -15%p',reward:'모든 전투 보상 골드 +25%',
    desc:'쉴 틈 없이 내달리는 대신 더 많은 전리품을 얻습니다.',
    onStart:g=>{g._fastTrackGold=1.25;g._fastTrackRestPenalty=.15;}},
  {id:'iron_will',n:'강철 의지',i:'🛡',risk:'에너지 -1 (최대 2)',reward:'전투 시작 시 막기 +15',
    desc:'느리지만 단단하게 버팁니다.',
    onStart:g=>{g.maxEn=Math.max(2,g.maxEn-1);g.en=g.maxEn;g._ironWillBlock=15;}},
  {id:'collector_curse',n:'수집가의 저주',i:'📦',risk:'전투 보상 카드 선택지 -1',reward:'유물 시작 시 1개 추가',
    desc:'카드보다 유물에 집중하는 런입니다.',
    onStart:g=>{g._collectorPenalty=-1;addRandRelic(g);}},
  {id:'scarred',n:'상흔',i:'🩸',risk:'시작 시 HP 20% 손실',reward:'전투 승리마다 영구 근력 +1',
    desc:'고통은 곧 힘이 됩니다.',
    onStart:g=>{g.p.hp=Math.max(1,Math.round(g.p.hp*.8));g._scarredStr=true;}},
  {id:'thin_deck',n:'정제된 덱',i:'🎴',risk:'시작 카드 2장 제거',reward:'모든 카드 보상에 희귀 확률 2배',
    desc:'얇고 날카로운 덱을 지향합니다.',
    onStart:g=>{for(let i=0;i<2&&g.deck.length>3;i++){const idx=Math.floor(Math.random()*g.deck.length);g.deck.splice(idx,1);}g._rareBoost=true;}},
  {id:'berserk_world',n:'광폭한 세계',i:'🌋',risk:'모든 적 HP +15%',reward:'크리티컬 확률 +10%p',
    desc:'모두가 미쳐 날뛰는 세계 — 한 방의 짜릿함이 커집니다.',
    onStart:g=>{g._mutantHpMul=1.15;g._critBoost=true;}},
  {id:'heavy_armor',n:'중갑 등반',i:'🐢',risk:'매 턴 드로 -1장',reward:'민첩 +2로 시작',
    desc:'느리게, 그러나 단단하게. 막기 중심 빌드에 유리합니다.',
    onStart:g=>{g._drawPenalty=1;g.p.dex=(g.p.dex||0)+2;}},
];
let G_MUTATOR=null;
function rollMutator(){
  // 'none'을 포함해 가중치: none 30%, 나머지 균등 분배
  if(Math.random()<.3){G_MUTATOR=MUTATORS[0];return G_MUTATOR;}
  const pool=MUTATORS.slice(1);
  G_MUTATOR=pool[Math.floor(Math.random()*pool.length)];
  return G_MUTATOR;
}

/* ═══ 난이도 시스템 ═══ */
