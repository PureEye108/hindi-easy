"""Makes a small test website: the real pages and subtitles, but videos drawn by ffmpeg. usage: make_site.py <folder>"""
import json, os, shutil, subprocess, sys, tempfile
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'web'); out = sys.argv[1]
shutil.rmtree(out, ignore_errors=True); shutil.copytree(here, out, ignore=shutil.ignore_patterns('audio', 'fonts')) # the app has those inside
def film(name, sec, rate, i):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'testsrc2=s=640x360:r=25:d={sec},hue=h={i * 4}', '-f', 'lavfi', '-i', f'sine=f={300 + i * 5}:d={sec}', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-b:v', rate, '-minrate', rate, '-maxrate', rate, '-bufsize', rate, '-x264-params', 'nal-hrd=cbr', '-c:a', 'aac', '-movflags', '+faststart', os.path.join(out, 'video', name + '.mp4')], check=True)
ids = list(json.load(open(os.path.join(out, 'video', 'list.json'), encoding='utf-8'))['ids'])
for i, n in enumerate(ids): film(n, 49 if n == 'q1' else 3, '1600k' if n == 'q1' else '300k', i)
# two long lessons, as the website will have them
full = [dict(id=f'f0{k}', no=k, src='q1', title=f'Test lesson {k}', vi=f'Bài thử {k}', dur=20, parts=[[0, 'Hello', 'Xin chào'], [10, 'Again', 'Lần nữa']]) for k in (1, 2)]
json.dump(full, open(os.path.join(out, 'video', 'full.json'), 'w', encoding='utf-8'), ensure_ascii=False)
for v in full:
    film(v['id'], 20, '500k', 90 + v['no'])
    for e in ('jpg', 'en.vtt', 'vi.vtt'): shutil.copy(os.path.join(out, 'video', 'q1.' + e), os.path.join(out, 'video', f"{v['id']}.{e}"))
print(len(ids) + 2, 'videos', round(sum(os.path.getsize(os.path.join(out, 'video', f)) for f in os.listdir(os.path.join(out, 'video'))) / 1e6, 1), 'MB')

if '--videos' in sys.argv: sys.exit(0)
# new lessons, as the job on GitHub publishes them: 2 = good (one lesson more, one with another title, a new recording), 3 = broken pages (must be taken back), 4 = good again
root = os.path.join(here, '..'); tool = os.path.join(root, 'tools', 'lessons'); les = os.path.join(out, 'lessons'); os.makedirs(les)
subprocess.run(['cargo', 'build', '--release', '--quiet', '--manifest-path', os.path.join(tool, 'Cargo.toml')], check=True); prog = os.path.join(tool, 'target', 'release', 'lessons')
subprocess.run([prog, 'built', root, os.path.join(les, 'built-test.json')], check=True); prev = '-'
base = json.load(open(os.path.join(root, 'lessons.json')))['n']
with tempfile.TemporaryDirectory() as tmp:
    for d in ('web', 'layer'): shutil.copytree(os.path.join(root, d), os.path.join(tmp, d))
    os.makedirs(os.path.join(tmp, 'src-tauri', 'src')); shutil.copy(os.path.join(root, 'src-tauri', 'src', 'content.rs'), os.path.join(tmp, 'src-tauri', 'src'))
    def change(f, a, b): q = os.path.join(tmp, f); s = open(q, encoding='utf-8').read(); assert a in s, (f, a); open(q, 'w', encoding='utf-8', newline='').write(s.replace(a, b, 1))
    def make(k):
        global prev
        subprocess.run([prog, 'pack', tmp, les, str(base + k), f'2027-01-0{k}', prev, os.path.join(les, 'built-test.json')], check=True); prev = os.path.join(les, f'lessons-{base + k}.json')
        j = json.load(open(os.path.join(les, 'latest.json'))); j['app'] = dict(version='9.9.9', page='http://127.0.0.1/', windows=dict(url='http://127.0.0.1:8788/app/setup.exe', size=0, b3=''), mac=dict(url='http://127.0.0.1:8788/app/mac.zip', size=0, b3=''), android=dict(url='http://127.0.0.1:8788/app/a.apk')) if k == 4 else None
        json.dump(j, open(os.path.join(les, f'latest-{k}.json'), 'w'))
    change('web/data/adv.js', '"title":"My childhood"', '"title":"My childhood, new title"')
    change('web/data/adv.js', '{"id":"m01"', '{"id":"m00","title":"A brand new lesson","can":"see that new lessons come by themselves","dialogue":["अमित|नमस्ते लान।|Hello Lan.|Chào Lan.","लान|नमस्ते अमित, आप कैसे हैं?|Hello Amit, how are you?|Chào Amit, bạn khỏe không?","अमित|मैं ठीक हूँ, धन्यवाद।|I am well, thank you.|Tôi khỏe, cảm ơn.","लान|यह नया पाठ है।|This is a new lesson.|Đây là bài học mới."],"vocab":["नया|new|mới","पाठ|lesson|bài học","ठीक|well, fine|khỏe","धन्यवाद|thank you|cảm ơn"],"grammar":[{"h":"New","p":"Something new.","ex":["यह नया है।|This is new.|Cái này mới."]}]},\n{"id":"m01"')
    one = sorted(os.listdir(os.path.join(tmp, 'web', 'audio', 'f')))[7]; open(os.path.join(tmp, 'web', 'audio', 'f', one), 'ab').write(bytes(3000000)) # big enough to see the download being cut
    open(os.path.join(les, 'changed.txt'), 'w').write(one); make(2)
    change('web/app.js', '(() => {', '(() => { this is broken'); make(3)
    change('web/app.js', '(() => { this is broken', '(() => {'); change('web/data/adv.js', 'My childhood, new title', 'My childhood, once more'); make(4)
os.remove(os.path.join(les, 'latest.json')); print(sorted((f, os.path.getsize(os.path.join(les, f))) for f in os.listdir(les)))
