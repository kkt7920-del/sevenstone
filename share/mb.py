# 작은 그림 찍기 방식끼리 견주기 (그래픽 가속 길)
from playwright.sync_api import sync_playwright
import subprocess
def gpu():
    r=0
    for l in subprocess.run(['ps','-eo','pid,args'],capture_output=True,text=True).stdout.split('\n'):
        if '--type=gpu-process' in l:
            try: s=open(f'/proc/{l.split()[0]}/stat').read().rsplit(')',1)[1].split(); r+=(int(s[11])+int(s[12]))*10
            except Exception: pass
    return r
JS='''([mode,q,n])=>new Promise(z=>{const W=211,H=98,cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.replaceChildren(cv);const c=cv.getContext('2d');c.imageSmoothingQuality=q;const mk=(w,h,o)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',o);return[k,g]};const cols=['255,210,120','255,255,240','255,190,80','120,160,255'];const rad=(g,x,y,R,rgb,a)=>{const r=g.createRadialGradient(x,y,0,x,y,R);r.addColorStop(0,`rgba(${rgb},${a})`);r.addColorStop(1,`rgba(${rgb},0)`);return r};let A=null,S=[];
const m=/atlas(\\d+)x(\\d+)(r?)/.exec(mode);if(m){const[k,g]=mk(+m[1],+m[2],m[3]?{willReadFrequently:true}:undefined);A=k;cols.forEach((u,i)=>{g.fillStyle=rad(g,34+i*68,34,32,u,1);g.fillRect(i*68,0,68,68)})}if(mode==='small')S=cols.map(u=>{const[k,g]=mk(64,64);g.fillStyle=rad(g,32,32,32,u,1);g.fillRect(0,0,64,64);return k});if(mode==='small128')S=cols.map(u=>{const[k,g]=mk(128,128);g.fillStyle=rad(g,64,64,64,u,1);g.fillRect(0,0,128,128);return k});
const go=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#222';c.fillRect(0,0,W,H);c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=Math.random()*W,y=Math.random()*H,r=1+Math.random()*4,a=Math.random()*.3,j=i&3;if(mode==='grad'){c.fillStyle=rad(c,x,y,r,cols[j],a);c.beginPath();c.arc(x,y,r,0,7);c.fill()}else if(mode!=='none'){c.globalAlpha=a;if(A)c.drawImage(A,j*68+2,2,64,64,x-r,y-r,r*2,r*2);else c.drawImage(S[j],x-r,y-r,r*2,r*2)}}};
let k=0,t0=0;const f=()=>{go();if(++k===20)t0=performance.now();if(k===80)z((performance.now()-t0)/60);else requestAnimationFrame(f)};f()})'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=gl-egl','--use-gl=angle','--ignore-gpu-blocklist','--enable-gpu-rasterization','--no-proxy-server']); g=b.new_page(viewport={'width':300,'height':200}); g.goto('about:blank')
    for q in ('low','high'):
        for mode in ('none','grad','small','small128','atlas512x128','atlas512x512r','atlas2048x1024r','atlas2048x1024'):
            a=gpu(); t=g.evaluate(JS,[mode,q,1500]); print(q,mode,round(t,1),'그래픽',round((gpu()-a)/80,1),flush=True)
    b.close()
