// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거(사용자 확인 2026-12-05): 상호 안심대리운전, 전화 1666-7448, 24시간 운영, 카드 결제 가능, 탁송 전국 가능. 서울·경기 대리운전.
// 확인 안 된 것은 쓰지 않는다(SITE.md "확인 필요"): 여성 기사 배정, 요금 금액, 보험 종류, 사무실 주소, 캐리어(트럭) 탁송.

export const SITE_URL = process.env.SITE_URL || 'https://ansimhub.kr'; // 도메인(사용자 결정 2026-12-14)
export const BRAND = '안심대리운전';
export const SITE_NAME = `서울·경기·평택·수원·용인·파주 대리운전·탁송·자동차탁송 | ${BRAND}`; // seo-meta: 영업 지역 + 검색되는 말, 40자

export const CONTACT = {
  phone: '1666-7448',
  hours: '24시간 운영',
  pay: '카드 결제 가능',
  email: 'cool3996@naver.com', // 사용자 제공 2026-12-17
};
export const AREA = '서울·경기';

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json)
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-14'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified)

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const absUrl = (path: string) => `${SITE_URL}${path}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
// 후보 가운데 max 자 이하에서 가장 긴 것(seo-meta: 40자·80자를 남기지 않는다)
export const longest = (max: number, cands: string[]) => cands.filter((c) => c.length <= max).sort((a, b) => b.length - a.length)[0] || cands[cands.length - 1];
export const kwTitle = (kw: string, sub: string) => {
  const h = `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h;
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — 도메인 등록 뒤 사용자에게 받는다
export const NAVER_VERIFY = '1f5bcba6d884afc79bafbc77015d5b1ac276f24e';
export const GOOGLE_VERIFY = 'sKGAbda_uoKS-gHL0VtJlkmjsaJUdVm6P1vKu4d0Y-A';
