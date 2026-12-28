"""Runs the test build in an Android emulator and takes pictures. usage: android.py <apk> <output folder> <plan> ...
Plans that start with "off:" run with Wi-Fi and mobile data switched off; "turn:" runs in landscape; "tab:" on a tablet-size screen, "play:" in the shape that Google Play wants."""
import glob, json, os, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
apk, out, plans = sys.argv[1], sys.argv[2], sys.argv[3:]; P = 'art.pureeye.hindieasy'; D = f'/data/data/{P}'; os.makedirs(out, exist_ok=True); total = [0, 0]
def adb(*a, **k): return subprocess.run(['adb', *a], capture_output=True, timeout=k.pop('timeout', 120), **k)
def sh(c, **k): return adb('shell', c, **k).stdout.decode('utf-8', 'replace')
GPU = ['swiftshader_indirect', 'lavapipe', 'swangle_indirect']; born = 0
def alive():
    try: return b'ok' in adb('shell', 'echo ok', timeout=25).stdout
    except subprocess.TimeoutExpired: return False
def revive(): # the emulator itself sometimes ends (not the app); start it again with the same phone inside
    global born; born += 1; gpu = GPU[born % len(GPU)]
    print('!! the emulator has ended by itself, starting it again with', gpu, flush=True)
    for f in glob.glob('/tmp/emu*.log'): print(open(f, errors='replace').read()[-1500:])
    subprocess.run('pkill -9 qemu; adb kill-server', shell=True); time.sleep(4)
    subprocess.Popen([os.environ['ANDROID_HOME'] + '/emulator/emulator', '-avd', 'test', '-port', '5554', '-no-window', '-gpu', gpu, '-feature', '-HardwareDecoder', '-noaudio', '-no-boot-anim', '-camera-back', 'none', '-no-snapshot', '-no-metrics'], stdout=open(f'/tmp/emu{born}.log', 'w'), stderr=subprocess.STDOUT)
    for _ in range(100):
        time.sleep(3)
        try:
            if sh('getprop sys.boot_completed', timeout=20).strip() == '1': time.sleep(15); return
        except subprocess.TimeoutExpired: pass
    print('FAIL the emulator does not start any more'); sys.exit(2)
if apk != '-': print(adb('install', '-r', '-g', apk, timeout=600).stdout.decode()[-200:])
def shot(n): open(os.path.join(out, n + '.png'), 'wb').write(adb('exec-out', 'screencap', '-p').stdout)
if any('store' in p for p in plans): # a tidy status line for the store pictures
    sh('settings put global sysui_demo_allowed 1'); [sh('am broadcast -a com.android.systemui.demo -e command ' + c) for c in ('enter', 'clock -e hhmm 0930', 'battery -e level 100 -e plugged false', 'notifications -e visible false', 'network -e wifi show -e level 4 -e fully true', 'network -e mobile hide')]
def run(plan):
    mode, _, p = plan.rpartition(':')
    if 're' in mode.split('+'): print('installed again over the old one:', adb('install', '-r', '-g', apk, timeout=600).stdout.decode().strip()[-60:])
    sh('cmd connectivity airplane-mode ' + ('enable' if 'off' in mode else 'disable') + '; settings put global hide_error_dialogs 1'); time.sleep(8)
    if 'off' not in mode: # the emulator sometimes starts with mobile data only; then the app rightly waits for Wi-Fi
        for k in range(24):
            if 'connected to' in sh('cmd wifi status'): break
            if k % 8 == 3: sh('svc wifi disable; sleep 2; svc wifi enable')
            time.sleep(4)
        else: print('note: the emulator has no Wi-Fi, only mobile data', flush=True)
    if 'off' in mode: r = sh('ping -c 2 -W 2 8.8.8.8 2>&1'); good = 'unreachable' in r or '0 received' in r; print('PASS' if good else 'FAIL', 'the phone has no internet'); total[not good] += 1
    sh('wm user-rotation lock ' + ('1' if 'turn' in mode else '0') + '; settings put system accelerometer_rotation 0; settings put system user_rotation ' + ('1' if 'turn' in mode else '0')); sh('wm size 1600x2560; wm density 320' if 'tab' in mode else 'wm size 1080x1920; wm density 420' if 'play' in mode else 'wm size reset; wm density reset')
    if 'turn' in mode: sh('settings put system accelerometer_rotation 1'); print('turned:', adb('emu', 'rotate').stdout.decode().strip()); time.sleep(4); print(sh('dumpsys window displays | grep -m2 -iE "cur=|mCurrentRotation|rotation="').strip()[:300])
    cfg = dict(HE_PLAN=p, HE_SITE=os.environ.get('HE_SITE', 'http://10.0.2.2:8788')); cfg.update(HE_LESSONS=cfg['HE_SITE'] + '/lessons') if 'update' in p else None; adb('shell', f'run-as {P} sh -c "cat > {D}/hindieasy.json; rm -f {D}/test.log"', input=json.dumps(cfg).encode())
    sh(f'am force-stop {P}'); sh(f'am start -n {P}/.MainActivity'); print('#', plan, flush=True); seen, t0, done, ok_at = 0, time.time(), False, time.time()
    while time.time() - t0 < float(os.environ.get('HE_LIMIT', 900)):
        if time.time() - ok_at > 20:
            if not alive(): return False
            ok_at = time.time()
        lines = sh(f'run-as {P} cat {D}/test.log').replace('\r', '').split('\n')[:-1]; lines = [] if lines and 'No such file' in lines[0] else lines
        for l in lines[seen:]:
            if l.startswith('SHOT '): shot((mode + '-' if mode else '') + l[5:].strip())
            else: print(l, flush=True)
            total[0] += l.startswith('PASS'); total[1] += l.startswith('FAIL'); done |= l.startswith('END ')
            if l == 'NOTIFY': time.sleep(45); sh('cmd statusbar expand-notifications'); time.sleep(3); shot('notification-list'); sh('cmd statusbar collapse')
            if l.startswith('BACK'): sh('input keyevent 4')
        seen = max(seen, len(lines))
        if done or (seen and not lines[seen:] and not sh(f'pidof {P}').strip() and len(sh(f'run-as {P} cat {D}/test.log').split('\n')) - 1 <= seen): break
        time.sleep(.4)
    else: print('FAIL', plan, 'took too long'); total[1] += 1; shot('stuck-' + p.split(',')[0])
    if not seen: print('FAIL', plan, 'did not start'); total[1] += 1; shot('nostart'); print(sh('logcat -d -t 200 *:E')[-5000:])
    return True
for plan in plans:
    for k in range(3):
        before = list(total)
        try: good = run(plan)
        except subprocess.TimeoutExpired: good = False
        if good and alive(): break
        total[:] = before; revive()
    else: print('FAIL', plan, 'the emulator ended three times'); total[1] += 1
print(f'TOTAL good {total[0]} bad {total[1]}'); sys.exit(1 if total[1] else 0)
