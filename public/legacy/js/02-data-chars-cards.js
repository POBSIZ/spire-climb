/* 캐릭터 정의 및 카드 데이터(C), 카드 희귀도 */
const CHARS={
  warrior:{icon:'🧙',name:'전사',hp:80,en:3,relic:'burning_blood',
    deck:['strike','strike','strike','strike','strike','defend','defend','defend','shrug','bash'],
    bonus:['iron_wave','body_slam','rampage','clothesline','limit_break','demon_form','entrench','impervious','whirlwind','reaper']},
  rogue:{icon:'🥷',name:'도적',hp:65,en:3,relic:'snake_ring',
    deck:['slice','slice','slice','slice','dodge','dodge','dodge','backstab','poison_blade','acrobatics'],
    bonus:['poison_blade','smoke_screen','acrobatics','finisher','predator','caltrops','tactician','bouncing_flask','glass_knife','unload']},
  mage:{icon:'🔮',name:'마법사',hp:60,en:4,relic:'orb',
    deck:['zap','zap','zap','barrier','barrier','barrier','fireball','ball_lightning','skim','thunder_clap'],
    bonus:['blizzard','meteor','thunder_clap','rainbow','warcry','darkness','consume','chaos','skim','ball_lightning']},
};
const C={
  // ── 전사 카드 ──────────────────────────────────────────
  strike:{id:'strike',n:'강타',c:1,t:'atk',i:'⚔️',d:'6 피해',ch:'warrior',up:{n:'강타+',d:'9 피해'},fn:(g,e)=>D(g,e,6),upfn:(g,e)=>D(g,e,9)},
  bash:{id:'bash',n:'강타격',c:2,t:'atk',i:'💥',d:'8 피해+취약2',ch:'warrior',up:{n:'강타격+',d:'10피해+취약3'},fn:(g,e)=>{D(g,e,8);SE(e,'vuln',2)},upfn:(g,e)=>{D(g,e,10);SE(e,'vuln',3)}},
  defend:{id:'defend',n:'방어',c:1,t:'skl',i:'🛡️',d:'5 막기',ch:'warrior',up:{n:'방어+',d:'8 막기'},fn:(g,e)=>BL(g,5),upfn:(g,e)=>BL(g,8)},
  iron_wave:{id:'iron_wave',n:'철파도',c:1,t:'atk',i:'🌊',d:'5피해+5막기',ch:'warrior',fn:(g,e)=>{D(g,e,5);BL(g,5)},upfn:(g,e)=>{D(g,e,7);BL(g,7)}},
  body_slam:{id:'body_slam',n:'몸통박치기',c:1,t:'atk',i:'🏋️',d:'막기값=피해',ch:'warrior',fn:(g,e)=>D(g,e,g.p.block),upfn:(g,e)=>D(g,e,Math.floor(g.p.block*1.5))},
  whirlwind:{id:'whirlwind',n:'선풍격',c:-1,t:'atk',i:'🌀',d:'5×에너지 피해',ch:'warrior',fn:(g,e)=>{let n=g.xEnergy||0;for(let i=0;i<n;i++)D(g,e,5,false);if(n)lg(`🌀 ${n}회!`)},upfn:(g,e)=>{let n=g.xEnergy||0;for(let i=0;i<n;i++)D(g,e,8,false);if(n)lg(`🌀 ${n}회!`)}},
  rampage:{id:'rampage',n:'폭주',c:1,t:'atk',i:'😤',d:'8피해, 사용할수록 +5 (전투당)',ch:'warrior',fn:(g,e)=>{D(g,e,8+g.ramp*5);g.ramp++},upfn:(g,e)=>{D(g,e,8+g.ramp*8);g.ramp++}},
  clothesline:{id:'clothesline',n:'목조르기',c:2,t:'atk',i:'🤜',d:'12피해+약화2',ch:'warrior',fn:(g,e)=>{D(g,e,12);SE(e,'weak',2)},upfn:(g,e)=>{D(g,e,15);SE(e,'weak',3)}},
  limit_break:{id:'limit_break',n:'한계돌파',c:1,t:'skl',i:'💥',d:'근력2배 (소멸, 근력 0 이하면 무효)',ch:'warrior',exhaust:true,fn:(g,e)=>{if(g.p.str>0){g.p.str*=2;lg('💥근력2배!');Audio_.sfx('buff')}else lg('❌ 근력이 없어 효과 없음')},upfn:(g,e)=>{if(g.p.str>0){g.p.str=Math.floor(g.p.str*2.5);Audio_.sfx('buff')}else lg('❌ 근력이 없어 효과 없음')}},
  demon_form:{id:'demon_form',n:'악마형태',c:3,t:'pwr',i:'😈',d:'매턴 근력+2',ch:'warrior',fn:(g,e)=>{g.p.demonForm=1;lg('😈악마형태!');Audio_.sfx('buff')},upfn:(g,e)=>{g.p.demonForm=2;Audio_.sfx('buff')}},
  entrench:{id:'entrench',n:'참호',c:2,t:'skl',i:'⛺',d:'막기 2배',ch:'warrior',fn:(g,e)=>{g.p.block*=2;lg(`🛡×2`);Audio_.sfx('block')},upfn:(g,e)=>{g.p.block*=2;Audio_.sfx('block')}},
  impervious:{id:'impervious',n:'철옹성',c:2,t:'skl',i:'🏰',d:'30막기 (소멸)',ch:'warrior',exhaust:true,fn:(g,e)=>BL(g,30),upfn:(g,e)=>BL(g,40)},
  reaper:{id:'reaper',n:'사신',c:2,t:'atk',i:'☠️',d:'적HP8%피해+흡혈',ch:'warrior',fn:(g,e)=>{let h=D(g,e,Math.floor(e.maxHp*.08),true,true);g.p.hp=Math.min(g.p.maxHp,g.p.hp+h);Audio_.sfx('heal')},upfn:(g,e)=>{let h=D(g,e,Math.floor(e.maxHp*.12),true,true);g.p.hp=Math.min(g.p.maxHp,g.p.hp+h);Audio_.sfx('heal')}},
  offering:{id:'offering',n:'제물',c:0,t:'skl',i:'🩸',d:'HP-6 에너지+2 +3장 (HP 1 미만으로 안 떨어짐)',ch:'warrior',fn:(g,e)=>{g.p.hp=Math.max(1,g.p.hp-6);g.en=Math.min(g.maxEn,g.en+2);DR(g,3);updHUD()},upfn:(g,e)=>{g.p.hp=Math.max(1,g.p.hp-4);g.en=Math.min(g.maxEn,g.en+2);DR(g,4);updHUD()}},
  shrug:{id:'shrug',n:'무시',c:1,t:'skl',i:'🤷',d:'8막기+1장',ch:'warrior',fn:(g,e)=>{BL(g,8);DR(g,1)},upfn:(g,e)=>{BL(g,11);DR(g,1)}},
  headbutt:{id:'headbutt',n:'박치기',c:1,t:'atk',i:'🤕',d:'9피해+버린카드1장 덱 맨위로',ch:'warrior',fn:(g,e)=>{D(g,e,9);if(g.disc.length){const c=g.disc.pop();g.draw.push(c);lg(`↩${c.n}!`)}},upfn:(g,e)=>{D(g,e,12);if(g.disc.length){const c=g.disc.pop();g.draw.push(c)}}},
  pommel:{id:'pommel',n:'포멜강타',c:1,t:'atk',i:'🗡️',d:'9피해+1장',ch:'warrior',fn:(g,e)=>{D(g,e,9);DR(g,1)},upfn:(g,e)=>{D(g,e,9);DR(g,2)}},
  twin_strike:{id:'twin_strike',n:'쌍격',c:1,t:'atk',i:'⚔⚔',d:'5피해×2',ch:'warrior',fn:(g,e)=>{D(g,e,5,false);D(g,e,5)},upfn:(g,e)=>{D(g,e,7,false);D(g,e,7)}},
  spot_weakness:{id:'spot_weakness',n:'약점파악',c:1,t:'skl',i:'👁️',d:'적공격의도→근력+3',ch:'warrior',fn:(g,e)=>{if(e.intent==='atk'){g.p.str+=3;lg('👁근력+3!');Audio_.sfx('buff')}else lg('🤔효과없음')},upfn:(g,e)=>{if(e.intent==='atk'){g.p.str+=5;Audio_.sfx('buff')}}},
  fiend_fire:{id:'fiend_fire',n:'마귀불꽃',c:2,t:'atk',i:'🔥',d:'손패 전부 소각, 장당 10피해',ch:'warrior',fn:(g,e)=>{const n=g.hand.length;g.hand=[];for(let i=0;i<n;i++)exhaustCard(g);D(g,e,n*10);lg(`🃏${n}장소각!`);Audio_.sfx('fire')},upfn:(g,e)=>{const n=g.hand.length;g.hand=[];for(let i=0;i<n;i++)exhaustCard(g);D(g,e,n*15);Audio_.sfx('fire')}},
  armaments:{id:'armaments',n:'무장',c:1,t:'skl',i:'⚙️',d:'5막기+손패강화',ch:'warrior',fn:(g,e)=>{BL(g,5);if(g.hand[0])upCard(g.hand[0]);renderHand()},upfn:(g,e)=>{BL(g,5);g.hand.forEach(c=>upCard(c));renderHand()}},
  feel_no_pain:{id:'feel_no_pain',n:'무통증',c:1,t:'pwr',i:'🧊',d:'소각시 막기+3',ch:'warrior',fn:(g,e)=>{g.p.painStacks++;lg('🧊무통증!');Audio_.sfx('buff')},upfn:(g,e)=>{g.p.painStacks+=2;Audio_.sfx('buff')}},
  burning_pact:{id:'burning_pact',n:'불타는계약',c:1,t:'skl',i:'📜',d:'카드소각→+3장(소멸)',ch:'warrior',exhaust:true,fn:(g,e)=>{if(g.hand.length){g.hand.splice(Math.floor(Math.random()*g.hand.length),1);exhaustCard(g);DR(g,3);lg('📜소각→+3장!')}},upfn:(g,e)=>{if(g.hand.length){g.hand.splice(Math.floor(Math.random()*g.hand.length),1);exhaustCard(g);DR(g,4)}}},
  // ── 도적 카드 ──────────────────────────────────────────
  slice:{id:'slice',n:'베기',c:1,t:'atk',i:'🌙',d:'6피해(콤보×2추가)',ch:'rogue',fn:(g,e)=>D(g,e,6+(g.combo>0?g.combo*2:0)),upfn:(g,e)=>D(g,e,9+(g.combo>0?g.combo*3:0))},
  dodge:{id:'dodge',n:'회피',c:1,t:'skl',i:'💨',d:'5막기+콤보+1',ch:'rogue',fn:(g,e)=>{BL(g,5);g.combo++;updCombo()},upfn:(g,e)=>{BL(g,8);g.combo++;updCombo()}},
  backstab:{id:'backstab',n:'배후공격',c:0,t:'atk',i:'🗡',d:'10피해(첫턴+콤보×3)',ch:'rogue',fn:(g,e)=>{if(g.turn===1)D(g,e,10+g.combo*3);else lg('❌첫턴만')},upfn:(g,e)=>{if(g.turn===1)D(g,e,15+g.combo*5);else lg('❌첫턴만')}},
  poison_blade:{id:'poison_blade',n:'독단검',c:1,t:'atk',i:'☠',d:'5피해+독3',ch:'rogue',fn:(g,e)=>{D(g,e,5);SE(e,'poison',3);Audio_.sfx('poison')},upfn:(g,e)=>{D(g,e,7);SE(e,'poison',5);Audio_.sfx('poison')}},
  smoke_screen:{id:'smoke_screen',n:'연막탄',c:1,t:'skl',i:'🌫️',d:'+2장+콤보+2',ch:'rogue',fn:(g,e)=>{DR(g,2);g.combo+=2;updCombo()},upfn:(g,e)=>{DR(g,3);g.combo+=3;updCombo()}},
  acrobatics:{id:'acrobatics',n:'곡예',c:1,t:'skl',i:'🤸',d:'3장드로+1장버림+콤보+1',ch:'rogue',fn:(g,e)=>{DR(g,3);if(g.hand.length)g.disc.push(g.hand.splice(Math.floor(Math.random()*g.hand.length),1)[0]);g.combo++;updCombo()},upfn:(g,e)=>{DR(g,4);if(g.hand.length)g.disc.push(g.hand.splice(Math.floor(Math.random()*g.hand.length),1)[0]);g.combo++;updCombo()}},
  finisher:{id:'finisher',n:'마무리타',c:1,t:'atk',i:'💫',d:'이번 턴 사용한 카드 수×4 피해',ch:'rogue',fn:(g,e)=>{D(g,e,(g.cardsPlayedThisTurn||0)*4+4)},upfn:(g,e)=>{D(g,e,(g.cardsPlayedThisTurn||0)*6+6)}},
  predator:{id:'predator',n:'포식자',c:2,t:'atk',i:'🐆',d:'15피해+다음턴시작+2장',ch:'rogue',fn:(g,e)=>{D(g,e,15);g.p.predator=(g.p.predator||0)+2},upfn:(g,e)=>{D(g,e,20);g.p.predator=(g.p.predator||0)+2}},
  caltrops:{id:'caltrops',n:'쇠못',c:1,t:'pwr',i:'🔩',d:'적 공격시 독1 반사 (중첩)',ch:'rogue',fn:(g,e)=>{g.p.caltrops=(g.p.caltrops||0)+1;lg('🔩쇠못 중첩! 독'+g.p.caltrops);Audio_.sfx('buff')},upfn:(g,e)=>{g.p.caltrops=(g.p.caltrops||0)+2;lg('🔩쇠못+ 중첩! 독'+g.p.caltrops);Audio_.sfx('buff')}},
  tactician:{id:'tactician',n:'전술가',c:0,t:'skl',i:'🃏',d:'사용시 에너지+1, 즉시 소멸',ch:'rogue',exhaust:true,fn:(g,e)=>{g.en=Math.min(g.maxEn,g.en+1);lg('🃏에너지+1!')},upfn:(g,e)=>{g.en=Math.min(g.maxEn,g.en+2);lg('🃏에너지+2!')}},
  bouncing_flask:{id:'bouncing_flask',n:'독약병',c:1,t:'skl',i:'⚗️',d:'적에게 독+2를 3회 부여 (합계 독6)',ch:'rogue',fn:(g,e)=>{for(let i=0;i<3;i++)SE(e,'poison',2);Audio_.sfx('poison');lg('⚗️독6쌓임!')},upfn:(g,e)=>{for(let i=0;i<3;i++)SE(e,'poison',3);Audio_.sfx('poison')}},
  glass_knife:{id:'glass_knife',n:'유리칼',c:1,t:'atk',i:'🗡',d:'8피해×2 (사용할수록 -2씩 감소)',ch:'rogue',fn:(g,e)=>{const b=Math.max(2,8-g.glassCount*2);D(g,e,b,false);D(g,e,b);g.glassCount=(g.glassCount||0)+1},upfn:(g,e)=>{const b=Math.max(2,12-g.glassCount*2);D(g,e,b,false);D(g,e,b);g.glassCount=(g.glassCount||0)+1}},
  unload:{id:'unload',n:'전력방출',c:1,t:'atk',i:'🚀',d:'14피해+손패전부버림',ch:'rogue',fn:(g,e)=>{D(g,e,14);g.disc.push(...g.hand);g.hand=[];lg('🚀손패버림!')},upfn:(g,e)=>{D(g,e,18);g.disc.push(...g.hand);g.hand=[];lg('🚀전력방출+')}},
  // ── 마법사 카드 ──────────────────────────────────────────
  zap:{id:'zap',n:'마력충전',c:1,t:'skl',i:'⚡',d:'마나+1 (주문강화)',ch:'mage',fn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+1;lg(`⚡마나×${g.p.zapStacks}`);Audio_.sfx('buff')},upfn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+2;Audio_.sfx('buff')}},
  barrier:{id:'barrier',n:'장벽',c:1,t:'skl',i:'🔮',d:'8막기+마나당+4',ch:'mage',fn:(g,e)=>{BL(g,8+(g.p.zapStacks||0)*4);g.p.zapStacks=0},upfn:(g,e)=>{BL(g,12+(g.p.zapStacks||0)*6);g.p.zapStacks=0}},
  fireball:{id:'fireball',n:'파이어볼',c:2,t:'atk',i:'🔥',d:'20피해+마나당+8',ch:'mage',fn:(g,e)=>{D(g,e,20+(g.p.zapStacks||0)*8);g.p.zapStacks=0;Audio_.sfx('fire')},upfn:(g,e)=>{D(g,e,28+(g.p.zapStacks||0)*10);g.p.zapStacks=0;Audio_.sfx('fire')}},
  blizzard:{id:'blizzard',n:'눈보라',c:2,t:'atk',i:'❄️',d:'15피해+취약+빙결',ch:'mage',fn:(g,e)=>{D(g,e,15+(g.p.zapStacks||0)*5);SE(e,'vuln',2);SE(e,'frozen',2);g.p.zapStacks=0;Audio_.sfx('freeze')},upfn:(g,e)=>{D(g,e,20+(g.p.zapStacks||0)*7);SE(e,'vuln',3);SE(e,'frozen',3);g.p.zapStacks=0;Audio_.sfx('freeze')}},
  meteor:{id:'meteor',n:'메테오',c:3,t:'atk',i:'☄️',d:'30피해+마나당+12(소멸)',ch:'mage',exhaust:true,fn:(g,e)=>{D(g,e,30+(g.p.zapStacks||0)*12);g.p.zapStacks=0;Audio_.sfx('fire');shakeStage(true)},upfn:(g,e)=>{D(g,e,45+(g.p.zapStacks||0)*15);g.p.zapStacks=0;shakeStage(true)}},
  thunder_clap:{id:'thunder_clap',n:'뇌격',c:2,t:'atk',i:'⚡',d:'11피해+약화1+취약1',ch:'mage',fn:(g,e)=>{D(g,e,11+(g.p.zapStacks||0)*3);SE(e,'weak',1);SE(e,'vuln',1);g.p.zapStacks=0;Audio_.sfx('buff')},upfn:(g,e)=>{D(g,e,14+(g.p.zapStacks||0)*4);SE(e,'weak',2);SE(e,'vuln',2);g.p.zapStacks=0}},
  rainbow:{id:'rainbow',n:'무지개',c:2,t:'skl',i:'🌈',d:'마나+1,막기+5,+1장',ch:'mage',fn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+1;BL(g,5);DR(g,1)},upfn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+2;BL(g,8);DR(g,2)}},
  warcry:{id:'warcry',n:'함성',c:0,t:'skl',i:'📣',d:'+2장+마나+1',ch:'mage',fn:(g,e)=>{DR(g,2);g.p.zapStacks=(g.p.zapStacks||0)+1;lg('📣함성!')},upfn:(g,e)=>{DR(g,3);g.p.zapStacks=(g.p.zapStacks||0)+2}},
  darkness:{id:'darkness',n:'암흑',c:1,t:'skl',i:'🌑',d:'적약화2+마나소비2×6피해',ch:'mage',fn:(g,e)=>{SE(e,'weak',2);const z=g.p.zapStacks||0;D(g,e,z*6);g.p.zapStacks=0;lg('🌑암흑!')},upfn:(g,e)=>{SE(e,'weak',3);const z=g.p.zapStacks||0;D(g,e,z*8);g.p.zapStacks=0}},
  consume:{id:'consume',n:'흡수',c:2,t:'pwr',i:'🌀',d:'마나+1영구+최대HP-6 (최대HP 10 미만 불가)',ch:'mage',exhaust:true,fn:(g,e)=>{g.p.maxHp=Math.max(10,g.p.maxHp-6);g.p.hp=Math.min(g.p.maxHp,g.p.hp);g.p.permZap=(g.p.permZap||0)+1;lg('🌀마나영구+1!')},upfn:(g,e)=>{g.p.maxHp=Math.max(10,g.p.maxHp-4);g.p.hp=Math.min(g.p.maxHp,g.p.hp);g.p.permZap=(g.p.permZap||0)+2}},
  chaos:{id:'chaos',n:'혼돈',c:1,t:'skl',i:'🎰',d:'랜덤스킬3개발동',ch:'mage',fn:(g,e)=>{const skills=['zap','barrier','rainbow','warcry','thunder_clap'];for(let i=0;i<3;i++){const s=C[skills[Math.floor(Math.random()*skills.length)]];if(s.fn)s.fn(g,e)}lg('🎰혼돈!')},upfn:(g,e)=>{const skills=['zap','barrier','rainbow','warcry','thunder_clap'];for(let i=0;i<4;i++){const s=C[skills[Math.floor(Math.random()*skills.length)]];if(s.fn)s.fn(g,e)}}},
  skim:{id:'skim',n:'훑기',c:1,t:'skl',i:'📖',d:'+3장 드로',ch:'mage',fn:(g,e)=>DR(g,3),upfn:(g,e)=>DR(g,4)},
  ball_lightning:{id:'ball_lightning',n:'볼번개',c:1,t:'atk',i:'🔵',d:'7피해+화상1+마나당+2',ch:'mage',fn:(g,e)=>{D(g,e,7+(g.p.zapStacks||0)*2);SE(e,'burn',2);g.p.zapStacks=0;Audio_.sfx('freeze')},upfn:(g,e)=>{D(g,e,9+(g.p.zapStacks||0)*3);SE(e,'burn',3);g.p.zapStacks=0}},
  // ── 공용 카드 ──────────────────────────────────────────
  iron_bar:{id:'iron_bar',n:'쇠막대',c:1,t:'atk',i:'🪵',d:'7피해+화상1',fn:(g,e)=>{D(g,e,7);SE(e,'burn',1);Audio_.sfx('attack')},upfn:(g,e)=>{D(g,e,10);SE(e,'burn',2)}},
  quick_slash:{id:'quick_slash',n:'빠른벰',c:1,t:'atk',i:'🌟',d:'8피해+카드1장',fn:(g,e)=>{D(g,e,8);DR(g,1)},upfn:(g,e)=>{D(g,e,10);DR(g,1)}},
  wild_strike:{id:'wild_strike',n:'야성타격',c:1,t:'atk',i:'🐾',d:'12피해+저주(상처)를 버림더미에 추가',fn:(g,e)=>{D(g,e,12);g.disc.push({...C.curse_wound})},upfn:(g,e)=>{D(g,e,17);g.disc.push({...C.curse_wound})}},
  reckless_charge:{id:'reckless_charge',n:'무모돌격',c:1,t:'atk',i:'💨',d:'8피해+저주(버림더미)',fn:(g,e)=>{D(g,e,8);g.disc.push({...C.curse_regret})},upfn:(g,e)=>{D(g,e,10);g.disc.push({...C.curse_regret})}},
  inflame:{id:'inflame',n:'분노',c:1,t:'pwr',i:'😡',d:'근력+2영구',fn:(g,e)=>{g.p.str+=2;lg('😡근력+2!');Audio_.sfx('buff')},upfn:(g,e)=>{g.p.str+=3;Audio_.sfx('buff')}},
  flex:{id:'flex',n:'근력자랑',c:0,t:'skl',i:'💪',d:'근력+2(턴후소멸)',fn:(g,e)=>{g.p.str+=2;g.p.loseStr=(g.p.loseStr||0)+2;lg('💪+2')},upfn:(g,e)=>{g.p.str+=4;g.p.loseStr=(g.p.loseStr||0)+4}},
  second_wind:{id:'second_wind',n:'제2의숨결',c:1,t:'skl',i:'🌬️',d:'공격외손패소각→장당 막기+5',fn:(g,e)=>{const non=g.hand.filter(c=>c.t!=='atk');g.hand=g.hand.filter(c=>c.t==='atk');non.forEach(()=>{exhaustCard(g);BL(g,5)});if(non.length)lg('🌬 +'+(non.length*5)+'막기!');renderHand()},upfn:(g,e)=>{const non=g.hand.filter(c=>c.t!=='atk');g.hand=g.hand.filter(c=>c.t==='atk');non.forEach(()=>{exhaustCard(g);BL(g,7)});if(non.length)lg('🌬 +'+(non.length*7)+'막기!');renderHand()}},
  blood_for_blood:{id:'blood_for_blood',n:'피로피',c:4,t:'atk',i:'🩸',d:'피해받을수록 코스트↓ (최소0), 22피해',fn:(g,e)=>{D(g,e,22)},upfn:(g,e)=>{D(g,e,28)}},
  corruption:{id:'corruption',n:'부패',c:3,t:'pwr',i:'💀',d:'스킬카드 0코스트화+소멸',fn:(g,e)=>{g.p.corruption=true;lg('💀부패활성!');Audio_.sfx('buff')},upfn:(g,e)=>{g.p.corruption=true;Audio_.sfx('buff')}},
  true_grit:{id:'true_grit',n:'진짜근성',c:1,t:'skl',i:'🔥',d:'7막기+손패1장소각',fn:(g,e)=>{BL(g,7);if(g.hand.length){g.hand.splice(Math.floor(Math.random()*g.hand.length),1);exhaustCard(g);renderHand()}},upfn:(g,e)=>{BL(g,9);if(g.hand.length){g.hand.splice(Math.floor(Math.random()*g.hand.length),1);exhaustCard(g);renderHand()}}},
  dual_wield:{id:'dual_wield',n:'양손사용',c:1,t:'skl',i:'⚔️⚔️',d:'손패의 공격카드1장 복사',fn:(g,e)=>{const atks=g.hand.filter(c=>c.t==='atk');if(atks.length){const c={...atks[Math.floor(Math.random()*atks.length)]};g.hand.push(c);lg(`📋 ${c.n} 복사!`)}},upfn:(g,e)=>{const atks=g.hand.filter(c=>c.t==='atk');if(atks.length>0){g.hand.push({...atks[0]});if(atks.length>1)g.hand.push({...atks[1]})}}},
  // ── 저주/특수 ──────────────────────────────────────────
  curse_regret:{id:'curse_regret',n:'후회',c:0,t:'curse',i:'💀',d:'턴 종료 시 손패에 있으면 HP-1',fn:()=>{}},
  curse_pain:{id:'curse_pain',n:'고통',c:0,t:'curse',i:'😖',d:'손패에있으면막기-1',fn:()=>{}},
  curse_wound:{id:'curse_wound',n:'상처',c:0,t:'curse',i:'🩸',d:'손패에있으면HP-1/턴',fn:()=>{}},
  curse_clumsy:{id:'curse_clumsy',n:'둔함',c:0,t:'curse',i:'🐢',d:'손패에있으면뽑을때버림',fn:()=>{}},

  // ── 신규 카드 (콘텐츠 확장) ──
  uppercut:{id:'uppercut',n:'어퍼컷',c:2,t:'atk',i:'🥊',d:'13피해+약화1+취약1',ch:'warrior',fn:(g,e)=>{D(g,e,13);SE(e,'weak',1);SE(e,'vuln',1)},upfn:(g,e)=>{D(g,e,13);SE(e,'weak',2);SE(e,'vuln',2)}},
  sword_boomerang:{id:'sword_boomerang',n:'검부메랑',c:1,t:'atk',i:'🪃',d:'3피해×3회',ch:'warrior',fn:(g,e)=>{D(g,e,3,false);D(g,e,3,false);D(g,e,3)},upfn:(g,e)=>{D(g,e,3,false);D(g,e,3,false);D(g,e,3,false);D(g,e,3)}},
  berserk:{id:'berserk',n:'광폭화',c:0,t:'pwr',i:'🤬',d:'자신 취약2, 매턴 에너지+1',ch:'warrior',fn:(g,e)=>{SE(g.p,'vuln',2);g.p.berserk=(g.p.berserk||0)+1;lg('🤬광폭화! 매턴 에너지+1');Audio_.sfx('buff')},upfn:(g,e)=>{SE(g.p,'vuln',1);g.p.berserk=(g.p.berserk||0)+1;Audio_.sfx('buff')}},
  blade_dance:{id:'blade_dance',n:'칼춤',c:1,t:'atk',i:'🔪',d:'4피해×3+콤보+1',ch:'rogue',fn:(g,e)=>{D(g,e,4,false);D(g,e,4,false);D(g,e,4);g.combo++;updCombo()},upfn:(g,e)=>{D(g,e,6,false);D(g,e,6,false);D(g,e,6);g.combo++;updCombo()}},
  expertise:{id:'expertise',n:'숙련',c:1,t:'skl',i:'🎓',d:'손패가 6장이 될 때까지 드로',ch:'rogue',fn:(g,e)=>{const n=Math.max(0,6-g.hand.length);if(n)DR(g,n)},upfn:(g,e)=>{const n=Math.max(0,7-g.hand.length);if(n)DR(g,n)}},
  terror:{id:'terror',n:'공포',c:1,t:'skl',i:'😱',d:'적에게 취약5 (소멸)',ch:'rogue',exhaust:true,fn:(g,e)=>{SE(e,'vuln',5);lg('😱공포!')},upfn:(g,e)=>{SE(e,'vuln',7);lg('😱공포+!')}},
  frost_nova:{id:'frost_nova',n:'서리폭발',c:2,t:'atk',i:'🧊',d:'10피해(+마나×3)+빙결2, 마나+1',ch:'mage',fn:(g,e)=>{D(g,e,10+(g.p.zapStacks||0)*3);SE(e,'frozen',2);g.p.zapStacks=(g.p.zapStacks||0)+1;Audio_.sfx('freeze')},upfn:(g,e)=>{D(g,e,14+(g.p.zapStacks||0)*4);SE(e,'frozen',3);g.p.zapStacks=(g.p.zapStacks||0)+1;Audio_.sfx('freeze')}},
  mana_surge:{id:'mana_surge',n:'마나쇄도',c:0,t:'skl',i:'💠',d:'마나+2 (소멸)',ch:'mage',exhaust:true,fn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+2;lg('💠마나+2!');Audio_.sfx('buff')},upfn:(g,e)=>{g.p.zapStacks=(g.p.zapStacks||0)+3;Audio_.sfx('buff')}},
  first_aid:{id:'first_aid',n:'응급처치',c:1,t:'skl',i:'🩹',d:'HP+6 (소멸)',exhaust:true,fn:(g,e)=>{g.p.hp=Math.min(g.p.maxHp,g.p.hp+6);updHUD();Audio_.sfx('heal')},upfn:(g,e)=>{g.p.hp=Math.min(g.p.maxHp,g.p.hp+9);updHUD();Audio_.sfx('heal')}},

  // ── 밸런스 보완 신규 카드 ──
  power_through:{id:'power_through',n:'인내',c:1,t:'skl',i:'💪',d:'막기24, 저주2장 손패추가',ch:'warrior',r:'u',fn:(g,e)=>{g.hand.push({...C.curse_pain},{...C.curse_pain});BL(g,24);lg('💪인내! 막기24')},upfn:(g,e)=>{g.hand.push({...C.curse_pain});BL(g,28);lg('💪인내+! 막기28')}},
  backstab2:{id:'backstab2',n:'독침',c:1,t:'atk',i:'🎯',d:'6피해+독2, 콤보당+독1',ch:'rogue',r:'u',fn:(g,e)=>{D(g,e,6);SE(e,'poison',2+(g.combo||0));Audio_.sfx('poison')},upfn:(g,e)=>{D(g,e,9);SE(e,'poison',3+(g.combo||0));Audio_.sfx('poison')}},
  overload:{id:'overload',n:'과부하',c:2,t:'atk',i:'⚡',d:'마나×12피해+마나소진',ch:'mage',r:'r',fn:(g,e)=>{const z=g.p.zapStacks||0;D(g,e,10+z*12);g.p.zapStacks=0;lg('⚡과부하! '+(10+z*12)+'피해')},upfn:(g,e)=>{const z=g.p.zapStacks||0;D(g,e,14+z*15);g.p.zapStacks=0}},
  adrenaline:{id:'adrenaline',n:'아드레날린',c:0,t:'skl',i:'🔥',d:'+2장 드로+에너지+1 소멸',r:'r',exhaust:true,fn:(g,e)=>{DR(g,2);g.en=Math.min(g.maxEn,g.en+1);lg('🔥아드레날린!')},upfn:(g,e)=>{DR(g,3);g.en=Math.min(g.maxEn,g.en+1);lg('🔥아드레날린+')}},

};

