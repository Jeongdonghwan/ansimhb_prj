import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PLACES, Page, openHubs, hubKey, hubPages, areaPath, areaEncodedPath, pagePath, pageEncodedPath } from '../../../lib/data';
import { placeLines } from '../../../lib/compose';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, CONTACT, UPDATED, shareMeta, longest } from '../../../lib/site';
import { Actions, Phone, IconArrow, JsonLd, SectionHead } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => openHubs().map((k) => ({ name: PLACES[k].name }));

export function generateMetadata({ params }: { params: { name: string } }): Metadata {
  const k = hubKey(params.name);
  if (!k) return {};
  const P = PLACES[k];
  const ws = ['대리운전', '탁송', '자동차탁송', '장거리대리운전', '차량탁송', '로드탁송'];
  const title = longest(40, ws.map((_, i) => `${P.name} ${ws.slice(0, i + 1).join('·')} | ${BRAND}`).slice(1));
  const description = longest(80, [5, 4, 3].flatMap((n) => [`${P.admin} ${ws.slice(0, n).join('·')}. 동네·전철역별 24시간, 카드 결제 가능. ${CONTACT.phone} ${BRAND}`, `${P.admin} ${ws.slice(0, n).join('·')}. 24시간, 카드 결제 가능. ${CONTACT.phone} ${BRAND}`]));
  const url = areaEncodedPath(k);
  return { title, description, alternates: { canonical: url }, ...shareMeta(`area-${P.name}`, `${P.name} 대리운전·탁송 - ${BRAND}`, { title, description, url }) };
}

const n = (x: number) => x.toLocaleString('ko-KR');

// 지역 허브 — 아래 열린 페이지 전부로 링크(로봇이 메인 → 지역 → 허브 → 페이지 3클릭 안에 닿게)
export default function AreaHub({ params }: { params: { name: string } }) {
  const k = hubKey(params.name);
  if (!k) notFound();
  const P = PLACES[k];
  const pages = hubPages(k);
  const hubs = new Set(openHubs());
  const subHubs = P.children.filter((c) => hubs.has(c));
  const own = pages.filter((p) => p.place === k && p.unit !== 'D');
  const routes = pages.filter((p) => p.unit === 'D');
  const groups = new Map<string, Page[]>();
  for (const p of pages) if (p.place !== k) (groups.get(p.place) || groups.set(p.place, []).get(p.place)!).push(p);
  const dongs = [...groups.entries()].filter(([x]) => PLACES[x].kind === '동');
  const stations = [...groups.entries()].filter(([x]) => PLACES[x].kind === '역');
  const url = areaEncodedPath(k);
  const facts = placeLines(P, own[0] || pages[0]);
  if (!pages.length && !subHubs.length) notFound();

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '지역', path: '/area/' }, { name: `${P.name} 대리운전·탁송`, path: url }]),
        itemListJsonLd([...own, ...routes].slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))
          .concat(subHubs.map((c) => ({ name: `${PLACES[c].name} 대리운전·탁송`, path: areaEncodedPath(c) }))).slice(0, 60)),
      ]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/area/" prefetch={false}>지역</Link><span>/</span><span>{P.name}</span></nav>
            <p className="hero-cat">{P.admin}</p>
            <h1>{P.name} 대리운전·탁송 지역 안내</h1>
            <p className="hero-lead">{facts[0]} {facts[1] || ''}</p>
            <Actions second={{ href: '#list', label: '페이지 목록' }} />
          </div>
          <Phone from={P.name} fromSub="출발" to="집 · 목적지 · 전국" toSub="도착" />
        </div>
      </section>

      <div id="list">
        {subHubs.length > 0 && <section className="sec">
          <div className="wrap">
            <SectionHead no="01" title={`${P.name} 안의 지역`} />
            <div className="chips-grid" data-reveal>{subHubs.map((c) => <Link key={c} href={areaPath(c)} prefetch={false}>{PLACES[c].name}<small>{n(hubPages(c).length)}쪽</small></Link>)}</div>
          </div>
        </section>}

        {own.length > 0 && <section className="sec sec-mist">
          <div className="wrap">
            <SectionHead no="02" title={`${P.name} 서비스별 안내`} sub={facts.slice(2, 4).join(' ')} />
            <div className="chips-grid" data-reveal>{own.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</div>
          </div>
        </section>}

        {dongs.length > 0 && <section className="sec">
          <div className="wrap">
            <SectionHead no="03" title={`${P.name} 동네별`} sub="세대 수는 2026년 9월 행정안전부 주민등록 기준" />
            <div className="scroll-x"><table className="cx-table">
              <thead><tr><th>동네</th><th>세대</th><th>안내</th></tr></thead>
              <tbody>{dongs.map(([x, ps]) => <tr key={x}><th scope="row">{PLACES[x].name}</th><td>{n(PLACES[x].hh?.total || 0)}</td><td>{ps.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false} style={{ marginRight: 12 }}>{p.word}</Link>)}</td></tr>)}</tbody>
            </table></div>
          </div>
        </section>}

        {stations.length > 0 && <section className="sec sec-mist">
          <div className="wrap">
            <SectionHead no="04" title={`${P.name} 전철역별`} sub="역 출구 번호로 위치를 알려 주시면 기사가 찾기 쉽습니다" />
            <div className="chips-grid" data-reveal>{stations.flatMap(([x, ps]) => ps.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}<small>{(PLACES[x].lines || []).join('·')}</small></Link>))}</div>
          </div>
        </section>}

        {routes.length > 0 && <section className="sec sec-ink">
          <div className="wrap">
            <SectionHead no="05" title={`${P.name} 출발 장거리 경로`} sub="도착 도시별 장거리 대리운전·탁송. 거리는 행정동 경계 중심점 사이 직선거리" />
            <div className="chips-grid" data-reveal>{routes.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</div>
          </div>
        </section>}
      </div>

      <div className="wrap">
        <p className="x-updated">세대·행정동: 행정안전부 주민등록 인구 및 세대 현황(2026.9) · 전철역: 위키백과 수도권 전철역 목록 · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        <p><Link href="/service/대리운전/" prefetch={false}>대리운전 안내<IconArrow /></Link> · <Link href="/service/탁송/" prefetch={false}>탁송 안내<IconArrow /></Link></p>
      </div>
    </main>
  );
}
