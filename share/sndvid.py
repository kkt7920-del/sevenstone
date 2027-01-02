# 기술을 차례로 쓰는 장면을 일정한 간격으로 찍고, 그때 난 소리를 같은 시각에 섞어 영상으로: python3 sndvid.py 이름 형태 번호,번호,… [지역]
import json,sys,os,shutil,subprocess,base64,numpy as np
from playwright.sync_api import sync_playwright
NAME,F,IDS=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')]; Z=sys.argv[4] if len(sys.argv)>4 else 'c3forest'; FPS=25; D='/tmp/sv_'+NAME; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
WAIT={(0,3):2.6,(0,5):4.0,(0,7):2.8,(0,11):2.8,(0,13):3.2,(0,14):2.6,(0,23):2.2,(0,28):2.4,(1,3):3.0,(1,10):3.6,(1,15):4.8,(1,23):4.6,(1,14):2.4,(1,1):2.0,(1,7):2.2,(0,29):2.4,(0,9):2.2,(0,10):2.0,(0,8):2.0}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':760,'height':432},device_scale_factor=1.5); g=c.new_page(); g.set_default_timeout(0); g.on('pageerror',lambda e:print('E',str(e)[:300])); ER=[]; g.on('console',lambda m:(ER.append(1),len(ER)<4 and print('C',m.text[:300])) if m.type=='error' and 'load' not in m.text else None)
    g.add_init_script("(()=>{const R=requestAnimationFrame.bind(window),PN=performance.now.bind(performance);let q=[];window.__step=0;performance.now=()=>window.__step?window.__T:PN();window.requestAnimationFrame=f=>{if(!window.__step)return R(f);q.push(f);return q.length};window.__go=()=>{const a=q;q=[];window.__T+=1000/25;for(const f of a)f(window.__T)};window.__hold=()=>{window.__T=PN();window.__step=1}})()")
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([s,f])=>{startGame('tamer',s);P.invulT=1e9;P.form=f;P.lvl=60;window.perfTick=()=>{};const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);recalc();audioInit()}",[json.load(open('sv.json')),F])
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    g.evaluate("z=>travel(z)",Z); g.wait_for_timeout(5000); g.evaluate("()=>{sksLoad('tamer');for(const a of allies)if(a.kind)a8Want('ally_'+a.kind)}"); g.wait_for_timeout(3500); print('준비',g.evaluate("[AUD.ctx.state,snReady(),Object.keys(SKS.buf).length]"))
    g.evaluate("""()=>{let b=null,bd=0;for(const m of monsters)if(m.alive&&!m.boss){const n=monsters.filter(q=>q.alive&&dxy(q.x,q.y,m.x,m.y)<4).length;if(n>bd){bd=n;b=m}}P.x=b.x-2.2;P.y=b.y-2.2;for(const m of monsters){m.maxhp=1e8;m.hp=1e8;m.spd0=m.spd}
      window.__log=[];window.__t0=0;const s0=snPlay;let inn=0;snPlay=function(n,v,gap){const k=SN.last[n];const r=s0.apply(this,arguments);if(r&&SN.last[n]!==k)__log.push([(__T-__b)/1000,n,Math.min(1.3,v??1)]);return r};SN.n=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){SN.n=Math.max(0,SN.n-1);return o.apply(this,arguments)};
      const a0=aoe;window.__hits=[];aoe=function(){__hits.push([(__T-__b)/1000]);return a0.apply(this,arguments)};
      const T=[noiz,tone];window.__syn=[];noiz=function(){__syn.push((__T-__b)/1000);return T[0].apply(this,arguments)};tone=function(){__syn.push((__T-__b)/1000);return T[1].apply(this,arguments)}}""")
    g.evaluate("()=>{__hold();window.__b=__T}"); fr=0; marks=[]
    def run(sec):
        global fr
        for _ in range(int(sec*FPS)): g.evaluate("()=>{hitStop=0;SN.n=0;for(const m of monsters)if(m.alive&&m.maxhp>1e7)m.hp=m.maxhp;__go()}"); g.screenshot(path=f'{D}/{fr:04d}.jpg',type='jpeg',quality=90); fr+=1
    run(.6)
    for i in IDS:
        nm=g.evaluate("i=>curForm().s[i].name",i); marks.append((fr/FPS,nm)); 
        g.evaluate("""i=>{P.hp=P.maxhp;P.mp=P.maxmp=1e6;P.stun=0;P.skillCd[i]=0;P.dash=P.leap=null;P.moveTo=null;const L=monsters.filter(m=>m.alive&&!m.boss).sort((a,b)=>dxy(a.x,a.y,P.x,P.y)-dxy(b.x,b.y,P.x,P.y)).slice(0,9);L.forEach((m,k)=>{if(dxy(m.x,m.y,P.x,P.y)<1.6){const X=P.x+2.4+(k%3)*.8,Y=P.y+1.6+(k/3|0)*.8;if(canStand(X,Y,true)){m.x=X;m.y=Y}}m.stun=1.5});const m=L[0];if(m){setFace(m.x-P.x,m.y-P.y);try{pointer.x=isoX(m.x,m.y);pointer.y=isoY(m.x,m.y)}catch(e){}}useSkill(i,true)}""",i)
        run(WAIT.get((F,i),1.8))
    log=g.evaluate("__log"); hits=[h[0] for h in g.evaluate("__hits")]; syn=g.evaluate("__syn"); buf=g.evaluate("[AUD.sfxVol??.7]"); b.close()
SR=44100; P=json.load(open('sfxnew/sk_tamer.json')); out=np.zeros(int((fr/FPS+4)*SR)); C={}
for t,n,v in log:
    if n not in C: C[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ac','1','-ar',str(SR),'-f','f32le','-'],input=base64.b64decode(P[n]),capture_output=True).stdout,np.float32)
    i=max(0,int(t*SR)); out[i:i+len(C[n])]+=C[n][:len(out)-i]*v*.8
out=out[:int(fr/FPS*SR)]; out=np.tanh(out*.9); out.astype(np.float32).tofile('/tmp/sv.f32')
for k,(t,nm) in enumerate(marks):
    e=marks[k+1][0] if k+1<len(marks) else fr/FPS; print(f'{nm} @{t:.1f} 소리',' '.join(f'{n}+{x-t:.2f}' for x,n,v in log if t-.01<=x<e)[:230],'| 타격',' '.join(sorted({f'{h-t:.1f}' for h in hits if t<=h<e}))[:60],'| 옛 합성음',sum(t<=x<e for x in syn))
FT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'; vf=','.join(f"drawtext=fontfile='{FT}':text='{nm}':x=(w-tw)/2:y=46:fontsize=34:fontcolor=white:borderw=4:bordercolor=black@0.75:enable='between(t,{t:.2f},{(marks[k+1][0] if k+1<len(marks) else 999):.2f})'" for k,(t,nm) in enumerate(marks))
subprocess.run(['ffmpeg','-y','-v','error','-framerate',str(FPS),'-i',D+'/%04d.jpg','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/sv.f32','-vf',vf,'-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',f'/tmp/{NAME}.mp4']); print(fr/FPS,'초')
