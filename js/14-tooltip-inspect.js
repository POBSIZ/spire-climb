/* 툴팁(GT) 및 카드/유물 상세 보기(Inspect) */
const GT={
  el:null,timer:null,activeEl:null,
  init(){this.el=document.getElementById('global-tip')},
  show(titleHtml,bodyHtml,subHtml,x,y){
    if(!this.el)this.init();
    const t=this.el;
    t.innerHTML=(titleHtml?`<b>${titleHtml}</b>`:'')+(bodyHtml||'')+(subHtml?`<div class="tsub">${subHtml}</div>`:'');
    t.classList.add('visible');
    const vw=window.innerWidth,vh=window.innerHeight;
    t.style.left='0px';t.style.top='0px';
    const tw=t.offsetWidth,th=t.offsetHeight;
    let tx=x-tw/2,ty=y-th-14;
    if(tx<8)tx=8;
    if(tx+tw>vw-8)tx=vw-tw-8;
    if(ty<8)ty=y+24;
    if(ty+th>vh-8)ty=y-th-14;
    t.style.left=tx+'px';t.style.top=ty+'px';
  },
  hide(){if(!this.el)return;this.el.classList.remove('visible')},
  bind(el,titleHtml,bodyHtml,subHtml){
    el.addEventListener('mouseenter',()=>{
      clearTimeout(this.timer);this.activeEl=el;
      this.timer=setTimeout(()=>{
        const r=el.getBoundingClientRect();
        GT.show(titleHtml,bodyHtml,subHtml,r.left+r.width/2,r.top);
      },80);
    });
    el.addEventListener('mouseleave',()=>{
      clearTimeout(this.timer);
      if(this.activeEl===el){this.activeEl=null;this.hide();}
    });
    let lp;
    el.addEventListener('touchstart',()=>{
      lp=setTimeout(()=>{
        const r=el.getBoundingClientRect();
        GT.show(titleHtml,bodyHtml,subHtml,r.left+r.width/2,r.top);
        setTimeout(()=>GT.hide(),2800);
      },450);
    },{passive:true});
    el.addEventListener('touchend',()=>clearTimeout(lp));
    el.addEventListener('touchmove',()=>{clearTimeout(lp);GT.hide();});
  }
};

function attachInspect(el,c,kind='card'){
  el.oncontextmenu=(e)=>{e.preventDefault();openInspect(c,kind)};
  let lp;
  el.addEventListener('touchstart',()=>{lp=setTimeout(()=>{openInspect(c,kind);el.onclick=null;setTimeout(()=>{if(kind==='card')renderHand()},50)},420)},{passive:true});
  el.addEventListener('touchend',()=>clearTimeout(lp));
  el.addEventListener('touchmove',()=>clearTimeout(lp));
}
let _inspecting=false;
const INSPECT_TYPE_COLOR={atk:'#ff5a5a',skl:'#56b4ff',pwr:'#ffd84a',curse:'#a040d0'};
const INSPECT_TYPE_NAME={atk:'⚔ 공격 카드',skl:'🛡 스킬 카드',pwr:'⭐ 파워 카드',curse:'💀 저주 카드'};
const CHAR_NAME_KO={warrior:'🧙전사',rogue:'🥷도적',mage:'🔮마법사'};
const STATUS_INFO={
  vuln:{n:'취약',d:'받는 피해 50% 증가 (취약 중 공격받으면 1.5배)',c:'#ffb060',bg:'#402000'},
  weak:{n:'약화',d:'주는 피해 25% 감소',c:'#9090ff',bg:'#201040'},
  poison:{n:'독',d:'매 턴 독 수치만큼 피해, 이후 1씩 감소',c:'#60e060',bg:'#0a2010'},
  frozen:{n:'빙결',d:'받는 피해 25% 증가',c:'#80c0ff',bg:'#001840'},
  burn:{n:'화상',d:'매 턴 화상×2 피해, 이후 1씩 감소',c:'#ff7040',bg:'#401008'},
  thorns:{n:'가시',d:'공격 받을 때 가시 수치만큼 반사 피해',c:'#d0d000',bg:'#202000'},
  str:{n:'근력',d:'공격 피해에 근력 수치만큼 추가됩니다',c:'#ff8080',bg:'#300'},
  dex:{n:'민첩',d:'막기 수치에 민첩 수치만큼 추가됩니다',c:'#80c0ff',bg:'#003'},
};

