import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LEGACY_MARKUP } from '../game/legacyMarkup';

/* 레거시 게임 엔진을 호스팅하는 페이지.
   마크업은 dangerouslySetInnerHTML로 1회 주입되며 이후엔 엔진이 DOM을 직접 관리한다
   (React는 이 서브트리를 다시 렌더링하지 않는다). */
export default function GamePage() {
  const nav = useNavigate();
  const loc = useLocation();
  const started = useRef(false);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      window.FX?.init();
      window.GT?.init();
      if (loc.state?.resume) {
        // 저장된 런 복원 (실패 시 새 게임으로 폴백)
        if (!window.SpireBridge.resume()) window.SpireBridge.start();
      } else {
        window.SpireBridge.start(loc.state?.mode);
      }
    }
    const onExit = e => {
      if (e.detail?.again) {
        // '같은 캐릭터' — 타이틀로 나가지 않고 같은 설정으로 즉시 재도전
        window.SpireBridge.setChar(e.detail.charId);
        window.SpireBridge.rollMutator();
        window.SpireBridge.start(e.detail.rush ? 'rush' : undefined);
      } else {
        nav('/');
      }
    };
    window.addEventListener('spire:exit', onExit);
    return () => {
      window.removeEventListener('spire:exit', onExit);
      window.SpireBridge.stopMusic();
      if (window.FX) window.FX.parts = [];
    };
  }, []);

  return (
    <div
      style={{ display: 'flex', justifyContent: 'center', width: '100%', height: '100%' }}
      dangerouslySetInnerHTML={{ __html: LEGACY_MARKUP }}
    />
  );
}
