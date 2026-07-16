/* 큰 화면(모니터)에서는 고정 760x900 한도를 넘겨 더 크게, 모바일 등 좁은 화면에서는
   기존처럼 뷰포트를 꽉 채우도록 #stage의 최대 크기를 동적으로 계산 */
(function(){
  const BASE_W=760,BASE_H=900,MAX_SCALE=1.8;
  function applyScale(){
    const scale=Math.max(1,Math.min(window.innerWidth/BASE_W,window.innerHeight/BASE_H,MAX_SCALE));
    const root=document.documentElement.style;
    root.setProperty('--stage-max-w',(BASE_W*scale)+'px');
    root.setProperty('--stage-max-h',(BASE_H*scale)+'px');
    root.setProperty('--ui-scale',scale);
  }
  applyScale();
  window.addEventListener('resize',applyScale);
  window.addEventListener('orientationchange',applyScale);
})();
