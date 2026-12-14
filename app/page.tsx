import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_PAGES, PLACES, openHubs, areaPath, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER, svcPath, COMMON_FAQ } from '../lib/compose';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { BRAND, CONTACT, SITE_NAME, tel, shareMeta } from '../lib/site';
import { Tx, Actions, Phone, IconArrow, JsonLd, SectionHead } from '../components/Common';

const DESC = `서울·경기·평택·수원·용인·파주·안산 대리운전·탁송·자동차탁송·차량탁송·로드탁송. 24시간 운영, 카드 결제 가능, 탁송은 전국. ${BRAND}`;
export const metadata: Metadata = {
  title: SITE_NAME, description: DESC,
  keywords: ['대리운전', '탁송', '자동차탁송', '차량탁송', '로드탁송', '서울', '경기', '평택', '수원', '용인', '파주', '안산'].join(', '),
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} 서울·경기 대리운전·탁송`, { title: SITE_NAME, description: DESC, url: '/' }),
};

const STEPS = [
  ['전화', `${CONTACT.phone}로 전화해 지금 위치와 도착지, 차종을 알려 주세요.`],
  ['배정', '가까운 기사를 배정합니다. 탁송은 날짜와 받는 분 연락처까지 함께 정합니다.'],
  ['출발', '기사가 도착하면 차 번호와 도착지를 서로 확인하고 출발합니다.'],
  ['도착·결제', '원하시는 자리에 차를 세우고 열쇠를 돌려드립니다. 요금은 카드로 결제할 수 있습니다.'],
];

export default function Home() {
  const top = [...OPEN_PAGES].filter((p) => p.unit === 'A').sort((a, b) => b.prio - a.prio || a.no - b.no).slice(0, 30);
  const hubs = openHubs().filter((k) => ['시', '시군', '구'].includes(PLACES[k].kind) && PLACES[k].parent && PLACES[PLACES[k].parent].kind === '도');
  const seoul = hubs.filter((k) => PLACES[k].sido === '서울');
  const gg = hubs.filter((k) => PLACES[k].sido === '경기');
  const faq = COMMON_FAQ.map((f) => ({ q: f.q('서울·경기', '대리운전'), a: f.a }));
  const svcs = SVC_ORDER.filter((k) => OPEN_PAGES.some((p) => p.service === k));

  return (
    <main>
      <JsonLd data={[itemListJsonLd(top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))), faqJsonLd(faq)]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="hero-cat">{BRAND} · 서울 · 경기</p>
            <h1>서울·경기 대리운전·탁송</h1>
            <a className="hero-call" href={tel}><span>{CONTACT.phone}</span></a>
            <p className="hero-note">{CONTACT.hours} / {CONTACT.pay} / 탁송 전국</p>
            <Actions second={{ href: '#guide', label: '이용 안내' }} />
          </div>
          <Phone />
        </div>
      </section>

      <section className="sec" id="guide">
        <div className="wrap">
          <SectionHead no="01" title="대리운전과 탁송, 같은 번호로" sub="손님이 함께 가면 대리운전, 차만 보내면 탁송입니다." />
          <div className="split" data-reveal>
            <div>
              <h3>대리운전</h3>
              <p>{SVC['대리'].one}입니다. 서울·경기 어디서나 24시간 받고, 다른 시·도로 가는 장거리 대리운전도 됩니다.</p>
              <ol className="num-list">{['대리', '장거리', '법인', '낮', '여성'].filter((k) => svcs.includes(k)).map((k) => <li key={k}><Link href={svcPath(k)} prefetch={false}>{SVC[k].name}</Link></li>)}</ol>
            </div>
            <div>
              <h3>탁송</h3>
              <p>{SVC['탁송'].one}입니다. 서울·경기에서 전국으로 보낼 수 있습니다.</p>
              <ol className="num-list">{['탁송', '장거리탁송', '중고차', '정비소', '신차'].filter((k) => svcs.includes(k)).map((k) => <li key={k}><Link href={svcPath(k)} prefetch={false}>{SVC[k].name}</Link></li>)}</ol>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="02" title="부르는 순서" sub="전화 한 통으로 배정부터 결제까지 이어집니다." />
          <ol className="num-list" data-reveal>{STEPS.map(([h, t]) => <li key={h}><b>{h}</b> — <Tx t={t} /></li>)}</ol>
          <p style={{ marginTop: 18 }}><Link href="/guide/" prefetch={false}>요금이 정해지는 기준 보기<IconArrow /></Link></p>
        </div>
      </section>

      <section className="sec sec-ink">
        <div className="wrap">
          <SectionHead no="03" title="지역별 안내" sub="서울 25개 구와 경기 시·군. 지역을 고르면 동네·전철역·장거리 경로별 안내로 이어집니다." />
          <div className="chips-grid" data-reveal>{seoul.map((k) => <Link key={k} href={areaPath(k)} prefetch={false}>{PLACES[k].full || PLACES[k].name}<small>서울</small></Link>)}</div>
          <div className="chips-grid" data-reveal style={{ marginTop: 24 }}>{gg.map((k) => <Link key={k} href={areaPath(k)} prefetch={false}>{PLACES[k].full || PLACES[k].name}<small>경기</small></Link>)}</div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="04" title="많이 찾는 안내" />
          <div className="chips-grid" data-reveal>{top.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</div>
        </div>
      </section>

      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="05" title="자주 묻는 질문" />
          <div className="faq">{faq.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}</div>
          <p style={{ marginTop: 18 }}><Link href="/qna/" prefetch={false}>질문 전체 보기<IconArrow /></Link></p>
        </div>
      </section>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>지금 계신 곳에서 바로 부르기</h2>
          <p>{CONTACT.phone} · {CONTACT.hours} · {CONTACT.pay}. 탁송은 전국으로 보냅니다.</p>
          <Actions second={{ href: '/guide/', label: '요금 기준 보기' }} />
        </div>
      </section>
    </main>
  );
}
