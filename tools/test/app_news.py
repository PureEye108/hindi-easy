"""Puts the finished app of this build into the test website as "version 9.9.9". usage: app_news.py <testsite> <file> <windows|mac>"""
import json, os, shutil, sys
from blake3 import blake3
site, f, key = sys.argv[1:4]; d = os.path.join(site, 'app'); os.makedirs(d, exist_ok=True); name = {'windows': 'setup.exe', 'mac': 'mac.zip'}[key]; shutil.copy(f, os.path.join(d, name)); p = os.path.join(site, 'lessons', 'latest-4.json'); j = json.load(open(p))
j['app'][key] = dict(url='http://127.0.0.1:8788/app/' + name, size=os.path.getsize(f), b3=blake3(open(f, 'rb').read()).hexdigest()); json.dump(j, open(p, 'w')); print(j['app'][key])
