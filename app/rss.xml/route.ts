// out/rss.xml — 네이버 서치어드바이저 제출용. 열린 키워드 페이지(최근 묶음부터 1,000개)
import { SITE_URL, SITE_NAME, BRAND } from '../../lib/site';
import { OPEN_PAGES, pageEncodedPath } from '../../lib/data';
import { ray } from '../../lib/compose';

export const dynamic = 'force-static';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const items = [...OPEN_PAGES].sort((a, b) => b.wave - a.wave || a.no - b.no).slice(0, 1000).map((p) => {
    const r = ray(p), link = `${SITE_URL}${pageEncodedPath(p)}`;
    return `<item><title>${esc(r.title)}</title><link>${link}</link><description>${esc(r.description)}</description><guid isPermaLink="true">${link}</guid></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`서울·경기 대리운전과 전국 자동차 탁송 ${BRAND}. 지역·전철역·장거리 경로별 안내.`)}</description><language>ko</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
