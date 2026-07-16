/* 적(ENEMIES) 데이터, 보스 강화, 맵 생성(genMap) */
const ENEMIES={
  // ── Act 1 일반 ──
  slime_s:{n:'작은슬라임',i:'🟢',hp:20,pat:['atk','atk','def'],dmg:6,bAmt:5,rw:10,t:'n'},
  cultist:{n:'광신도',i:'🧟',hp:58,pat:['ritual','atk','atk','atk'],dmg:7,rw:13,t:'n',onIntent:(g,e)=>{if(e.intent==='ritual'){e.str=(e.str||0)+2;lg('🙏의식!');Audio_.sfx('buff')}}},
  jaw_worm:{n:'턱벌레',i:'🐛',hp:48,pat:['atk','atk','def','atk'],dmg:12,bAmt:7,rw:13,t:'n'},
  fungi:{n:'버섯짐승',i:'🍄',hp:40,pat:['atk','atk','def'],dmg:7,bAmt:6,rw:14,t:'n',onDeath:g=>{g.p.hp=Math.max(1,g.p.hp-5);updHUD();lg('🍄독포자!')}},
  sentry:{n:'감시자',i:'🤖',hp:44,pat:['atk','def','bolt','atk'],dmg:10,bAmt:8,rw:14,t:'n',onIntent:(g,e)=>{if(e.intent==='bolt'){g.disc.push({...C.curse_regret});lg('⚡저주추가!')}}},
  snake:{n:'독사',i:'🐍',hp:35,pat:['poison','atk','atk','def'],dmg:8,bAmt:5,rw:12,t:'n',onIntent:(g,e)=>{if(e.intent==='poison'){SE(g.p,'poison',3);lg('🐍독3!');Audio_.sfx('poison')}}},
  acid_slime:{n:'산성슬라임',i:'🟡',hp:65,pat:['atk','corrosive','atk','def'],dmg:10,bAmt:8,rw:16,t:'n',onIntent:(g,e)=>{if(e.intent==='corrosive'){g.disc.push({...C.curse_clumsy});SE(g.p,'weak',1);lg('🟡부식!약화+저주!')}}},
  spire_growth:{n:'첨탑덩굴',i:'🌱',hp:52,pat:['atk','grow','atk','grow','atk'],dmg:8,bAmt:0,rw:13,t:'n',onIntent:(g,e)=>{if(e.intent==='grow'){e.str=(e.str||0)+2;BLE(e,6);lg('🌱성장!')}}}  ,
  looter:{n:'도둑',i:'🦝',hp:42,pat:['steal','atk','atk','def'],dmg:9,bAmt:6,rw:26,t:'n',onIntent:(g,e)=>{if(e.intent==='steal'){const s=Math.min(12,g.gold);g.gold-=s;e._stolen=(e._stolen||0)+s;updHUD();lg(`🦝골드 ${s} 도난! (처치시 회수)`)}},onDeath:g=>{const e=g.enemy;if(e._stolen){g.gold+=e._stolen;lg('🦝훔친 골드 '+e._stolen+' 회수!')}}},
  gremlin_wizard:{n:'고블린마법사',i:'🧙‍♂️',hp:40,pat:['charge','charge','blast'],dmg:0,bAmt:0,rw:15,t:'n',onIntent:(g,e)=>{if(e.intent==='charge'){lg('🧙‍♂️주문 충전중...')}if(e.intent==='blast'){const d=22+(e.str||0);const ab=Math.min(g.p.block,d);g.p.block-=ab;const act=d-ab;g.p.hp=Math.max(0,g.p.hp-act);updHUD();lg(`🧙‍♂️대폭발! ${act}피해`);Audio_.sfx('fire');shakeStage(true);flashScreen('rgba(180,80,255,.3)',200)}}},
  // ── Act 2 일반 ──
  centurion:{n:'백인대장',i:'⚔️',hp:68,pat:['atk','atk','def','atk','defend2'],dmg:13,bAmt:12,rw:18,t:'n',act2:true},
  mystic:{n:'신비술사',i:'🔮',hp:52,pat:['heal','atk','atk','buff_self'],dmg:9,bAmt:0,rw:18,t:'n',act2:true,onIntent:(g,e)=>{if(e.intent==='heal'){e.hp=Math.min(e.maxHp,e.hp+12);lg('🔮적이치료!')}if(e.intent==='buff_self'){e.str=(e.str||0)+2;SE(e,'vuln',-1);lg('🔮자기강화!')}}},
  torch_head:{n:'횃불머리',i:'🔦',hp:38,pat:['burn','burn','atk'],dmg:12,bAmt:0,rw:17,t:'n',act2:true,onIntent:(g,e)=>{if(e.intent==='burn'){SE(g.p,'burn',2);lg('🔦화상2!');Audio_.sfx('fire')}}},
  bear:{n:'곰',i:'🐻',hp:85,pat:['atk','def','maul','atk'],dmg:9,bAmt:9,rw:19,t:'n',act2:true,onIntent:(g,e)=>{if(e.intent==='maul'){const d=18+(e.str||0);const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));updHUD();lg(`🐻할퀴기${d-ab}!`);shakeStage(false)}}},
  orb_walker:{n:'구체보행기',i:'🔴',hp:75,pat:['atk','burn_beam','atk','burn_beam'],dmg:12,bAmt:0,rw:19,t:'n',act2:true,onIntent:(g,e)=>{if(e.intent==='burn_beam'){const d=8;const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));SE(g.p,'burn',2);updHUD();lg(`🔴화염광선! ${d-ab}피해+화상2`);Audio_.sfx('fire')}}},
  chosen:{n:'선택받은자',i:'🧿',hp:70,pat:['hex_drain','atk','atk','def'],dmg:11,bAmt:8,rw:19,t:'n',act2:true,onIntent:(g,e)=>{if(e.intent==='hex_drain'){SE(g.p,'weak',2);e.hp=Math.min(e.maxHp,e.hp+6);lg('🧿기력 흡수! 약화2+적HP+6')}}},
  // ── Act 3 일반 ──
  maw:{n:'거대아귀',i:'👄',hp:130,pat:['roar','atk','atk','drool','atk'],dmg:18,bAmt:0,rw:24,t:'n',act3:true,onIntent:(g,e)=>{if(e.intent==='roar'){e.str=(e.str||0)+3;lg('👄포효! 근력+3');Audio_.sfx('buff')}if(e.intent==='drool'){SE(g.p,'vuln',2);lg('👄침흘리기! 취약2')}}},
  spire_beast:{n:'첨탑야수',i:'🦣',hp:110,pat:['atk','charge_up','stomp','def'],dmg:14,bAmt:10,rw:24,t:'n',act3:true,onIntent:(g,e)=>{if(e.intent==='charge_up'){e.str=(e.str||0)+2;BLE(e,8);lg('🦣돌진준비...')}if(e.intent==='stomp'){const d=24+(e.str||0);const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));updHUD();lg(`🦣짓밟기! ${d-ab}피해`);Audio_.sfx('heavy');shakeStage(true)}}},
  writhing_mass:{n:'꿈틀덩어리',i:'🧬',hp:120,pat:['atk','def','malware','atk'],dmg:15,bAmt:12,rw:24,t:'n',act3:true,onIntent:(g,e)=>{if(e.intent==='malware'){g.disc.push({...C.curse_wound});SE(g.p,'weak',1);lg('🧬기생! 저주+약화')}}},
  // ── Act 3 엘리트 ──
  giant_head:{n:'거대두상',i:'🗿',hp:180,pat:['glare','glare','count','atk'],dmg:13,bAmt:0,rw:45,t:'e',act3:true,onIntent:(g,e)=>{if(e.intent==='glare'){SE(g.p,'weak',1);lg('🗿노려보기! 약화1')}if(e.intent==='count'){e.dmg+=4;lg('🗿카운트다운... 공격력+4');Audio_.sfx('phase')}}},
  nemesis:{n:'네메시스',i:'🎭',hp:160,pat:['burn6','atk','def','burn6','atk'],dmg:20,bAmt:14,rw:45,t:'e',act3:true,onIntent:(g,e)=>{if(e.intent==='burn6'){SE(g.p,'burn',3);lg('🎭업화! 화상3');Audio_.sfx('fire')}}},
  // ── Act 1 엘리트 ──
  gremlin_nob:{n:'악당고블린',i:'👹',hp:95,pat:['bellow','atk','atk','atk','atk'],dmg:16,rw:25,t:'e',onIntent:(g,e)=>{if(e.intent==='bellow'){e.str=(e.str||0)+3;lg('👹포효!');Audio_.sfx('buff')}}},
  lagavulin:{n:'라가불린',i:'👾',hp:120,pat:['sleep','sleep','sleep','atk','atk'],dmg:22,bAmt:10,rw:28,t:'e',onIntent:(g,e)=>{if(e.intent==='sleep'){g.p.str=(g.p.str||0)-1;g.p._lagaStr=(g.p._lagaStr||0)+1;lg('😴수면의저주: 근력-1')}}},
  champ:{n:'챔피언',i:'🥊',hp:140,pat:['def','atk','atk','taunt','atk','atk'],dmg:14,bAmt:12,rw:30,t:'e',onIntent:(g,e)=>{if(e.intent==='taunt'){e.str=(e.str||0)+2;SE(g.p,'vuln',1);lg('🥊도발!')}}},
  // ── Act 2 엘리트 ──
  gremlin_leader:{n:'고블린두목',i:'👺',hp:115,pat:['shield','atk','summon','atk','atk'],dmg:15,bAmt:14,rw:38,t:'e',act2:true,onIntent:(g,e)=>{if(e.intent==='shield'){BLE(e,18);SE(e,'str',2);lg('👺방어태세!')}if(e.intent==='summon'){e.hp=Math.min(e.maxHp,e.hp+15);lg('👺부하소환!HP+15')}}},
  taskmaster:{n:'감독관',i:'🧑‍🏫',hp:80,pat:['scourge','atk','atk','scourge'],dmg:7,bAmt:0,rw:36,t:'e',act2:true,onIntent:(g,e)=>{if(e.intent==='scourge'){SE(g.p,'burn',2);lg('🧑‍🏫채찍질!화상2')}}},
  // ── 보스 ──
  guardian:{n:'수호자',i:'🤖',hp:240,phases:[160,80,0],pat:['def','atk','atk','mode_change','atk'],dmg:18,bAmt:14,rw:50,t:'boss',onIntent:(g,e)=>{if(e.intent==='mode_change'){e.str=(e.str||0)+3;BLE(e,20);lg('🤖모드전환!')}},specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<(e.phases||[])[e.phase]&&e.phase<2){e.phase++;e.str=(e.str||0)+2;BLE(e,30);lg(`🤖페이즈${e.phase+1}!`);Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  hexaghost:{n:'헥사고스트',i:'👻',hp:260,pat:['hex','atk','atk','def','atk','atk'],dmg:8,bAmt:10,rw:50,t:'boss',onIntent:(g,e)=>{if(e.intent==='hex'){g.p.hp=Math.max(1,g.p.hp-8);g.disc.push({...C.curse_regret});g.disc.push({...C.curse_regret});updHUD();lg('👻헥스!저주×2');Audio_.sfx('fire')}}},
  slime_boss:{n:'슬라임보스',i:'🫧',hp:160,phases:[80,0],pat:['atk','def','slam','atk','absorb'],dmg:16,bAmt:12,rw:50,t:'boss',onIntent:(g,e)=>{if(e.intent==='slam'){const d=30;const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));updHUD();lg(`🫧강타!${d-ab}피해`);Audio_.sfx('heavy');shakeStage(true)}if(e.intent==='absorb'){BLE(e,20);e.str=(e.str||0)+2;lg('🫧흡수!')}},specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<(e.phases||[])[e.phase]&&e.phase<1){e.phase++;e.str=(e.str||0)+4;lg('🫧분열!');Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  // ── Act 2 보스 ──
  collector:{n:'수집가',i:'🧛',hp:270,phases:[135,0],pat:['atk','atk','mega_debuff','summon_minions','atk'],dmg:16,bAmt:0,rw:60,t:'boss',act2:true,onIntent:(g,e)=>{if(e.intent==='mega_debuff'){SE(g.p,'vuln',2);SE(g.p,'weak',2);SE(g.p,'burn',2);lg('🧛최악의디버프!');Audio_.sfx('fire')}if(e.intent==='summon_minions'){BLE(e,18);e.str=(e.str||0)+3;lg('🧛부하소환!방어+근력+')}},specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<150&&e.phase===0){e.phase=1;e.str=(e.str||0)+5;lg('🧛분노!근력+5');Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  automaton:{n:'자동인형',i:'🦾',hp:260,phases:[170,80,0],pat:['def','atk','laser','atk','static'],dmg:17,bAmt:18,rw:60,t:'boss',act2:true,onIntent:(g,e)=>{if(e.intent==='laser'){const d=22;const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));SE(g.p,'vuln',1);updHUD();lg(`🦾레이저!${d-ab}`);shakeStage(true)}if(e.intent==='static'){g.disc.push({...C.curse_regret});SE(g.p,'burn',1);lg('🦾정전기!저주+화상')}},specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;const p=[200,100,0];if(e.hp<p[e.phase]&&e.phase<2){e.phase++;e.dmg+=4;e.str=(e.str||0)+3;lg(`🦾페이즈${e.phase+1}!강화`);Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  // ── Act 1 보스 (신규) ──
  mirror_wraith:{n:'거울정령',i:'🪞',hp:230,phases:[150,70,0],pat:['copy','atk','atk','reflect','atk'],dmg:15,bAmt:10,rw:50,t:'boss',onIntent:(g,e)=>{
    if(e.intent==='copy'){e.str=(e.str||0)+Math.max(0,g.p.str||0);lg('🪞모방! 플레이어 근력 흡수');Audio_.sfx('buff')}
    if(e.intent==='reflect'){SE(g.p,'vuln',2);lg('🪞반사! 취약2 부여')}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<(e.phases||[])[e.phase]&&e.phase<2){e.phase++;BLE(e,18);e.dmg+=2;lg(`🪞균열${e.phase+1}!`);Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  time_eater:{n:'시간포식자',i:'⏳',hp:250,pat:['atk','def','devour','atk','atk'],dmg:13,bAmt:12,rw:50,t:'boss',onIntent:(g,e)=>{
    if(e.intent==='devour'){g._timeEaterCount=(g._timeEaterCount||0)+1;if(g._timeEaterCount%3===0){g.en=Math.max(0,g.en-1);lg('⏳시간포식! 에너지-1')}else lg('⏳기력 비축중...')}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<120&&e.phase===0){e.phase=1;e.dmg+=5;lg('⏳가속!공격력+5');Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  // ── Act 2 보스 (신규) ──
  rift_lord:{n:'균열군주',i:'🌀',hp:290,phases:[190,90,0],pat:['atk','rift','atk','atk','rift'],dmg:18,bAmt:14,rw:60,t:'boss',act2:true,onIntent:(g,e)=>{
    if(e.intent==='rift'){const dmg=12;g.p.hp=Math.max(0,g.p.hp-dmg);SE(g.p,'weak',1);updHUD();lg(`🌀차원균열! ${dmg}피해+약화`);Audio_.sfx('fire');shakeStage(true)}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<(e.phases||[])[e.phase]&&e.phase<2){e.phase++;e.str=(e.str||0)+3;BLE(e,15);lg(`🌀균열확장${e.phase+1}!`);Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  wraith_king:{n:'망령왕',i:'👑',hp:280,phases:[140,0],pat:['summon','atk','atk','curse_call','atk'],dmg:16,bAmt:10,rw:60,t:'boss',act2:true,onIntent:(g,e)=>{
    if(e.intent==='summon'){e.hp=Math.min(e.maxHp,e.hp+20);BLE(e,10);lg('👑망령소환! HP+20')}
    if(e.intent==='curse_call'){g.deck.push({...C.curse_regret});lg('👑저주의부름! 저주추가')}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<140&&e.phase===0){e.phase=1;e.str=(e.str||0)+4;e.dmg+=3;lg('👑분노한왕!근력+4,공격+3');Audio_.sfx('phase');shakeStage(true);renderEnemy()}}},
  // ── Act 3 최종 보스 ──
  corrupt_heart:{n:'타락한 심장',i:'🫀',hp:400,phases:[300,180,80,0],pat:['debilitate','blood_shots','atk','buff','blood_shots','atk'],dmg:20,bAmt:0,rw:100,t:'boss',act3:true,onIntent:(g,e)=>{
    if(e.intent==='debilitate'){SE(g.p,'vuln',2);SE(g.p,'weak',2);SE(g.p,'burn',2);g.disc.push({...C.curse_wound});lg('🫀쇠약의 파동! 취약+약화+화상+저주');Audio_.sfx('fire');flashScreen('rgba(255,30,60,.3)',250)}
    if(e.intent==='blood_shots'){let total=0;for(let i=0;i<3;i++){const d=7+(e.str||0);const ab=Math.min(g.p.block,d);g.p.block-=ab;total+=d-ab}g.p.hp=Math.max(0,g.p.hp-total);updHUD();lg(`🫀피의 연사! 7×3 (${total}피해)`);shakeStage(true)}
    if(e.intent==='buff'){e.str=(e.str||0)+2;BLE(e,20);lg('🫀심장 박동... 근력+2 막기+20');Audio_.sfx('phase')}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<(e.phases||[])[e.phase]&&e.phase<3){e.phase++;e.str=(e.str||0)+2;e.dmg+=2;lg(`🫀박동 가속! 페이즈${e.phase+1}`);Audio_.sfx('phase');shakeStage(true);flashScreen('rgba(255,40,80,.35)',300);renderEnemy()}}},
  awakened_one:{n:'각성자',i:'🌟',hp:350,phases:[200,0],pat:['dark_echo','atk','sludge','atk','regen'],dmg:18,bAmt:10,rw:100,t:'boss',act3:true,onIntent:(g,e)=>{
    if(e.intent==='dark_echo'){const d=20+(e.str||0);const ab=Math.min(g.p.block,d);g.p.block-=ab;g.p.hp=Math.max(0,g.p.hp-(d-ab));updHUD();lg(`🌟암흑의 메아리! ${d-ab}피해`);Audio_.sfx('heavy');shakeStage(true);flashScreen('rgba(120,60,255,.3)',220)}
    if(e.intent==='sludge'){g.disc.push({...C.curse_regret});lg('🌟오물! 저주 추가')}
    if(e.intent==='regen'){e.hp=Math.min(e.maxHp,e.hp+15);lg('🌟재생... HP+15')}
  },specialHp:(g,e)=>{if(e.phase===undefined)e.phase=0;if(e.hp<200&&e.phase===0){e.phase=1;e.str=(e.str||0)+5;e.hp=Math.min(e.maxHp,e.hp+50);lg('🌟각성!! 근력+5 HP+50');Audio_.sfx('phase');shakeStage(true);flashScreen('rgba(255,255,120,.4)',350);renderEnemy()}}},
};
// ── 보스 정예화(Empowered) 변이: 확률적으로 강화판 보스가 등장 ──
const EMPOWER_PREFIXES=['타락한','광폭화된','각성한','심연의','폭주하는'];
function maybeEmpowerBoss(eid,def){
  // 35% 확률로 정예화
  if(Math.random()>=.35)return {empowered:false};
  const prefix=EMPOWER_PREFIXES[Math.floor(Math.random()*EMPOWER_PREFIXES.length)];
  return {empowered:true,prefix};
}
// ── 동적 분기 지도 생성 ──
const ACT1_ENEMIES=['slime_s','cultist','jaw_worm','fungi','snake','acid_slime','spire_growth','sentry','looter','gremlin_wizard'];
const ACT2_ENEMIES=['centurion','mystic','torch_head','bear','sentry','snake','cultist','orb_walker','chosen'];
const ACT3_ENEMIES=['maw','spire_beast','writhing_mass','orb_walker','chosen','bear'];
const ACT1_ELITES=['gremlin_nob','lagavulin','champ'];
const ACT2_ELITES=['gremlin_leader','taskmaster'];
const ACT3_ELITES=['giant_head','nemesis'];
const ACT1_BOSSES=['guardian','hexaghost','slime_boss','mirror_wraith','time_eater'];
const ACT2_BOSSES=['collector','automaton','rift_lord','wraith_king'];
const FINAL_BOSSES=['corrupt_heart','awakened_one'];

// 보물방(고위험 변형 전투, 클리어시 확정 유물+골드) 노드 타입: 't'
function genMap(){
  const rnd=(arr)=>arr[Math.floor(Math.random()*arr.length)];
  const wshuffle=(arr)=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

  // 각 층의 "노드 타입 풀"을 정의 — 매 런마다 셔플되어 배치가 달라짐
  // 항상 보장: 첫 층엔 전투만, 보스 직전엔 휴식 보장 없음(긴장감), 보스층은 별도 고정
  function buildFloor(pool, fixedTypes){
    // fixedTypes가 있으면 그대로, 없으면 pool에서 3개 뽑아 셔플
    if(fixedTypes) return fixedTypes;
    return wshuffle(pool).slice(0,3);
  }

  const act1=[];
  // 1층: 전투만 (입문, 변주 없음 - 첫 선택은 적 종류로만)
  act1.push([{t:'b',e:rnd(ACT1_ENEMIES)},{t:'b',e:rnd(ACT1_ENEMIES)},{t:'b',e:rnd(ACT1_ENEMIES)}]);
  // 2~7층: 풀에서 매번 다른 조합 (전투 비중 높게, 상점/휴식/이벤트 섞임)
  const act1Pool=['b','b','b','b','r','r','s','s','ev','ev','ev'];
  for(let f=1;f<7;f++){
    let picks=wshuffle(act1Pool).slice(0,3);
    // 5층은 엘리트 1개 보장 (긴장 포인트 고정)
    if(f===4) picks=[wshuffle(['el','b','r','ev'])[0],...wshuffle(act1Pool).slice(0,2)];
    if(!picks.includes('el')&&f===4) picks[0]='el';
    act1.push(picks.map(t=>{
      if(t==='b')return {t:'b',e:rnd(ACT1_ENEMIES)};
      if(t==='el')return {t:'el',e:rnd(ACT1_ELITES)};
      if(t==='r')return {t:'r'};
      if(t==='s')return {t:'s'};
      return {t:'ev'};
    }));
  }
  // 8층: 엘리트 2~3개 (최종 결전 전 선택압박)
  act1.push(wshuffle([
    {t:'el',e:rnd(ACT1_ELITES)},{t:'el',e:rnd(ACT1_ELITES)},
    Math.random()<.5?{t:'r'}:{t:'el',e:rnd(ACT1_ELITES)}
  ]));
  // 9층: 보스 3종 택1, 각 보스마다 35% 확률로 정예화 여부 미리 결정
  act1.push(wshuffle(ACT1_BOSSES).slice(0,3).map(e=>{
    const emp=maybeEmpowerBoss(e);
    return {t:'boss',e,empowered:emp.empowered,empPrefix:emp.prefix};
  }));

  const act2=[];
  const act2Pool=['b','b','b','el','r','r','s','ev','ev'];
  for(let f=0;f<5;f++){
    let picks=wshuffle(act2Pool).slice(0,3);
    act2.push(picks.map(t=>{
      if(t==='b')return {t:'b',e:rnd(ACT2_ENEMIES)};
      if(t==='el')return {t:'el',e:rnd(ACT2_ELITES)};
      if(t==='r')return {t:'r'};
      if(t==='s')return {t:'s'};
      return {t:'ev'};
    }));
  }
  act2.push(wshuffle(ACT2_BOSSES).slice(0,3).map(e=>{
    const emp=maybeEmpowerBoss(e);
    return {t:'boss',e,empowered:emp.empowered,empPrefix:emp.prefix};
  }));

  // ── Act 3: 최종장 (엘리트 비중 높음, 마지막은 최종 보스 단독) ──
  const act3=[];
  const act3Pool=['b','b','b','el','el','r','r','s','ev'];
  for(let f=0;f<5;f++){
    let picks=wshuffle(act3Pool).slice(0,3);
    // 보스 직전 층엔 모닥불 1개 보장 (최종전 준비)
    if(f===4&&!picks.includes('r'))picks[Math.floor(Math.random()*3)]='r';
    act3.push(picks.map(t=>{
      if(t==='b')return {t:'b',e:rnd(ACT3_ENEMIES)};
      if(t==='el')return {t:'el',e:rnd(ACT3_ELITES)};
      if(t==='r')return {t:'r'};
      if(t==='s')return {t:'s'};
      return {t:'ev'};
    }));
  }
  // 최종 보스: 단독 노드 (둘 중 하나가 무작위로 기다림)
  act3.push([{t:'boss',e:rnd(FINAL_BOSSES),final:true}]);

  const fullMap=[...act1,...act2,...act3];

  // 보물방: Act1/Act2에 각 1개씩 무작위 위치(전투 노드)를 보물방으로 변환
  function plantTreasure(floors, range){
    const candidates=[];
    for(let f=range[0];f<range[1];f++){
      fullMap[f].forEach((n,ni)=>{if(n.t==='b')candidates.push([f,ni]);});
    }
    if(candidates.length){
      const [f,ni]=candidates[Math.floor(Math.random()*candidates.length)];
      fullMap[f][ni]={...fullMap[f][ni],treasure:true};
    }
  }
  plantTreasure(fullMap,[1,7]);
  plantTreasure(fullMap,[9,13]);
  plantTreasure(fullMap,[15,20]);

  return fullMap;
}
let MAP_LAYOUT=genMap();

/* ── 전장 효과: 일반 전투 일부에 무작위로 적용되는 필드 변수 ── */
const FIELD_FX=[
  {id:'ember',n:'화염지대',i:'🌋',d:'매 턴 시작 시 양측에 화상 1이 쌓입니다'},
  {id:'mist',n:'짙은 안개',i:'🌫️',d:'양측이 주는 피해 20% 감소 — 장기전!'},
  {id:'blood_moon',n:'핏빛 달',i:'🌕',d:'양측이 주는 피해 25% 증가 — 속전속결!'},
  {id:'tailwind',n:'순풍',i:'🍃',d:'매 턴 카드를 1장 더 뽑습니다'},
  {id:'mana_storm',n:'마나 폭풍',i:'💠',d:'매 턴 마나가 1씩 차오릅니다',mageOnly:true},
];

/* ── 보스 러시 모드: 보스 3연전 (사이에 모닥불/상점) ── */
function genBossRushMap(){
  const rnd=a=>a[Math.floor(Math.random()*a.length)];
  return [
    [{t:'boss',e:rnd(ACT1_BOSSES)}],
    [{t:'r'},{t:'s'}],
    [{t:'boss',e:rnd(ACT2_BOSSES)}],
    [{t:'r'},{t:'s'}],
    [{t:'boss',e:rnd(FINAL_BOSSES),final:true}],
  ];
}
