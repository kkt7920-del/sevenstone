# 느린 인터넷 흉내 서버: python3 srv2.py 폴더 포트 Mbps
import http.server,os,re,sys,socketserver,threading,time,json,gzip
R,PT,MB=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); L=threading.Lock(); S={'t':0.0,'b':0,'n':0,'log':[]}
GZ={}
def pace(n):
    with L:
        now=time.time(); S['t']=max(S['t'],now)+n/(MB*125000); w=S['t']-now; S['b']+=n
    if w>0: time.sleep(w)
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_GET(s):
        u=s.path.split('?')[0]
        if u=='/__stat': b=json.dumps({'b':S['b'],'n':S['n'],'log':S['log']}).encode(); S['b']=0; S['n']=0; S['log']=[]; s.send_response(200); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b); return
        p=R+('/index.html' if u=='/' else u); time.sleep(.06)
        if not os.path.isfile(p): S['log'].append((round(time.time(),1),404,u)); s.send_response(404); s.send_header('Content-Length','0'); s.end_headers(); return
        tag='"%x-%x"'%(int(os.path.getmtime(p)),os.path.getsize(p))
        if s.headers.get('If-None-Match')==tag: s.send_response(304); s.send_header('ETag',tag); s.end_headers(); return
        b=open(p,'rb').read(); ct={'html':'text/html; charset=utf-8','js':'text/javascript','json':'application/json','webp':'image/webp','jpg':'image/jpeg','mp3':'audio/mpeg','mp4':'video/mp4','wasm':'application/wasm'}.get(p.split('.')[-1],'application/octet-stream'); n=len(b); r=s.headers.get('Range'); m=r and re.match(r'bytes=(\d+)-(\d*)',r)
        if m: a=int(m[1]); z=min(int(m[2] or n-1),n-1); b=b[a:z+1]; s.send_response(206); s.send_header('Content-Range',f'bytes {a}-{z}/{n}')
        else: s.send_response(200)
        if ct.startswith(('text','application/json')) and not m:
            b=GZ.get(p) or GZ.setdefault(p,gzip.compress(b,6)); s.send_header('Content-Encoding','gzip')
        for k,v in(('Content-Type',ct),('Content-Length',str(len(b))),('ETag',tag),('Cache-Control','max-age=600'),('Accept-Ranges','bytes')): s.send_header(k,v)
        s.end_headers()
        try:
            for i in range(0,len(b),32768): pace(len(b[i:i+32768])); s.wfile.write(b[i:i+32768])
        except Exception: s.close_connection=True
        S['n']+=1; S['log'].append((round(time.time(),1),round(len(b)/1000),u))
class T(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; request_queue_size=128
T(('127.0.0.1',PT),H).serve_forever()
