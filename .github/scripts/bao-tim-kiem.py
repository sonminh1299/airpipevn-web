"""Bao cho cong cu tim kiem biet trang moi/sua sau khi day len hosting.
- IndexNow (Bing, Copilot, Yandex, Naver, Seznam): gui danh sach URL. Khoa cong khai nam o file <khoa>.txt goc web.
- Google: gui lai sitemap qua Search Console API neu co secret GSC_SA_JSON (tai khoan dich vu da duoc them vao Search Console).
Khong bao gio lam hong buoc dang bai: moi loi chi in ra canh bao.
"""
import glob, json, os, subprocess, urllib.request, urllib.parse

SITE = 'https://airpipevn.com'
before = os.environ.get('BEFORE', '')
try:
    if not before or set(before) == {'0'}:
        raise ValueError
    out = subprocess.check_output(['git', 'diff', '--name-only', '--diff-filter=AMR', before, 'HEAD'], text=True)
except Exception:
    out = ''
pages = [f for f in out.split('\n') if f.endswith('.html') and '/' not in f and f != 'cam-on.html']
urls = [SITE + '/' + ('' if f == 'index.html' else f) for f in pages]
print('URL moi/sua:', urls)

keys = [os.path.basename(k)[:-4] for k in glob.glob('*.txt') if len(os.path.basename(k)) == 36]
if urls and keys:
    body = json.dumps({'host': 'airpipevn.com', 'key': keys[0], 'keyLocation': f'{SITE}/{keys[0]}.txt', 'urlList': urls}).encode()
    try:
        r = urllib.request.urlopen(urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                   headers={'Content-Type': 'application/json; charset=utf-8'}), timeout=30)
        print('IndexNow:', r.status)
    except Exception as e:
        print('Canh bao IndexNow:', e)

sa = os.environ.get('GSC_SA_JSON', '').strip()
force = os.environ.get('FORCE', '') == 'true'
if (urls or force) and sa:
    try:
        from google.oauth2 import service_account
        from google.auth.transport.requests import Request
        cred = service_account.Credentials.from_service_account_info(json.loads(sa), scopes=['https://www.googleapis.com/auth/webmasters'])
        cred.refresh(Request())
        site = urllib.parse.quote('sc-domain:airpipevn.com', safe='')
        smap = urllib.parse.quote(SITE + '/sitemap.xml', safe='')
        req = urllib.request.Request(f'https://www.googleapis.com/webmasters/v3/sites/{site}/sitemaps/{smap}', method='PUT',
                                     headers={'Authorization': 'Bearer ' + cred.token, 'Content-Length': '0'})
        print('Google sitemap:', urllib.request.urlopen(req, timeout=30).status)
    except Exception as e:
        print('Canh bao Google sitemap:', e)
elif urls:
    print('Chua co GSC_SA_JSON: bo qua buoc gui sitemap cho Google (Google van tu doc sitemap).')
