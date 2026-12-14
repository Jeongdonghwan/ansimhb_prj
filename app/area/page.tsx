import type { Metadata } from 'next';
import Link from 'next/link';
import { PLACES, openHubs, hubPages, areaPath, areaEncodedPath } from '../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, shareMeta } from '../../lib/site';
import { Actions, Phone, JsonLd, SectionHead } from '../../components/Common';

const TITLE = `서울·경기·평택·수원·용인·파주 지역별 대리운전·탁송 | ${BRAND}`;
const DESC = `서울 25개 구와 평택·수원·용인·파주·안산·김포 등 경기 시·군 대리운전·탁송·자동차탁송. 24시간, 카드 결제 가능. ${BRAND}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/area/' },
  ...shareMeta('area', `${BRAND} 지역 안내`, { title: TITLE, description: DESC, url: '/area/' }),
};

const n = (x: number) => x.toLocaleString('ko-KR');

export default function AreaIndex() {
  const hubs = new Set(openHubs());
  const tops = ['서울', '경기'].filter((k) => hubs.has(k) || PLACES[k]);
  const under = (k: string): string[] => PLACES[k].children.filter((c) => hubs.has(c)).flatMap((c) => [c, ...under(c)]);
  const all = tops.flatMap((t) => under(t));
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '지역', path: '/area/' }]),
        itemListJsonLd(all.map((k) => ({ name: `${PLACES[k].name} 대리운전·탁송`, path: areaEncodedPath(k) }))),
      ]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>지역</span></nav>
            <h1>서울·경기 지역별 안내</h1>
            <p className="hero-lead">서울 전 지역과 경기 31개 시·군에서 대리운전을 받고, 탁송은 전국으로 보냅니다. 지역을 고르면 동네·전철역·장거리 경로별 안내가 나옵니다.</p>
            <Actions second={{ href: '#list', label: '지역 목록' }} />
          </div>
          <Phone from="서울·경기 어디서나" fromSub="출발" to="전국" toSub="탁송 도착" />
        </div>
      </section>
      <div id="list">
        {tops.map((t, i) => (
          <section key={t} className={`sec ${i ? 'sec-mist' : ''}`}>
            <div className="wrap">
              <SectionHead no={`0${i + 1}`} title={`${PLACES[t].name} 지역`} sub={`주민등록 ${n(PLACES[t].hh?.total || 0)}세대 · 행정동 ${PLACES[t].dongCount}곳 · 2026년 9월 행정안전부`} />
              {hubs.has(t) && <p><Link href={areaPath(t)} prefetch={false}>{PLACES[t].name} 출발 안내 전체</Link></p>}
              <div className="chips-grid" data-reveal>
                {under(t).map((k) => <Link key={k} href={areaPath(k)} prefetch={false}>{PLACES[k].kind === '구' && PLACES[PLACES[k].parent]?.kind === '시' ? `${PLACES[PLACES[k].parent].name} ${PLACES[k].name}` : PLACES[k].name}<small>{n(hubPages(k).length)}쪽</small></Link>)}
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
