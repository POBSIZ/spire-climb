/* 유물(RELICS) 및 물약(POTIONS) 데이터 */
const RELICS={
  // ── 전사 전용 ──
  burning_blood:{id:'burning_blood',i:'🩸',n:'불타는 피',d:'전투 후 HP+6',ch:'warrior',ev:'battleEnd',fn:g=>{g.p.hp=Math.min(g.p.maxHp,g.p.hp+6);updHUD();lg('🩸HP+6!')}},
  // ── 도적 전용 ──
  snake_ring:{id:'snake_ring',i:'🐍',n:'뱀 반지',d:'첫 턴 +2장',ch:'rogue',ev:'battleStart',fn:g=>{DR(g,2);lg('🐍+2장!')}},
  // ── 마법사 전용 ──
  orb:{id:'orb',i:'🔵',n:'수정 구슬',d:'전투 시작 마나+1',ch:'mage',ev:'battleStart',fn:g=>{g.p.zapStacks=(g.p.zapStacks||0)+1;lg('🔵마나+1!')}},
  // ── 공용 유물 ──
  orichalcum:{id:'orichalcum',i:'⚙️',n:'오리할쿰',d:'막기0이면자동막기6',ev:'turnStart',fn:g=>{if(g.p.block===0){BL(g,6);lg('⚙자동막기6!')}}},
  pen_nib:{id:'pen_nib',i:'✒️',n:'펜촉',d:'10번째공격2배',ev:'attack',fn:g=>{g.nibCount=(g.nibCount||0)+1;return g.nibCount%10===0}},
  vajra:{id:'vajra',i:'💎',n:'바즈라',d:'전투시작 근력+1',ev:'battleStart',fn:g=>{g.p.str++;lg('💎근력+1!')}},
  happy_flower:{id:'happy_flower',i:'🌸',n:'행복꽃',d:'3턴마다 에너지+1',ev:'turnStart',fn:g=>{g.flowerCnt=(g.flowerCnt||0)+1;if(g.flowerCnt%3===0){g.en=Math.min(g.maxEn+1,g.en+1);lg('🌸에너지+1!')}}},
  meat_bone:{id:'meat_bone',i:'🍖',n:'뼈다귀',d:'HP<50%이면 전투후+12',ev:'battleEnd',fn:g=>{if(g.p.hp<g.p.maxHp/2){g.p.hp=Math.min(g.p.maxHp,g.p.hp+12);updHUD();lg('🍖HP+12!')}}},
  bag_prep:{id:'bag_prep',i:'🎒',n:'준비 가방',d:'전투시작+2장',ev:'battleStart',fn:g=>{DR(g,2);lg('🎒+2장!')}},
  dead_branch:{id:'dead_branch',i:'🌿',n:'죽은 가지',d:'소각시 랜덤카드',ev:'exhaust',fn:g=>{const pool=Object.values(C).filter(c=>c.t!=='curse');const c={...pool[Math.floor(Math.random()*pool.length)]};g.hand.push(c);renderHand();lg(`🌿${c.n}!`)}},
  lizard_tail:{id:'lizard_tail',i:'🦎',n:'도마뱀꼬리',d:'치사량1회방어',ev:'special',used:false,fn:null},
  ice_cream:{id:'ice_cream',i:'🍦',n:'아이스크림',d:'남은 에너지 다음 전투 첫 턴에 추가',ev:'battleEnd',fn:g=>{const saved=Math.min(g.en,3);if(saved>0){g.p.savedEn=(g.p.savedEn||0)+saved;lg('🍦에너지 '+saved+' 이월!')}}},
  anchor:{id:'anchor',i:'⚓',n:'닻',d:'전투시작막기10',ev:'battleStart',fn:g=>{g._battleStartBlock=(g._battleStartBlock||0)+10;lg('⚓막기10 예약!')}},
  blood_vial:{id:'blood_vial',i:'🧪',n:'혈청',d:'전투시작HP+4',ev:'battleStart',fn:g=>{g.p.hp=Math.min(g.p.maxHp,g.p.hp+4);updHUD();lg('🧪HP+4!')}},
  dream_catcher:{id:'dream_catcher',i:'🌀',n:'드림캐처',d:'전투후보상카드추가1',ev:'battleEnd',fn:g=>{g.extraReward=(g.extraReward||0)+1}},
  horn_cleat:{id:'horn_cleat',i:'🪝',n:'뿔갈고리',d:'1~2턴에 막기+8',ev:'turnStart',fn:g=>{if(g.turn<=2){BL(g,8);lg('🪝막기+8!')}}},
  red_skull:{id:'red_skull',i:'💀',n:'붉은해골',d:'HP≤50%일때근력+3',ev:'turnStart',fn:g=>{if(g.p.hp<=g.p.maxHp/2&&!g.p.redSkullActive){g.p.str+=3;g.p.redSkullActive=true;lg('💀분노+3!')}else if(g.p.hp>g.p.maxHp/2&&g.p.redSkullActive){g.p.str-=3;g.p.redSkullActive=false}}},
  nunchaku:{id:'nunchaku',i:'🏒',n:'쌍절곤',d:'카드8장사용→에너지+1',ev:'cardPlayed',fn:g=>{g.nunchakuCnt=(g.nunchakuCnt||0)+1;if(g.nunchakuCnt%8===0){g.en=Math.min(g.maxEn+1,g.en+1);lg('🏒에너지+1!')}}},
  papers:{id:'papers',i:'📄',n:'취약의서',d:'취약50%→75%로',ev:'passive'},
  oddly_smooth:{id:'oddly_smooth',i:'🪨',n:'매끄러운돌',d:'전투시작민첩+1',ev:'battleStart',fn:g=>{g.p.dex=(g.p.dex||0)+1;lg('🪨민첩+1!')}},
  centennial_puzzle:{id:'centennial_puzzle',i:'🧩',n:'백년퍼즐',d:'첫번째피해시+3장',ev:'firstHit',fn:g=>{if(!g.puzzleUsed){DR(g,3);g.puzzleUsed=true;lg('🧩+3장!')}}},
  gambling_chip:{id:'gambling_chip',i:'🎰',n:'도박칩',d:'전투시작손패버리고다시뽑기',ev:'battleStart',fn:g=>{const n=g.hand.length;g.disc.push(...g.hand);g.hand=[];DR(g,n);lg('🎰손패교체!')}},
  whetstone:{id:'whetstone',i:'🪨',n:'숫돌',d:'전투 후 덱의 공격 카드 1장 강화',ev:'battleEnd',fn:g=>{const atks=g.deck.filter(c=>c.t==='atk'&&!c.upgraded);if(atks.length){const c=atks[Math.floor(Math.random()*atks.length)];upCard(c);lg('🪨 '+c.n+' 강화!');}}},
  philosophy:{id:'philosophy',i:'📿',n:'철학',d:'전투 후 67% 확률로 덱 카드 1장 강화',ev:'battleEnd',fn:g=>{if(Math.random()<.67){const upg=g.deck.filter(c=>!c.upgraded&&(C[c.id]?.up||C[c.id]?.upfn));if(upg.length){const c=upg[Math.floor(Math.random()*upg.length)];upCard(c);lg('📿 '+c.n+' 강화!')}}}},
  art_of_war:{id:'art_of_war',i:'📖',n:'병법서',d:'공격 안 한 턴 종료 시 다음 턴 에너지 +1',ev:'passive'},
  strike_dummy:{id:'strike_dummy',i:'🎯',n:'격투인형',d:'이름에강타포함카드피해+3',ev:'passive'},
  // ── 신규 유물 (콘텐츠 확장) ──
  bronze_scales:{id:'bronze_scales',i:'🐉',n:'청동비늘',d:'전투시작 가시3 (적 공격시 반사)',ev:'battleStart',fn:g=>{SE(g.p,'thorns',3);lg('🐉가시3!')}},
  kunai:{id:'kunai',i:'🥷',n:'쿠나이',d:'카드 3장 사용마다 민첩+1',ev:'cardPlayed',fn:g=>{g._kunaiCnt=(g._kunaiCnt||0)+1;if(g._kunaiCnt%3===0){g.p.dex=(g.p.dex||0)+1;lg('🥷민첩+1!')}}},
  shuriken:{id:'shuriken',i:'⭐',n:'수리검',d:'카드 3장 사용마다 근력+1',ev:'cardPlayed',fn:g=>{g._shurikenCnt=(g._shurikenCnt||0)+1;if(g._shurikenCnt%3===0){g.p.str=(g.p.str||0)+1;lg('⭐근력+1!')}}},
  lantern:{id:'lantern',i:'🏮',n:'등불',d:'전투 첫 턴 에너지+1',ev:'battleStart',fn:g=>{g._iceCreamBonus=(g._iceCreamBonus||0)+1;lg('🏮첫턴 에너지+1!')}},
  medkit:{id:'medkit',i:'💊',n:'구급상자',d:'전투 후 상태이상 제거+HP+3',ev:'battleEnd',fn:g=>{g.p.statuses={};g.p.hp=Math.min(g.p.maxHp,g.p.hp+3);updHUD();lg('💊정화+HP+3!')}},
  fossil:{id:'fossil',i:'🦴',n:'화석',d:'카드 소각 시 에너지+1',ev:'exhaust',fn:g=>{g.en=Math.min(g.maxEn+1,g.en+1);lg('🦴에너지+1!')}},
};
const RELIC_TRIGGER_LABEL={
  battleStart:'전투 시작 시',
  battleEnd:'전투 승리 시',
  turnStart:'매 턴 시작 시',
  attack:'공격 카드 사용 시',
  cardPlayed:'카드 사용 시',
  exhaust:'카드 소각 시',
  firstHit:'전투 중 첫 피해를 받을 때',
  special:'치명적인 공격을 받을 때 (1회)',
};
const POTIONS={
  fire:{id:'fire',i:'🔴',n:'화염',d:'적25피해',fn:(g,e)=>{if(g.phase==='battle'&&e){D(g,e,25);Audio_.sfx('fire')}else lg('전투중만!')}},
  swift:{id:'swift',i:'🔵',n:'신속',d:'+3장',fn:(g,e)=>DR(g,3)},
  power:{id:'power',i:'💜',n:'힘',d:'근력+3',fn:(g,e)=>{g.p.str+=3;lg('💜근력+3!');Audio_.sfx('buff')}},
  shield:{id:'shield',i:'🟡',n:'방어',d:'막기+16',fn:(g,e)=>BL(g,16)},
  regen:{id:'regen',i:'🟢',n:'재생',d:'HP+20',fn:(g,e)=>{g.p.hp=Math.min(g.p.maxHp,g.p.hp+20);updHUD();Audio_.sfx('heal')}},
  ancient:{id:'ancient',i:'🟣',n:'고대',d:'에너지+2',fn:(g,e)=>{g.en+=2;renderOrbs();lg('🟣에너지+2!')}},
  poison_pot:{id:'poison_pot',i:'☠️',n:'독약',d:'적독6',fn:(g,e)=>{if(g.phase==='battle'&&e){SE(e,'poison',6);Audio_.sfx('poison');lg('☠️독6!')}else lg('전투중만!')}},
  blessing:{id:'blessing',i:'✨',n:'축복',d:'카드1장강화',fn:(g,e)=>{const upg=g.deck.filter(c=>!c.upgraded);if(upg.length){upCard(upg[Math.floor(Math.random()*upg.length)]);lg('✨카드강화!')}}},
  fear_pot:{id:'fear_pot',i:'😱',n:'공포',d:'적 취약3+약화3',fn:(g,e)=>{if(g.phase==='battle'&&e){SE(e,'vuln',3);SE(e,'weak',3);lg('😱공포! 취약+약화3')}else lg('전투중만!')}},
  bomb:{id:'bomb',i:'💣',n:'폭탄',d:'적 최대HP 12% 피해+화상2',fn:(g,e)=>{if(g.phase==='battle'&&e){D(g,e,Math.floor(e.maxHp*.12));SE(e,'burn',2);Audio_.sfx('fire');shakeStage(true)}else lg('전투중만!')}},
  elixir:{id:'elixir',i:'🧉',n:'엘릭서',d:'상태이상 제거+HP+10',fn:(g,e)=>{g.p.statuses={};g.p.hp=Math.min(g.p.maxHp,g.p.hp+10);updHUD();Audio_.sfx('heal');lg('🧉정화+HP10!')}},
};
