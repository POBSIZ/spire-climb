import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from '@emotion/styled';
import { T } from '../theme';
import { Page, Wrap, Logo, SubTitle, Card, SectionTitle, BigBtn, Chip, Row } from '../components/ui';

const B = () => window.SpireBridge;

const CharCard = styled.button`
  flex: 1;
  min-width: 150px;
  background: ${T.panel};
  border: 2px solid ${p => p.sel ? T.gold : T.panelBorder};
  border-radius: 14px;
  padding: 14px 10px;
  text-align: center;
  cursor: pointer;
  color: ${T.text};
  transition: all .18s;
  box-shadow: ${p => p.sel ? '0 0 24px rgba(255,200,60,.25)' : 'none'};
  &:hover { border-color: ${p => p.sel ? T.gold : T.panelHover}; transform: translateY(-4px); }
  .ico { font-size: 40px; display: block; margin-bottom: 6px; filter: drop-shadow(0 4px 8px rgba(0,0,0,.5)); }
  .nm { font-size: 16px; font-weight: 700; color: ${T.purple}; margin-bottom: 5px; }
  .ds { font-size: 10.5px; color: #7868a8; line-height: 1.45; min-height: 42px; }
  .st { font-size: 10px; margin-top: 8px; color: #8a78b8; border-top: 1px solid #2a1850; padding-top: 6px; }
`;

const AscBtn = styled.button`
  background: #12082a; border: 1px solid #3a1868; color: ${T.sub};
  border-radius: 8px; width: 30px; height: 30px; cursor: pointer; font-size: 13px;
  &:hover { border-color: ${T.panelHover}; color: ${T.text}; }
`;

const MutBox = styled(Card)`
  background: linear-gradient(135deg, #0e1c2a, #0a0520);
  border-color: #2a5868;
  display: flex; gap: 12px; align-items: center;
`;

export default function TitlePage() {
  const nav = useNavigate();
  const data = useMemo(() => B().data(), []);
  const store = useMemo(() => B().store(), []);
  const [charId, setCharId] = useState(B().getChar() || 'warrior');
  const [diff, setDiff] = useState(B().getDiff() || 0);
  const [asc, setAsc] = useState(0);
  const [mut, setMut] = useState(B().getMutator());
  const [save, setSave] = useState(() => B().peekSave());

  useEffect(() => { if (!mut) setMut(B().rollMutator()); }, []);

  const maxAsc = B().maxAscFor(charId);
  const ascEffects = data.ASCENSION_EFFECTS;

  const pickChar = id => { setCharId(id); setAsc(0); B().setChar(id); };
  const changeAsc = d => setAsc(a => Math.max(0, Math.min(maxAsc, a + d)));

  const start = mode => {
    const b = B();
    b.audioInit(); // 사용자 제스처 컨텍스트에서 오디오 활성화
    b.setChar(charId); b.setDiff(diff); b.setAsc(asc);
    nav('/game', { state: { mode } });
  };

  const wr = store.runs ? Math.round((store.wins || 0) / store.runs * 100) : 0;

  return (
    <Page style={{ paddingTop: 44 }}>
      <Wrap>
        <Logo>첨탑 등반</Logo>
        <SubTitle>SLAY THE SPIRE CLONE</SubTitle>

        {store.runs > 0 && (
          <div style={{ textAlign: 'center', fontSize: 11, color: T.dim, marginBottom: 14 }}>
            🏃 {store.runs}런 · 🏆 {store.wins || 0}승 ({wr}%) · 🌟 최고점수 {store.bestScore || 0} · 🏰 최고층 {store.bestFloor || 0}층
          </div>
        )}

        <Card>
          <SectionTitle>캐릭터 선택</SectionTitle>
          <Row>
            {Object.entries(data.CHARS).map(([id, ch]) => (
              <CharCard key={id} sel={charId === id} onClick={() => pickChar(id)}>
                <span className="ico">{ch.icon}</span>
                <div className="nm">{ch.name}</div>
                <div className="ds">{{
                  warrior: '근력과 막기로 싸운다. 막기를 피해로 바꾸는 강력한 콤보.',
                  rogue: '독과 콤보. 카드를 연속 사용해 콤보를 쌓고 폭발시킨다.',
                  mage: '마나를 충전해 폭발적 주문을 발사. 한 방의 미학.',
                }[id]}</div>
                <div className="st">HP {ch.hp} · 에너지 {ch.en}</div>
              </CharCard>
            ))}
          </Row>
        </Card>

        <Card>
          <SectionTitle>난이도</SectionTitle>
          <Row>
            {data.DIFF_CFG.map((d, i) => (
              <Chip key={i} active={diff === i} onClick={() => setDiff(i)}>
                {['🌿', '⚔', '💀', '😈'][i]} {d.n}
              </Chip>
            ))}
          </Row>
          <div style={{ fontSize: 11, color: T.dim, marginTop: 8 }}>{data.DIFF_CFG[diff].desc}</div>
          <Row style={{ marginTop: 12 }}>
            <AscBtn onClick={() => changeAsc(-1)}>◀</AscBtn>
            <div style={{ textAlign: 'center', minWidth: 150 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: asc > 0 ? T.purple : T.sub }}>
                {asc === 0 ? '승천 없음' : `승천 ${asc}`}
              </div>
              <div style={{ fontSize: 10, color: T.dim }}>
                {asc === 0
                  ? (maxAsc > 0 ? `최대 승천 ${maxAsc} 해금됨` : '클리어하면 승천 1 해금')
                  : ascEffects[asc - 1]?.d}
              </div>
            </div>
            <AscBtn onClick={() => changeAsc(1)}>▶</AscBtn>
          </Row>
        </Card>

        {mut && (
          <MutBox>
            <div style={{ fontSize: 30 }}>{mut.i}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#9ac8e8' }}>
                {mut.id === 'none' ? '이번 런: 변이 없음' : `이번 런 변이: ${mut.n}`}
              </div>
              <div style={{ fontSize: 11, color: '#7898b8' }}>{mut.desc}</div>
              <div style={{ fontSize: 10.5, marginTop: 3 }}>
                {mut.risk && <span style={{ color: '#e08080', marginRight: 10 }}>⚠ {mut.risk}</span>}
                {mut.reward && <span style={{ color: T.gold }}>✦ {mut.reward}</span>}
              </div>
            </div>
            <Chip onClick={() => setMut({ ...B().rollMutator() })}>🎲 리롤</Chip>
          </MutBox>
        )}

        {save && (
          <BigBtn
            style={{ background: 'linear-gradient(180deg,#1d7a4c,#155c3a)', boxShadow: '0 4px 16px rgba(30,140,80,.35)' }}
            onClick={() => { B().audioInit(); nav('/game', { state: { resume: true } }); }}
          >
            💾 이어하기 — {save.floor + 1}층 · {data.CHARS[save.charId]?.name}{save.rush ? ' · 보스 러시' : ''}
          </BigBtn>
        )}
        <BigBtn onClick={() => start()}>⚔ {save ? '새 등반 시작 (저장 덮어씀)' : '등반 시작'}</BigBtn>
        <BigBtn variant="rush" onClick={() => start('rush')}>👑 보스 러시 — 보스 3연전</BigBtn>
        <div style={{ textAlign: 'center', fontSize: 10, color: T.dim, marginTop: 4 }}>
          🎧 사운드와 음악이 있습니다 · 시작하면 자동 재생
        </div>
      </Wrap>
    </Page>
  );
}
