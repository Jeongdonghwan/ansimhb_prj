"""서울·경기 지역 데이터 → data/places.json

  python -I scripts/build_places.py

원자료(data/raw):
- mois_households_20260930.csv  행정안전부 주민등록 세대 현황(행정동, 2026-09-30) — 세대 수·1인 세대·3·4인 세대
- hjd_seoul_gg.json             행정동 경계 중심점·외곽선(vuski/admdongkor ver20261001 에서 서울·경기만 뽑음)
- stations_wiki.json            위키백과 '수도권 전철역 목록'(역 이름·소재 시군구·노선) + 역 문서 좌표(553곳 중 389곳)
- ../keywords/raw/vol_*.json     네이버 검색광고 키워드도구 월 검색수 — 지역 이름을 줄여 부를지(강남/강남구) 고르는 데만 쓴다

장소 종류: 도(서울·경기) / 시(구가 있는 시) / 구(서울 25구·경기 일반구) / 시군(구가 없는 경기 시·군) / 생활권(일산) / 동(행정동, 1·2동은 하나로) / 역
"""
import csv, json, math, re, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'data' / 'raw'
sys.stdout.reconfigure(encoding='utf-8')

vol = {}
for f in ('vol_sgg.json', 'vol_dong.json', 'vol_st.json'):
    p = ROOT / 'keywords' / 'raw' / f
    if p.exists(): vol.update(json.load(open(p, encoding='utf-8')))
V = lambda k: vol.get(k.replace(' ', ''), 0)

rows = [r for r in csv.reader(open(RAW / 'mois_households_20260930.csv', encoding='cp949'))][1:]
rows = [r for r in rows if r[2] in ('서울특별시', '경기도') and r[4]]
geo = json.load(open(RAW / 'hjd_seoul_gg.json', encoding='utf-8'))
SIDO = {'서울특별시': '서울', '경기도': '경기'}

P = {}
def add(key, **kw):
    assert key not in P, key
    P[key] = {'key': key, 'children': [], 'stations': [], **kw}
    return P[key]

add('서울', name='서울', kind='도', parent='', admin='서울특별시', sido='서울')
add('경기', name='경기', kind='도', parent='', admin='경기도', sido='경기')

def short(name):  # 강남구→강남, 수원시→수원, 가평군→가평 (한 글자가 되면 그대로)
    s = re.sub(r'(시|군|구)$', '', name)
    return s if len(s) >= 2 else name

def pick_name(full):  # 줄인 이름(강남)이 검색수가 실제로 더 클 때만 줄인다 — 둘 다 10 미만이면 원래 이름(수지구)
    s = short(full)
    return s if V(s + '대리운전') > max(10, V(full + '대리운전')) else full

# 시군구 — '수원시 권선구' 는 시(수원) 아래 구(권선구)
for sido_full, sgg in sorted({(r[2], r[3]) for r in rows}):
    sido = SIDO[sido_full]
    parts = sgg.split()
    if len(parts) == 2:
        city, gu = parts
        ck = short(city)
        if ck not in P: add(ck, name=ck, kind='시', parent=sido, admin=f'{sido_full} {city}', sido=sido, full=city)
        gk = pick_name(gu)
        add(gk, name=gk, kind='구', parent=ck, admin=f'{sido_full} {sgg}', sido=sido, full=gu)
    else:
        name = parts[0]
        if sido == '경기' and name == '광주시':
            k = '경기광주'  # 광주광역시와 헷갈리지 않게(검색어도 '경기광주')
        else:
            k = pick_name(name) if sido == '서울' else short(name)
        add(k, name=k, kind='구' if sido == '서울' else '시군', parent=sido, admin=f'{sido_full} {name}', sido=sido, full=name)
SGG_KEY = {}
for k, p in P.items():
    if p['kind'] in ('구', '시군'): SGG_KEY[p['admin'].split(' ', 1)[1]] = k

# 생활권 — 일산(고양 일산동구·일산서구). 검색어 '일산대리운전'이 있어 따로 둔다
il = [k for k, p in P.items() if p['kind'] == '구' and p['parent'] == '고양' and '일산' in p.get('full', '')]
add('일산', name='일산', kind='생활권', parent='고양', admin='경기도 고양시 일산동구·일산서구', sido='경기', members=il)

OTHER = {'동구', '마산', '구미', '영덕', '옥천', '평창', '성산', '장흥', '장항', '신평', '백운', '고덕', '중앙', '삼성'}  # 서울·경기 밖에 같은 이름의 시·군·읍이 있거나 여러 곳에 있는 이름
# 행정동 — 숫자 붙은 동은 하나로(역삼1동·역삼2동 → 역삼동), 본동도(정왕본동 → 정왕동)
groups = defaultdict(list)
for r in rows:
    base = re.sub(r'(제?\d+(·\d+)*|본)(동|가동)$', r'\3', r[4]).replace('·', '')
    base = re.sub(r'(\d+)가동$', '동', base) if base.endswith('가동') else base
    groups[(SGG_KEY[r[3]], base)].append(r)