/* ═══ 게임 용어 사전: 설명 텍스트에서 자동 감지 → 색상 강조 + 용어 설명 ═══ */
const KEYWORDS={
  '소멸':{c:'#e080c0',d:'사용하면 버림더미로 가지 않고 이번 전투에서 완전히 사라집니다'},
  '소각':{c:'#e080c0',d:'카드를 손패에서 태워 없앱니다 (버림더미로 가지 않음)'},
  '콤보':{c:'#ffd060',d:'도적 자원 — 일부 카드로 쌓이고 베기 등의 피해가 증가. 턴이 끝나면 사라집니다'},
  '마나':{c:'#60b0ff',d:'마법사 자원 — 다음 주문의 피해/막기를 강화하며, 주문 사용 시 소모됩니다'},
  '취약':{c:'#ffb060',d:'받는 피해 50% 증가'},
  '약화':{c:'#9090ff',d:'주는 피해 25% 감소'},
  '독':{c:'#60e060',d:'매 턴 독 수치만큼 피해를 입고, 수치가 1씩 감소합니다'},
  '화상':{c:'#ff7040',d:'매 턴 화상×2 피해를 입고, 수치가 1씩 감소합니다'},
  '빙결':{c:'#80c0ff',d:'받는 피해 25% 증가'},
  '가시':{c:'#d0d000',d:'공격당할 때 가시 수치만큼 공격자에게 반사 피해'},
  '근력':{c:'#ff8080',d:'공격 피해가 근력 수치만큼 증가합니다'},
  '민첩':{c:'#80c0ff',d:'막기 획득량이 민첩 수치만큼 증가합니다'},
  '막기':{c:'#78c8ff',d:'피해를 대신 흡수합니다. 매 턴 시작 시 0으로 초기화'},
  '드로':{c:'#a0e0a0',d:'덱에서 카드를 뽑습니다 (덱이 비면 버림더미를 섞어 재사용)'},
  '저주':{c:'#c060ff',d:'사용할 수 없는 방해 카드 — 덱을 오염시키고 일부는 피해를 줍니다'},
  '흡혈':{c:'#ff6080',d:'입힌 피해만큼 HP를 회복합니다'},
  '에너지':{c:'#7cc4ff',d:'카드 사용 자원 — 매 턴 시작 시 최대치로 충전됩니다'},
};
const _KW_SORTED=Object.keys(KEYWORDS).sort((a,b)=>b.length-a.length);
/* 텍스트 속 용어를 색상 강조한 HTML로 변환 */
function colorizeKeywords(text){
  let html=(text||'').replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
  _KW_SORTED.forEach(k=>{
    html=html.split(k).join(`\x01${k}\x02`); // 중첩 치환 방지용 마커
  });
  html=html.replace(/\x01([^\x02]+)\x02/g,(m,k)=>`<span style="color:${KEYWORDS[k].c};font-weight:700">${k}</span>`);
  return html;
}
/* 텍스트에 등장하는 용어 목록 (긴 단어 우선, 중복 제거) */
function findKeywords(text){
  const found=[];const t=text||'';
  _KW_SORTED.forEach(k=>{if(t.includes(k)&&!found.includes(k))found.push(k)});
  return found;
}
/* 상세보기 하단에 용어 설명 + 강화 미리보기 섹션을 렌더 */
function renderInspectExtras(item,kind){
  const box=document.getElementById('inspect-extras');if(!box)return;
  let html='';
  // 강화 미리보기 (카드 전용)
  if(kind==='card'){
    const def=C[item.id];
    if(def&&!item.upgraded&&(def.up||def.upfn)){
      const upN=def.up?.n||def.n+'+';
      const upD=def.up?.d||def.d+' (수치 강화)';
      html+=`<div style="margin-top:10px;text-align:left;background:rgba(40,60,120,.18);border:1px solid #3858a8;border-radius:8px;padding:8px 10px">
        <div style="font-size:10px;color:#6098ff;font-weight:700;margin-bottom:4px">✦ 강화 시</div>
        <div style="font-size:12px;color:#c8d8ff"><b>${upN}</b> — ${colorizeKeywords(upD)}</div></div>`;
    }
  }
  // 용어 설명
  const src=(item.d||'')+' '+(kind==='card'?(C[item.id]?.up?.d||''):'');
  const kws=findKeywords(src);
  if(kws.length){
    html+=`<div style="margin-top:10px;text-align:left;background:rgba(0,0,0,.25);border:1px solid #3a2868;border-radius:8px;padding:8px 10px">
      <div style="font-size:10px;color:#9080c0;font-weight:700;margin-bottom:5px">📚 용어 설명</div>`+
      kws.map(k=>`<div style="font-size:11px;color:#b8a8d8;line-height:1.6;margin-bottom:2px"><span style="color:${KEYWORDS[k].c};font-weight:700">${k}</span> — ${KEYWORDS[k].d}</div>`).join('')+
      `</div>`;
  }
  box.innerHTML=html;
  box.style.display=html?'block':'none';
}
function openInspect(item, kind='card'){
  _inspecting=true;
  const box=document.getElementById('inspect-box');
  const ico=document.getElementById('inspect-ico');
  const nm=document.getElementById('inspect-name');
  const desc=document.getElementById('inspect-desc');
  const meta=document.getElementById('inspect-meta');
  const calcBoxDefault=document.getElementById('inspect-calc');
  if(calcBoxDefault)calcBoxDefault.style.display='none';
  if(kind==='card'){
    const typeColor=INSPECT_TYPE_COLOR[item.t]||'#6048b0';
    box.style.borderColor=typeColor;
    ico.textContent=item.i||'?';
    const cost=item.c===-1?'X ⚡':item.c===0?'0 ⚡':`${item.c} ⚡`;
    nm.innerHTML=`${item.n}${item.upgraded?' <span style="color:#6098ff;font-size:12px">✦강화</span>':''}`;
    desc.innerHTML=colorizeKeywords(item.d||'');
    const metas=[];
    metas.push(`<span style="background:${typeColor}22;border:1px solid ${typeColor}60;color:${typeColor}">${INSPECT_TYPE_NAME[item.t]||item.t}</span>`);
    metas.push(`<span style="background:#001830;border:1px solid #42a0f060;color:#7cc4ff">에너지 ${cost}</span>`);
    if(item.exhaust)metas.push('<span style="background:#3a001860;border:1px solid #a04080;color:#e080c0">소멸</span>');
    if(item.ch)metas.push(`<span style="background:#1a1040;border:1px solid #604090;color:#b090e0">${CHAR_NAME_KO[item.ch]||item.ch} 전용</span>`);
    if(item.t==='atk')metas.push('<span style="background:#300;border:1px solid #ff808060;color:#ff8080" title="근력만큼 피해가 증가합니다">💪 근력 적용</span>');
    if(item.t==='skl'&&(item.d||'').includes('막기'))metas.push('<span style="background:#003;border:1px solid #8080ff60;color:#8080ff" title="민첩만큼 막기가 증가합니다">🦶 민첩 적용</span>');
    meta.innerHTML=metas.join('');
    // 실시간 계산식 패널 — 전투 중일 때만 의미 있음
    const calcBox=document.getElementById('inspect-calc');
    if(calcBox){
      if(G.phase==='battle'&&item.t!=='curse'){
        const lines=explainCardEffect(item);
        if(lines&&lines.length){
          calcBox.style.display='block';
          calcBox.innerHTML=`<div style="font-size:10px;color:#9080c0;margin-bottom:6px;font-weight:700">📐 지금 사용하면 (현재 상태 기준)</div>`+
            lines.map(l=>`<div style="font-size:11.5px;color:#d0c0f0;line-height:1.7"><span style="margin-right:4px">${l.icon}</span>${l.text}</div>`).join('');
        } else {
          calcBox.style.display='none';
        }
      } else {
        calcBox.style.display='none';
      }
    }
  } else if(kind==='relic'){
    box.style.borderColor='#ffd84a';
    ico.textContent=item.i||'✨';
    nm.textContent=item.n||'유물';
    desc.innerHTML=colorizeKeywords(item.d||'');
    const metas=['<span style="background:#2a1a0060;border:1px solid #ffd84a60;color:#ffd84a">🏺 유물</span>'];
    if(item.ch)metas.push(`<span style="background:#1a1040;border:1px solid #604090;color:#b090e0">${CHAR_NAME_KO[item.ch]||item.ch} 전용</span>`);
    const evLabel=RELIC_TRIGGER_LABEL[item.ev];
    if(evLabel)metas.push(`<span style="background:#0a1a2a60;border:1px solid #4090c060;color:#70b8e0">⏱ ${evLabel}</span>`);
    meta.innerHTML=metas.join('');
    const calcBox=document.getElementById('inspect-calc');
    if(calcBox&&evLabel){
      calcBox.style.display='block';
      calcBox.innerHTML=`<div style="font-size:10px;color:#9080c0;margin-bottom:4px;font-weight:700">⏱ 발동 시점</div><div style="font-size:11.5px;color:#d0c0f0;line-height:1.6">${evLabel}마다 자동으로 발동합니다.</div>`;
    } else if(calcBox){calcBox.style.display='none';}
  } else if(kind==='potion'){
    box.style.borderColor='#60c080';
    ico.textContent=item.i||'🧪';
    nm.textContent=item.n||'포션';
    desc.innerHTML=colorizeKeywords(item.d||'');
    meta.innerHTML='<span style="background:#00280060;border:1px solid #60c08060;color:#60c080">🧪 포션 (1회용)</span>';
  } else if(kind==='status'){
    const si=STATUS_INFO[item.key]||{n:item.key,d:'',c:'#c0a0ff',bg:'#200040'};
    box.style.borderColor=si.c;
    ico.textContent={vuln:'🟠',weak:'🔵',poison:'☠️',frozen:'❄️',burn:'🔥',thorns:'🌵',str:'💪',dex:'🦶'}[item.key]||'⭐';
    nm.innerHTML=`${si.n} <span style="color:${si.c};font-size:16px">×${item.val}</span>`;
    desc.textContent=si.d;
    meta.innerHTML=`<span style="background:${si.bg};border:1px solid ${si.c}60;color:${si.c}">상태이상</span>`;
  }
  renderInspectExtras(item,kind);
  document.getElementById('inspect').classList.add('show');
  GT.hide();
}
function closeInspect(){
  document.getElementById('inspect').classList.remove('show');
  GT.hide();
  setTimeout(()=>{_inspecting=false;},50);
}
function toggleHelp(){Audio_.sfx('click');document.getElementById('help-panel').classList.toggle('show')}
