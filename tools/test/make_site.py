"""Makes a small test website: the real pages and subtitles, but videos drawn by ffmpeg. usage: make_site.py <folder>"""
import json, os, shutil, subprocess, sys
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'web'); out = sys.argv[1]
shutil.rmtree(out, ignore_errors=True); shutil.copytree(here, out)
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
