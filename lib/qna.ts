// 질문 페이지(/qna/<질문>/) — 서비스 문단(lib/para.ts)의 질문 + 공통 질문. 지역 자리에는 '서울·경기'
import { PARA } from './para';
import { SVC_ORDER, COMMON_FAQ } from './compose';

export interface Qna { slug: string; q: string; a: string; svc: string }
const N = '서울·경기';
const slugOf = (q: string) => q.replace(/[?·,]/g, ' ').trim().replace(/\s+/g, '-');
let cache: Qna[] | null = null;
export function getQnas(): Qna[] {
  if (cache) return cache;
  const all = [
    ...COMMON_FAQ.map((f) => ({ q: f.q(N, '대리운전'), a: f.a, svc: '대리' })),
    ...SVC_ORDER.flatMap((k) => PARA[k].qa.map((f) => ({ q: f.q(N), a: f.a, svc: k }))),
  ];
  const seen = new Set<string>();
  cache = all.map((x) => ({ ...x, slug: slugOf(x.q) })).filter((x) => !seen.has(x.slug) && seen.add(x.slug));
  return cache;
}
export const qnaPath = (x: Qna) => `/qna/${x.slug}/`;
export const qnaEncodedPath = (x: Qna) => `/qna/${encodeURIComponent(x.slug)}/`;
export const getQna = (s: string) => { let k = s; try { k = decodeURIComponent(s); } catch {} return getQnas().find((x) => x.slug === k); };
