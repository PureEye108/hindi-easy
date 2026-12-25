"""Brings the newest lessons, voices and pages of the website into the app.
usage: python tools/sync.py ["Z:\\software\\Hindi learning\\site\\public"]   (only reads there; writes only in web/ of this project)
Ends with 0 = something new was copied and the version went up, 3 = nothing new, 1 = the website changed in a way the app does not understand."""
import filecmp, json, os, re, shutil, sys
HERE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); WEB = os.path.join(HERE, 'web')
SRC = sys.argv[1] if len(sys.argv) > 1 else r'Z:\software\Hindi learning\site\public'
# places in the website's code that the app holds on to (see layer/ and src-tauri/build.rs)
NEED = {'index.html': ['<link rel="stylesheet" href="/app.css">', '<script src="/translit.js"></script>', '<script src="/app.js"></script>', 'width=device-width, initial-scale=1'],
        'app.js': ['fetch("/api" + path', '"/video/list.json"', '"/video/full.json"', 'class="card film', 'id="auth"', 'id="s-remind"', 'data-guest', 'data-lang', 'window.addEventListener("hashchange", route)', 'let L = null; // running lesson', 'const lessonCards'],
        'guest.js': ['KEY = "hp_guest"', 'function schedule(c, grade, today)', 'hasProgress', 'pack:']}
def files(d): return {os.path.relpath(os.path.join(r, f), d).replace('\\', '/') for r, _, l in os.walk(d) for f in l}
if not os.path.isfile(os.path.join(SRC, 'index.html')): sys.exit(f'The website was not found in {SRC}')
bad = [(f, x) for f, l in NEED.items() for x in l if x not in open(os.path.join(SRC, f), encoding='utf-8').read()]
if bad: print('The website has changed in places the app needs. Please ask Claude to look at:'); [print('  ', f, '->', x) for f, x in bad]; sys.exit(1)
# not for the app: test pages, and the long lessons (the app reads their list, covers and subtitles from the website when it loads the videos)
SKIP = re.compile(r'(^|/)\.|^iphone\.html$|^test/|^video/(test_|f\d|full\.json|.*\.(m3u8|ts|tmp)$)|\.mp4$')
src = {f for f in files(SRC) if not SKIP.search(f)}; old = files(WEB) - {'video/sizes.json'}
new, gone = [f for f in sorted(src) if f not in old or not filecmp.cmp(os.path.join(SRC, f), os.path.join(WEB, f), shallow=False)], sorted(old - src)
for f in new: os.makedirs(os.path.dirname(os.path.join(WEB, f)), exist_ok=True); shutil.copyfile(os.path.join(SRC, f), os.path.join(WEB, f))
for f in gone: os.remove(os.path.join(WEB, f))
v = os.path.join(SRC, 'video'); sizes = {f: os.path.getsize(os.path.join(v, f)) for f in sorted(os.listdir(v)) if f.endswith('.mp4') and not f.startswith('test_') and '.tmp' not in f}; sp = os.path.join(WEB, 'video', 'sizes.json')
if sizes and (not os.path.exists(sp) or json.load(open(sp)) != sizes): json.dump(sizes, open(sp, 'w')); new.append('video/sizes.json')
print(f'{len(new)} new or changed files, {len(gone)} removed'); [print('  ', f) for f in new[:20]]
if not new and not gone: sys.exit(3)
if '--keep-version' not in sys.argv:
    p = os.path.join(HERE, 'src-tauri', 'tauri.conf.json'); t = open(p, encoding='utf-8').read(); a, b, c = map(int, re.search(r'"version": "(\d+)\.(\d+)\.(\d+)"', t).groups()); n = f'{a}.{b}.{c + 1}'
    open(p, 'w', encoding='utf-8', newline='\n').write(t.replace(f'"version": "{a}.{b}.{c}"', f'"version": "{n}"'))
    p = os.path.join(HERE, 'src-tauri', 'Cargo.toml'); t = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8', newline='\n').write(re.sub(r'(?m)^version = "[\d.]+"', f'version = "{n}"', t, count=1))
    p = os.path.join(HERE, 'src-tauri', 'Cargo.lock'); t = open(p, encoding='utf-8').read(); open(p, 'w', encoding='utf-8', newline='\n').write(re.sub(r'(name = "hindi-easy"\nversion = ")[\d.]+', rf'\g<1>{n}', t)); print('new version', n)