// ── 카드 등급 매핑 ──
const CARD_RARITY={};
(function(){
  const rare=new Set(['limit_break','demon_form','reaper','fiend_fire','impervious','offering','whirlwind','meteor','fireball','ball_lightning','consume','chaos','poison_blade','backstab','predator','glass_knife','unload','finisher','dual_wield','corruption','blood_for_blood','wild_strike','overload','adrenaline','berserk','mana_surge']);
  const uncommon=new Set(['bash','clothesline','rampage','pommel','entrench','armaments','twin_strike','spot_weakness','headbutt','shrug','burning_pact','feel_no_pain','second_wind','iron_wave','body_slam','dodge','smoke_screen','acrobatics','caltrops','tactician','bouncing_flask','blizzard','thunder_clap','rainbow','warcry','darkness','skim','inflame','flex','quick_slash','iron_bar','reckless_charge','true_grit','zap','barrier','power_through','backstab2','uppercut','blade_dance','expertise','terror','frost_nova']);
  Object.keys(C).forEach(id=>{
    C[id].r=rare.has(id)?'r':uncommon.has(id)?'u':'c';
  });
})();

// ── 등급 색상/표시 ──
const RARITY_STYLE={
  c:{label:'일반',  color:'#8888aa', border:'#3a1868', glow:''},
  u:{label:'비범',  color:'#4488ff', border:'#2244aa', glow:'0 0 8px rgba(60,120,255,.4)'},
  r:{label:'희귀',  color:'#ffaa22', border:'#885500', glow:'0 0 12px rgba(255,160,30,.5)'},
};

