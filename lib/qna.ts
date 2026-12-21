// 질문 페이지(/qna/<질문>/) — 서비스 문단(lib/para.ts)의 질문 + 공통 질문. 지역 자리에는 '서울·경기'
import fs from 'node:fs';
import path from 'node:path';
import { PARA } from './para';
import { SVC, SVC_ORDER, COMMON_FAQ } from './compose';

// 날짜 글: content/qna/*.md (프런트매터 slug·q·title·description·service·date + 첫 문단 = 답 + '## ' 절, 절 안은 문단만).
// date 가 빌드일(env BUILD_DATE 또는 KST 오늘)보다 뒤면 목록·페이지·sitemap 에서 빠진다 — 매일 06시 빌드가 그날 글을 연다.
export interface Qna { slug: string; q: string; a: string; svc: string; date?: string; title?: string; description?: string; sections?: { h: string; ps: string[] }[] }
export const BUILD_DATE = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
function posts(): Qna[] {
  const dir = path.join(process.cwd(), 'content', 'qna');
  let files: string[] = [];
  try { files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')); } catch {}
  return files.flatMap((f) => {
    const m = fs.readFileSync(path.join(dir, f), 'utf-8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!m) return [];
    const meta: Record<string, string> = {};
    for (const line of m[1].split(/\r?\n/)) { const k = line.indexOf(':'); if (k > 0) meta[line.slice(0, k).trim()] = line.slice(k + 1).trim().replace(/^(['"])(.*)\1$/, '$2'); }
    if (!meta.slug || !meta.q || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date || '') || meta.date > BUILD_DATE) return [];
    const [head, ...rest] = m[2].split(/\r?\n(?=##\s)/);
    const sections = rest.map((t) => { const [h, ...ls] = t.split(/\r?\n/); return { h: h.replace(/^##\s+/, '').trim(), ps: ls.map((l) => l.trim()).filter(Boolean) }; });
    return [{ slug: meta.slug, q: meta.q, a: head.trim().replace(/\r?\n+/g, ' '), svc: SVC[meta.service] ? meta.service : '대리', date: meta.date, title: meta.title, description: meta.description, sections }];
  }).sort((a, b) => b.date!.localeCompare(a.date!));
}
const N = '서울·경기';
const slugOf = (q: string) => q.replace(/[?·,]/g, ' ').trim().replace(/\s+/g, '-');
let cache: Qna[] | null = null;
export function getQnas(): Qna[] {
  if (cache) return cache;
  const all: Omit<Qna, 'slug'>[] = [
    ...COMMON_FAQ.map((f) => ({ q: f.q(N, '대리운전'), a: f.a, svc: '대리' })),
    ...SVC_ORDER.flatMap((k) => PARA[k].qa.map((f) => ({ q: f.q(N), a: f.a, svc: k }))),
  ];
  const seen = new Set<string>();
  cache = [...posts(), ...all.map((x) => ({ ...x, slug: slugOf(x.q) }))].filter((x) => !seen.has(x.slug) && seen.add(x.slug));
  return cache;
}
export const qnaPath = (x: Qna) => `/qna/${x.slug}/`;
export const qnaEncodedPath = (x: Qna) => `/qna/${encodeURIComponent(x.slug)}/`;
export const getQna = (s: string) => { let k = s; try { k = decodeURIComponent(s); } catch {} return getQnas().find((x) => x.slug === k); };
