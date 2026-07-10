import { useMemo, useState } from 'react';
import styled from '@emotion/styled';
import { T } from '../theme';
import { Page, Wrap, Card, SectionTitle } from '../components/ui';

const B = () => window.SpireBridge;

const Term = styled.div`
  padding: 10px 4px;
  border-bottom: 1px solid rgba(52, 22, 96, .5);
  &:last-of-type { border-bottom: none; }
  .hd { font-size: 14px; font-weight: 700; }
  .df { font-size: 12px; color: #b8a8d8; margin-top: 3px; line-height: 1.55; }
  .ap { font-size: 11px; color: #8070b0; margin-top: 4px; padding-left: 10px; border-left: 2px solid rgba(150,90,255,.3); line-height: 1.5; }
`;

const Search = styled.input`
  width: 100%;
  background: rgba(10,5,25,.8);
  border: 1px solid ${T.panelBorder};
  border-radius: 10px;
  color: ${T.text};
  padding: 10px 14px;
  font-size: 13px;
  margin-bottom: 12px;
  outline: none;
  &:focus { border-color: ${T.panelHover}; }
  &::placeholder { color: ${T.dim}; }
`;

export default function GlossaryPage() {
  const data = useMemo(() => B().data(), []);
  const [q, setQ] = useState('');

  const terms = Object.entries(data.KEYWORDS)
    .filter(([k, v]) => !q || k.includes(q) || v.d.includes(q) || (v.a || '').includes(q));

  return (
    <Page style={{ paddingTop: 56 }}>
      <Wrap>
        <Card>
          <SectionTitle>📚 용어 사전</SectionTitle>
          <Search placeholder="용어 검색 (예: 취약, 콤보, 소멸...)" value={q} onChange={e => setQ(e.target.value)} />
          {terms.map(([k, v]) => (
            <Term key={k}>
              <div className="hd" style={{ color: v.c }}>{k}</div>
              <div className="df">{v.d}</div>
              {v.a && <div className="ap">⚙ {v.a}</div>}
            </Term>
          ))}
          {!terms.length && <div style={{ fontSize: 12, color: T.dim, textAlign: 'center', padding: 16 }}>검색 결과가 없습니다</div>}
        </Card>
        <div style={{ fontSize: 10.5, color: T.dim, textAlign: 'center' }}>
          게임 중에는 카드/유물을 <b>길게 누르거나 우클릭</b>하면 해당 용어 설명이 함께 표시됩니다
        </div>
      </Wrap>
    </Page>
  );
}
