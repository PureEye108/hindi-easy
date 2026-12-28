"""Runs the test build on this computer and takes a picture whenever the test asks for one.
usage: desktop.py <program> <output folder> <plan> [<plan> ...]   each plan is one start of the app; settings come from the environment (HE_SITE, HE_SIZE)"""
import os, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
exe, out, plans = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3:]
os.makedirs(out, exist_ok=True); d = os.environ.setdefault('HE_DIR', os.path.join(out, 'data')); log = os.path.join(d, 'test.log'); total = [0, 0]; tag = os.environ.get('HE_TAG', '')
def shot(name):
    p = os.path.join(out, f'{tag}{name}.png')
    if sys.platform == 'win32':
        subprocess.run(['powershell', '-NoProfile', '-Command', "Add-Type -A System.Windows.Forms,System.Drawing; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object Drawing.Bitmap $b.Width,$b.Height; [Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size); $i.Save('" + p + "')"])
    elif sys.platform == 'darwin': subprocess.run(['screencapture', '-x', p])
    else: subprocess.run(['import', '-window', 'root', p])
for plan in plans:
    if os.path.exists(log): os.remove(log)
    pr = subprocess.Popen([exe], env={**os.environ, 'HE_PLAN': plan, **({'HE_LESSONS': os.environ.get('HE_SITE', '') + '/lessons'} if 'update' in plan else {})}, stdout=open(os.path.join(out, 'program.log'), 'a'), stderr=subprocess.STDOUT)
    seen, t0, end = 0, time.time(), None; print('#', plan, flush=True)
    if sys.platform == 'darwin' and 'reminder' in plan: # the Mac asks the person; a script answers
        subprocess.Popen(['sh', '-c', f'sleep 9; screencapture -x "{out}/question.png"; for i in 1 2 3 4 5 6; do osascript tools/test/mac_allow.applescript 2>&1 | tail -c 1500 | tee /tmp/allow.txt; grep -q "ed Allow" /tmp/allow.txt && break; sleep 4; done; sleep 2; screencapture -x "{out}/answered.png"'])
    while time.time() - t0 < float(os.environ.get('HE_LIMIT', 900)):
        lines = open(log, encoding='utf-8', errors='replace').read().split('\n')[:-1] if os.path.exists(log) else []
        for l in lines[seen:]:
            if l.startswith('SHOT '): shot(l[5:].strip())
            else: print(l, flush=True)
            if l.startswith('PASS'): total[0] += 1
            if l.startswith('FAIL'): total[1] += 1
        seen = len(lines)
        if pr.poll() is not None: end = pr.returncode; break
        time.sleep(.15)
    if end is None: pr.kill(); print('FAIL', plan, 'took too long'); total[1] += 1; shot('stuck-' + plan.split(',')[0])
    elif end not in (0, 1, 7) or not lines: print('FAIL', plan, 'ended with', end); total[1] += 1
    time.sleep(1)
print(f'TOTAL good {total[0]} bad {total[1]}'); sys.exit(1 if total[1] else 0)
