/* 보상, 상점, 휴식, 이벤트 등 층 진행 로직 */
function showReward(){
  G.phase='reward';showScreen('reward-screen');
  document.getElementById('rw-gold').textContent=G.rewardGold;
  // 엘리트/보스 처치 시 유물 선택 UI 추가
  const rwExtra=document.getElementById('rw-extra');
  if(rwExtra){
    if(G._eliteRelic||G._bossChest){
      rwExtra.style.display='block';
      rwExtra.innerHTML='<div style="font-size:12px;color:#ffd84a;margin-bottom:8px">'+(G._bossChest?'👑 보스 상자':G._treasureBattle?'💎 보물방 전리품':'💀 엘리트 전리품')+'</div><div id="relic-picks" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"></div>';
      const relicPicks=document.getElementById('relic-picks');
      const pool=Object.values(RELICS).filter(r=>!G.relics.find(rr=>rr.id===r.id));
      const count=(G._bossChest||G._treasureBattle)?3:2;
      shuffle([...pool]).slice(0,count).forEach(r=>{
        const el=document.createElement('div');
        el.style.cssText='background:#0e0620;border:2px solid #ffd84a44;border-radius:12px;padding:10px 14px;cursor:pointer;text-align:center;min-width:90px;transition:all .2s';
        el.innerHTML=`<div style="font-size:28px">${r.i}</div><div style="font-size:10px;font-weight:700;color:#e0d0ff;margin:4px 0">${r.n}</div><div style="font-size:9px;color:#7060a0">${r.d}</div>`;
        el.onmouseenter=()=>{el.style.borderColor='#ffd84a';el.style.transform='translateY(-4px)';};
        el.onmouseleave=()=>{el.style.borderColor='#ffd84a44';el.style.transform='';};
        el.onclick=()=>{
          G.relics.push({...r,id:Object.keys(RELICS).find(k=>RELICS[k]===r)||r.id});
          renderRelics();Audio_.sfx('relic');
          FX.rel('relic-picks','#ffd84a',18,{speed:5,gravity:.07});
          document.querySelectorAll('#relic-picks > div').forEach(c=>{if(c!==el){c.style.opacity='.2';c.style.pointerEvents='none';}});
          el.style.borderColor='#ffd84a';el.style.boxShadow='0 0 20px rgba(255,216,74,.6)';
          el.innerHTML+='<div style="margin-top:6px;color:#ffd84a;font-size:10px;font-weight:800">✓ 획득!</div>';
          setTimeout(()=>{G._eliteRelic=false;G._bossChest=false;G._treasureBattle=false;rwExtra.style.display='none';},700);
        };
        GT.bind(el,r.n,r.d,'유물');
        relicPicks.appendChild(el);
      });
    } else {
      rwExtra.style.display='none';
    }
  }
  // 캐릭터 전용 카드 우선, 공용 카드 포함
  const myChar=G.charId;
  // 등급별 가중치: 일반 50%, 비범 37%, 희귀 13%
  const poolAll=Object.values(C).filter(c=>c.t!=='curse'&&(!c.ch||c.ch===myChar||Math.random()<0.25));
  const weighted=[];
  poolAll.forEach(c=>{
    const w=c.r==='r'?(G._rareBoost?2:1):c.r==='u'?3:4;
    for(let i=0;i<w;i++)weighted.push(c);
  });
  const _ascPenalty=G_ASC>=7?-1:0;
  const pickCount=Math.max(1,3+(G.extraReward||0)+(G.p.perks?.lucky?1:0)+_ascPenalty+(G._collectorPenalty||0));G.extraReward=0;
  // 중복 없이 선택
  const seen=new Set();
  const pool=[];
  for(let i=weighted.length-1;i>=0&&pool.length<pickCount*3;i--){
    const j=Math.floor(Math.random()*(i+1));[weighted[i],weighted[j]]=[weighted[j],weighted[i]];
    if(!seen.has(weighted[i].id)){seen.add(weighted[i].id);pool.push(weighted[i]);}
  }
  const cont=document.getElementById('card-picks');cont.innerHTML='';
  shuffle([...pool]).slice(0,pickCount).forEach(c=>{
    const el=mkCard(c);el.className+=' cpick';
    el.onclick=()=>{
      if(el.classList.contains('chosen'))return;
      Audio_.sfx('card');
      G.deck.push({...c});updHUD();
      document.querySelectorAll('.cpick').forEach(o=>{if(o!==el){o.style.opacity='.2';o.style.pointerEvents='none';}});
      el.classList.add('chosen');
      el.style.outline='2px solid #50e070';el.style.boxShadow='0 0 20px rgba(80,224,112,.5)';
      el.style.transform='translateY(-6px)';
      lg(`✨ ${c.n} 획득! (${G.deck.length}장)`);
      setTimeout(nextFloor,700);
    };
    attachInspect(el,c,'card');
    const tl={atk:'⚔공격',skl:'🛡스킬',pwr:'⭐파워',curse:'💀저주'}[c.t]||'';
    GT.bind(el,c.n,c.d||'',`${tl}${c.ch?` · ${CHAR_NAME_KO[c.ch]||c.ch}전용`:''}${c.exhaust?' · 소멸':''}`);
    cont.appendChild(el);
  });
  // 🔄 다시 뽑기: 골드 20으로 카드 선택지를 1회 재굴림
  let rrBtn=document.getElementById('reroll-btn');
  if(!rrBtn){
    rrBtn=document.createElement('button');rrBtn.id='reroll-btn';rrBtn.className='btn btn-skip';
    rrBtn.style.cssText='margin-top:8px;font-size:12px';
    cont.parentElement.insertBefore(rrBtn,cont.nextSibling);
  }
  rrBtn.style.display=G._rerollUsed?'none':'inline-block';
  rrBtn.textContent='🔄 다시 뽑기 (💰20)';
  rrBtn.onclick=()=>{
    if(G._rerollUsed)return;
    if(G.gold<20){lg('💸 골드 부족!');Audio_.sfx('click');return}
    G.gold-=20;G._rerollUsed=true;Audio_.sfx('card');updHUD();
    showReward();
  };
  GT.bind(rrBtn,'다시 뽑기','카드 선택지를 새로 뽑습니다 (전투당 1회)','💰20');
  updHUD();
}
function takeGold(){
  Audio_.sfx('gold');
  // 유물 선택을 건너뛰고 나가면 플래그를 정리 (다음 보상 화면에 공짜 유물이 남지 않도록)
  G._eliteRelic=false;G._bossChest=false;G._treasureBattle=false;
  G.gold+=G.rewardGold;updHUD();
  lg(`💰 골드 +${G.rewardGold}!`);
  const stageEl=document.getElementById('stage');
  if(stageEl){const r=stageEl.getBoundingClientRect();FX.burst(r.width/2,r.height/2,'#ffd84a',16,{speed:4,gravity:.1});}
  setTimeout(nextFloor,500);
}
function nextFloor(){
  // 보상 화면 관련 플래그 정리 — 유물 선택을 건너뛴 채 층을 넘어가도 잔류하지 않게
  G._eliteRelic=false;G._bossChest=false;G._treasureBattle=false;
  G.floor++;
  if(G.floor>=MAP_LAYOUT.length){showVictory();return}
  showScreen('map-screen');renderMap();updHUD();
  // HUD 툴팁 초기화
  const hudTips=[
    ['hhp','체력','현재 HP / 최대 HP','0이 되면 게임 오버'],
    ['hen','에너지','현재 에너지 / 최대 에너지','매 턴 초기화, 카드 사용 시 소비'],
    ['hdk','덱','덱 총 카드 수','클릭하면 덱 확인'],
    ['hgd','골드','보유 골드','상점에서 카드·유물·포션 구매'],
    ['hfl','층','현재 층 / 21층','Act1: 1~9 · Act2: 10~15 · Act3: 16~21층'],
    ['hasc','승천','현재 승천 레벨','높을수록 게임이 어려워집니다'],
  ];
  hudTips.forEach(([id,n,d,s])=>{const el=document.getElementById(id);if(el?.parentElement)GT.bind(el.parentElement,n,d,s)});
  saveRun();
}
/* 덱에서 카드 1장을 고르는 공용 선택 UI (상점 제거/강화·이벤트용)
   filter를 주면 해당 카드만 선택 가능(나머지는 흐리게) */
