import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { T } from '../theme';

export const Page = styled.div`
  width: 100%;
  height: 100%;
  overflow-y: auto;
  padding: 0 16px 40px;
  color: ${T.text};
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-thumb { background: #3a2070; border-radius: 3px; }
`;

export const Wrap = styled.div`
  max-width: 720px;
  margin: 0 auto;
`;

const float = keyframes`
  0%,100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

export const Logo = styled.h1`
  font-size: 34px;
  font-weight: 800;
  letter-spacing: 3px;
  text-align: center;
  margin: 18px 0 2px;
  background: linear-gradient(180deg, #ffe080, #ff8040);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: 0 0 30px rgba(255, 160, 60, 0.25);
  animation: ${float} 3s ease-in-out infinite;
`;

export const SubTitle = styled.div`
  text-align: center;
  font-size: 12px;
  color: ${T.sub};
  letter-spacing: 4px;
  margin-bottom: 16px;
`;

export const Card = styled.div`
  background: ${T.panel};
  border: 1px solid ${T.panelBorder};
  border-radius: ${T.radius};
  padding: 14px 16px;
  margin-bottom: 12px;
`;

export const SectionTitle = styled.div`
  font-size: 13px;
  font-weight: 700;
  color: ${T.purple};
  margin-bottom: 10px;
  letter-spacing: 1px;
`;

export const BigBtn = styled.button`
  display: block;
  width: 100%;
  padding: 13px;
  background: ${p => p.variant === 'rush'
    ? 'linear-gradient(180deg,#a02848,#701c38)'
    : 'linear-gradient(180deg,#6038c0,#4828a0)'};
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: transform .15s, filter .15s;
  box-shadow: 0 4px 16px ${p => p.variant === 'rush' ? 'rgba(180,40,80,.35)' : 'rgba(80,40,180,.4)'};
  margin-bottom: 10px;
  &:hover { filter: brightness(1.15); transform: translateY(-2px); }
  &:active { transform: translateY(0); }
  &:disabled { opacity: .4; cursor: not-allowed; transform: none; }
`;

export const Chip = styled.button`
  background: ${p => p.active ? 'rgba(150,90,255,.25)' : 'rgba(20,10,40,.6)'};
  border: 1px solid ${p => p.active ? T.panelHover : T.panelBorder};
  color: ${p => p.active ? T.text : T.sub};
  border-radius: 20px;
  padding: 6px 14px;
  font-size: 12px;
  font-weight: ${p => p.active ? 700 : 400};
  cursor: pointer;
  transition: all .15s;
  &:hover { border-color: ${T.panelHover}; }
`;

export const Row = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: ${p => p.center ? 'center' : 'flex-start'};
  align-items: center;
`;

export const NavBar = styled.nav`
  display: flex;
  gap: 6px;
  justify-content: center;
  padding: 12px 0 4px;
  a {
    color: ${T.sub};
    text-decoration: none;
    font-size: 12px;
    padding: 5px 12px;
    border-radius: 16px;
    border: 1px solid transparent;
    transition: all .15s;
    &:hover { color: ${T.text}; border-color: ${T.panelBorder}; }
    &.active { color: ${T.gold}; border-color: #6a5a20; background: rgba(60,45,10,.3); }
  }
`;
