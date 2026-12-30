from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2,math
im=Image.open('/mnt/user-data/uploads/545c9dc3-image.png').convert('RGB'); S=192
def disc(x,y,r):   # 원 모양으로 오려 낸다
    r+=1; a=im.crop((x-r,y-r,x+r,y+r)).resize((S*2,S*2),Image.LANCZOS); m=Image.new('L',(S*2,S*2),0); ImageDraw.Draw(m).ellipse((4,4,S*2-5,S*2-5),fill=255); a.putalpha(m.filter(ImageFilter.GaussianBlur(1.5))); return a
def clean(a,thr):   # 그림을 지운 빈 원판
    v=np.array(a.convert('RGB')).astype(np.uint8); g=v.max(2).astype(int); yy,xx=np.mgrid[0:S*2,0:S*2]; rr=np.hypot(xx-S,yy-S)
    M=((v.min(2)>thr)|(g>200))&(rr<S*.78); M=cv2.dilate(M.astype(np.uint8)*255,np.ones((27,27),np.uint8)); small=cv2.resize(v,(S,S)); ms=cv2.resize(M,(S,S)); out=cv2.inpaint(small,(ms>40).astype(np.uint8),9,cv2.INPAINT_TELEA); out=cv2.GaussianBlur(out,(0,0),3); out=cv2.resize(out,(S*2,S*2)); w=np.clip((S*.80-rr)/14,0,1)[...,None]; o=(out*w+v*(1-w)).astype(np.uint8); r=Image.fromarray(o); r.putalpha(a.getchannel('A')); return r
A={'atk':disc(168,612,78),'def':disc(386,596,75),'spd':disc(600,612,77),'smash':disc(920,274,75),'slash':disc(1160,274,75)}
R,B,G=clean(A['slash'],70),clean(A['def'],110),clean(A['spd'],105)
def hue(a,f): v=np.array(a).astype(float); rgb=v[...,:3]; yy,xx=np.mgrid[0:S*2,0:S*2]; w=np.clip((S*.95-np.hypot(xx-S,yy-S))/10,0,1)[...,None]; l=rgb.max(2,keepdims=True)/255; w=w*np.clip((rgb[...,2:3]-rgb[...,0:1])/40,0,1); v[...,:3]=np.clip(rgb*(1-w)+w*(np.array(f)*(l*255*1.05)+l**3*60),0,255); return Image.fromarray(v.astype(np.uint8))
B2=B.copy(); V=hue(B,(.52,.22,.86)); T=hue(B,(.10,.62,.62)); Y=hue(B,(.80,.50,.10))
def glyph(base,polys,c0,c1,lines=(),hole=()):   # 밝은 그림: 위에서 아래로 밝아지는 색 + 번지는 빛
    K=3; W=S*2*K; m=Image.new('L',(W,W),0); d=ImageDraw.Draw(m); f=lambda P:[(S*K+x*S*K,S*K+y*S*K) for x,y in P]
    for P in polys: d.polygon(f(P),fill=255)
    for P,w in lines: d.line(f(P),fill=255,width=int(w*S*K),joint='curve'); [d.ellipse((x-w*S*K/2,y-w*S*K/2,x+w*S*K/2,y+w*S*K/2),fill=255) for x,y in (f(P)[0],f(P)[-1])]
    for P in hole: d.polygon(f(P),fill=0)
    m=m.resize((S*2,S*2),Image.LANCZOS); a=np.array(m)/255.; t=np.linspace(0,1,S*2)[:,None,None]; col=np.array(c0)*(1-t)+np.array(c1)*t; col=np.repeat(col,S*2,1); e=np.array(m.filter(ImageFilter.GaussianBlur(5)))/255.; col=col*(.94+.12*(1-e[...,None]))+(1-e[...,None])*25
    o=np.array(base).astype(float); gl=np.array(m.filter(ImageFilter.GaussianBlur(14)))/255.; o[...,:3]=np.clip(o[...,:3]+gl[...,None]*np.array(c1)*.35,0,255); sh=np.roll(np.array(m.filter(ImageFilter.GaussianBlur(4)))/255.,(5,4),(0,1)); o[...,:3]*=(1-.35*sh[...,None]*(1-a[...,None])); o[...,:3]=np.clip(o[...,:3]*(1-a[...,None])+col*a[...,None],0,255); return Image.fromarray(o.astype(np.uint8))
