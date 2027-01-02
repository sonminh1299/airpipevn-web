"""Them lenh chan cong cu chep web (HTTrack, Scrapy, python-requests, Wget) vao .htaccess dang chay cua airpipevn.com.
Khong ghi de: doc ban dang chay, chi chen them mot doan, thu lai web, loi thi tra ban cu.
MODE=doc: chi doc va bao co doc duoc khong. MODE=sua: chen that. MODE=go: go doan da chen."""
import os, sys, base64, urllib.request, urllib.parse, urllib.error, time, hashlib

HOST = 'https://babyshark.maychu.cloud:2222'
USER = os.environ.get('DA_USER') or 'airpipev6b08'
KEY = os.environ.get('DA_KEY', '')
DIR = '/domains/airpipevn.com/public_html'
SITE = 'https://airpipevn.com'
MODE = os.environ.get('MODE', 'doc')
DAU = '# >>> Chan cong cu chep web (anh Son duyet 02/01/2027). KHONG them bot tim kiem vao day.'
CUOI = '# <<< Het doan chan cong cu chep web'
KHOI = DAU + '''
RewriteCond %{HTTP_USER_AGENT} (HTTrack|Scrapy|python-requests|Wget) [NC]
RewriteRule ^ - [F,L]
''' + CUOI + '\n'
if not KEY:
    sys.exit('Thieu secret DA_KEY')
AUTH = 'Basic ' + base64.b64encode(f'{USER}:{KEY}'.encode()).decode()

def goi(q, post=None):
    url = HOST + '/CMD_API_FILE_MANAGER' + ('?' + urllib.parse.urlencode(q) if q else '')
    r = urllib.request.Request(url, data=urllib.parse.urlencode(post).encode() if post else None, headers={'Authorization': AUTH})
    with urllib.request.urlopen(r, timeout=60) as x:
        return x.read().decode('utf-8', 'replace')

def doc():
    f = DIR + '/.htaccess'
    for ten, q in (('tai file', {'path': f}), ('edit', {'action': 'edit', 'path': DIR, 'filename': '.htaccess'}), ('edit2', {'action': 'edit', 'path': f})):
        try:
            t = goi(q)
        except urllib.error.HTTPError as e:
            print(ten, 'HTTP', e.code); continue
        if t.startswith(('text=', 'TEXT=')) or '&text=' in t[:4000].lower():
            d = {k.lower(): v[0] for k, v in urllib.parse.parse_qs(t, keep_blank_values=True).items()}
            t = d.get('text', '')
        ok = 'RewriteEngine' in t and '<html' not in t.lower()[:300] and '%7B' not in t
        print(ten, 'dai', len(t), 'doc duoc' if ok else 'khong phai noi dung file')
        if ok:
            return t.replace('\r\n', '\n')
    sys.exit('Khong doc duoc .htaccess, khong sua gi.')

def ghi(ten, noi_dung):
    t = goi(None, {'action': 'edit', 'path': DIR, 'filename': ten, 'text': noi_dung})
    if 'error=0' not in t:
        raise RuntimeError('ghi loi: ' + t[:200])

def ma(ua, p):
    class K(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a): return None
    o = urllib.request.build_opener(K)
    try:
        return o.open(urllib.request.Request(SITE + p, headers={'User-Agent': ua}), timeout=30).status
    except urllib.error.HTTPError as e:
        return e.code

TRINH = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'
THU = [(TRINH, '/', 200), (TRINH, '/ong-nhom-khi-nen.html', 200), (TRINH, '/css/style.css', 200), (TRINH, '/index.html', 301),
       (TRINH, '/giai-phap-pccc-khong-han.html', 301), (TRINH, '/khong-co-trang-nay.html', 404), ('Googlebot/2.1', '/', 200), ('AdsBot-Google', '/', 200)]
CAM = [('Mozilla/4.5 (compatible; HTTrack 3.0x)', '/'), ('Scrapy/2.11', '/'), ('Wget/1.21', '/'), ('python-requests/2.32', '/')]

cu = doc()
print('so dong', cu.count('\n'), 'RewriteEngine On:', cu.count('RewriteEngine On'), 'da co doan chan:', DAU in cu, 'sha', hashlib.sha256(cu.encode()).hexdigest()[:12])
nguyen = '&lt;' not in cu and '%7B' not in cu and cu.count('<IfModule') == cu.count('</IfModule>') > 0 and cu.count('%{') >= 2
print('IfModule', cu.count('<IfModule'), cu.count('</IfModule>'), 'bien %{', cu.count('%{'), 'nguyen ven:', nguyen)
if not nguyen:
    sys.exit('Noi dung doc ve khong nguyen ven, khong sua.')
if MODE == 'doc':
    for u, p, m in THU: print(p, u[:14], ma(u, p), 'can', m)
    sys.exit(0)
if MODE == 'sua':
    if DAU in cu: sys.exit('Da co san, khong lam gi.')
    if cu.count('RewriteEngine On\n') != 1: sys.exit('Khong dung mot dong RewriteEngine On, khong sua.')
    moi = cu.replace('RewriteEngine On\n', 'RewriteEngine On\n' + KHOI, 1)
else:
    if DAU not in cu: sys.exit('Khong co doan chan.')
    a, b = cu.index(DAU), cu.index(CUOI) + len(CUOI) + 1
    moi = cu[:a] + cu[b:]
ghi('.htaccess.bak-20270102', cu)
ghi('.htaccess', moi)
time.sleep(4)
loi = [(p, u[:14], ma(u, p), m) for u, p, m in THU if ma(u, p) != m]
if MODE == 'sua':
    loi += [(u[:20], ma(u, p)) for u, p in CAM if ma(u, p) != 403]
if doc() != moi: loi.append('noi dung ghi khac noi dung gui')
if loi:
    ghi('.htaccess', cu); time.sleep(3)
    print('LOI, da tra ban cu:', loi, '| trang chu:', ma(TRINH, '/')); sys.exit(1)
print('XONG. Khach, Google, Google Ads vao binh thuong; 4 cong cu bi chan.')
