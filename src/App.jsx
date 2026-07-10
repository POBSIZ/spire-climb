import { Global, css } from '@emotion/react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import TitlePage from './pages/TitlePage';
import GamePage from './pages/GamePage';
import ShrinePage from './pages/ShrinePage';
import StatsPage from './pages/StatsPage';
import GlossaryPage from './pages/GlossaryPage';
import { NavBar } from './components/ui';

const globalStyles = css`
  #root { width: 100%; height: 100%; }
`;

export default function App() {
  const loc = useLocation();
  const inGame = loc.pathname === '/game';
  return (
    <>
      <Global styles={globalStyles} />
      {!inGame && (
        <NavBar style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          background: 'rgba(7,4,26,.92)', borderBottom: '1px solid #2a1555' }}>
          <NavLink to="/" end>🏔 등반</NavLink>
          <NavLink to="/shrine">🔮 영혼의 제단</NavLink>
          <NavLink to="/stats">📊 전적</NavLink>
          <NavLink to="/glossary">📚 용어 사전</NavLink>
        </NavBar>
      )}
      <Routes>
        <Route path="/" element={<TitlePage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/shrine" element={<ShrinePage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/glossary" element={<GlossaryPage />} />
      </Routes>
    </>
  );
}
