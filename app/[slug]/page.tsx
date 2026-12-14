import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, PLACES, getPage, pagePath, pageEncodedPath, areaPath, areaEncodedPath, hubOf, related, rotate } from '../../lib/data';
import { ray, SVC, svcPath } from '../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Tx, Actions, Phone, IconArrow, JsonLd } from '../../components/Common';

export const dynamicParams = false;
export function generateStaticParams() {
  return OPEN_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = pageEncodedPath(p);
  return { title: r.title, description: r.description, alternates: { canonical: url }, ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }) };
}

const halves = (t: string) => { const ss = t.split(/(?<=[.?!])\s+/); if (ss.length < 4) return [t]; const m = Math.ceil(ss.length / 2); return [ss.slice(0, m).join(' '), ss.slice(m).join(' ')]; };

// 대리운전·탁송 비교 — 줄 순서는 주소 해시로 돌린다(전 페이지에 같은 표가 같은 순서로 실리지 않게)
const VS: [string, string, string][] = [
  ['손님이 함께 타나', '함께 탑니다', '타지 않습니다(차만 이동)'],
  ['주로 쓰는 때', '술자리 뒤 귀가, 진료 뒤 이동', '이사·정비·차 거래·출고'],
  ['미리 정할 것', '출발 위치·도착지·경유지', '출발지·도착지·날짜·받는 분 연락처'],
  ['차를 넘기는 순서', '기사 도착 → 차 번호 확인 → 출발', '넘겨받을 때 상태 확인 → 도착지에서 받는 분 확인'],
  ['운영·결제', '24시간 · 카드 결제', '전국 가능 · 카드 결제'],
];
const PRICE: [string, string][] = [
  ['거리', '출발지에서 도착지까지 실제로 달리는 거리. 시·도를 넘으면 통행료도 정리합니다.'],
  ['시간대', '늦은 밤이나 이동이 몰리는 시간에는 달라질 수 있습니다.'],
  ['경유·대기', '중간에 들르는 곳이 있거나 출발지에서 오래 기다리면 더해집니다.'],
  ['차·조건', '수동 변속기, 대형 차, 정해진 도착 시각 같은 조건은 처음 통화 때 말씀해 주세요.'],
];

export default function KeywordPage({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const P = PLACES[p.place];
  const rel = related(p);
  const hub = hubOf(p.place);
  const path = pageEncodedPath(p);
  const groups = [
    { h: p.unit === 'D' ? `${P.name} 출발 다른 안내` : `${P.name} 다른 안내`, items: rel.samePlace.slice(0, 5) },
    { h: p.unit === 'D' ? `${p.dest}까지 다른 출발지` : '이웃 지역', items: rel.near.slice(0, 5) },
    { h: '넓은 지역에서 보기', items: rel.ups.slice(0, 4) },
    { h: '장거리 경로', items: rel.routes.slice(0, 4) },
  ].filter((g) => g.items.length);
  const relList = groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: pageEncodedPath(x) }));
  const vs = rotate(VS, p.slug, 'vs').slice(0, 4);
  const phone = r.tak
    ? { from: P.name, fromSub: '차 넘겨받는 곳', to: p.dest || '받는 곳', toSub: '도착 · 받는 분 확인', tags: [r.svc.name.replace('자동차 ', ''), '전국', '카드 결제'] }
    : { from: P.name, fromSub: P.kind === '역' ? '역 출구에서 출발' : '지금 계신 곳', to: p.dest || '집 · 목적지', toSub: '도착 후 결제', tags: [r.svc.name, '24시간', '카드 결제'] };

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([
          { name: '홈', path: '/' },
          { name: '지역', path: '/area/' },
          { name: `${PLACES[hub].name} 대리운전·탁송`, path: areaEncodedPath(hub) },
          { name: p.kw, path },
        ]),
        webPageJsonLd({ name: r.title, description: r.description, path }),
        serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path, area: P.admin }),
        faqJsonLd(r.faq),
        itemListJsonLd(relList.length ? relList : [{ name: `${PLACES[hub].name} 지역 안내`, path: areaEncodedPath(hub) }]),
      ]} />

      <section className="hero ray-hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로">
              <Link href="/" prefetch={false}>홈</Link><span>/</span><Link href={svcPath(p.service)} prefetch={false}>{r.svc.name}</Link><span>/</span><Link href={areaPath(hub)} prefetch={false}>{PLACES[hub].name}</Link>
            </nav>
            <p className="hero-cat">{r.cat}</p>
            <h1><span>{p.kw}</span>{r.h1sub && <>{' '}<span className="hero-sub">{r.h1sub}</span></>}</h1>
            <p className="hero-lead">{r.lead}</p>
            <Actions second={{ href: '#faq', label: '자주 묻는 질문' }} />
          </div>
          <Phone {...phone} />
        </div>
      </section>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{p.kw} 핵심 요약</h2>
          <p><Tx t={r.summary} /></p>
          <dl>{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {r.sections.map((x) => (
            <section key={x.h} className="num" data-reveal>
              <h2>{x.h}</h2>
              {halves(x.p).map((t, k) => <p key={k}><Tx t={t} /></p>)}
            </section>
          ))}
          <section data-reveal>
            <h2>대리운전과 탁송, 무엇이 맞을까</h2>
            <div className="scroll-x"><table className="cx-table">
              <thead><tr><th>구분</th><th>대리운전</th><th>탁송</th></tr></thead>
              <tbody>{vs.map(([k, a, b]) => <tr key={k}><th scope="row">{k}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table></div>
          </section>
          <section data-reveal>
            <h2>요금이 달라지는 네 가지</h2>
            <div className="scroll-x"><table className="cx-table">
              <thead><tr><th>기준</th><th>어떻게 달라지나</th></tr></thead>
              <tbody>{PRICE.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
            </table></div>
            <p>금액은 출발지와 도착지를 들은 뒤 통화로 안내합니다. 자세한 기준은 <Link href="/guide/" prefetch={false}>요금 기준</Link>에 정리했습니다.</p>
          </section>
        </article>

        <section className="ray-faq" id="faq">
          <h2>{p.kw} 자주 묻는 질문</h2>
          <div className="faq">
            {r.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}
          </div>
        </section>

        <section className="ray-rel">
          <h2>{p.kw} 관련 안내</h2>
          <div className="related">
            {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={pagePath(x)} prefetch={false}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
            <div><h3>함께 보기</h3><ul>
              <li><Link href={svcPath(p.service)} prefetch={false}>{SVC[p.service]?.name || r.svc.name} 안내<IconArrow /></Link></li>
              <li><Link href="/guide/" prefetch={false}>요금 기준<IconArrow /></Link></li>
              <li><Link href={areaPath(hub)} prefetch={false}>{PLACES[hub].name} 지역 안내 전체<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{P.name}에서 {r.tak ? '탁송 맡기기' : '대리운전 부르기'}</h2>
          <p>{r.tak ? '출발지와 도착지, 날짜를 알려 주시면 일정을 잡습니다. 탁송은 전국으로 보낼 수 있고 카드로 결제합니다.' : '지금 위치와 도착지를 알려 주시면 기사를 배정합니다. 24시간 받고, 요금은 카드로 결제할 수 있습니다.'}</p>
          <Actions second={{ href: '/guide/', label: '요금 기준 보기' }} />
        </div>
      </section>
    </main>
  );
}
