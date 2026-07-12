/* 전투 화면 렌더링(적/플레이어/오브) 및 게임오버/승리 화면 */
/* HP바 고스트: 피해 시 노란 잔상이 천천히 따라감, 회복 시 즉시 동기화 */
function updHpGhost(id,pct){
  const el=document.getElementById(id);if(!el)return;
  const cur=parseFloat(el.style.width||'100');
  if(pct>=cur){el.style.transition='none';el.style.width=pct+'%';void el.offsetWidth;el.style.transition='';}
  else el.style.width=pct+'%';
}
function renderEnemy(){
  const e=G.enemy;if(!e)return;
  let atkDmg=(e.dmg||0)+(e.str||0);
  if(G.p.statuses&&G.p.statuses.vuln)atkDmg=Math.floor(atkDmg*1.5);
  // 의도 레이블 & 툴팁 설명
  const imap={
    atk:{l:`⚔ 공격 ${atkDmg}`,d:`이번 턴 ${atkDmg} 피해를 가합니다`+(G.p.statuses?.vuln?' (취약 적용됨)':'')},
    def:{l:'🛡 방어',d:`막기 ${e.bAmt||6} 획득합니다`},
    defend2:{l:'🛡 강화방어',d:`막기 ${(e.bAmt||6)*2} 획득합니다`},
    ritual:{l:'🙏 의식',d:'근력 +2 획득합니다 (계속 강해집니다)'},
    sleep:{l:'😴 수면',d:'잠들어 있지만 플레이어 능력치를 약화시킵니다'},
    bellow:{l:'💢 포효',d:'근력 +3 획득합니다 (계속 강해집니다)'},
    hex:{l:'👻 헥스',d:'HP -8, 저주 카드 2장을 덱에 추가합니다'},
    slam:{l:'💥 강타',d:'막기 무시 강력 공격을 가합니다 (약 30 피해)'},
    absorb:{l:'💧 흡수',d:'막기 +20, 근력 +2 획득합니다'},
    taunt:{l:'🥊 도발',d:'근력 +2, 플레이어에게 취약 1을 부여합니다'},
    mode_change:{l:'🔄 전환',d:'모드 전환: 근력 +3, 막기 +20 획득합니다'},
    corrosive:{l:'🟡 부식',d:'플레이어에게 약화 1, 저주(둔함) 1장 추가'},
    heal:{l:'💚 회복',d:'HP +12 회복합니다'},
    buff_self:{l:'✨ 자기강화',d:'근력 +2, 취약 해제'},
    burn:{l:'🔥 화상',d:'플레이어에게 화상 2 부여 (매 턴 4 피해)'},
    grow:{l:'🌱 성장',d:'근력 +2, 막기 +6 획득합니다'},
    shield:{l:'🛡 방어태세',d:'막기 +18, 근력 +2 획득합니다'},
    summon:{l:'👺 소환',d:'HP +15 회복합니다'},
    scourge:{l:'🧑‍🏫 채찍질',d:'플레이어에게 화상 2 부여'},
    mega_debuff:{l:'🧛 저주',d:'플레이어에게 취약2+약화2+화상2 동시 부여'},
    summon_minions:{l:'🧛 소환',d:'막기 +18, 근력 +3 획득합니다'},
    laser:{l:'🦾 레이저',d:'22 피해 + 취약 1 부여'},
    static:{l:'🦾 정전기',d:'플레이어에게 저주 + 화상 부여'},
    maul:{l:'🐻 할퀴기',d:'약 18 피해 (막기 무시 가능)'},
    steal:{l:'🦝 골드도둑질',d:'골드 12를 훔칩니다 (처치하면 회수)'},
    charge:{l:'🧙‍♂️ 주문충전',d:'대폭발을 준비합니다 (다다음 턴 22 피해!)'},
    blast:{l:'💥 대폭발',d:'충전된 주문 22 피해!'},
    burn_beam:{l:'🔴 화염광선',d:'8 피해 + 화상 2 부여'},
    hex_drain:{l:'🧿 기력흡수',d:'약화 2 부여 + 자신 HP 6 회복'},
    roar:{l:'👄 포효',d:'근력 +3 획득합니다'},
    drool:{l:'👄 침흘리기',d:'플레이어에게 취약 2 부여'},
    charge_up:{l:'🦣 돌진준비',d:'근력 +2, 막기 +8 (다음 짓밟기 주의!)'},
    stomp:{l:'🦣 짓밟기',d:'약 24 피해의 강력한 공격!'},
    malware:{l:'🧬 기생',d:'저주 카드 추가 + 약화 1 부여'},
    glare:{l:'🗿 노려보기',d:'약화 1 부여'},
    count:{l:'🗿 카운트다운',d:'공격력이 영구히 +4 증가합니다!'},
    burn6:{l:'🎭 업화',d:'화상 3 부여 (매 턴 6 피해!)'},
    debilitate:{l:'🫀 쇠약의파동',d:'취약2+약화2+화상2+저주 동시 부여!'},
    blood_shots:{l:'🫀 피의연사',d:'7 피해 × 3회 연속 공격'},
    buff:{l:'🫀 심장박동',d:'근력 +2, 막기 +20 획득'},
    dark_echo:{l:'🌟 암흑메아리',d:'약 20 피해의 강력한 공격'},
    sludge:{l:'🌟 오물',d:'저주 카드를 덱에 추가합니다'},
    regen:{l:'🌟 재생',d:'HP +15 회복합니다'},
  };
  const ci=imap[e.intent]||{l:e.intent||'',d:''};
  const hp=Math.max(0,e.hp/e.maxHp*100);
  document.getElementById('e-name').innerHTML=`${e.n}`;
  document.getElementById('e-sprite').textContent=e.i;
  const intentEl=document.getElementById('e-intent');
  intentEl.className='e-intent';
  intentEl.textContent=ci.l;
  if(ci.d)GT.bind(intentEl,'다음 행동',ci.d,'');
  const colors={vuln:['#402000','#ffb060'],weak:['#201040','#9090ff'],poison:['#0a2010','#60e060'],frozen:['#001840','#80c0ff'],thorns:['#202000','#d0d000'],burn:['#401008','#ff7040']};
  const names={vuln:'취약',weak:'약화',poison:'독',frozen:'빙결',thorns:'가시',burn:'화상'};
  const tips={vuln:'받는 피해 50% 증가',weak:'주는 피해 25% 감소',poison:'매 턴 피해',frozen:'받는 피해 25% 증가',thorns:'공격 시 반사',burn:'매 턴 화상×2 피해'};
  const eStat=document.getElementById('e-stat');eStat.innerHTML='';
  Object.entries(e.statuses||{}).forEach(([k,v])=>{
    const cl=colors[k]||['#200020','#e080e0'];
    const sp=document.createElement('span');
    sp.className='tag';sp.style=`background:${cl[0]};color:${cl[1]}`;
    sp.textContent=`${names[k]||k} ${v}`;
    sp.onclick=()=>openInspect({key:k,val:v},'status');
    GT.bind(sp,`${names[k]||k} ×${v}`,tips[k]||'',KEYWORDS[names[k]]?.a||'상태이상 · 클릭하면 상세');
    eStat.appendChild(sp);
  });
  if(e.str>0){
    const sp=document.createElement('span');sp.className='tag';sp.style='background:#300;color:#ff8080';
    sp.textContent=`근력 ${Math.round(e.str)}`;
    sp.onclick=()=>openInspect({key:'str',val:e.str},'status');
    GT.bind(sp,'근력','공격 피해가 증가합니다','상태이상');
    eStat.appendChild(sp);
  }
  if(e.block>0){
    const sp=document.createElement('span');sp.className='tag';sp.style='background:#103868;color:#78c8ff';
    sp.textContent=`🛡${Math.round(e.block)}`;
    GT.bind(sp,'막기','이번 턴 피해 흡수량','다음 턴 시작시 소멸');
    eStat.appendChild(sp);
  }
  document.getElementById('e-hp-bar').style.width=hp+'%';
  updHpGhost('e-hp-ghost',hp);
  document.getElementById('e-hp-txt').textContent=`${Math.round(e.hp)}/${Math.round(e.maxHp)}`;
  const pp=document.getElementById('phase-bar');const ph=e.phases||[];
  pp.innerHTML=ph.length?ph.map((v,idx)=>`<div class="phase-pip${(e.phase||0)>idx?' done':(e.phase||0)===idx?' act':''}"></div>`).join(''):'';
}
function renderPlayer(){
  const p=G.p;
  const pPct=Math.max(0,p.hp/p.maxHp*100);
  document.getElementById('p-hp-bar').style.width=pPct+'%';
  updHpGhost('p-hp-ghost',pPct);
  document.getElementById('p-hp-txt').textContent=`${Math.round(p.hp)}/${Math.round(p.maxHp)}`;
  // 예상 피해: 적의 공격 의도를 내 막기와 비교해 미리 계산 (암산 불필요)
  let incHtml='';
  const _e=G.enemy;
  if(G.phase==='battle'&&_e&&_e.hp>0&&['atk','maul','laser'].includes(_e.intent)){
    let _d=(_e.dmg||10)+(_e.str||0);
    if(p.statuses&&p.statuses.vuln)_d=Math.floor(_d*1.5);
    if(G.fieldFx?.id==='mist')_d=Math.floor(_d*.8);
    if(G.fieldFx?.id==='blood_moon')_d=Math.floor(_d*1.25);
    const _net=Math.max(0,_d-(p.block||0));
    incHtml=_net>0
      ?`<div style="font-size:10px;color:#ff9a7a;margin-top:3px">⚠ 예상 피해 ${_net}</div>`
      :`<div style="font-size:10px;color:#78c8ff;margin-top:3px">🛡 전부 막음</div>`;
  }
  document.getElementById('p-blk').innerHTML=(p.block>0?`<span style="background:#103868;border-radius:6px;padding:2px 8px;color:#8cd0ff;font-weight:700">🛡 ${Math.round(p.block)}</span>`:'')+incHtml;
  const sts=[];
  if(p.str>0)sts.push(`<span class="tag" title="공격 피해 +${Math.round(p.str)}" style="background:#300;color:#ff8080">근력 ${Math.round(p.str)}</span>`);
  if(p.demonForm)sts.push(`<span class="tag" title="매 턴 근력 증가" style="background:#200;color:#ff6060">악마</span>`);
  if(p.zapStacks)sts.push(`<span class="tag" title="주문 피해/막기 강화" style="background:#001830;color:#60b0ff">마나×${Math.round(p.zapStacks)}</span>`);
  if(p.painStacks)sts.push(`<span class="tag" title="소각 시 막기 획득" style="background:#001828;color:#60b8c0">무통${Math.round(p.painStacks)}</span>`);
  const tips={poison:'매 턴 피해',vuln:'받는 피해 50% 증가',weak:'주는 피해 25% 감소'};
  const pStatEl=document.getElementById('p-stat');pStatEl.innerHTML='';
  const stsTipData=[
    p.str>0&&{key:'str',val:p.str,l:`근력 ${Math.round(p.str)}`,d:'공격 피해가 증가합니다',bg:'#300',c:'#ff8080'},
    p.str<0&&{key:'str',val:p.str,l:`근력 ${Math.round(p.str)}`,d:'공격 피해가 감소합니다',bg:'#200010',c:'#ff6060'},
    p.dex>0&&{key:'dex',val:p.dex,l:`민첩 ${Math.round(p.dex)}`,d:'막기 수치가 증가합니다',bg:'#003',c:'#8080ff'},
    p.dex<0&&{key:'dex',val:p.dex,l:`민첩 ${Math.round(p.dex)}`,d:'막기 수치가 감소합니다',bg:'#100020',c:'#a060ff'},
    p.demonForm&&{key:'demonForm',val:'',l:'악마형태',d:'매 턴 근력 +2 (또는 +3)',bg:'#200',c:'#ff6060'},
    p.zapStacks&&{key:'zap',val:p.zapStacks,l:`마나 ×${Math.round(p.zapStacks)}`,d:'다음 주문의 피해/막기 강화',bg:'#001830',c:'#60b0ff'},
    p.painStacks&&{key:'pain',val:p.painStacks,l:`무통증 ×${Math.round(p.painStacks)}`,d:'카드 소각 시 막기 +3 획득',bg:'#001828',c:'#60b8c0'},
    p.caltrops&&{key:'caltrops',val:'',l:'쇠못',d:'적 공격 시 독 반사',bg:'#1a1000',c:'#c0a040'},
    p.corruption&&{key:'corruption',val:'',l:'부패',d:'스킬 카드 0코스트+소멸',bg:'#180028',c:'#c060ff'},
    p.predator>0&&{key:'predator',val:p.predator,l:`다음턴 +${p.predator}장`,d:'다음 턴 시작 시 추가 드로우',bg:'#002020',c:'#40c0c0'},
  ].filter(Boolean);
  stsTipData.forEach(t=>{
    const sp=document.createElement('span');sp.className='tag';
    sp.style=`background:${t.bg};color:${t.c}`;sp.textContent=t.l;
    sp.onclick=()=>openInspect({key:t.key,val:t.val},'status');
    const kwName=(STATUS_INFO[t.key]?.n)||t.l.replace(/[ ×0-9]+$/,'');
    GT.bind(sp,t.l,t.d,KEYWORDS[kwName]?.a||'버프 · 클릭하면 상세');
    pStatEl.appendChild(sp);
  });
  Object.entries(p.statuses||{}).forEach(([k,v])=>{
    const si=STATUS_INFO[k]||{n:k,d:'',c:'#c0a0ff',bg:'#200040'};
    const sp=document.createElement('span');
    sp.className='tag tip-wrap';sp.style=`background:${si.bg};color:${si.c}`;
    sp.innerHTML=`<span>${si.n} ${Math.round(v)}</span><div class="tip"><b>${si.n} ×${Math.round(v)}</b>${si.d}</div>`;
    sp.onclick=()=>openInspect({key:k,val:v},'status');
    pStatEl.appendChild(sp);
  });
}
function renderOrbs(){
  const row=document.getElementById('orbs-row');if(!row)return;row.innerHTML='';
  for(let i=0;i<Math.max(G.maxEn,4);i++){
    const o=document.createElement('div');o.className='orb'+(i>=G.en?' off':'');
    o.textContent=i<G.en?'⚡':'·';
    if(i===0)GT.bind(o,'에너지',`현재 ${G.en}/${G.maxEn} — 카드 사용 시 소비`,'');
    row.appendChild(o);
  }
  const ti=document.getElementById('turn-info');
  if(ti)ti.innerHTML=`<div class="piles"><span style="color:#7060a0;font-size:11px">턴 ${G.turn}</span><span class="pile-chip" onclick="viewPile('draw')">🎴 <b>${G.draw.length}</b></span><span class="pile-chip" onclick="viewPile('disc')">♻ <b>${G.disc.length}</b></span></div>`;
}
function viewPile(which){
  Audio_.sfx('click');
  const list=which==='draw'?G.draw:G.disc;
  G.pileViewPrev=G.phase;
  document.getElementById('deck-title').textContent=which==='draw'?'🎴 뽑을 더미 (무작위 순서)':'♻ 버린 더미';
  const closeBtn=document.getElementById('deck-close-btn');
  closeBtn.textContent='닫기';
  closeBtn.onclick=()=>{deckMode=null;showScreen(G.pileViewPrev==='battle'?'battle-screen':'map-screen');};
  deckMode=null;
  showScreen('deck-screen');
  const grid=document.getElementById('deck-grid');grid.innerHTML='';
  if(!list.length){grid.innerHTML='<div style="color:#7060a0;padding:20px;text-align:center">비어 있음</div>';return}
  const sorted=which==='draw'?[...list].sort((a,b)=>(a.t||'').localeCompare(b.t||'')):[...list];
  sorted.forEach(c=>{
    const el=mkCard(c);attachInspect(el,c,'card');
    GT.bind(el,c.n,c.d||'',{atk:'⚔공격',skl:'🛡스킬',pwr:'⭐파워',curse:'💀저주'}[c.t]||'');
    grid.appendChild(el);
  });
}
function renderBattle(){renderEnemy();renderPlayer();renderHand();renderOrbs();renderPotions('pot-bar-b');
  // 전장 효과 배지
  const ffb=document.getElementById('field-fx-bar');
  if(ffb){
    if(G.fieldFx){
      ffb.innerHTML=`<span class="tag" style="background:rgba(40,20,60,.8);color:#e0c8ff;border:1px solid #6040a0;font-size:11px;padding:3px 10px">${G.fieldFx.i} ${G.fieldFx.n}</span>`;
      GT.bind(ffb.firstChild,`${G.fieldFx.i} 전장 효과: ${G.fieldFx.n}`,G.fieldFx.d,'이번 전투 동안 지속');
    } else ffb.innerHTML='';
  }
  // art_of_war 힌트
  const aow=G.relics?.find(r=>r.id==='art_of_war');
  const btn=document.getElementById('btn-end-turn');
  if(btn){
    btn.textContent=aow&&!G.attackedThisTurn?'턴 종료 ▶ 📖+1':'턴 종료 ▶';
    // 낼 수 있는 카드가 없으면 턴 종료 버튼 강조
    const playable=G.hand.some(c=>{
      if(c.t==='curse')return false;
      const cost=c.c===-1?0:(G.p.corruption&&c.t==='skl'?0:c.c);
      return cost<=G.en;
    });
    btn.classList.toggle('btn-pulse',!playable);
  }
}
function updHUD(){const p=G.p||{};if(G.gold>=300)checkAchieve('miser');document.getElementById('hhp').textContent=`${Math.round(p.hp||0)}/${Math.round(p.maxHp||0)}`;document.getElementById('hen').textContent=`${Math.round(G.en||0)}/${Math.round(G.maxEn||0)}`;document.getElementById('hdk').textContent=(G.deck||[]).length;document.getElementById('hgd').textContent=Math.round(G.gold||0);document.getElementById('hfl').textContent=(G.floor||0)+1;if(G.phase==='battle')renderBattle()}
function gameOver(){
  Audio_.sfx('death');Audio_.stopMusic();
  clearSave();
  STORE.record(false,G.floor,0,G.charId,G.diff||0);
  const eid=G.enemy?.id;
  const hints={
    slime_s:'슬라임은 막기를 쌓아두면 쉬워집니다',
    cultist:'의식마다 근력+2가 쌓입니다. 가능한 빠르게 처치하세요',
    jaw_worm:'방어 턴을 활용해 큰 피해를 대비하세요',
    gremlin_nob:'포효 후 엄청나게 강해집니다. 빠르게 공략하세요',
    lagavulin:'수면 중 매 턴 근력-1을 겁니다. 독이나 화상으로 공략하세요',
    guardian:'페이즈 전환에 주의하세요. 막기를 많이 쌓으세요',
    hexaghost:'저주 카드가 쌓입니다. 저주 제거 포션/이벤트를 챙기세요',
    slime_boss:'강타 공격이 막기를 뚫습니다. 미리 비워두세요',
    mirror_wraith:'근력이 높을수록 적도 강해집니다. 막기 위주로 공략하세요',
    time_eater:'3번째 행동마다 에너지를 빼앗습니다. 빠르게 끝내세요',
    collector:'뒤늦게 강해집니다. 빠르게 높은 피해를 쌓으세요',
    automaton:'페이즈마다 더 강해집니다. 포션을 아껴두세요',
    rift_lord:'차원균열은 막기로 막을 수 없습니다. HP 여유를 확보하세요',
    wraith_king:'계속 부하를 소환해 체력을 회복합니다. 한 번에 몰아치세요',
    giant_head:'카운트다운마다 공격력이 급증합니다. 장기전을 피하세요',
    nemesis:'화상이 계속 쌓입니다. 정화 수단이나 높은 HP가 필요합니다',
    maw:'포효로 계속 강해집니다. 취약을 걸고 빠르게 처치하세요',
    corrupt_heart:'페이즈마다 가속합니다. 다중 공격은 막기로 나눠 막기 어렵습니다',
    awakened_one:'HP가 절반 이하로 떨어지면 각성해 회복합니다. 한 번에 큰 피해로 끝내세요',
  };
  const hint=hints[eid]||'더 좋은 카드를 골라 덱을 얇게 만들어 보세요';
  const diffName=DIFF_CFG[G.diff||0].n;
  document.getElementById('ov-title').textContent='💀 게임 오버';
  document.getElementById('ov-title').style.color='#e04040';
  document.getElementById('ov-msg').innerHTML=
    `<span style="color:#806060">[${diffName}] ${G.floor}층 · ${G.enemy?.n||'알 수 없는 적'}에게 전사</span><br><br>`+
    `HP: ${Math.round(G.p.hp)}/${Math.round(G.p.maxHp)} · 골드: ${Math.round(G.gold)} · 덱: ${G.deck.length}장<br>`+
    `유물: ${G.relics.length}개 · 퍼크: ${(G.p.perkList||[]).length}개<br><br>`+
    `<span style="font-size:11px;color:#5050a0;background:rgba(80,40,0,.2);padding:6px 10px;border-radius:6px;display:inline-block">💡 ${hint}</span>`;
  // 영혼 조각 정산 (패배해도 층수만큼 획득)
  const shards=awardShards(false);
  if(shards>0)document.getElementById('ov-msg').innerHTML+=`<br><br><span style="color:#c8a6ff;font-size:12px">🔮 영혼 조각 +${shards} (보유 ${getShards()})</span>`;
  renderMetaPanel();
  document.getElementById('ov').classList.add('show');
}
function showVictory(){
  Audio_.sfx('win');
  Audio_.stopMusic();
  clearSave();
  // 저주 감내자 업적
  if(G.deck.filter(c=>c.t==='curse').length>=3)checkAchieve('curse_bearer');
  // 점수 계산
  const hpScore=Math.floor(G.p.hp/G.p.maxHp*100);
  const goldScore=Math.floor(G.gold/10);
  const deckScore=Math.max(0,30-G.deck.length); // 작을수록 높은 점수
  const relicScore=G.relics.length*5;
  const perkScore=(Object.keys(G.p.perks||{}).length-1)*15; // act1done 제외
  const total=hpScore+goldScore+deckScore+relicScore+perkScore;
  const grade=total>=200?'S':total>=150?'A':total>=100?'B':'C';
  const gradeColor={'S':'#ffd84a','A':'#60e060','B':'#60b0ff','C':'#c0c0c0'}[grade];
  document.getElementById('ov-title').innerHTML=`🏆 첨탑 정복! <span style="color:${gradeColor}">${grade}</span>`;
  document.getElementById('ov-title').style.color='#ffd84a';
  document.getElementById('ov-msg').innerHTML=
    `첨탑 정상의 최종 보스 <b style="color:#ff7090">${G.enemy?.n||'?'}</b>${josa(G.enemy?.n||'','을/를')} 물리쳤습니다!<br><br>`+
    `<span style="font-size:11px;color:#7060a0">⭐ 점수 ${total}점 (등급: <span style="color:${gradeColor}">${grade}</span>)</span><br>`+
    `<span style="font-size:10px;color:#5050a0">`+
    `HP: +${hpScore} · 골드: +${goldScore} · 덱: +${deckScore}<br>`+
    `유물: +${relicScore} · 퍼크: +${perkScore}`+
    `</span><br><br>`+
    `최종 HP: ${Math.round(G.p.hp)}/${Math.round(G.p.maxHp)} · 골드: ${Math.round(G.gold)} · 덱: ${G.deck.length}장`;
  // 영혼 조각 정산
  const _shards=awardShards(true);
  if(_shards>0)document.getElementById('ov-msg').innerHTML+=`<br><span style="color:#c8a6ff;font-size:12px">🔮 영혼 조각 +${_shards} (보유 ${getShards()})</span>`;
  renderMetaPanel();
  document.getElementById('ov').classList.add('show');
  // 기록 저장
  STORE.record(true,G.floor,total,G.charId,G.diff||0);
  // 승천 해금
  if(G_ASC===parseInt(localStorage.getItem('spire_asc_'+G.charId)||'0')){
    const next=unlockNextAscension(G.charId);
    if(next>G_ASC)document.getElementById('ov-msg').innerHTML+='<br><br><span style="color:#ffd84a;font-size:12px">🔓 승천 '+next+' 해금!</span>';
  }
  // 승리 파티클
  setTimeout(()=>{FX.burst(400,200,'#ffd060',40,{speed:8,gravity:.05});FX.burst(200,400,'#ff6060',30,{speed:6,gravity:.08});FX.burst(600,300,'#60a0ff',35,{speed:7,gravity:.06});},200);
}

