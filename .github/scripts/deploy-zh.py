"""Day web tieng Trung (thu muc zh/) len airpipecongnghiep.com qua API DirectAdmin (may chu melody).
Can secret DA_KEY_ZH (Login Key DirectAdmin cua tai khoan airpipec6ae6, quyen CMD_API_FILE_MANAGER)."""
import os, sys, subprocess, base64, urllib.request, urllib.parse, mimetypes, uuid, time, json, glob

HOST = 'https://melody.maychu.cloud:2222'
USER = os.environ.get('DA_USER_ZH') or 'airpipec6ae6'
KEY = os.environ.get('DA_KEY_ZH', '')
ROOT = '/domains/airpipecongnghiep.com/public_html/'
PRE = 'zh/'
SITE = 'https://airpipecongnghiep.com'
TEXT = ('.html', '.css', '.js', '.xml', '.txt', '.json', '.svg', '.htaccess', '.webmanifest')

if not KEY:
    sys.exit('Thieu secret DA_KEY_ZH (Login Key DirectAdmin cua airpipecongnghiep.com).')
AUTH = 'Basic ' + base64.b64encode(f'{USER}:{KEY}'.encode()).decode()

def call(data, ctype):
    req = urllib.request.Request(HOST + '/CMD_API_FILE_MANAGER', data=data, method='POST',
                                 headers={'Authorization': AUTH, 'Content-Type': ctype})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')

def put(rel):
    local = rel
    d, n = os.path.split(ROOT + rel[len(PRE):])
    raw = open(local, 'rb').read()
    if n.endswith(TEXT) or n.startswith('.'):
        body = urllib.parse.urlencode({'action': 'edit', 'path': d, 'filename': n, 'text': raw.decode('utf-8')}).encode()
        if 'error=0' in call(body, 'application/x-www-form-urlencoded'):
            return 'sua'
    try:
        call(urllib.parse.urlencode({'action': 'multiple', 'button': 'delete', 'path': d, 'select0': d + '/' + n}).encode(),
             'application/x-www-form-urlencoded')
    except Exception:
        pass
    b = uuid.uuid4().hex
    parts = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in (('action', 'upload'), ('path', d))]
    ct = mimetypes.guess_type(n)[0] or 'application/octet-stream'
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file1"; filename="{n}"\r\nContent-Type: {ct}\r\n\r\n'.encode() + raw + b'\r\n')
    parts.append(f'--{b}--\r\n'.encode())
    t = call(b''.join(parts), f'multipart/form-data; boundary={b}')
    if 'error=0' not in t:
        raise RuntimeError(f'{rel}: {t[:300]}')
    return 'tai len'

before = os.environ.get('BEFORE', '')
if os.environ.get('FULL') == '1' or not before or set(before) == {'0'}:
    out = subprocess.check_output(['git', 'ls-files', PRE], text=True)
else:
    out = subprocess.check_output(['git', 'diff', '--name-only', '--diff-filter=AMR', before, 'HEAD', '--', PRE], text=True)
fl = [f for f in out.split('\n') if f and os.path.isfile(f)]
print(f'{len(fl)} file can day')
err = 0
for f in fl:
    try:
        print(put(f), f)
    except Exception as e:
        err += 1; print('LOI', e)
    time.sleep(0.3)

# IndexNow (Bing...) cho trang moi/sua
pages = [f[len(PRE):] for f in fl if f.endswith('.html') and f.count('/') == 1 and not f.endswith(('thanks.html', '404.html'))]
urls = [SITE + '/' + ('' if p == 'index.html' else p) for p in pages]
keys = [os.path.basename(k)[:-4] for k in glob.glob(PRE + '*.txt') if len(os.path.basename(k)) == 36]
if urls and keys:
    try:
        body = json.dumps({'host': 'airpipecongnghiep.com', 'key': keys[0], 'keyLocation': f'{SITE}/{keys[0]}.txt', 'urlList': urls}).encode()
        r = urllib.request.urlopen(urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                   headers={'Content-Type': 'application/json; charset=utf-8'}), timeout=30)
        print('IndexNow:', r.status, urls)
    except Exception as e:
        print('Canh bao IndexNow:', e)
sys.exit(1 if err else 0)
