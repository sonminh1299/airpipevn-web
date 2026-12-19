"""Đẩy file đã thay đổi lên hosting DirectAdmin qua API (cổng 2222).
FTP (cổng 21) của hosting chặn IP nước ngoài nên không dùng được từ GitHub."""
import os, sys, subprocess, base64, urllib.request, urllib.parse, mimetypes, uuid, time

HOST = 'https://babyshark.maychu.cloud:2222'
USER = os.environ.get('DA_USER') or 'airpipev6b08'
KEY = os.environ.get('DA_KEY', '')
ROOT = '/domains/airpipevn.com/public_html/'
SKIP = ('.github/', '_hang-doi/', '_hang-doi-zh/', 'zh/', 'README.md', '.gitignore', 'tools/', '.mcp.json')  # zh/ = web tieng Trung airpipecongnghiep.com, day bang deploy-zh.py
TEXT = ('.html', '.css', '.js', '.xml', '.txt', '.json', '.svg', '.htaccess', '.webmanifest')

if not KEY:
    sys.exit('Thiếu secret DA_KEY (Login Key DirectAdmin).')
AUTH = 'Basic ' + base64.b64encode(f'{USER}:{KEY}'.encode()).decode()

def call(data, ctype):
    req = urllib.request.Request(HOST + '/CMD_API_FILE_MANAGER', data=data, method='POST',
                                 headers={'Authorization': AUTH, 'Content-Type': ctype})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')

def put(rel):
    d, n = os.path.split(ROOT + rel)
    raw = open(rel, 'rb').read()
    if rel.endswith(TEXT) or os.path.basename(rel).startswith('.'):
        body = urllib.parse.urlencode({'action': 'edit', 'path': d, 'filename': n,
                                       'text': raw.decode('utf-8')}).encode()
        t = call(body, 'application/x-www-form-urlencoded')
        if 'error=0' in t:
            return 'sua'
    # file nhị phân (ảnh, ico): xóa bản cũ trước để tải lên ghi đè được
    try:
        call(urllib.parse.urlencode({'action': 'multiple', 'button': 'delete', 'path': d,
                                     'select0': d + '/' + n}).encode(), 'application/x-www-form-urlencoded')
    except Exception:
        pass
    b = uuid.uuid4().hex
    parts = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
             for k, v in (('action', 'upload'), ('path', d))]
    ct = mimetypes.guess_type(n)[0] or 'application/octet-stream'
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file1"; filename="{n}"\r\nContent-Type: {ct}\r\n\r\n'.encode() + raw + b'\r\n')
    parts.append(f'--{b}--\r\n'.encode())
    t = call(b''.join(parts), f'multipart/form-data; boundary={b}')
    if 'error=0' not in t:
        raise RuntimeError(f'{rel}: {t[:300]}')
    return 'tai len'

def files():
    before = os.environ.get('BEFORE', '')
    if os.environ.get('FULL') == '1' or not before or set(before) == {'0'}:
        out = subprocess.check_output(['git', 'ls-files'], text=True)
    else:
        out = subprocess.check_output(['git', 'diff', '--name-only', '--diff-filter=AMR', before, 'HEAD'], text=True)
    return [f for f in out.split('\n') if f and not f.startswith(SKIP) and os.path.isfile(f)]

fl = files()
print(f'{len(fl)} file cần đẩy')
err = 0
for f in fl:
    try:
        print(put(f), f)
    except Exception as e:
        err += 1; print('LỖI', e)
    time.sleep(0.3)
# file đã xóa khỏi git: xóa luôn trên hosting (chỉ khi đẩy theo thay đổi)
before = os.environ.get('BEFORE', '')
if os.environ.get('FULL') != '1' and before and set(before) != {'0'}:
    gone = subprocess.check_output(['git', 'diff', '--name-only', '--diff-filter=D', before, 'HEAD'], text=True)
    for f in [x for x in gone.split('\n') if x and not x.startswith(SKIP)]:
        d, n = os.path.split(ROOT + f)
        try:
            t = call(urllib.parse.urlencode({'action': 'multiple', 'button': 'delete', 'path': d,
                                             'select0': d + '/' + n}).encode(), 'application/x-www-form-urlencoded')
            print('xoa', f, t[:60])
        except Exception as e:
            print('LỖI xóa', f, e)
sys.exit(1 if err else 0)
