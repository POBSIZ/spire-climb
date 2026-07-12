/* 유물/특전/물약 렌더링 및 사용 로직 */
function addRandRelic(g){const pool=Object.keys(RELICS).filter(k=>!g.relics.find(r=>r.id===k));if(!pool.length)return;const k=pool[Math.floor(Math.random()*pool.length)];g.relics.push({...RELICS[k],id:k});
  lootFx(`${RELICS[k].i} 유물 획득: ${RELICS[k].n} — ${RELICS[k].d}`,'#ffd84a');
  Audio_.sfx('relic');renderRelics()}
function renderPerks(){
  const bar=document.getElementById('perk-bar');
  if(!bar)return;
  const perks=G.p?.perkList||[];
  // 퍼크 + 현상금 진행 칩
  const bounties=(G.bounties||[]).map(b=>
    `<span class="perk-pip" style="${b.done?'opacity:.35;filter:grayscale(.6)':''};font-size:12px;background:rgba(40,30,10,.6);border:1px solid ${b.done?'#4a4030':'#8a6a20'};border-radius:8px;padding:2px 7px;cursor:default">`+
    `${b.i} <span style="font-size:9px;color:${b.done?'#807860':'#ffd84a'}">${b.done?'완료':`${b.prog||0}/${b.goal}`}</span></span>`
  ).join('');
  bar.innerHTML=perks.map(p=>`<span class="perk-pip" title="${p.n}: ${p.d}">${p.i}</span>`).join('')+bounties;
  // 현상금 칩 툴팁
  const chips=bar.querySelectorAll('span[style*="rgba(40,30,10"]');
  (G.bounties||[]).forEach((b,i)=>{
    if(chips[i])GT.bind(chips[i],`${b.i} 현상금: ${b.n}`,b.d,b.done?'✓ 달성 완료':`진행 ${b.prog||0}/${b.goal} → 💰${b.reward}`);
  });
}
function renderRelics(){
  const bar=document.getElementById('relics-bar');
  if(!bar)return;
  bar.innerHTML='';
  G.relics.forEach(r=>{
    const el=document.createElement('div');
    el.className='relic-pip';
    el.style.cursor='pointer';
    el.innerHTML=`<span style="font-size:18px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))">${r.i}</span>`;
    el.onclick=()=>openInspect(r,'relic');
    const evLabel=RELIC_TRIGGER_LABEL[r.ev];
    const sub=[r.ch?`${CHAR_NAME_KO[r.ch]||r.ch} 전용`:'',evLabel?`⏱ ${evLabel}`:''].filter(Boolean).join(' · ');
    GT.bind(el, r.n, colorizeKeywords(r.d), sub);
    bar.appendChild(el);
  });
}
function renderPotions(barId){
  const bar=document.getElementById(barId);
  if(!bar)return;
  bar.innerHTML='';
  G.potions.forEach((p,i)=>{
    const el=document.createElement('div');
    el.className='pot'+(p?'':' empty');
    if(p){
      el.innerHTML=`<span>${p.i}</span>`;
      const battleOnly=['fire','ancient','poison_pot','fear_pot','bomb'];
      const sub=battleOnly.includes(p.id)?'⚔ 전투 중에만 사용 가능':'탭하여 사용';
      GT.bind(el, p.n, colorizeKeywords(p.d), sub);
      el.addEventListener('click',()=>{
        if(G.phase==='battle')usePotion(i);
        else if(!battleOnly.includes(p.id))usePotion(i);
        else openInspect(p,'potion');
      });
      el.addEventListener('contextmenu',e=>{e.preventDefault();openInspect(p,'potion')});
    } else {
      el.innerHTML='<span style="font-size:12px;opacity:.3">○</span>';
    }
    bar.appendChild(el);
  });
}
function usePotion(i){const p=G.potions[i];if(!p)return;
  const battleOnly=['fire','ancient','poison_pot','fear_pot','bomb'];
  if(G.phase!=='battle'&&battleOnly.includes(p.id)){openInspect(p,'potion');return}
  Audio_.sfx('potion');
  addBountyProgress('potions');
  const _pb={str:G.p.str||0,dex:G.p.dex||0,hp:G.p.hp,zap:G.p.zapStacks||0};
  if(G.p.perks?.alchemist&&['regen','power','shield','swift'].includes(p.id)){
    // 연금술사: 포션 효과 강화
    const origStr=G.p.str,origHp=G.p.hp,origBlock=G.p.block;
    p.fn(G,G.enemy);
    if(p.id==='regen')G.p.hp=Math.min(G.p.maxHp,G.p.hp+Math.floor((G.p.hp-origHp)*.5));
    if(p.id==='power')G.p.str+=Math.floor((G.p.str-origStr)*.5);
    if(p.id==='shield')G.p.block+=Math.floor((G.p.block-origBlock)*.5);
    if(p.id==='swift'){DR(G,1);}
    updHUD();
  } else {p.fn(G,G.enemy);}
  // 이로운 효과 상승 피드백 (막기는 BL()에서 자체 처리)
  if((G.p.str||0)>_pb.str)gainFx('💪 근력 +'+((G.p.str||0)-_pb.str),'#ff9090');
  if((G.p.dex||0)>_pb.dex)gainFx('🦶 민첩 +'+((G.p.dex||0)-_pb.dex),'#90b0ff');
  if((G.p.zapStacks||0)>_pb.zap)gainFx('💠 마나 +'+((G.p.zapStacks||0)-_pb.zap),'#60b0ff');
  if(G.p.hp>_pb.hp)gainFx('💚 HP +'+Math.round(G.p.hp-_pb.hp),'#a4ffb8');
  G.potions[i]=null;renderPotions('pot-bar-b');renderPotions('pot-bar-map');if(G.phase==='battle')renderBattle();updHUD()}
function addPotion(g){
  const keys=Object.keys(POTIONS);
  const k=keys[Math.floor(Math.random()*keys.length)];
  const slot=g.potions.indexOf(null);
  if(slot>=0){
    g.potions[slot]={...POTIONS[k],id:k};
    lootFx(`${POTIONS[k].i} 포션 획득: ${POTIONS[k].n} — ${POTIONS[k].d}`,'#60e080');
    Audio_.sfx('potion');
    renderPotions('pot-bar-b');renderPotions('pot-bar-map');
  } else {
    lg('🧪 포션 슬롯이 가득 차 새 포션을 놓쳤습니다!');
  }
}

