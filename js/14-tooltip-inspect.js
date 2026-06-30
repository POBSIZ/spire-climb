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
    desc.textContent=item.d||'';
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
    desc.textContent=item.d||'';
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
    desc.textContent=item.d||'';
    meta.innerHTML='<span style="background:#00280060;border:1px solid #60c08060;color:#60c080">🧪 포션 (1회용)</span>';
  } else if(kind==='status'){
    const si=STATUS_INFO[item.key]||{n:item.key,d:'',c:'#c0a0ff',bg:'#200040'};
    box.style.borderColor=si.c;
    ico.textContent={vuln:'🟠',weak:'🔵',poison:'☠️',frozen:'❄️',burn:'🔥',thorns:'🌵',str:'💪',dex:'🦶'}[item.key]||'⭐';
    nm.innerHTML=`${si.n} <span style="color:${si.c};font-size:16px">×${item.val}</span>`;
    desc.textContent=si.d;
    meta.innerHTML=`<span style="background:${si.bg};border:1px solid ${si.c}60;color:${si.c}">상태이상</span>`;
  }
  document.getElementById('inspect').classList.add('show');
  GT.hide();
}
function closeInspect(){
  document.getElementById('inspect').classList.remove('show');
  GT.hide();
  setTimeout(()=>{_inspecting=false;},50);
}
function toggleHelp(){Audio_.sfx('click');document.getElementById('help-panel').classList.toggle('show')}
