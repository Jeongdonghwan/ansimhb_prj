import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, pagePath, pageEncodedPath } from '../../../lib/data';
import { PARA } from '../../../lib/para';
import { j } from '../../../lib/ko';
import { SVC, SVC_ORDER, SVC_SLUG, svcBySlug, svcPath, isTak } from '../../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd } from '../../../lib/jsonld';
import { BRAND, CONTACT, UPDATED, shareMeta, longest } from '../../../lib/site';
import { Tx, Actions, Phone, IconArrow, JsonLd, SectionHead } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => SVC_ORDER.filter((k) => OPEN_PAGES.some((p) => p.service === k)).map((k) => ({ svc: SVC_SLUG[k] }));

const AREA_N = '서울·경기';
export function generateMetadata({ params }: { params: { svc: string } }): Metadata {
  const k = svcBySlug(params.svc);
  if (!k) return {};
  const s = SVC[k];
  const rg = ['서울', '경기', '평택', '수원', '용인', '파주'];
  const title = longest(40, rg.map((_, i) => `${rg.slice(0, i + 2).join('·')} ${s.name} | ${BRAND}`).slice(0, 5));
  const description = longest(80, [`서울·경기 ${s.name} — ${s.one}. ${CONTACT.hours}, ${CONTACT.pay}. ${CONTACT.phone} ${BRAND}`, `서울·경기 ${s.name} — ${s.one}. ${CONTACT.hours}, ${CONTACT.pay}. ${CONTACT.phone}`, `서울·경기 ${s.name} — ${s.one}. ${CONTACT.phone} ${BRAND}`, `서울·경기 ${s.name} — ${s.one}. ${CONTACT.phone}`]);
  const url = `/service/${encodeURIComponent(SVC_SLUG[k])}/`;
  return { title, description, alternates: { canonical: url }, ...shareMeta(`service-${SVC_SLUG[k]}`, `${s.name} - ${BRAND}`, { title, description, url }) };
}

export default function ServicePage({ params }: { params: { svc: string } }) {
  const k = svcBySlug(params.svc);
  if (!k) notFound();
  const s = SVC[k];
  const para = PARA[k];
  const tak = isTak(k);
  const pages = OPEN_PAGES.filter((p) => p.service === k).sort((a, b) => b.prio - a.prio || a.no - b.no);
  const top = pages.slice(0, 80);
  const url = `/service/${encodeURIComponent(SVC_SLUG[k])}/`;
  const faq = para.qa.map((f) => ({ q: f.q(AREA_N), a: f.a }));
  const others = SVC_ORDER.filter((x) => x !== k && OPEN_PAGES.some((p) => p.service === x));

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: s.name, path: url }]),
        serviceJsonLd({ name: s.name, type: s.name, description: s.one, path: url, area: '서울특별시·경기도' }),
        faqJsonLd(faq),
        itemListJsonLd(top.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>{s.name}</span></nav>
            <p className="hero-cat">{tak ? '탁송 · 전국' : '대리운전 · 서울·경기 24시간'}</p>
            <h1>{s.name}</h1>
            <p className="hero-lead">{j(s.name, '은')} {s.one}입니다. {tak ? '서울·경기에서 전국으로 보낼 수 있고, 카드로 결제합니다.' : '24시간 전화를 받고, 요금은 카드로 결제할 수 있습니다.'}</p>
            <Actions second={{ href: '#how', label: '이용 순서' }} />
          </div>
          <Phone from={tak ? '차 넘겨받는 곳' : '지금 계신 곳'} fromSub="출발" to={tak ? '받는 곳 · 전국' : '집 · 목적지'} toSub="도착" tags={[s.name, tak ? '전국' : '24시간', '카드 결제']} />
        </div>
      </section>

      <section className="sec" id="how">
        <div className="wrap doc">
          <SectionHead no="01" title={`${j(s.name, '은')} 이렇게 진행합니다`} />
          {para.what.map((t) => <p key={t} data-reveal><Tx t={t} /></p>)}
          <SectionHead no="02" title="부르기 전에 확인할 것" />
          {para.check.map((t) => <p key={t} data-reveal><Tx t={t} /></p>)}
          <SectionHead no="03" title="함께 알아 둘 것" />
          {para.pair.map((t) => <p key={t} data-reveal><Tx t={t} /></p>)}
        </div>
      </section>

      <section className="sec sec-mist">
        <div className="wrap">
          <SectionHead no="04" title={`${s.name} 자주 묻는 질문`} />
          <div className="faq">{faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}</div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="05" title={`지역별 ${s.name} 안내`} sub={`열린 안내 ${pages.length.toLocaleString('ko-KR')}쪽 가운데 검색이 많은 순`} />
          <div className="chips-grid" data-reveal>{top.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</div>
          <p style={{ marginTop: 18 }}><Link href="/area/" prefetch={false}>지역 전체에서 찾기<IconArrow /></Link></p>
        </div>
      </section>

      <section className="sec sec-ink">
        <div className="wrap">
          <SectionHead no="06" title="다른 서비스" />
          <div className="chips-grid">{others.map((x) => <Link key={x} href={svcPath(x)} prefetch={false}>{SVC[x].name}</Link>)}</div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
