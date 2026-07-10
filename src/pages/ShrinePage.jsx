import { useMemo, useState } from 'react';
import styled from '@emotion/styled';
import { T } from '../theme';
import { Page, Wrap, Card, SectionTitle, Row } from '../components/ui';

const B = () => window.SpireBridge;

const UpCard = styled.div`
  background: rgba(0,0,0,.3);
  border: 1px solid ${p => p.maxed ? '#6a5a20' : T.panelBorder};
  border-radius: 10px;
  padding: 14px 10px;
  text-align: center;
  width: 128px;
  .ico { font-size: 26px; }
  .nm { font-size: 12px; font-weight: 700; color: #d0c0f0; margin: 5px 0 3px; }
  .ds { font-size: 10px; color: #8878a8; min-height: 26px; }
`;

const BuyBtn = styled.button`
  background: ${p => p.can ? '#3a2080' : '#1a1030'};
  color: ${p => p.can ? T.text : '#605080'};
  border: none; border-radius: 8px; padding: 5px 14px;
  font-size: 11px; cursor: ${p => p.can ? 'pointer' : 'not-allowed'};
  margin-top: 6px;
  &:hover { filter: ${p => p.can ? 'brightness(1.25)' : 'none'}; }
`;

export default function ShrinePage() {
  const data = useMemo(() => B().data(), []);
  const [, tick] = useState(0);
  const shards = B().shards();
  const meta = B().meta();

  const buy = id => { if (B().buy(id)) tick(t => t + 1); };

  return (
    <Page style={{ paddingTop: 56 }}>
      <Wrap>
        <Card style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 36 }}>🔮</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: T.shard }}>영혼의 제단</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: T.gold, margin: '6px 0' }}>{shards} 조각</div>
          <div style={{ fontSize: 11, color: T.dim }}>
            런이 끝나면 승패와 무관하게 조각을 얻습니다 (층수×2, 승리 +30, 보스 러시 승리 +20 추가).<br />
            여기서 구매한 업그레이드는 모든 런에 영구 적용됩니다.
          </div>
        </Card>
        <Card>
          <SectionTitle>영구 업그레이드</SectionTitle>
          <Row center>
            {data.META_UPGRADES.map(u => {
              const lvl = meta[u.id] || 0;
              const maxed = lvl >= u.max;
              const cost = maxed ? null : u.cost(lvl);
              return (
                <UpCard key={u.id} maxed={maxed}>
                  <div className="ico">{u.i}</div>
                  <div className="nm">
                    {u.n} {u.max > 1 ? <span style={{ color: '#8878b8' }}>{lvl}/{u.max}</span> : (lvl ? '✓' : '')}
                  </div>
                  <div className="ds">{u.d}</div>
                  {maxed
                    ? <div style={{ fontSize: 11, color: T.gold, marginTop: 6 }}>MAX</div>
                    : <BuyBtn can={shards >= cost} onClick={() => buy(u.id)}>🔮 {cost}</BuyBtn>}
                </UpCard>
              );
            })}
          </Row>
        </Card>
      </Wrap>
    </Page>
  );
}
