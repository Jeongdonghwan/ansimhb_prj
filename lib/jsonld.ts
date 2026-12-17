// JSON-LD — 업체·웹사이트·빵부스러기·FAQ·서비스·캐러셀(ItemList). 사실은 lib/site.ts 값만(사무실 주소는 확인 전이라 넣지 않는다)
import { existsSync } from 'fs';
import { join } from 'path';
import { SITE_URL, SITE_NAME, BRAND, CONTACT, UPDATED } from './site';

// ListItem 썸네일 — 그 페이지 og 카드(/og/<key>.jpg)가 실제로 있을 때만
const withOg = (li: Record<string, unknown>) => {
  if (li.image || typeof li.url !== 'string') return li;
  const m = li.url.slice(SITE_URL.length).match(/^\/(?:(area|service)\/)?([^/]+)\/$/);
  if (!m) return li;
  const name = `${m[1] ? m[1] + '-' : ''}${m[2]}.jpg`;
  return existsSync(join(process.cwd(), 'public', 'og', decodeURIComponent(name))) ? { ...li, image: `${SITE_URL}/og/${name}` } : li;
};

export const businessJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE_URL}/#business`,
  name: BRAND,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og/home.jpg`,
  telephone: CONTACT.phone,
  email: CONTACT.email,
  paymentAccepted: '신용카드',
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
  areaServed: [{ '@type': 'AdministrativeArea', name: '서울특별시' }, { '@type': 'AdministrativeArea', name: '경기도' }],
  knowsAbout: ['대리운전', '장거리 대리운전', '자동차 탁송', '장거리 탁송', '중고차 탁송', '정비소 탁송', '신차 탁송'],
});

export const webSiteJsonLd = () => ({
  '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`,
  name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: 'ko', publisher: { '@id': `${SITE_URL}/#business` },
});

export const webPageJsonLd = (o: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org', '@type': 'WebPage', name: o.name, description: o.description,
  url: `${SITE_URL}${o.path}`, dateModified: UPDATED, inLanguage: 'ko', isPartOf: { '@id': `${SITE_URL}/#website` },
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: i === 0 ? BRAND : it.name, item: `${SITE_URL}${it.path}` })),
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const serviceJsonLd = (o: { name: string; type: string; description: string; path: string; area: string }) => ({
  '@context': 'https://schema.org', '@type': 'Service', name: o.name, serviceType: o.type, description: o.description,
  url: `${SITE_URL}${o.path}`, areaServed: { '@type': 'Place', name: o.area }, provider: { '@id': `${SITE_URL}/#business` },
});

// 캐러셀 — 같은 도메인 절대 URL(path 는 인코딩된 경로), 썸네일은 og 카드
export const itemListJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'ItemList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${it.path}`, name: it.name })).map(withOg),
});
