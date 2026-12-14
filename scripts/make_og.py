"""페이지별 og 이미지(1200x630 JPEG) → public/og/<key>.jpg
   python -I scripts/make_og.py           # 없는 것만
   python -I scripts/make_og.py --force   # 전부 다시
키: home·area·guide·qna·about, area-<지역 이름>, service-<서비스 주소>, <키워드 슬러그>  (lib/site.ts shareMeta·lib/jsonld.ts withOg 와 같은 이름)
업체 사진이 없어 배경은 보라 단색 + 사선(사이트 히어로와 같은 톤), 글자는 굵은 키워드·상호·전화. 사진·일러스트를 지어내지 않는다.
키워드 페이지는 열린 묶음(OPEN_WAVE, 없으면 data/drip.json 으로 오늘 묶음)까지만.
네이버는 og 를 가운데 정사각형으로 잘라 보여 주므로 글자는 가운데 630px 안쪽(285~915)에 둔다.
"""
import datetime, json, os, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'og'
W, H = 1200, 630
SAFE_L, SAFE_W = 305, 590
BRAND, PHONE = '안심대리운전', '1666-7448'  # lib/site.ts 와 맞출 것
VIOLET, INK, ACCENT = (122, 63, 228), (26, 20, 48), (255, 216, 74)  # globals.css 토큰
_FONTS = [(r'C:\Windows\Fonts\malgunbd.ttf', r'C:\Windows\Fonts\malgun.ttf'),
          ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')]
BOLD, REG = next((f for f in _FONTS if Path(f[0]).exists()), _FONTS[0])
SVC_SLUG = {'대리': '대리운전', '장거리': '장거리대리운전', '여성': '여성대리운전', '법인': '법인대리운전', '낮': '낮대리운전',
            '탁송': '탁송', '장거리탁송': '장거리탁송', '중고차': '중고차탁송', '정비소': '정비소탁송', '신차': '신차탁송'}  # lib/compose.ts SVC_SLUG
SVC_NAME = {'대리': '대리운전', '장거리': '장거리 대리운전', '여성': '여성 대리운전', '법인': '법인 대리운전', '낮': '낮 대리운전',
            '탁송': '자동차 탁송', '장거리탁송': '장거리 탁송', '중고차': '중고차 탁송', '정비소': '정비소 탁송', '신차': '신차 탁송'}


def background():
    im = Image.new('RGB', (W, H), VIOLET)
    d = ImageDraw.Draw(im)
    for x in range(-H, W, 220):  # 히어로의 옅은 사선
        d.line((x, H, x + H, 0), fill=(136, 84, 233), width=1)
    d.rectangle((0, H - 92, W, H), fill=INK)
    return im


def wrap(d, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def render(bg, key, title, sub):
    im = bg.copy()
    d = ImageDraw.Draw(im)
    size = 84
    while True:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, f, SAFE_W)
        if (len(lines) <= 3 and all(d.textlength(x, font=f) <= SAFE_W for x in lines)) or size <= 40: break
        size -= 4
    d.text((SAFE_L, 70), 'CALL', font=ImageFont.truetype(BOLD, 24), fill=ACCENT)
    d.text((SAFE_L, 98), PHONE, font=ImageFont.truetype(BOLD, 44), fill='white')
    y = 300 - len(lines) * size * 0.55
    d.rectangle((SAFE_L, y - 26, SAFE_L + 64, y - 19), fill=ACCENT)
    for ln in lines:
        d.text((SAFE_L, y), ln, font=f, fill='white'); y += size * 1.18
    d.text((SAFE_L, y + 10), sub, font=ImageFont.truetype(REG, 28), fill=(232, 222, 252))
    d.text((SAFE_L, H - 66), f'{BRAND}  ·  24시간  ·  카드 결제', font=ImageFont.truetype(BOLD, 28), fill=ACCENT)
    im.save(OUT / f'{key}.jpg', 'JPEG', quality=78, optimize=True, progressive=True)


def main():
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    pages = json.loads((ROOT / 'data' / 'site-pages.json').read_text(encoding='utf-8'))['pages']
    P = json.loads((ROOT / 'data' / 'places.json').read_text(encoding='utf-8'))['places']
    wave = int(os.environ.get('OPEN_WAVE') or 0)
    if not wave:
        sys.path.insert(0, str(ROOT / 'scripts' / 'drip'))
        from drip_status import status
        today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()
        wave = max(1, status(json.loads((ROOT / 'data' / 'drip.json').read_text(encoding='utf-8')), today)[0])
    open_pages = [p for p in pages if p['wave'] <= wave]
    hubs = {P[k]['name'] for k in P if P[k]['kind'] in ('도', '시', '구', '시군', '생활권')}
    sub_of = lambda p: f"{P[p['place']]['name']} → {p['dest']}" if p.get('dest') else P[p['place']]['admin']
    jobs = [('home', '서울·경기 대리운전·탁송', '24시간 운영 · 카드 결제 · 탁송 전국'),
            ('area', '서울·경기 지역별 안내', '구·시·동네·전철역·장거리 경로'),
            ('guide', '대리운전·탁송 요금 기준', '거리 · 시간대 · 경유와 대기 · 조건'),
            ('qna', '자주 묻는 질문', '대리운전 · 탁송 · 요금과 결제'),
            ('about', f'{BRAND} 소개', '서울·경기 대리운전 · 전국 탁송')] + \
           [(f'area-{n}', f'{n} 대리운전·탁송', '동네 · 전철역 · 장거리 경로별 안내') for n in sorted(hubs)] + \
           [(f'service-{SVC_SLUG[k]}', SVC_NAME[k], '부르는 순서 · 확인할 것 · 지역별 안내') for k in SVC_SLUG] + \
           [(p['slug'], p['kw'], sub_of(p)) for p in open_pages]
    jobs = [j for j in jobs if force or not (OUT / f'{j[0]}.jpg').exists()]
    bg = background()
    for i, (key, title, sub) in enumerate(jobs, 1):
        render(bg, key, title, sub)
        if i % 500 == 0: print(i, '/', len(jobs))
    print('생성', len(jobs), '묶음', wave)


if __name__ == '__main__':
    main()
