import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED } from '../lib/site';
import { SVC_ORDER, SVC_SLUG } from '../lib/compose';
import { getQnas, qnaEncodedPath } from '../lib/qna';
import { OPEN_PAGES, PLACES, openHubs, areaEncodedPath, pageEncodedPath } from '../lib/data';

// lastmod = 본문 개정일(UPDATED). 열린 묶음(OPEN_WAVE)만. scripts/postbuild.py 가 묶음별 파일로 나눈다.
const MOD = new Date(UPDATED);
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, lastModified: MOD, priority });
  return [
    u('/', 1), u('/area/', 0.8), u('/guide/', 0.8), u('/qna/', 0.8), u('/about/', 0.6),
    ...SVC_ORDER.filter((k) => OPEN_PAGES.some((p) => p.service === k)).map((k) => u(`/service/${encodeURIComponent(SVC_SLUG[k])}/`, 0.8)),
    ...getQnas().map((x) => ({ ...u(qnaEncodedPath(x), 0.6), ...(x.date ? { lastModified: new Date(x.date) } : {}) })),
    ...openHubs().map((k) => u(areaEncodedPath(k), 0.7)),
    ...OPEN_PAGES.map((p) => u(pageEncodedPath(p), p.unit === 'A' && ['시', '시군'].includes(PLACES[p.place].kind) ? 0.7 : 0.6)),
  ];
}
