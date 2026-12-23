from pview import *; from look import S
def src(f,cx,cy,w):   # 원본 그림을 (cx,cy) 중심, 반폭 w (몸 키=1) 로 잘라 S칸으로
    im=Image.open(f).convert('RGBA'); bg=Image.new('RGBA',im.size,(120,120,120,255)); bg.alpha_composite(im); a=bg.convert('RGB'); Q=np.asarray(a).astype(int); mm=abs(Q-Q[2,2]).sum(2)>40; ys=np.where(mm.sum(1)>2)[0]; ih=ys.max()-ys.min(); hb=mm[ys.min():ys.min()+int(ih*.14)]; xs=np.where(hb.any(0))[0]; ix=(xs.min()+xs.max())/2+cx*ih; iy=ys.max()-(cy+.5)*ih; iw=w*ih
    return a.transform((S,S),Image.AFFINE,(2*iw/S,0,ix-iw,0,2*iw/S,iy-iw),Image.BICUBIC),dict(ix=ix,iy=iy,iw=iw)
def sheet(k,f,cx,cy,w,scx,scy,sw,out):
    b=B(k); L,U,C=view(b,cx,cy,w,S); s,m=src(f,scx,scy,sw) if f else (Image.fromarray(L),{}); W=Image.new('RGB',(S*3,S)); d=ImageDraw.Draw(W)
    for i,x in enumerate((s,Image.fromarray(U),Image.fromarray(C))): W.paste(x,(i*S,0))
    for i in range(3):
        for j in range(0,S,50): c=(255,255,0) if j%100==0 else (90,90,0); d.line([(i*S+j,0),(i*S+j,S)],c); d.line([(i*S,j),(i*S+S,j)],c); j%100==0 and (d.text((i*S+j+2,2),str(j),(255,255,255)),d.text((i*S+2,j+2),str(j),(255,255,255)))
    W.save(out,quality=90); m.update(cx=cx,cy=cy,w=w); return m
if __name__=='__main__':
    M=json.load(open('meta2.json')) if __import__('os').path.exists('meta2.json') else {}
    C={'arc':('arc','../archer_front.webp',0.005,.262,.085,-.045,.336,.085),'rng':('rng','../ranger_front.webp',0,.235,.08,-.011,.332,.08),'spr':('spr','../spirit_front.webp',-.005,.222,.06,0,.40,.075),'lan':('lan',None,0,.255,.09,0,0,0),'iqb':('iqb',None,0,.235,.09,0,0,0),'prs':('prs',None,0.005,.215,.055,0,0,0),'rog':('rog',None,-.005,.235,.055,0,0,0),'fit':('fit',None,-.005,.2,.055,0,0,0),'war':('war',None,0,.235,.09,0,0,0)}
    for k in (sys.argv[1:] or C): M[k]=sheet(*C[k],f'/tmp/l2_{k}.jpg')
    json.dump(M,open('meta2.json','w'))
