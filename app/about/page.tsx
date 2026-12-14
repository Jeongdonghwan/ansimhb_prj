import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, AREA, UPDATED, shareMeta } from '../../lib/site';
import { Actions, Phone, JsonLd, SectionHead } from '../../components/Common';

const TITLE = `서울·경기 대리운전·장거리대리운전·전국 자동차탁송 | ${BRAND}`;
const DESC = `${BRAND}은 서울·경기 대리운전·장거리대리운전과 전국 자동차탁송·차량탁송을 ${CONTACT.phone} 한 번호로 받습니다. 24시간, 카드 결제 가능`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('about', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
            <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
            <h1>{BRAND} 소개</h1>
            <p className="hero-lead">{BRAND}은 {AREA} 대리운전과 전국 자동차 탁송을 한 번호로 받습니다.</p>
            <Actions second={{ href: '#facts', label: '운영 정보' }} />
          </div>
          <Phone />
        </div>
      </section>
      <section className="sec" id="facts">
        <div className="wrap">
          <SectionHead no="01" title="운영 정보" />
          <div className="answer" data-reveal style={{ marginTop: 0 }}>
            <dl>
              <div><dt>상호</dt><dd>{BRAND}</dd></div>
              <div><dt>전화</dt><dd>{CONTACT.phone}</dd></div>
              <div><dt>운영</dt><dd>{CONTACT.hours}</dd></div>
              <div><dt>결제</dt><dd>{CONTACT.pay}</dd></div>
            </dl>
          </div>
          <SectionHead no="02" title="하는 일" />
          <ol className="num-list" data-reveal>
            <li><Link href="/service/대리운전/" prefetch={false}>대리운전</Link> — {AREA} 어디서나 24시간</li>
            <li><Link href="/service/장거리대리운전/" prefetch={false}>장거리 대리운전</Link> — {AREA}에서 다른 시·도까지</li>
            <li><Link href="/service/탁송/" prefetch={false}>자동차 탁송</Link> — 손님 없이 차만, 전국으로</li>
            <li><Link href="/service/중고차탁송/" prefetch={false}>중고차</Link>·<Link href="/service/정비소탁송/" prefetch={false}>정비소</Link>·<Link href="/service/신차탁송/" prefetch={false}>신차</Link> 탁송</li>
          </ol>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </div>
      </section>
    </main>
  );
}
