import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd, faqJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, UPDATED, shareMeta } from '../../lib/site';
import { Tx, Actions, Phone, IconArrow, JsonLd, SectionHead } from '../../components/Common';

const TITLE = `서울·경기 대리운전비용·대리운전요금·탁송비용 정하는 기준 | ${BRAND}`;
const DESC = `서울·경기 대리운전비용·대리운전요금·탁송비용·차량탁송비용은 거리·시간대·경유와 대기·차종으로 정해집니다. 카드 결제 가능. ${BRAND}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/guide/' },
  ...shareMeta('guide', `${BRAND} 요금 기준`, { title: TITLE, description: DESC, url: '/guide/' }),
};

// 금액 숫자는 쓰지 않는다(사용자 결정 2026-12-05) — 기준과 순서만
const ROWS: [string, string, string][] = [
  ['거리', '출발지에서 도착지까지 실제로 달리는 거리', '시·도를 넘는 장거리는 통행료와 연료를 누가 낼지도 함께 정합니다.'],
  ['시간대', '부르는 시각', '늦은 밤이나 이동이 몰리는 시간에는 달라질 수 있습니다.'],
  ['경유·대기', '중간에 들르는 곳, 출발지에서 기다리는 시간', '경유지는 처음 통화 때 말씀해 주셔야 도착 뒤에 금액이 달라지지 않습니다.'],
  ['차·조건', '수동 변속기, 대형 차, 정해진 도착 시각', '탁송은 날짜와 받는 분 조건도 함께 봅니다.'],
];
const FAQ = [
  { q: '요금은 언제 알 수 있나요?', a: `요금은 출발지와 도착지를 들은 뒤 통화로 바로 안내합니다. ${CONTACT.phone}로 전화해 위치를 동 이름이나 건물 이름까지 알려 주시면 됩니다.` },
  { q: '요금은 카드로 낼 수 있나요?', a: '안심대리운전 요금은 카드로 결제할 수 있습니다. 대리운전은 도착한 뒤 기사에게, 탁송은 일정을 잡을 때 결제 방법을 함께 정합니다.' },
  { q: '중간에 들르면 요금이 달라지나요?', a: '중간에 들르는 곳이 생기면 경유가 되어 요금이 달라질 수 있습니다. 경유지는 처음 전화할 때 함께 말씀해 주세요.' },
];

export default function Guide() {
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '요금 기준', path: '/guide/' }]), faqJsonLd(FAQ)]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>요금 기준</span></nav>
            <h1>대리운전·탁송 요금 기준</h1>
            <p className="hero-lead">요금은 거리와 시간대, 경유와 대기, 차와 조건 네 가지로 정해집니다. 출발지와 도착지를 알려 주시면 통화로 금액을 안내하고, 결제는 카드로 하실 수 있습니다.</p>
            <Actions second={{ href: '#rows', label: '기준 보기' }} />
          </div>
          <Phone from="출발지" fromSub="동 · 건물 이름" to="도착지" toSub="통화로 요금 안내" tags={['거리', '시간대', '카드 결제']} />
        </div>
      </section>
      <section className="sec" id="rows">
        <div className="wrap">
          <SectionHead no="01" title="요금이 달라지는 네 가지" />
          <div className="scroll-x" data-reveal><table className="cx-table">
            <thead><tr><th>기준</th><th>무엇을 보나</th><th>알아 둘 것</th></tr></thead>
            <tbody>{ROWS.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table></div>
        </div>
      </section>
      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="02" title="요금 문의할 때 알려 주실 것" />
          <ol className="num-list" data-reveal>
            <li>출발 위치 — 건물·가게 이름이나 역 출구 번호</li>
            <li>도착지 — 아파트 이름과 동 번호까지</li>
            <li>경유지와 일행 — 중간에 내려 드릴 곳</li>
            <li>차종과 조건 — 수동 변속기, 대형 차, 정해진 도착 시각</li>
            <li>탁송이라면 날짜와 받는 분 연락처</li>
          </ol>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <SectionHead no="03" title="요금 자주 묻는 질문" />
          <div className="faq">{FAQ.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}</div>
          <p style={{ marginTop: 18 }}><Link href="/service/대리운전/" prefetch={false}>대리운전 안내<IconArrow /></Link> · <Link href="/service/탁송/" prefetch={false}>탁송 안내<IconArrow /></Link></p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
