/* React 셸 ↔ 레거시 엔진 브리지.
   레거시 파일들의 top-level let/const는 window 프로퍼티가 아니므로
   (모듈 코드에서 접근 불가) 여기서 명시적 API로 노출한다. */
window.SpireBridge={
  // 선택 상태
  setChar(id){selCharId=id;loadAscension();},
  getChar(){return selCharId},
  setDiff(d){G_DIFF=d},
  getDiff(){return G_DIFF},
  setAsc(a){G_ASC=a},
  getAsc(){return G_ASC},
  maxAscFor(ch){return parseInt(localStorage.getItem('spire_asc_'+ch)||'0')},
  // 변이
  rollMutator(){return rollMutator()},
  getMutator(){return G_MUTATOR},
  // 게임 시작 (mode: undefined | 'rush')
  start(mode){startGame(mode)},
  // 오디오 (사용자 제스처 컨텍스트에서 미리 초기화)
  audioInit(){Audio_.init();Audio_.resume();},
  stopMusic(){Audio_.stopMusic()},
  // 정적 데이터
  data(){return {CHARS,DIFF_CFG,MUTATORS,META_UPGRADES,ASCENSION_EFFECTS,KEYWORDS,STATUS_INFO}},
  // 전적/메타
  store(){return STORE.load()},
  shards(){return getShards()},
  meta(){return loadMeta()},
  buy(id){const before=getShards();buyMetaUpgrade(id);return getShards()!==before},
  // 이어하기
  peekSave(){const s=peekSave();return s?{floor:s.floor,charId:s.charId,rush:!!s.bossRush,diff:s.diff}:null},
  resume(){return restoreRun()},
  clearSave(){clearSave()},
};
