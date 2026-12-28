"""Copies the website into a folder, reading only what is new. It only looks; it never changes anything on the website.
usage: python tools/fetch.py <folder for the copy> [--all]     --all = also compare every recording and picture, even when the pages did not change
Ends with 0 = there is something new, 3 = nothing new, 4 = the website is being changed at this moment (try again later), 1 = the website cannot be read."""
import base64, concurrent.futures, json, os, re, shutil, sys, time, urllib.error, urllib.request
from blake3 import blake3
HERE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); WEB = os.path.join(HERE, 'web'); OUT = sys.argv[1]
# the first address serves files without using up the daily free limit of the website's Worker; the second is the public one
FROM = [x for x in os.environ.get('HE_FROM', 'https://hindi-learning.pureeyephotography.workers.dev https://hindi.pureeye.art').split() if x]
KIND = {'html': 'text/html', 'js': 'javascript', 'css': 'text/css', 'json': 'json', 'mp3': 'audio', 'jpg': 'image', 'vtt': 'vtt', 'woff2': 'font', 'mp4': 'video', 'png': 'image', 'svg': 'svg'}
def tag(data, name): return blake3(base64.b64encode(data) + name.rsplit('.', 1)[1].encode()).hexdigest()[:32] # = the ETag of the website's host
def ask(path, method='GET', head={}):
    for i in range(5):
        for base in FROM:
            try:
                r = urllib.request.urlopen(urllib.request.Request(base + '/' + path, method=method, headers={'user-agent': 'HindiEasy-lessons', **head}), timeout=60)
                kind = r.headers.get('content-type') or ''
                if path and KIND[path.rsplit('.', 1)[1]] not in kind: return None, '', 0 # the website answers missing files with its front page
                return r.read(), (r.headers.get('etag') or '').removeprefix('W/').strip('"'), int((r.headers.get('content-range') or '').split('/')[-1] or r.headers.get('content-length') or 0)
            except urllib.error.HTTPError as e:
                if e.code == 404: return None, '', 0
            except Exception: pass
        time.sleep(2 + 4 * i)
    sys.exit(f'The website does not answer: {path}')
def local(p): f = os.path.join(WEB, p); return open(f, 'rb').read() if os.path.isfile(f) else None
def keep(p, data): f = os.path.join(OUT, p); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(data)
def many(f, l):
    with concurrent.futures.ThreadPoolExecutor(16) as ex: return list(ex.map(f, l))
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
# 1. the pages, and every file they name
index, first, _ = ask(''); index = index or b''
if b'/app.js' not in index: sys.exit('The front page of the website looks different.')
pages = sorted(set(re.findall(r'(?:src|href)="/([\w./-]+\.(?:js|css))"', index.decode()))); got = dict(zip(pages, many(ask, pages))); js = b'\n'.join(got[p][0] or b'' for p in pages).decode()
more = set(re.findall(r'"/((?:data|audio|video)/[\w-]+\.json)"', js)) | {'data/' + x for x in re.findall(r'ytj\("([\w-]+\.json)"\)', js)} | {'audio/manifest.json', 'video/list.json', 'video/full.json'}
fonts = set(re.findall(r'url\(["\']?/([\w./-]+)', got['app.css'][0].decode())); names = sorted(more | {f for f in fonts if local(f) is None}); got.update(zip(names, many(ask, names)))
gone = [p for p, r in got.items() if r[0] is None]
if gone: sys.exit(f'Named by the website but not there: {gone}')
keep('index.html', index); [keep(p, r[0]) for p, r in got.items()]; [keep(f, local(f)) for f in fonts if f not in got]
new = [p for p, r in [('index.html', (index,)), *got.items()] if local(p) != r[0]]; print(len(new), 'pages changed:', ' '.join(new[:30]))
# these change with every video that goes to YouTube; alone they are no reason for a new lesson pack (the app reads the list of the long videos from the website anyway)
QUIET = {'data/yt.json', 'data/ytlater.json', 'data/playlists.json', 'data/packs.json', 'video/full.json'}; new = [p for p in new if p not in QUIET]
if not new and '--all' not in sys.argv: sys.exit(3)
# 2. recordings, covers and subtitles: those that are missing here, and those whose tag is another one now
clips = json.loads(got['audio/manifest.json'][0])['clips']; lst = json.loads(got['video/list.json'][0]); full = json.loads(got['video/full.json'][0])
files = sorted({f"audio/{v}/{c['id']}.mp3" for c in clips.values() for v in 'fmn' if c.get(v)}) + [f'video/{i}.{e}' for i in lst['ids'] for e in ['jpg', *(l[0] + '.vtt' for l in lst['langs'])]]
def one(p):
    d = local(p)
    if d is not None and ask(p, 'HEAD')[1] in ('', tag(d, p)): keep(p, d); return 0
    d, t, _ = ask(p)
    if d is None: return p
    if len(t) == 32 and t != tag(d, p): sys.exit(f'{p} arrived damaged')
    keep(p, d); return 1
r = many(one, files); lost = [x for x in r if isinstance(x, str)]; print(len(files), 'recordings, covers and subtitles,', r.count(1), 'new or changed,', len(lost), 'not there', lost[:5])
vids = [f'{i}.mp4' for i in [*lst['ids'], *(v['id'] for v in full)]]; sizes = dict(zip(vids, [x[2] for x in many(lambda f: ask('video/' + f, head={'range': 'bytes=0-0'}), vids)])); keep('video/sizes.json', json.dumps({k: v for k, v in sizes.items() if v}).encode())
print(len(vids), 'videos,', round(sum(sizes.values()) / 1e9, 2), 'GB,', [k for k, v in sizes.items() if not v][:9], 'without a size')
# 3. did somebody publish in the meantime?
if any(ask(p, 'HEAD')[1] != t for p, t in [('app.js', got['app.js'][1]), ('audio/manifest.json', got['audio/manifest.json'][1]), ('data/adv.js', got['data/adv.js'][1] if 'data/adv.js' in got else '')] if t) or ask('')[0] != index: print('The website is being changed right now.'); sys.exit(4)
if not new and 1 not in r and not lost: sys.exit(3)
