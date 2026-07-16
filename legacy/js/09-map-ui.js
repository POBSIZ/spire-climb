/* 맵 렌더링 및 노드 진입 */
function renderMap(){
  const body=document.getElementById('map-body');body.innerHTML='';
  const tIco={b:'⚔️',el:'💀',boss:'👑',r:'🔥',s:'🛒',ev:'❓'},tLbl={b:'전투',el:'엘리트',boss:'보스',r:'모닥불',s:'상점',ev:'이벤트'};
  const ACT_LABELS={8:'── ACT 2 ──',14:'── ACT 1 ──'};  // 역순으로 표시됨 (f가 클수록 위)
  for(let f=MAP_LAYOUT.length-1;f>=0;f--){
    // Act 구분선
    if(f===14){
      const sep=document.createElement('div');
      sep.style='text-align:center;padding:5px 0;margin:3px 0;position:relative';
      sep.innerHTML='<div style="border-top:1px solid #a03050;margin-bottom:-8px"></div><span style="background:#0a0520;padding:0 12px;font-size:12px;color:#ff7090;letter-spacing:2px;position:relative">✦ ACT 3 — 최종장 ✦</span>';
      body.appendChild(sep);
    }
    if(f===8){
      const sep=document.createElement('div');
      sep.style='text-align:center;padding:5px 0;margin:3px 0;position:relative';
      sep.innerHTML='<div style="border-top:1px solid #5030a0;margin-bottom:-8px"></div><span style="background:#0a0520;padding:0 12px;font-size:12px;color:#9070d0;letter-spacing:2px;position:relative">✦ ACT 2 ✦</span>';
      body.appendChild(sep);
    }
    if(f===MAP_LAYOUT.length-1){
      const sep=document.createElement('div');
      sep.style='text-align:center;padding:5px 0;margin:3px 0;position:relative';
      sep.innerHTML='<span style="background:#0a0520;padding:0 12px;font-size:11px;color:#7060a0;letter-spacing:1px">[ 등반 시작 ]</span>';
      body.appendChild(sep);
    }
    const row=document.createElement('div');row.className='map-row';
    if(f===G.floor)row.id='map-row-current';
    const fl=document.createElement('div');fl.className='fl';fl.textContent=f+1;row.appendChild(fl);
    MAP_LAYOUT[f].forEach((node,ni)=>{
      const el=document.createElement('div');el.className='mn'+(node.t==='boss'?' boss':node.t==='el'?' elite':'')+(node.treasure?' treasure':'')+(node.empowered?' empowered':'');
      const ico=node.treasure?'💎':(node.empowered?'☠️':tIco[node.t]);
      const lbl=node.empowered?`${node.empPrefix||'강화'}`:(node.treasure?'보물전투':tLbl[node.t]);
      el.innerHTML=`<span style="font-size:18px">${ico}</span><span class="mnl">${lbl}</span>`;
      if(f<G.floor){el.classList.add('dn');
      }else if(f===G.floor){
        el.classList.add('av');el.onclick=()=>{Audio_.sfx('click');enterNode(f,ni)};
        // 적별 상세 정보 툴팁
        const enemyDef=node.e?ENEMIES[node.e]:null;
        const tipDetails={
          b: enemyDef?`⚔ 전투 vs ${enemyDef.n} (HP:${Math.round(enemyDef.hp*DIFF_CFG[G.diff||0].emMul*getAscEnemyMul('n'))})`:'⚔ 전투 — 카드 보상',
          el:enemyDef?`💀 엘리트 vs ${enemyDef.n} (HP:${Math.round(enemyDef.hp*DIFF_CFG[G.diff||0].emMul*getAscEnemyMul('e'))}) → 유물 보상`:'💀 엘리트 — 유물 확정',
          boss:enemyDef?`👑 보스 vs ${enemyDef.n} → 상자+유물`:'👑 보스 — 챕터 최종',
          r:'🔥 모닥불 — HP회복/강화/개조 선택',
          s:'🛒 상점 — 카드·유물·포션·강화 구매',
          ev:'❓ 이벤트 — 리스크/리워드 선택',
        }[node.t]||'';
        const tipSub=node.empowered?`⚠ HP+35%, 공격력+20% · 처치시 확정 유물+골드 보너스`:node.treasure?`⚠ 적 HP+30% · 클리어시 유물 3택1 + 골드 보너스`:(node.e&&enemyDef?`공격:${Math.round((enemyDef.dmg||0)*getAscDmgMul())} · 보상:${enemyDef.rw}골드`:'');
        const tipTitle=node.empowered?`☠️ ${node.empPrefix||'강화된'} ${enemyDef?.n||'?'}`:(node.treasure?'💎 보물방 전투':tLbl[node.t]);
        GT.bind(el,tipTitle,node.empowered?`정예화된 보스 — 더 위험하지만 보상도 큽니다`:(node.treasure?`⚔ 전투 vs ${enemyDef?.n||'?'} (강화됨)`:tipDetails),tipSub);
      }else el.classList.add('lk');
      row.appendChild(el);
    });
    body.appendChild(row);
  }
  renderRelics();renderPotions('pot-bar-map');renderPerks();
  // 현재 층으로 자동 스크롤 (21층 맵에서 매번 내려서 찾는 불편 해소)
  // smooth는 연속 renderMap 호출 시 애니메이션이 취소되어 실패하므로 즉시 스크롤 사용
  setTimeout(()=>{document.getElementById('map-row-current')?.scrollIntoView({block:'center'})},80);
  const di=document.getElementById('diff-indicator');
  if(di){
    const mutObj=G.mutatorId?MUTATORS.find(m=>m.id===G.mutatorId):null;
    const mutTag=(mutObj&&mutObj.id!=='none')?` · ${mutObj.i}${mutObj.n}`:'';
    di.textContent=`${['🌿','⚔','💀','😈'][G.diff||0]} ${DIFF_CFG[G.diff||0]?.n||''} · ${G.floor}/${MAP_LAYOUT.length}층${mutTag}`;
    if(mutObj&&mutObj.id!=='none')GT.bind(di,`${mutObj.i} ${mutObj.n}`,mutObj.desc,`⚠ ${mutObj.risk} · ✦ ${mutObj.reward}`);
  }
}
function enterNode(f,ni){
  const node=MAP_LAYOUT[f][ni];
  if(node.t==='b'||node.t==='el'||node.t==='boss')startBattle(node.e,!!node.treasure,node.empowered,node.empPrefix);
  else if(node.t==='r'){
    G.phase='rest';showScreen('rest-screen');
    document.querySelectorAll('.rest-btn').forEach(b=>{b.disabled=false;b.style.pointerEvents='';b.style.opacity='';});
    Audio_.sfx('heal');
  }
  else if(node.t==='s'){G.phase='shop';showShop();Audio_.sfx('coin');}
  else if(node.t==='ev'){G.phase='event';showEvent();}
}

