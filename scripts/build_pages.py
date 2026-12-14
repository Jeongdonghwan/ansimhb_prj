"""키워드 페이지 목록 → data/site-pages.json + keywords/안심대리운전_서울경기_키워드.xlsx(첫 시트 = 키워드)

  python -I scripts/build_pages.py

축(2026-12-05 조사 — keywords/raw/vol_*.json, 네이버 검색광고 월 검색수):
  A. 시·구·시군·생활권(81곳) × 단어 27개      — 검색수는 경기 외곽 시(평택·여주·이천·오산)와 생활권(동탄·일산·분당)에 몰림
  B. 행정동(694곳, 1·2동은 하나로) × 단어 5개  — 대부분 월 10회 미만, 읍·면·신도시(향남·운정·옥정·봉담)는 잡힘
  C. 전철역(553곳) × 단어 2개                 — '○○역 대리운전'
  D. 장거리 경로: 출발(서울 + 경기 31 시군) × 도착(전국 43개 시) × 탁송·대리운전
열기 순서(wave 1~4): A 의 검색수 순 → D → B → C. 7일 안에 네 번(post-launch).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding='utf-8')
P = json.load(open(ROOT / 'data' / 'places.json', encoding='utf-8'))['places']
DEST = json.load(open(ROOT / 'data' / 'raw' / 'dest_cities.json', encoding='utf-8'))['cities']
vol = {}
for f in (ROOT / 'keywords' / 'raw').glob('vol*.json'): vol.update(json.load(open(f, encoding='utf-8')))
V = lambda k: vol.get(k.replace(' ', ''), 0)

# 단어 → (서비스 키, 의도). 서비스 키는 lib/para.ts 의 묶음
WORDS_A = [
    ('대리운전', '대리', 'base'), ('대리', '대리', 'base'), ('대리운전번호', '대리', 'contact'), ('대리운전추천', '대리', 'pick'), ('대리운전업체', '대리', 'pick'),
    ('대리운전요금', '대리', 'price'), ('대리운전비용', '대리', 'price'), ('대리운전가격', '대리', 'price'), ('대리비', '대리', 'price'), ('싼대리운전', '대리', 'cheap'),
    ('장거리대리운전', '장거리', 'long'), ('전국대리운전', '장거리', 'nation'), ('광역대리운전', '장거리', 'wide'),
    ('여성대리운전', '여성', 'woman'), ('법인대리운전', '법인', 'corp'), ('낮대리운전', '낮', 'day'), ('대리운전카드결제', '대리', 'card'),
    ('탁송', '탁송', 'base'), ('자동차탁송', '탁송', 'base'), ('차량탁송', '탁송', 'base'), ('탁송업체', '탁송', 'pick'), ('탁송전화번호', '탁송', 'contact'),
    ('탁송비용', '탁송', 'price'), ('탁송요금', '탁송', 'price'), ('장거리탁송', '장거리탁송', 'long'),
    ('중고차탁송', '중고차', 'base'), ('정비소탁송', '정비소', 'base'), ('신차탁송', '신차', 'base'), ('로드탁송', '탁송', 'road'), ('탁송대리운전', '탁송', 'driver'),
]
WORDS_B = ['대리운전', '대리', '탁송', '대리비', '자동차탁송']
WORDS_C = ['대리운전', '대리']
WMAP = {w: (s, g) for w, s, g in WORDS_A}

pages = []
def add(kw, place, word, unit, prio, extra=None):
    slug = re.sub(r'\s+', '-', kw.strip())
    svc, intent = WMAP[word] if word in WMAP else (('탁송', 'route') if word == '경로탁송' else ('장거리', 'route'))
    pages.append({'kw': kw, 'slug': slug, 'place': place, 'word': word, 'service': svc, 'intent': intent, 'unit': unit, 'prio': prio, **(extra or {})})

def kw_of(name, w):  # '강남' + '대리운전' → '강남 대리운전'
    return f'{name} {w}'

A = [k for k, p in P.items() if p['kind'] in ('시', '구', '시군', '생활권')]
for k in A:
    for w, _, _ in WORDS_A: add(kw_of(P[k]['name'], w), k, w, 'A', V(P[k]['name'] + w))
for k, p in P.items():
    if p['kind'] == '동':
        for w in WORDS_B: add(kw_of(p['name'] if ' ' not in k else k, w), k, w, 'B', V(p['name'] + w))
    elif p['kind'] == '역':
        for w in WORDS_C: add(kw_of(p['name'] if ' ' not in k else k, w), k, w, 'C', V(p['name'] + w))
ORIG = ['서울'] + [k for k, p in P.items() if p['sido'] == '경기' and p['kind'] in ('시', '시군')]
for o in ORIG:
    for d in DEST:
        if d == o: continue
        for w, ww in (('경로탁송', '탁송'), ('경로대리', '대리운전')):
            add(f'{P[o]["name"]} {d} {ww}', o, w, 'D', V(P[o]['name'] + d + ww), {'dest': d})

# 같은 키워드·슬러그 0
seen = set()
for p in pages:
    assert p['slug'] not in seen, p['slug']; seen.add(p['slug'])

# 열기 순서: A(검색수 순) → D → B → C, 네 묶음으로 나눈다(25·50·75·100%)
order = {'A': 0, 'D': 1, 'B': 2, 'C': 3}
pages.sort(key=lambda p: (order[p['unit']], -p['prio'], p['kw']))
n = len(pages)
for i, p in enumerate(pages, 1):
    p['no'] = i
    p['wave'] = 1 + min(3, (i - 1) * 4 // n)
json.dump({'pages': pages}, open(ROOT / 'data' / 'site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

from openpyxl import Workbook
wb = Workbook(); ws = wb.active; ws.title = '키워드'
ws.append(['순번', '키워드', '네이버 월 검색수(PC+모바일, 10=10 미만)', '축', '지역', '지역 종류', '단어', '도착', '열기 묶음', '주소'])
U = {'A': '시·구·시군', 'B': '동·읍·면', 'C': '전철역', 'D': '장거리 경로'}
for p in pages:
    ws.append([p['no'], p['kw'], p['prio'] or '', U[p['unit']], P[p['place']]['admin'], P[p['place']]['kind'], p['word'], p.get('dest', ''), p['wave'], '/' + p['slug'] + '/'])
for c, w in zip('ABCDEFGHIJ', (7, 30, 16, 12, 30, 9, 14, 7, 9, 34)): ws.column_dimensions[c].width = w
wb.save(ROOT / 'keywords' / '안심대리운전_서울경기_키워드.xlsx')
from collections import Counter
print('페이지', n, Counter(p['unit'] for p in pages), '묶음', Counter(p['wave'] for p in pages))
print('검색수 잡힌(>10) 키워드', sum(1 for p in pages if p['prio'] > 10))
