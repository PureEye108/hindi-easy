"""A stand-in for hindi.pureeye.art in tests: videos with the same headers as the real site, plus faults on request.
usage: server.py <folder with the website> <port> [address of a local copy of the website's Worker for /api]
faults: /__set?cut=BYTES (break the next video after that many bytes), corrupt=1 (next video has wrong bytes), down=1/0 (no answers at all),
        lost=1 (the next /api POST is carried out, but its answer never arrives), slow=BYTES_PER_SECOND"""
import socketserver, base64, http.server, json, os, sys, threading, time, urllib.parse, urllib.request
ROOT, PORT, API = sys.argv[1], int(sys.argv[2]), (sys.argv[3] if len(sys.argv) > 3 else '')
F, LOG, TAGS, BIG = {}, [], {}, ('video/mp4', 'application/octet-stream')
def tag(p):
    k = (p, os.path.getmtime(p))
    if k not in TAGS:
        try:
            import blake3; TAGS[k] = blake3.blake3(base64.b64encode(open(p, 'rb').read()) + p.rsplit('.', 1)[1].encode()).hexdigest()[:32]
        except ImportError: TAGS[k] = 'x'
    return TAGS[k]
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def drop(self): self.close_connection = True; self.connection.close()
    def send(self, code, body, kind='application/json', extra=()):
        self.send_response(code); self.send_header('content-type', kind); self.send_header('content-length', str(len(body)))
        for k, v in extra: self.send_header(k, v)
        self.end_headers(); self.wfile.write(body)
    def do_GET(self): self.go(None)
    do_HEAD = do_GET
    def do_POST(self): self.go(self.rfile.read(int(self.headers.get('content-length') or 0)))
    def go(self, body):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/__set': F.update({k: int(v[0]) for k, v in urllib.parse.parse_qs(u.query).items()}); return self.send(200, json.dumps(F).encode(), extra=[('access-control-allow-origin', '*')])
        if u.path == '/__log': return self.send(200, json.dumps(LOG).encode(), extra=[('access-control-allow-origin', '*')])
        if F.get('down'): return self.drop()
        LOG.append([self.command, self.path, self.headers.get('range') or ''])
        if u.path == '/api/hear': n = len(json.loads(body)['audio']); return self.send(200, json.dumps({'ok': True, 'text': 'मेरा नाम लान है', 'n': n}).encode())
        if u.path == '/lessons/latest.json':
            k = F.get('les', int(os.environ.get('HE_LES', 0))); return self.send(200, open(os.path.join(ROOT, 'lessons', f'latest-{k}.json'), 'rb').read()) if k else self.send(404, b'{}')
        if u.path.startswith('/api/'):
            if not API: return self.send(500, b'{"ok":false,"error":"no api"}')
            q = urllib.request.Request(API + self.path, data=body, method=self.command, headers={k: v for k, v in self.headers.items() if k.lower() in ('content-type', 'cookie')})
            try: r = urllib.request.urlopen(q)
            except urllib.error.HTTPError as e: r = e
            data = r.read()
            if F.get('lost') and body is not None: F['lost'] = 0; return self.drop()
            return self.send(r.status if hasattr(r, 'status') else r.code, data, r.headers.get('content-type'), [(k, v) for k, v in r.headers.items() if k.lower() == 'set-cookie'])
        p = os.path.join(ROOT, u.path.lstrip('/') or 'index.html')
        if not os.path.isfile(p):
            if u.path.startswith('/video/') and u.path.endswith('.mp4'): return self.send(404, b'Not found', 'text/plain')
            return self.send(200, b'<!doctype html><title>front page</title>', 'text/html')
        data = open(p, 'rb').read(); kind = {'mp4': 'video/mp4', 'json': 'application/json', 'jpg': 'image/jpeg', 'vtt': 'text/vtt', 'pack': 'application/octet-stream', 'html': 'text/html', 'js': 'text/javascript', 'css': 'text/css', 'mp3': 'audio/mpeg', 'woff2': 'font/woff2'}.get(p.rsplit('.', 1)[-1], 'text/plain')
        a, code, extra = 0, 200, [('etag', '"%s"' % tag(p)), ('accept-ranges', 'bytes')]; b = len(data) - 1; r = self.headers.get('range')
        if r and kind in BIG:
            x, y = r[6:].split('-'); a = int(x); b = min(int(y), b) if y else b
            if a > b: return self.send(416, b'', extra=[('content-range', 'bytes */%d' % len(data))])
            code = 206; extra.append(('content-range', 'bytes %d-%d/%d' % (a, b, len(data))))
        out = data[a:b + 1]
        if kind in BIG and F.get('corrupt') and len(out) > 1000: F['corrupt'] -= 1; out = out[:500] + bytes(200) + out[700:]
        self.send_response(code); self.send_header('content-type', kind); self.send_header('content-length', str(len(out)))
        for k, v in extra: self.send_header(k, v)
        self.end_headers()
        if self.command == 'HEAD': return
        cut = F.get('cut') if kind in BIG and len(out) > 1000 else 0
        if cut: F['cut'] = 0; out = out[:cut]
        for i in range(0, len(out), 65536):
            if F.get('down'): return self.drop()
            self.wfile.write(out[i:i + 65536])
            if F.get('slow') and kind == 'video/mp4': time.sleep(65536 / F['slow'])
        if cut: self.wfile.flush(); return self.drop()
http.server.ThreadingHTTPServer.daemon_threads = True
class Server(http.server.ThreadingHTTPServer): # without looking up the computer's name, so the Mac does not ask about the local network
    def server_bind(self): socketserver.TCPServer.server_bind(self); self.server_name, self.server_port = 'test', PORT
Server(('127.0.0.1', PORT), H).serve_forever()
