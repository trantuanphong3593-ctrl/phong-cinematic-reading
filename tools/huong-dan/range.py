import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_GET(s):
        r=s.headers.get('Range'); f=s.translate_path(s.path)
        if not r or not os.path.isfile(f): return super().do_GET()
        n=os.path.getsize(f); m=re.match(r'bytes=(\d+)-(\d*)',r); a=int(m[1]); b=min(int(m[2] or n-1),n-1)
        s.send_response(206); s.send_header('Content-Type',s.guess_type(f)); s.send_header('Accept-Ranges','bytes'); s.send_header('Content-Range',f'bytes {a}-{b}/{n}'); s.send_header('Content-Length',str(b-a+1)); s.end_headers()
        try:
            with open(f,'rb') as h: h.seek(a); s.wfile.write(h.read(b-a+1))
        except OSError: pass
os.chdir('/home/claude/phong-cinematic-reading'); http.server.ThreadingHTTPServer(('',8770),H).serve_forever()