base_count = defaultdict(int)
for (_, b) in groups: base_count[b] += 1
for (sk, base), rs in sorted(groups.items()):
    s = re.sub(r'(동|읍|면)$', '', base)
    # 줄인 이름(향남·운정)은 검색수가 잡히고, 다른 지방 지명과 겹치지 않을 때만(구미동→구미시, 옥천면→옥천군 같은 것 제외)
    use_short = len(s) >= 2 and base_count[base] == 1 and V(s + '대리운전') > 10 and s not in P and s not in OTHER
    name = s if use_short else base
    key = name if base_count[base] == 1 and name not in P else f'{P[sk]["name"]} {name}'
    hh = [int(r[5]) for r in rs]; one = sum(int(r[6]) for r in rs); fam = sum(int(r[8]) + int(r[9]) for r in rs)
    pts = [geo[r[0]] for r in rs if r[0] in geo]
    add(key, name=name, kind='동', parent=sk, admin=f'{rs[0][2]} {rs[0][3]} {base}', sido=SIDO[rs[0][2]], full=base,
        units=[r[4] for r in rs], codes=[r[0] for r in rs],
        hh={'total': sum(hh), 'one': round(one * 100 / sum(hh)) if sum(hh) else 0, 'family': round(fam * 100 / sum(hh)) if sum(hh) else 0},
        lat=round(sum(p['lat'] for p in pts) / len(pts), 5) if pts else None, lon=round(sum(p['lon'] for p in pts) / len(pts), 5) if pts else None)


for k, p in P.items():
    if p['parent']: P[p['parent']]['children'].append(k)

# 역 — 좌표가 있으면 행정동 외곽선 안에 드는지로 동을 찾고, 없으면 위키 소재 시군구로
def inside(x, y, ring):
    c = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
code_dong = {c: k for k, p in P.items() if p['kind'] == '동' for c in p['codes']}
def find_dong(lat, lon):
    for code, g in geo.items():
        if any(inside(lon, lat, ring) for ring in g['poly']): return code_dong.get(code)
sgg_by_name = defaultdict(list)
for k, p in P.items():
    if p['kind'] in ('구', '시군', '시'): sgg_by_name[p.get('full', p['name'])].append(k); sgg_by_name[p['name']].append(k)
ST = json.load(open(RAW / 'stations_wiki.json', encoding='utf-8'))
for s in ST:
    nm = s['name'].replace(' ', '')
    dong = find_dong(s['lat'], s['lon']) if s.get('lat') else None
    if dong: up = dong
    else:
        cand = [k for k in sgg_by_name.get(s['sgg'], []) if P[k]['sido'] == SIDO[s['sido']]]
        if not cand: print('역 위치 못 찾음', nm, s['sgg']); continue
        up = cand[0]
    key = nm if nm.endswith('역') else f'{nm}역'
    if key in P: key = f'{P[up]["name"]} {nm}역'
    add(key, name=key.split()[-1], kind='역', parent=up, admin=P[up]['admin'], sido=P[up]['sido'], lines=[l.strip() for l in s['lines'] if l.strip()],
        lat=s.get('lat'), lon=s.get('lon'))
    k = up
    while k:  # 역은 동·구·시·도 모두의 '안에 있는 역' 목록에 들어간다
        P[k]['stations'].append(key); k = P[k]['parent']

# 위로 올려 합치기 — 세대·중심점(동 → 구/시군 → 시 → 도)
def roll(k):
    p = P[k]
    if p['kind'] in ('동', '역'): return
    kids = [P[c] for c in p['children'] if P[c]['kind'] != '역']
    for c in kids: roll(c['key'])
    hs = [c['hh'] for c in kids if c.get('hh')]
    if hs and not p.get('hh'):
        t = sum(h['total'] for h in hs)
        p['hh'] = {'total': t, 'one': round(sum(h['total'] * h['one'] for h in hs) / t), 'family': round(sum(h['total'] * h['family'] for h in hs) / t)}
    pts = [c for c in kids if c.get('lat')]
    if pts and not p.get('lat'):
        p['lat'] = round(sum(c['lat'] for c in pts) / len(pts), 5); p['lon'] = round(sum(c['lon'] for c in pts) / len(pts), 5)
    p['dongCount'] = sum(c.get('dongCount', 0) if c['kind'] != '동' else 1 for c in kids)
for k in ('서울', '경기'): roll(k)
m = P['일산']; ms = [P[x] for x in m['members']]
t = sum(x['hh']['total'] for x in ms)
m['hh'] = {'total': t, 'one': round(sum(x['hh']['total'] * x['hh']['one'] for x in ms) / t), 'family': round(sum(x['hh']['total'] * x['hh']['family'] for x in ms) / t)}
m['lat'] = round(sum(x['lat'] for x in ms) / len(ms), 5); m['lon'] = round(sum(x['lon'] for x in ms) / len(ms), 5)
m['dongCount'] = sum(x['dongCount'] for x in ms); m['stations'] = [s for x in ms for s in x['stations']]

# 역: 가까운 역 3곳(직선거리)
st = [p for p in P.values() if p['kind'] == '역' and p.get('lat')]
def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a['lat'], a['lon'], b['lat'], b['lon']))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))
for p in st:
    p['near'] = [[q['key'], round(km(p, q), 1)] for q in sorted(st, key=lambda q: km(p, q))[1:4]]
# 동: 동 안에 역이 없으면 중심에서 가까운 역 2곳(직선거리)
for p in P.values():
    if p['kind'] == '동' and p.get('lat') and not p['stations']:
        p['near'] = [[q['key'], round(km(p, q), 1)] for q in sorted(st, key=lambda q: km(p, q))[:2]]

for p in P.values():
    p.pop('codes', None)
order = ['서울', '경기']
json.dump({'_source': '행정안전부 주민등록 세대(2026-09-30), 행정동 경계(admdongkor 20261001), 위키백과 수도권 전철역 목록', 'places': P},
          open(ROOT / 'data' / 'places.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(Counter(p['kind'] for p in P.values()))
