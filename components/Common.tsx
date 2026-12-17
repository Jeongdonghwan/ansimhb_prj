// 공통 UI — 이모지 없이 선 아이콘, 각진 버튼. 업체 사진이 없어 폰 화면은 사진 대신 '전화 연결 화면'(글자·선)으로 그린다.
import Link from 'next/link';
import { BRAND, CONTACT, AREA, UPDATED, tel } from '../lib/site';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconDown = () => <Svg d="M6 9l6 6 6-6" />;
export const IconMsg = () => <Svg d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />;

// 글 속 전화번호를 누르면 전화가 걸리게 한다
export const Tx = ({ t }: { t: string }) => {
  const a = t.split(CONTACT.phone);
  return <>{a.map((x, i) => <span key={i}>{i > 0 && <a href={tel}>{CONTACT.phone}</a>}{x}</span>)}</>;
};

// 버튼 두 개: 바로 전화걸기(주 행동) · 보조(아래 안내로 / 문자)
export const Actions = ({ second = { href: '#guide', label: '이용 안내' } }: { second?: { href: string; label: string } }) => (
  <div className="actions">
    <a className="btn btn-call" href={tel}><IconPhone /><span>바로 전화걸기</span></a>
    <a className="btn btn-ghost" href={second.href}><IconDown /><span>{second.label}</span></a>
  </div>
);

// 폰 화면 — 전화 연결 중 화면. from/to 는 예전 경로 카드용이라 받기만 하고 쓰지 않는다(부르는 쪽 그대로 두려고)
export const Phone = (_: { from?: string; fromSub?: string; to?: string; toSub?: string; tags?: string[] }) => (
  <div className="phone" aria-hidden="true">
    <div className="screen">
      <div className="status"><span>{CONTACT.hours}</span><i className="island" /><span className="st-r"><i className="sig" /><i className="bat" /></span></div>
      <div className="caller">
        <span className="caller-mark">{BRAND.slice(0, 2)}</span>
        <b>{BRAND}</b>
        <span className="screen-num">{CONTACT.phone}</span>
        <small className="dialing">전화 연결 중<i /><i /><i /></small>
      </div>
      <span className="screen-btn"><IconPhone /></span>
      <i className="homebar" />
    </div>
  </div>
);

export const SectionHead = ({ no, title, sub }: { no?: string; title: string; sub?: string }) => (
  <header className="sh" data-reveal>
    {no && <span className="sh-no">{no}</span>}
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

const NAV = [['/service/대리운전/', '대리운전'], ['/service/탁송/', '탁송'], ['/area/', '지역'], ['/guide/', '요금 기준'], ['/qna/', '자주 묻는 질문']] as const;

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <span className="logo-mark" aria-hidden="true">안심</span>
        <span className="logo-text"><b>{BRAND}</b><small>DRIVER · DELIVERY</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map(([h, t]) => <Link key={h} href={h} className="hide-m" prefetch={false}>{t}</Link>)}
        <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="nav-m" aria-label="모바일 메뉴">
      {NAV.map(([h, t]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>{AREA} 대리운전 · 장거리 대리운전 · 자동차 탁송(전국)</p>
        <p><Link href="/about/" prefetch={false}>소개</Link> · <Link href="/service/대리운전/" prefetch={false}>대리운전</Link> · <Link href="/service/탁송/" prefetch={false}>탁송</Link> · <Link href="/guide/" prefetch={false}>요금 기준</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link> · <Link href="/area/" prefetch={false}>지역 안내</Link> · <a href="/rss.xml">RSS</a></p>
      </div>
      <ul className="foot-info">
        <li><span>상호</span>{BRAND}</li>
        <li><span>전화</span><a href={tel}>{CONTACT.phone}</a></li>
        <li><span>운영</span>{CONTACT.hours}</li>
        <li><span>결제</span>{CONTACT.pay}</li>
        <li><span>이메일</span><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
      </ul>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time> · 전화로 받은 위치·연락처는 배차 안내에만 씁니다.</div>
  </footer>
);

// 하단 고정 바(모바일) — 전화 · 요금 기준
export const StickyBar = () => (
  <div className="sticky-bar">
    <a className="sb-call" href={tel}>전화 {CONTACT.phone}</a>
    <Link className="sb-sms" href="/guide/" prefetch={false}>요금 기준 보기</Link>
  </div>
);
