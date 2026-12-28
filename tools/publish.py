"""Used by .github/workflows/lessons.yml. Looks whether the website has something new, makes a lesson pack, and publishes it after the tests.
  publish.py look [--all]   reads the website; says on GitHub's output what to do next: todo = nothing | app | test
  publish.py done           publishes the tested pack and keeps the new lessons in the project
  publish.py first          only brings the newest lessons into the project (before a new version of the app is built)
Everything lies in the folder pub/: the lists that are published now, and pub/new/ with what comes next."""
import datetime, glob, json, os, re, shutil, subprocess, sys
HERE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.chdir(HERE); TMP = os.environ.get('RUNNER_TEMP', '/tmp'); TAG = 'lessons'; TOOL = 'tools/lessons/target/release/lessons'
def run(*a, ok=(0,), **k): print('+', *a, flush=True); r = subprocess.run(a, **k); (r.returncode in ok) or sys.exit(f'{a[0]} {a[1] if len(a) > 1 else ""} ended with {r.returncode}'); return r
def gh(*a, **k): return run('gh', *a, **k)
def out(**k): print(k); open(os.environ.get('GITHUB_OUTPUT', '/dev/null'), 'a').writelines(f'{a}={b}\n' for a, b in k.items())
def lessons(): return json.load(open('lessons.json'))
def number(n, day): open('lessons.json', 'w', newline='\n').write(json.dumps({'n': n, 'day': day}) + '\n')
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=7)).strftime('%Y-%m-%d') # in Da Nang
def website(*more): # 1 = something new is now in web/
    c = run(sys.executable, 'tools/fetch.py', f'{TMP}/site', *more, ok=(0, 3, 4)).returncode
    if c == 4: out(todo='nothing'); sys.exit(0) # the website is being published at this moment; the next run takes it
    return c == 0 and run(sys.executable, 'tools/sync.py', f'{TMP}/site', ok=(0, 3)).returncode == 0
def commit(text): # only the lessons, never program code
    run('git', 'config', 'user.name', 'PureEye108'); run('git', 'config', 'user.email', 'PureEye108@users.noreply.github.com'); run('git', 'add', '-A', 'web', 'lessons.json')
    if run('git', 'diff', '--cached', '--quiet', ok=(0, 1)).returncode: run('git', 'commit', '-qm', text); run('git', 'pull', '-q', '--rebase', 'origin', os.environ.get('GITHUB_REF_NAME', 'main')); run('git', 'push', '-q', 'origin', 'HEAD:' + os.environ.get('GITHUB_REF_NAME', 'main')); return True
def app_info(): # what the newest published version of the app says about itself (made by release.yml)
    r = subprocess.run(['gh', 'release', 'download', '-p', 'app.json', '-D', 'pub', '--clobber'], capture_output=True, text=True); return json.load(open('pub/app.json')) if r.returncode == 0 else None
what = sys.argv[1]
if what == 'first':
    if website('--all'): number(lessons()['n'] + 1, today); commit(f'Lessons {lessons()["n"]} from the website ({today})')
    out(todo='nothing'); sys.exit(0)
if what == 'look':
    shutil.rmtree('pub', ignore_errors=True); os.makedirs('pub/new')
    if subprocess.run(['gh', 'release', 'download', TAG, '-D', 'pub', '-p', 'latest.json', '-p', 'built-*.json']).returncode or not glob.glob('pub/built-*.json'): print('No version of the app that loads lessons by itself is published yet.'); out(todo='nothing'); sys.exit(0)
    latest = json.load(open('pub/latest.json')); gh('release', 'download', TAG, '-D', 'pub', '-p', latest['index'])
    # GitHub stops a timetable after 60 days without any change in the project; a small sign of life keeps it going
    age = (datetime.datetime.now(datetime.timezone.utc).timestamp() - int(subprocess.run(['git', 'log', '-1', '--format=%ct'], capture_output=True, text=True).stdout)) / 86400
    if age > 40: run('git', 'config', 'user.name', 'PureEye108'); run('git', 'config', 'user.email', 'PureEye108@users.noreply.github.com'); run('git', 'commit', '-q', '--allow-empty', '-m', 'Still looking for new lessons'); run('git', 'push', '-q', 'origin', 'HEAD:main')
    run('git', 'worktree', 'add', '-f', '--detach', f'{TMP}/old', 'HEAD') # the app for the test is built from the lessons before, so that it must really take the new ones
    website(*(['--all'] if '--all' in sys.argv or datetime.datetime.now().weekday() == 6 and datetime.datetime.now().hour < 5 else []))
    run('cargo', 'build', '--release', '--quiet', '--manifest-path', 'tools/lessons/Cargo.toml'); run(TOOL, 'built', f'{TMP}/old', 'pub/built-head.json')
    n = max(latest['n'], lessons()['n']) + 1; c = run(TOOL, 'pack', '.', 'pub/new', str(n), today, 'pub/' + latest['index'], *sorted(glob.glob('pub/built-*.json')), ok=(0, 3)).returncode; app = app_info()
    if c == 3: # the same lessons as before; perhaps a new version of the app
        if app != latest.get('app'): latest['app'] = app; json.dump(latest, open('pub/new/latest.json', 'w'), indent=1); out(todo='app')
        else: out(todo='nothing')
        sys.exit(0)
    j = json.load(open('pub/new/latest.json')); j['app'] = app; json.dump(j, open('pub/new/latest.json', 'w'), indent=1); number(n, today); out(todo='test', n=n)
if what == 'done':
    new = sorted(glob.glob('pub/new/lessons-*.pack')) + sorted(glob.glob('pub/new/lessons-*.json'))
    if new: gh('release', 'upload', TAG, *new, '--clobber')
    gh('release', 'upload', TAG, 'pub/new/latest.json', '--clobber') # last: from now on the apps see it
    if new: commit(f'Lessons {lessons()["n"]} from the website ({lessons()["day"]})')
    # lists of old lessons are not needed any more; packs stay, because older apps may still ask for them
    have = json.loads(gh('release', 'view', TAG, '--json', 'assets', capture_output=True, text=True).stdout)['assets']; nums = sorted(int(m[1]) for a in have if (m := re.fullmatch(r'lessons-(\d+)\.json', a['name'])))
    for k in nums[:-3]: gh('release', 'delete-asset', TAG, f'lessons-{k}.json', '-y')
