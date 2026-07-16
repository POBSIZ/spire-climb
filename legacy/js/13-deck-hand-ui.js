/* 덱 보기 및 손패 렌더링 */
function showDeck(up){
  deckMode=up?'upgrade':null;G.prevPhase=G.phase||'map';
  // 열었던 화면으로 정확히 복귀 (보상/상점/이벤트에서 열어도 진행을 잃지 않음)
  G._deckReturn=document.querySelector('.screen.active')?.id||null;
  const atkN=G.deck.filter(c=>c.t==='atk').length;
  const sklN=G.deck.filter(c=>c.t==='skl').length;
  const pwrN=G.deck.filter(c=>c.t==='pwr').length;
  const curN=G.deck.filter(c=>c.t==='curse').length;
  const subtitle=up?'강화할 카드를 선택하세요 (금테두리)':
    `📚 덱 (${G.deck.length}장) · <span style="color:#ff5a5a">⚔${atkN}</span> <span style="color:#56b4ff">🛡${sklN}</span> <span style="color:#ffd84a">⭐${pwrN}</span>${curN?` <span style="color:#a040d0">💀${curN}</span>`:''}`;
  document.getElementById('deck-title').innerHTML=subtitle;
  const _closeBtn=document.getElementById('deck-close-btn');
  _closeBtn.textContent=up?'취소':'닫기';
  _closeBtn.onclick=closeDeck; // viewPile/openCardPicker가 교체한 핸들러 복원
  showScreen('deck-screen');
  const grid=document.getElementById('deck-grid');grid.innerHTML='';
  [...G.deck].sort((a,b)=>a.t.localeCompare(b.t)).forEach(c=>{
    const el=mkCard(c);
    if(up&&isUpgradeable(c)){
      el.style.outline='2px solid #ffd84a';
      el.onclick=()=>{
        const dc=G.deck.find(d=>d===c);
        if(dc){
          upCard(dc);Audio_.sfx('levelup');
          // 강화 결과를 잠깐 보여줌
          el.style.pointerEvents='none';
          el.classList.add('upg');
          el.style.outline='2px solid #ffd84a';
          el.style.boxShadow='0 0 20px rgba(255,216,74,.6)';
          const newEl=mkCard(dc);
          el.innerHTML=newEl.innerHTML;
          el.className=newEl.className;
          el.style.transform='scale(1.08)';
          FX.rel('deck-grid','#ffd84a',16,{speed:4,gravity:.06});
          lg(`✨ ${dc.n} 강화 완료!`);
        }
        deckMode=null;
        setTimeout(nextFloor,700);
      };
      GT.bind(el,c.n,c.d||'','클릭하여 강화');
    } else {
      attachInspect(el,c,'card');
      const tl={atk:'⚔공격',skl:'🛡스킬',pwr:'⭐파워',curse:'💀저주'}[c.t]||'';
      GT.bind(el,c.n,c.d||'',tl+(c.upgraded?' · ✦강화됨':'')+(c.exhaust?' · 소멸':''));
    }
    grid.appendChild(el);
  });
}
function closeDeck(){
  Audio_.sfx('click');
  deckMode=null;
  const back=(G._deckReturn&&G._deckReturn!=='deck-screen')?G._deckReturn:
    (G.prevPhase==='battle'?'battle-screen':G.prevPhase==='rest'?'rest-screen':'map-screen');
  showScreen(back);
  if(back==='rest-screen'){
    // 강화 선택을 취소하고 돌아온 경우 — doRest가 꺼둔 버튼을 다시 활성화 (소프트락 방지)
    document.querySelectorAll('.rest-btn').forEach(b=>{b.disabled=false;b.style.pointerEvents='';b.style.opacity='';});
  }
  G._deckReturn=null;
}
function mkCard(c){
  const el=document.createElement('div');
  el.className=`card ${c.t||'atk'}${c.upgraded?' upg':''}`;
  const rs=RARITY_STYLE[c.r||'c']||RARITY_STYLE.c;
  if(c.r==='r'){el.style.boxShadow=rs.glow;el.style.borderColor=rs.border;}
  else if(c.r==='u'){el.style.borderColor=rs.border;}
  // blood_for_blood: 현재 코스트 동적 계산
  let displayCost=c.c===-1?'X':c.c;
  if(c.id==='blood_for_blood'&&typeof G!=='undefined'&&G.p){
    const dmgTaken=Math.round(G.p.maxHp-G.p.hp);
    const realCost=Math.max(0,4-Math.floor(dmgTaken/12));
    displayCost=realCost;
  }
  const cost=displayCost;
  const charBadge=c.ch?`<div class="char-badge">${{warrior:'🧙',rogue:'🥷',mage:'🔮'}[c.ch]||''}</div>`:'';
  const rarityBadge=c.r&&c.r!=='c'?`<div style="position:absolute;top:3px;left:50%;transform:translateX(-50%);font-size:7px;color:${rs.color};font-weight:700;letter-spacing:.5px">${rs.label}</div>`:'';
  el.innerHTML=`<div class="ccost${c.c===0?' z':''}">${cost}</div>${c.upgraded?'<div class="cupg">+</div>':''}${charBadge}${rarityBadge}<div class="cico">${c.i}</div><div class="cnm">${c.n}</div><div class="cdesc">${colorizeKeywords(c.d||'')}</div><div class="ctbar"></div>`;
  return el;
}
function renderHand(){
  const h=document.getElementById('hand');if(!h)return;h.innerHTML='';
  G.hand.forEach((c,i)=>{
    const el=mkCard(c);el.style.animationDelay=(i*.04)+'s';
    const cost=c.c===-1?G.en:c.c;
    if(G.en<cost||c.t==='curse'){
      el.classList.add('grey');
      el.onclick=()=>{
        Audio_.sfx('click');
        if(c.t==='curse'){lg('💀 저주 카드는 사용할 수 없습니다');}
        else{lg(`⚡ 에너지 부족! (필요: ${cost}, 보유: ${G.en})`);}
        el.style.animation='none';void el.offsetWidth;el.style.animation='cardShake .35s';
      };
    }
    else el.onclick=()=>playCard(i,el);
    attachInspect(el,c,'card');
    // 카드 hover 툴팁 — 시너지 힌트 동적 생성 (수작업 매핑 우선, 없으면 드라이런 엔진 자동 계산)
    const typeLbl={atk:'⚔공격',skl:'🛡스킬',pwr:'⭐파워',curse:'💀저주'}[c.t]||'';
    const costLbl=c.c===-1?'X ⚡':c.c===0?'0 ⚡':`${c.c} ⚡`;
    let synHint='';
    if(c.id==='body_slam'&&G.p.block>0) synHint=`🛡 현재 막기 ${G.p.block} → ${G.p.block}피해!`;
    else if(c.id==='fireball'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${20+G.p.zapStacks*8}피해!`;
    else if(c.id==='barrier'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${8+G.p.zapStacks*4}막기!`;
    else if(c.id==='overload'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${10+G.p.zapStacks*12}피해!`;
    else if(c.id==='thunder_clap'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${11+G.p.zapStacks*3}피해!`;
    else if(c.id==='blizzard'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${15+G.p.zapStacks*5}피해!`;
    else if(c.id==='darkness'&&G.p.zapStacks>0) synHint=`⚡ 마나 ${G.p.zapStacks} → ${G.p.zapStacks*6}피해!`;
    else if(c.id==='slice'&&G.combo>0) synHint=`🔥 콤보 ${G.combo} → ${6+G.combo*2}피해!`;
    else if(c.id==='finisher') synHint=`💫 이번 턴 ${G.cardsPlayedThisTurn}장 → ${G.cardsPlayedThisTurn*4+4}피해 예상`;
    else if(c.id==='rampage') synHint=`😤 ${G.ramp}번 사용 → ${8+G.ramp*5}피해`;
    else if(c.id==='whirlwind') synHint=`🌀 에너지 ${G.en} → 최대 ${G.en*5}피해`;
    else if(c.id==='blood_for_blood'){const d=Math.round(G.p.maxHp-G.p.hp);synHint=`🩸 HP손실 ${d} → 현재 코스트 ${Math.max(0,4-Math.floor(d/12))}`;}
    else if(c.id==='glass_knife') synHint=`🗡 ${G.glassCount}회 사용 → 현재 ${Math.max(2,8-G.glassCount*2)}×2피해`;
    else if(c.t==='atk'&&G.p.str>0) synHint=`💪 근력 ${G.p.str} → +${G.p.str}피해 적용`;
    else if(c.t==='skl'&&G.p.dex>0) synHint=`🦶 민첩 ${G.p.dex} → 막기 +${G.p.dex} 적용`;
    // 위 매핑에 없는 카드는 드라이런 엔진으로 자동 계산
    if(!synHint && c.t!=='curse' && G.phase==='battle'){
      const lines=explainCardEffect(c);
      if(lines&&lines.length){
        synHint=lines.map(l=>l.text).join(' · ');
      }
    }
    GT.bind(el, c.n, colorizeKeywords(c.d||''), synHint||`${typeLbl} · ${costLbl}${c.exhaust?' · 소멸':''}${c.upgraded?' · ✦강화':''}`);
    h.appendChild(el);
  });
}
/* ═══ 전역 툴팁 엔진 ═══ */
