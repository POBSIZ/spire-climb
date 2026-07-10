import { useMemo } from 'react';
import { T } from '../theme';
import { Page, Wrap, Card, SectionTitle, Row } from '../components/ui';

const B = () => window.SpireBridge;

function Stat({ label, value, color }) {
  return (
    <div style={{ textAlign: 'center', flex: 1, minWidth: 90 }}>
      <div style={{ fontSize: 22, fontWeight: 800, color: color || T.text }}>{value}</div>
      <div style={{ fontSize: 10, color: T.dim, marginTop: 2 }}>{label}</div>
    </div>
  );
}

export default function StatsPage() {
  const store = useMemo(() => B().store(), []);
  const data = useMemo(() => B().data(), []);
  const wr = store.runs ? Math.round((store.wins || 0) / store.runs * 100) : 0;

  return (
    <Page style={{ paddingTop: 56 }}>
      <Wrap>
        <Card>
          <SectionTitle>📊 전적</SectionTitle>
          {store.runs
            ? (
              <Row>
                <Stat label="총 런" value={store.runs} />
                <Stat label="승리" value={store.wins || 0} color={T.green} />
                <Stat label="승률" value={`${wr}%`} color={T.purple} />
                <Stat label="최고 점수" value={store.bestScore || 0} color={T.gold} />
                <Stat label="최고 층" value={`${store.bestFloor || 0}층`} />
              </Row>
            )
            : <div style={{ fontSize: 12, color: T.dim, textAlign: 'center', padding: 20 }}>아직 기록이 없습니다 — 첫 등반을 시작해 보세요!</div>}
        </Card>
        <Card>
          <SectionTitle>캐릭터별 승리</SectionTitle>
          <Row center>
            {Object.entries(data.CHARS).map(([id, ch]) => (
              <div key={id} style={{ textAlign: 'center', flex: 1, minWidth: 100, padding: 10 }}>
                <div style={{ fontSize: 32 }}>{ch.icon}</div>
                <div style={{ fontSize: 12, color: T.purple, fontWeight: 700 }}>{ch.name}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: (store.chars?.[id] || 0) > 0 ? T.gold : T.dim }}>
                  {store.chars?.[id] || 0}승
                </div>
                <div style={{ fontSize: 10, color: T.dim }}>
                  승천 {B().maxAscFor(id)} 해금
                </div>
              </div>
            ))}
          </Row>
        </Card>
      </Wrap>
    </Page>
  );
}
