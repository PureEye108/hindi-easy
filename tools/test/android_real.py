"""Starts the finished .apk (the one people get) in an emulator, without internet, and uses it with taps. usage: android_real.py <signed apk> <output folder>"""
import os, re, subprocess, sys, time
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
turned = False; apk, out = sys.argv[1:3]; P = 'art.pureeye.hindieasy'; os.makedirs(out, exist_ok=True); bad = 0
def adb(*a, **k): return subprocess.run(['adb', *a], capture_output=True, timeout=k.pop('timeout', 120), **k)
def sh(c, **k): return adb('shell', c, **k).stdout.decode('utf-8', 'replace')
def shot(n): open(os.path.join(out, 'real-' + n + '.png'), 'wb').write(adb('exec-out', 'screencap', '-p').stdout)
def ok(name, good, more=''):
    global bad; bad += not good; print('PASS' if good else 'FAIL', name, more, flush=True)
def words():
    sh('uiautomator dump /sdcard/u.xml'); x = sh('cat /sdcard/u.xml')
    return [(t or d, [int(v) for v in b]) for t, d, *b in re.findall(r'text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x) if t or d]
def alarms(): return len(re.findall(r'^\s+(?:RTC|RTC_WAKEUP|ELAPSED\w*) #\d+: Alarm\{[^\n]*' + P, sh('dumpsys alarm'), re.M))
def tap(name, wait=6, limit=60, scroll=False):
    t0 = time.time()
    while time.time() - t0 < limit:
        if any('responding' in t for t, _ in words()): sh('input keyevent 4'); [sh(f'input tap {(a + c) // 2} {(b + d) // 2}') for t, (a, b, c, d) in words() if t == 'Wait']; time.sleep(2)
        w = sorted(words(), key=lambda x: x[0].strip() != name) # the exact word first
        for t, (a, b, c, d) in w:
            if name.lower() in t.lower() and c > a and d > b: sh(f'input tap {(a + c) // 2} {(b + d) // 2}'); time.sleep(wait); return True
        if scroll: # further down on the page: push it up a little, in the middle of the screen
            W, H = map(int, re.findall(r'(\d+)x(\d+)', sh('wm size'))[-1]); W, H = (max(W, H), min(W, H)) if turned else (W, H); sh(f'input swipe {W // 2} {H * 7 // 10} {W // 2} {H * 4 // 10} 600'); time.sleep(2)
        time.sleep(1)
    print('not found:', name, [t for t, _ in words()][:40]); return False
print(sh('getprop ro.product.cpu.abilist').strip()); sh('settings put global hide_error_dialogs 1; am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS; cmd connectivity airplane-mode enable'); time.sleep(20); sh('logcat -c'); ok('no internet at all', '0 received' in sh('ping -c 2 -W 2 8.8.8.8') or 'unreachable' in sh('ping -c 1 -W 2 8.8.8.8 2>&1'))
r = adb('install', '-r', '--abi', 'arm64-v8a', apk, timeout=900); print((r.stdout + r.stderr).decode()[-300:]); ok('the finished app can be installed', b'Success' in r.stdout)
sh(f'am start -W -n {P}/.MainActivity'); time.sleep(25); shot('welcome'); ok('it runs', bool(sh(f'pidof {P}').strip()))
ok('start learning', tap('Start learning') or tap('Bắt đầu học', limit=5)); shot('today'); ok('open Lessons', tap('Lessons')); shot('lessons'); ok('open the first lesson', tap('Say hello', scroll=True)); shot('lesson')
def seen(x): return any(x in t for _ in range(4) for t, _ in words())
sh('input keyevent 4'); time.sleep(4); shot('back'); ok('back button: from the lesson to the list', seen('Follow the lesson marked'))
sh('input keyevent 4'); time.sleep(4); ok('back button: from the list to Today', seen("Today's study"))
ok('open More', tap('More')); ok('open Settings', tap('Settings')); shot('settings'); ok('switch the reminder on', tap('Remind me', 3))
print(sh(f'dumpsys package {P} | grep -i POST_NOTIF')); shot('question')
if any(t == 'Allow' for t, _ in words()): ok('the phone asks and the person allows it', tap('Allow'))
shot('reminder'); ok('the app says the reminder is on', any('Reminder is on' in t for t, _ in words()))
n = alarms(); ok('reminders are planned in the phone', n >= 10, f'({n})')
r = adb('install', '-r', '--abi', 'arm64-v8a', apk, timeout=900); sh(f'am start -W -n {P}/.MainActivity'); time.sleep(15); shot('after-update')
for _ in range(10):
    w = [t for t, _ in words()]
    if 'Today' in w: break
    time.sleep(3)
ok('after an update it opens without the welcome page', 'Today' in w and not any('Start learning' in t for t in w))
n = alarms(); ok('reminders are still planned after an update', n >= 10, f'({n})')
sh('settings put system accelerometer_rotation 1'); print('turned', adb('emu', 'rotate').stdout.decode().strip()); time.sleep(6); turned = True; shot('turned-today'); tap('Lessons'); shot('turned-lessons'); tap('Say hello', scroll=True); shot('turned-lesson')
w = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout; import struct; x, y = struct.unpack('>II', w[16:24]); ok('the phone lies on its side', x > y, f'({x} x {y})'); [adb('emu', 'rotate') for _ in range(3)]
adb('reboot'); time.sleep(20)
for _ in range(60):
    try:
        if sh('getprop sys.boot_completed', timeout=20).strip() == '1': break
    except subprocess.TimeoutExpired: pass
    time.sleep(3)
time.sleep(45); n = alarms(); ok('reminders are still planned after the phone was switched off and on', n >= 10, f'({n})')
sh(f'input keyevent 82; am start -W -n {P}/.MainActivity'); time.sleep(20); tap('More'); tap('Settings'); ok('switch the reminder off', tap('Remind me')); shot('reminder-off'); n = alarms(); ok('then no reminder is left in the phone', n == 0, f'({n})')
log = sh(f'logcat -d *:E | grep -iE "AndroidRuntime|hindi|reeye" | tail -40'); print(log); ok('no crash in the phone log', 'FATAL' not in log and 'NoSuchMethod' not in log and 'ClassNotFound' not in log)
print('TOTAL bad', bad); sys.exit(1 if bad else 0)