/* ═══ 키보드 단축키 (데스크톱): 1~9,0=카드 사용 · E/Space=턴 종료 · D=덱 보기 · Esc=닫기 ═══ */
document.addEventListener('keydown',e=>{
  if(e.repeat)return;
  const key=e.key.toLowerCase();
  // Esc: 상세보기/덱 화면 닫기
  if(key==='escape'){
    if(document.getElementById('inspect')?.classList.contains('show')){closeInspect();return}
    if(document.getElementById('deck-screen')?.classList.contains('active')){closeDeck();return}
    return;
  }
  if(G.phase!=='battle')return;
  if(document.querySelector('.screen.active')?.id!=='battle-screen')return;
  if(key==='e'||key===' '){e.preventDefault();endTurn();return}
  if(key==='d'){showDeck(false);return}
  if(/^[0-9]$/.test(key)){
    const idx=key==='0'?9:parseInt(key)-1;
    if(idx<G.hand.length){
      const el=document.querySelectorAll('#hand .card')[idx];
      if(el)el.click();
    }
  }
});
window.addEventListener('load',()=>{FX.init();GT.init()});
document.addEventListener('click',e=>{Audio_.resume();if(!e.target.closest('.tip-wrap,.tag,.relic-pip,.pot,.orb,.sitem,.mn'))GT.hide();},{passive:true});
document.addEventListener('scroll',()=>GT.hide(),{passive:true,capture:true});