arc=lambda r,a,b,n=30,cx=0,cy=0:[(cx+r*math.cos(math.radians(a+(b-a)*i/n)),cy+r*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
def star(r,q,n=4,rot=-90,cx=0,cy=0): return [(cx+(r if i%2==0 else q)*math.cos(math.radians(rot+i*180/n)),cy+(r if i%2==0 else q)*math.sin(math.radians(rot+i*180/n))) for i in range(2*n)]
heart=[(.036*(16*math.sin(t)**3)*.95,-.036*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*.9-.06) for t in np.linspace(0,2*math.pi,80)]
shield=[(0,-.58),(.16,-.49),(.42,-.44),(.42,-.02),(.34,.24),(.18,.44),(0,.58),(-.18,.44),(-.34,.24),(-.42,-.02),(-.42,-.44),(-.16,-.49)]
sc=lambda P,s,dx=0,dy=0:[(x*s+dx,y*s+dy) for x,y in P]
W0,B1=(240,250,255),(120,180,255)
A['ward']=glyph(B,[sc(shield,.62)],W0,B1,[(arc(.62,-200,20),.055),(arc(.62,35,145),.03)])
A['leech']=glyph(B,[heart],(255,235,240),(255,110,140),hole=[star(.2,.06,4)])
A['sense']=glyph(G,[arc(.62,200,340,30,0,.36)+arc(.62,20,160,30,0,-.36)],(240,255,235),(120,235,140),hole=[arc(.25,0,360,40)]); A['sense']=glyph(A['sense'],[star(.21,.075,4)],(255,255,240),(190,255,170))
ch=lambda x:[(x-.18,-.40),(x+.06,-.40),(x+.32,0),(x+.06,.40),(x-.18,.40),(x+.08,0)]
A['rush']=glyph(G,[ch(-.36),ch(-.02),ch(.30)],(240,255,235),(110,235,140))
def sword(an,L=.62,w=.075):
    P=[(0,-L),(w,-L+.13),(w,.26),(.2,.26),(.2,.35),(.05,.35),(.05,L-.04),(-.05,L-.04),(-.05,.35),(-.2,.35),(-.2,.26),(-w,.26),(-w,-L+.13)]; a=math.radians(an); return [(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)) for x,y in P]
t=glyph(V,[sc(shield,.92)],(150,140,235),(90,70,190)); A['f1']=glyph(t,[sword(42),sword(-42)],(255,250,255),(215,180,255))
A['f2']=glyph(T,[star(.34,.12,4),[(.40,-.66),(.70,-.30),(.26,-.26)],[(-.40,.66),(-.70,.30),(-.26,.26)]],(240,255,255),(120,240,235),[(arc(.54,-165,-48),.085),(arc(.54,15,132),.085)])
A['fin']=glyph(Y,[star(.74,.16,4),star(.46,.14,4,-45)],(255,255,240),(255,205,90))
r=60; a=im.crop((383-r,850-r,383+r,850+r)).resize((S,S),Image.LANCZOS); v=np.array(a).astype(float); l=v.max(2)-50; al=np.clip(l/110,0,1); yy,xx=np.mgrid[0:S,0:S]; al*=np.clip((S*.5-np.hypot(xx-S/2,yy-S/2))/8,0,1); A['star']=Image.fromarray(np.dstack([v,al*255]).clip(0,255).astype(np.uint8)).resize((S*2,S*2))
ks=['atk','def','spd','smash','slash','ward','leech','sense','rush','f1','f2','fin','star']; Z=160; o=Image.new('RGBA',(Z*len(ks),Z))
for i,k in enumerate(ks): o.paste(A[k].resize((Z,Z),Image.LANCZOS),(i*Z,0))
o.save('/home/claude/deploy3/art/web.webp',quality=90,method=6); b=Image.new('RGB',o.size,(8,14,34)); b.paste(o,(0,0),o); b.save('/tmp/web.png')