function openCardPicker(title,onPick,onCancel,filter){
  deckMode=null;
  document.getElementById('deck-title').textContent=title;
  const closeBtn=document.getElementById('deck-close-btn');
  closeBtn.textContent='취소';
  closeBtn.onclick=()=>{deckMode=null;onCancel()};
  showScreen('deck-screen');
  const grid=document.getElementById('deck-grid');grid.innerHTML='';
  [...G.deck].sort((a,b)=>a.t.localeCompare(b.t)).forEach(c=>{
    const el=mkCard(c);
    if(filter&&!filter(c)){el.classList.add('grey');}
    else{
      el.onclick=()=>{Audio_.sfx('card');onPick(c)};
      el.style.outline='1px solid #50e07050';
    }
    GT.bind(el,c.n,colorizeKeywords(c.d||''),filter&&!filter(c)?'선택 불가':'클릭하여 선택');
    grid.appendChild(el);
  });
}
function showShop(){
  G.phase='shop';showScreen('shop-screen');
  const g=document.getElementById('shop-grid');g.innerHTML='';
  const myChar=G.charId;
  const pool=Object.values(C).filter(c=>c.t!=='curse'&&(!c.ch||c.ch===myChar||Math.random()<0.3));
  shuffle([...pool]).slice(0,5).forEach(c=>{
    const rp={'r':75,'u':55,'c':40}[c.r||'c'];
    let p=rp+Math.floor(Math.random()*25);
    if(G.p.perks?.merchant)p=Math.floor(p*0.7);
    if(G_ASC>=1)p=Math.round(p*1.2);
    const el=document.createElement('div');el.className='sitem';
    el.innerHTML=`<div style="font-size:20px">${c.i}</div><div class="sn">${c.n}</div><div class="sn" style="color:#8878a8;font-size:8.5px;margin:1px 0">${c.d||''}</div><div class="sp">💰${p}</div>`;
    attachInspect(el,c,'card');
    GT.bind(el,c.n,c.d||'',`${({atk:'⚔공격',skl:'🛡스킬',pwr:'⭐파워',curse:'💀저주'}[c.t]||'')} · 💰${p}`);
    el.onclick=()=>{if(G.gold>=p&&!el.classList.contains('sold')){G.gold-=p;G.deck.push({...c});el.classList.add('sold');el.innerHTML+='<div style="color:#50c050;font-size:9px">구매!</div>';updHUD();Audio_.sfx('coin')}else{lg('💸 골드 부족!');Audio_.sfx('click')}};
    g.appendChild(el);
  });
  // 유물 판매
  const relicPool=Object.keys(RELICS).filter(k=>!G.relics.find(r=>r.id===k));
  if(relicPool.length){const rk=relicPool[Math.floor(Math.random()*relicPool.length)];const rel=RELICS[rk];
    const re=document.createElement('div');re.className='sitem';
    re.innerHTML=`<div style="font-size:20px">${rel.i}</div><div class="sn">${rel.n}</div><div class="sn" style="color:#9080c0;font-size:8px">${rel.d}</div><div class="sp">💰150</div>`;
    re.onclick=()=>{if(G.gold>=150&&!re.classList.contains('sold')){G.gold-=150;G.relics.push({...rel,id:rk});re.classList.add('sold');updHUD();Audio_.sfx('relic');renderRelics();lg(`✨${rel.n}획득!`)}else lg('💸골드부족!')};
    attachInspect(re,rel,'relic');
    GT.bind(re,rel.n,rel.d,'🏺 유물 · 💰150');
    g.appendChild(re);}
  const h=document.createElement('div');h.className='sitem';h.innerHTML=`<div style="font-size:20px">❤️</div><div class="sn">회복 포션</div><div class="sn" style="color:#8878a8;font-size:8.5px;margin:1px 0">HP +25 즉시 회복</div><div class="sp">💰30</div>`;
  h.onclick=()=>{
    if(h.classList.contains('sold'))return;
    if(G.gold<30){lg('💸 골드 부족!');Audio_.sfx('click');return}
    G.gold-=30;G.p.hp=Math.min(G.p.maxHp,G.p.hp+25);h.classList.add('sold');updHUD();Audio_.sfx('heal');
    lg('❤️ HP +25 회복!');
  };
  GT.bind(h,'회복 포션','HP +25 즉시 회복','💰30');
  g.appendChild(h);
  const r=document.createElement('div');r.className='sitem';r.innerHTML=`<div style="font-size:20px">✂️</div><div class="sn">카드 제거</div><div class="sn" style="color:#8878a8;font-size:8.5px;margin:1px 0">덱에서 카드 1장 영구 제거</div><div class="sp">💰75</div>`;
  r.onclick=()=>{
    if(r.classList.contains('sold'))return;
    if(G.gold<75){lg('💸 골드 부족!');Audio_.sfx('click');return}
    if(G.deck.length<=1){lg('⚠️ 덱이 너무 적어 더 이상 제거할 수 없습니다');Audio_.sfx('click');return}
    openCardPicker('✂️ 제거할 카드 선택 (💰75)',c=>{
      G.gold-=75;G.deck.splice(G.deck.indexOf(c),1);
      r.classList.add('sold');updHUD();Audio_.sfx('coin');
      lg(`✂️ ${c.n} 제거됨`);showScreen('shop-screen');
    },()=>showScreen('shop-screen'));
  };
  GT.bind(r,'카드 제거','원하는 카드 1장을 골라 영구 제거합니다','💰75 · 덱을 얇게 만들어 좋은 카드를 더 자주 뽑습니다');
  g.appendChild(r);
  // ── 카드 강화 서비스 ──
  const upSvc=document.createElement('div');upSvc.className='sitem';
  upSvc.innerHTML=`<div style="font-size:20px">⬆️</div><div class="sn">카드 강화</div><div class="sn" style="color:#8878a8;font-size:8.5px;margin:1px 0">덱 카드 1장 즉시 강화</div><div class="sp">💰90</div>`;
  upSvc.onclick=()=>{
    if(upSvc.classList.contains('sold'))return;
    if(G.gold<90){lg('💸 골드 부족!');Audio_.sfx('click');return}
    if(!G.deck.some(isUpgradeable)){lg('⚠️ 강화 가능한 카드 없음');return}
    openCardPicker('⬆️ 강화할 카드 선택 (💰90)',c=>{
      G.gold-=90;upCard(c);
      upSvc.classList.add('sold');updHUD();Audio_.sfx('levelup');
      lg(`⬆️ ${c.n} 강화!`);showScreen('shop-screen');
    },()=>showScreen('shop-screen'),isUpgradeable);
  };
  GT.bind(upSvc,'카드 강화','원하는 카드 1장을 골라 강화합니다','💰90');
  g.appendChild(upSvc);
  // ── 저주 제거 서비스 ──
  const cn=G.deck.filter(c=>c.t==='curse').length;
  if(cn>0){
    const cursePrice=50+cn*15;
    const curseSvc=document.createElement('div');curseSvc.className='sitem';
    curseSvc.innerHTML=`<div style="font-size:20px">🧹</div><div class="sn">저주 정화</div><div class="sn" style="color:#8878a8;font-size:8.5px;margin:1px 0">저주 ${cn}장 전부 제거</div><div class="sp">💰${cursePrice}</div>`;
    curseSvc.onclick=()=>{
      if(G.gold>=cursePrice&&!curseSvc.classList.contains('sold')){
        const before=G.deck.length;G.deck=G.deck.filter(c=>c.t!=='curse');
        G.gold-=cursePrice;curseSvc.classList.add('sold');updHUD();Audio_.sfx('coin');
        lg(`🧹 저주 ${before-G.deck.length}장 정화!`);
      } else if(G.gold<cursePrice){lg('💸 골드 부족!');}
    };
    GT.bind(curseSvc,'저주 정화',`덱의 저주 카드 ${cn}장을 모두 제거합니다`,`💰${cursePrice}`);
    g.appendChild(curseSvc);
  }
  updHUD();
}
function doRest(mode){
  document.querySelectorAll('.rest-btn').forEach(b=>{b.disabled=true;b.style.pointerEvents='none';b.style.opacity='.5';});
  if(mode==='heal'){
    if(G_ASC>=20){lg('🔥 승천20: 회복 불가!');setTimeout(nextFloor,900);}
    else{
      const healRate=.35+(G._metaRest||0)-(G._fastTrackRestPenalty||0);
      G.p.hp=Math.min(G.p.maxHp,G.p.hp+Math.floor(G.p.maxHp*healRate));updHUD();Audio_.sfx('heal');
      lg(G._fastTrackRestPenalty?'🛌 HP를 회복했습니다 (질주 패널티 적용)':'🛌 HP를 회복했습니다');
      setTimeout(nextFloor,900);
    }
  }
  else if(mode==='upgrade'){Audio_.sfx('click');showDeck(true)}
  else if(mode==='smith'){
    if(!G.smithUsed){G.maxEn++;G.smithUsed=true;Audio_.sfx('levelup');lg('🔨 에너지+1 영구!');}
    else{
      const upg=G.deck.filter(c=>!c.upgraded&&(C[c.id]?.up||C[c.id]?.upfn));
      if(upg.length){upCard(upg[Math.floor(Math.random()*upg.length)]);lg('🔨 이미개조—카드강화!');}
      else lg('🔨 강화할 카드 없음');
    }
    setTimeout(nextFloor,900);
  }
}
function showEvent(){
  G.phase='event';const ev=EVENTS[Math.floor(Math.random()*EVENTS.length)];
  showScreen('event-screen');
  document.getElementById('ev-title').textContent=ev.title;
  document.getElementById('ev-ico').textContent=ev.ico;
  document.getElementById('ev-desc').textContent=ev.desc;
  const evResult=document.getElementById('ev-result');
  if(evResult){evResult.style.display='none';evResult.innerHTML='';}
  const ch=document.getElementById('ev-choices');ch.innerHTML='';
  ev.opts.forEach(o=>{
    const btn=document.createElement('button');btn.className='ev-btn';btn.textContent=o.l;
    btn.onclick=()=>{
      Audio_.sfx('click');
      document.querySelectorAll('.ev-btn').forEach(b=>{b.disabled=true;b.style.opacity='.5';b.style.pointerEvents='none';});
      btn.style.opacity='1';btn.style.borderColor='#ffd84a';btn.style.boxShadow='0 0 12px rgba(255,216,74,.4)';
      const res=o.fn(G);updHUD();
      // 'defer' 반환 시 자동 진행하지 않음 (카드 선택 UI 등이 직접 nextFloor 호출)
      if(res!=='defer')setTimeout(()=>{nextFloor();},900); // 효과 로그를 볼 시간 확보
    };
    ch.appendChild(btn);
  });
}
