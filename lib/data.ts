// 데이터 로더 — data/site-pages.json(키워드 페이지), places.json(지역·역), raw/dest_cities.json(장거리 도착 도시). 빌드 전용.
import pagesData from '../data/site-pages.json';
import placesData from '../data/places.json';
import destData from '../data/raw/dest_cities.json';
import { OPEN_WAVE } from './site';

export interface Page {
  no: number; kw: string; slug: string; place: string; word: string; service: string; intent: string;
  unit: 'A' | 'B' | 'C' | 'D'; prio: number; wave: number; dest?: string;
}
export interface HH { total: number; one: number; family: number }
export interface Place {
  key: string; name: string; kind: '도' | '시' | '구' | '시군' | '생활권' | '동' | '역'; parent: string; admin: string; sido: string; full?: string;
  children: string[]; stations: string[]; hh?: HH; dongCount?: number; lat?: number | null; lon?: number | null;
  units?: string[]; lines?: string[]; near?: [string, number][]; members?: string[];
}

export const ALL_PAGES = pagesData.pages as Page[];
export const OPEN_PAGES = ALL_PAGES.filter((p) => p.wave <= OPEN_WAVE);
export const PLACES = placesData.places as unknown as Record<string, Place>;
export const DEST = destData.cities as Record<string, { lat: number; lon: number }>;

export const pagePath = (p: Page) => `/${p.slug}/`;
export const pageEncodedPath = (p: Page) => `/${encodeURIComponent(p.slug)}/`;
// 지역 허브: 시·구·시군·생활권마다 하나 (/area/<이름>/)
export const hubOf = (key: string): string => {
  let k = key;
  while (k && !['시', '구', '시군', '생활권'].includes(PLACES[k].kind)) k = PLACES[k].parent;
  return k || key;
};
export const areaPath = (key: string) => `/area/${PLACES[key].name}/`;
export const areaEncodedPath = (key: string) => `/area/${encodeURIComponent(PLACES[key].name)}/`;

const bySlug = new Map(OPEN_PAGES.map((p) => [p.slug, p]));
export function getPage(slug: string): Page | undefined {
  let key = slug;
  try { key = decodeURIComponent(slug); } catch {}
  return bySlug.get(key);
}

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const seedOf = (s: string) => hash(`anshim::${s}`); // 사이트 고유 시드
export const pick = <T,>(arr: T[], seed: string, salt = ''): T => arr[seedOf(`${seed}::${salt}`) % arr.length];
export const rotate = <T,>(arr: T[], seed: string, salt = ''): T[] => {
  if (!arr.length) return arr;
  const k = seedOf(`${seed}::${salt}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};

// 거리(직선, km) — 행정동 경계 중심점 기준
export const km = (a: { lat?: number | null; lon?: number | null }, b: { lat?: number | null; lon?: number | null }) => {
  if (a.lat == null || b.lat == null || a.lon == null || b.lon == null) return null;
  const r = Math.PI / 180, la1 = a.lat * r, la2 = b.lat * r, dla = la2 - la1, dlo = (b.lon - a.lon) * r;
  const h = Math.sin(dla / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dlo / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)));
};

// 관련 페이지 — 열린 페이지만. 같은 곳 다른 단어 / 이웃(같은 상위 지역) 같은 단어 / 상위 지역·경로
const byPlace = new Map<string, Page[]>();
const byWord = new Map<string, Page[]>();
for (const x of OPEN_PAGES) {
  (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
  (byWord.get(x.word) || byWord.set(x.word, []).get(x.word)!).push(x);
}
export const placePages = (key: string) => byPlace.get(key) || [];
export function related(p: Page) {
  const P = PLACES[p.place];
  const sameWord = byWord.get(p.word) || [];
  const samePlace = rotate((byPlace.get(p.place) || []).filter((x) => x.slug !== p.slug && (p.unit !== 'D' || x.unit === 'D')), p.slug, 'sp').slice(0, 6);
  const near = p.unit === 'D'
    ? rotate(sameWord.filter((x) => x.dest === p.dest && x.slug !== p.slug), p.slug, 'rel').slice(0, 6)
    : rotate(sameWord.filter((x) => x.slug !== p.slug && PLACES[x.place].parent === P.parent), p.slug, 'rel').slice(0, 6);
  const ups: Page[] = [];
  const baseWord = p.service.includes('탁송') || ['중고차', '정비소', '신차'].includes(p.service) ? '탁송' : '대리운전';
  for (let k = P.parent; k; k = PLACES[k]?.parent || '') {
    const u = (byPlace.get(k) || []).find((x) => x.word === p.word) || (byPlace.get(k) || []).find((x) => x.word === baseWord);
    if (u) ups.push(u);
  }
  const down = rotate((byWord.get(p.word) || []).filter((x) => PLACES[x.place].parent === p.place), p.slug, 'down').slice(0, 4);
  const routes = p.unit === 'D' ? [] : rotate((byPlace.get(hubCity(p.place)) || []).filter((x) => x.unit === 'D' && (baseWord === '탁송' ? x.word === '경로탁송' : x.word === '경로대리')), p.slug, 'route').slice(0, 4);
  return { samePlace, near, ups: [...ups, ...down].slice(0, 5), routes };
}
// 장거리 경로 출발지(서울 또는 경기 시·시군)
export const hubCity = (key: string): string => {
  let k = key;
  while (k && !(PLACES[k].kind === '시' || PLACES[k].kind === '시군' || PLACES[k].kind === '도')) k = PLACES[k].parent;
  return PLACES[k]?.kind === '도' ? (PLACES[k].name === '서울' ? '서울' : key) : k;
};

// 지역 허브(/area/<이름>/) — 도·시·구·시군·생활권. 허브 페이지는 자기 아래 열린 키워드 페이지로 모두 링크한다(3클릭 안)
const HUB_KINDS = ['도', '시', '구', '시군', '생활권'];
export const hubPages = (key: string) => OPEN_PAGES.filter((p) => hubOf(p.place) === key);
const hubByName = new Map(Object.values(PLACES).filter((x) => HUB_KINDS.includes(x.kind)).map((x) => [x.name, x.key]));
export const hubKey = (name: string) => { let n = name; try { n = decodeURIComponent(name); } catch {} return hubByName.get(n); };
// 열린 페이지가 있는 허브 + 그 위 시·도(하위 허브 목록용)
export function openHubs(): string[] {
  const s = new Set<string>();
  for (const p of OPEN_PAGES) for (let k = hubOf(p.place); k; k = PLACES[k]?.parent || '') if (HUB_KINDS.includes(PLACES[k].kind)) s.add(k);
  return [...s];
}
