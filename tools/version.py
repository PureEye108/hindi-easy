"""Gives the app a new version number. usage: python tools/version.py 1.2.0   (without a number: the last part goes up by one)"""
import os, re, sys
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src-tauri')
def change(name, f): p = os.path.join(T, name); t = open(p, encoding='utf-8').read(); n = f(t); assert n != t, name; open(p, 'w', encoding='utf-8', newline='\n').write(n)
old = re.search(r'"version": "([\d.]+)"', open(os.path.join(T, 'tauri.conf.json'), encoding='utf-8').read()).group(1); a, b, c = map(int, old.split('.')); new = sys.argv[1] if len(sys.argv) > 1 else f'{a}.{b}.{c + 1}'
change('tauri.conf.json', lambda t: t.replace(f'"version": "{old}"', f'"version": "{new}"')); change('Cargo.toml', lambda t: re.sub(r'(?m)^version = "[\d.]+"', f'version = "{new}"', t, count=1)); change('Cargo.lock', lambda t: re.sub(r'(name = "hindi-easy"\nversion = ")[\d.]+', rf'\g<1>{new}', t)); print(new)
