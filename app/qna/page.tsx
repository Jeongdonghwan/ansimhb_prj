import type { Metadata } from 'next';
import Link from 'next/link';
import { PARA } from '../../lib/para';
import { SVC, SVC_ORDER, svcPath, COMMON_FAQ } from '../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd } from '../../lib/jsonld';
import { getQnas, qnaPath } from '../../lib/qna';
import { BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Tx, Actions, Phone, JsonLd, SectionHead } from '../../components/Common';

const TITLE = `서울·경기 대리운전·탁송·자동차탁송 자주 묻는 질문 | ${BRAND}`;
const DESC = `서울·경기 대리운전·장거리대리운전·자동차탁송·중고차탁송·신차탁송 부를 때 자주 묻는 질문과 답. 24시간, 카드 결제 가능. ${BRAND}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/qna/' },
  ...shareMeta('qna', `${BRAND} 자주 묻는 질문`, { title: TITLE, description: DESC, url: '/qna/' }),
};

const N = '서울·경기';
export default function Qna() {
  const common = COMMON_FAQ.map((f) => ({ q: f.q(N, '대리운전'), a: f.a }));
  const bySvc = SVC_ORDER.map((k) => ({ k, items: PARA[k].qa.map((f) => ({ q: f.q(N), a: f.a })) }));
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/qna/' }]), faqJsonLd([...common, ...bySvc.flatMap((x) => x.items)])]} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>자주 묻는 질문</span></nav>
            <h1>대리운전·탁송 자주 묻는 질문</h1>
            <p className="hero-lead">부르는 방법, 요금과 결제, 서비스별로 확인할 것을 모았습니다. 여기 없는 내용은 전화로 물어보시면 됩니다.</p>
            <Actions second={{ href: '#common', label: '질문 보기' }} />
          </div>
          <Phone />
        </div>
      </section>
      <section className="sec" id="common">
        <div className="wrap">
          <SectionHead no="01" title="공통 질문" />
          <div className="faq">{common.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}</div>
        </div>
      </section>
      {bySvc.map(({ k, items }, i) => (
        <section key={k} className={`sec ${i % 2 ? '' : 'sec-mist'}`}>
          <div className="wrap">
            <SectionHead no={String(i + 2).padStart(2, '0')} title={`${SVC[k].name} 질문`} />
            <div className="faq">{items.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}</div>
            <p style={{ marginTop: 14 }}><Link href={svcPath(k)} prefetch={false}>{SVC[k].name} 안내 보기</Link></p>
          </div>
        </section>
      ))}
      <section className="sec sec-ink"><div className="wrap"><h2>질문 따로 보기</h2><div className="chips-grid">{getQnas().map((x) => <Link key={x.slug} href={qnaPath(x)} prefetch={false}>{x.q}</Link>)}</div></div></section>
      <div className="wrap"><p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p></div>
    </main>
  );
}
