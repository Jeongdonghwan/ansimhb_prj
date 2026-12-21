import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getQnas, getQna, qnaPath, qnaEncodedPath } from '../../../lib/qna';
import { SVC, svcPath } from '../../../lib/compose';
import { breadcrumbJsonLd } from '../../../lib/jsonld';
import { BRAND, SITE_URL, UPDATED, shareMeta } from '../../../lib/site';
import { Tx, Actions, Phone, IconArrow, JsonLd } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => getQnas().map((x) => ({ slug: x.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const x = getQna(params.slug);
  if (!x) return {};
  const title = x.title ? (`${x.title} | ${BRAND}`.length <= 40 ? `${x.title} | ${BRAND}` : x.title) : `${x.q} | ${BRAND}`;
  const description = x.description || x.a.split(/(?<=[.?!])\s+/).slice(0, 2).join(' ').slice(0, 80);
  const url = qnaEncodedPath(x);
  return { title, description, alternates: { canonical: url }, ...shareMeta('qna', `${BRAND} 자주 묻는 질문`, { title, description, url }) };
}

export default function QnaPage({ params }: { params: { slug: string } }) {
  const x = getQna(params.slug);
  if (!x) notFound();
  const path = qnaEncodedPath(x);
  const mod = x.date || UPDATED;
  const more = getQnas().filter((y) => y.svc === x.svc && y.slug !== x.slug).slice(0, 4);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: '/qna/' }, { name: x.q, path }]),
        { '@context': 'https://schema.org', '@type': 'QAPage', mainEntity: { '@type': 'Question', name: x.q, text: x.q, answerCount: 1, dateCreated: mod,
          acceptedAnswer: { '@type': 'Answer', text: x.a, url: `${SITE_URL}${path}`, dateCreated: mod, author: { '@type': 'Organization', name: BRAND } } } },
      ]} />
      <section className="hero ray-hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/qna/" prefetch={false}>자주 묻는 질문</Link></nav>
            <p className="hero-cat">{SVC[x.svc].name} · 질문</p>
            <h1>{x.q}</h1>
            <p className="hero-lead"><Tx t={x.a} /></p>
            <Actions second={{ href: '#more', label: '다른 질문' }} />
          </div>
          <Phone />
        </div>
      </section>
      {x.sections && x.sections.length > 0 && (
        <div className="wrap ray">
          <article className="ray-article">
            {x.sections.map((sec) => <section key={sec.h} className="num" data-reveal><h2>{sec.h}</h2>{sec.ps.map((t, k) => <p key={k}><Tx t={t} /></p>)}</section>)}
          </article>
        </div>
      )}
      <section className="sec" id="more">
        <div className="wrap">
          <h2>{SVC[x.svc].name} 다른 질문</h2>
          <div className="faq">{more.map((y) => <details key={y.slug} data-reveal><summary>{y.q}<i /></summary><p><Tx t={y.a} /> <Link href={qnaPath(y)} prefetch={false}>따로 보기</Link></p></details>)}</div>
          <p style={{ marginTop: 18 }}><Link href={svcPath(x.svc)} prefetch={false}>{SVC[x.svc].name} 안내<IconArrow /></Link> · <Link href="/guide/" prefetch={false}>요금 기준<IconArrow /></Link></p>
          <p className="x-updated">최종 수정 <time dateTime={mod}>{mod}</time></p>
        </div>
      </section>
    </main>
  );
}
