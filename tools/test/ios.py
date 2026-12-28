"""Runs the test build in the iPhone/iPad simulator and takes pictures. usage: ios.py <Hindi Easy.app> <output folder> <device name> <plan> ..."""
import hashlib, json, os, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
app, out, dev, plans = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]; P = 'art.pureeye.hindieasy'; os.makedirs(out, exist_ok=True); total = [0, 0]
def sim(*a, **k):
    try: return subprocess.run(['xcrun', 'simctl', *a], capture_output=True, text=True, timeout=k.pop('timeout', 300), **k)
    except subprocess.TimeoutExpired as e: print('note: the simulator did not answer:', *a[:1], flush=True); return subprocess.CompletedProcess(e.cmd, 1, '', 'timeout')
last = ''
def picture(p): # a slow simulator still shows the page before; then it is taken again
    global last
    for _ in range(12):
        sim('io', u, 'screenshot', p); h = hashlib.md5(open(p, 'rb').read()).hexdigest() if os.path.exists(p) else ''
        if h != last: break
        time.sleep(1.5)
    last = h
all_ = [d | dict(rt=rt) for rt, l in json.loads(sim('list', 'devices', 'available', '-j').stdout)['devices'].items() if 'iOS' in rt for d in l]; pick = [d for d in all_ if dev in d['name']]
if not pick: print('no', dev, [d['name'] for d in all_]); sys.exit(2)
u = pick[-1]['udid']; sim('shutdown', 'all'); print(pick[-1]['name'], pick[-1]['rt']); sim('boot', u); sim('bootstatus', u, '-b', timeout=900); print(sim('install', u, app, timeout=600)); sim('privacy', u, 'grant', 'microphone', P)
sim('status_bar', u, 'override', '--time', '9:30', '--batteryState', 'charged', '--batteryLevel', '100', '--wifiBars', '3', '--cellularBars', '4')
data = sim('get_app_container', u, P, 'data').stdout.strip()
for plan in plans: # "turn:" = the phone lies on its side
    turn = plan.startswith('turn:'); plan = plan.removeprefix('turn:'); log = None
    for r, _, f in os.walk(data):
        if 'test.log' in f: os.remove(os.path.join(r, 'test.log'))
    if plan == 'store': print('waiting until the new iPhone has shown its own messages', flush=True); time.sleep(330)
    sim('terminate', u, P); env = {**os.environ, 'SIMCTL_CHILD_HE_PLAN': plan, 'SIMCTL_CHILD_HE_SITE': os.environ.get('HE_SITE', 'http://127.0.0.1:8788'), **({'SIMCTL_CHILD_HE_LESSONS': os.environ.get('HE_SITE', 'http://127.0.0.1:8788') + '/lessons'} if 'update' in plan else {})}; print('#', plan, sim('launch', u, P, env=env).stdout.strip(), flush=True); tap = subprocess.Popen(['xcodebuild', 'test-without-building', '-project', 'tools/test/allow/Allow.xcodeproj', '-scheme', 'Allow', '-destination', 'id=' + u, '-derivedDataPath', '/tmp/allow', '-only-testing:AllowUITests/AllowTests/' + ('testAllow' if 'reminder' in plan else 'testTurn')], stdout=open(os.path.join(out, 'allow.log'), 'w'), stderr=subprocess.STDOUT) if 'reminder' in plan or turn else None; seen, t0, done = 0, time.time(), False
    while time.time() - t0 < float(os.environ.get('HE_LIMIT', 900)):
        if not log:
            for r, _, f in os.walk(data):
                if 'test.log' in f: log = os.path.join(r, 'test.log')
        lines = open(log, encoding='utf-8', errors='replace').read().split('\n')[:-1] if log and os.path.exists(log) else []
        for l in lines[seen:]:
            if l.startswith('SHOT '): picture(os.path.join(out, ('turn-' if turn else '') + l[5:].strip() + '.png')); open(os.path.join(os.path.dirname(log), 'ack'), 'w').write(l[5:].strip())
            else: print(l, flush=True)
            if l == 'NOTIFY': # another app comes to the front; the reminder must appear there
                n0 = time.time(); sim('launch', u, 'com.apple.Preferences')
                while time.time() - n0 < 24:
                    if time.time() - n0 > 11: sim('io', u, 'screenshot', os.path.join(out, f'notification-after-{time.time() - n0:.0f}s.png'))
                    time.sleep(1)
                sim('launch', u, P)
            total[0] += l.startswith('PASS'); total[1] += l.startswith('FAIL'); done |= l.startswith('END ') or l.startswith('the app is ended')
        seen = len(lines)
        if done: time.sleep(2); break
        time.sleep(.3)
    else: print('FAIL', plan, 'took too long'); total[1] += 1; sim('io', u, 'screenshot', os.path.join(out, 'stuck-' + plan.split(',')[0] + '.png'))
print(f'TOTAL good {total[0]} bad {total[1]}'); sys.exit(1 if total[1] else 0)
