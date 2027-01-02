# 정령 자세를 격자와 함께 보기: python3 rigv.py move SE 프레임 out
import json,sys
from PIL import Image,ImageDraw
M=json.load(open('sp1/all.json'))
def crop(K,t):
    m=M[K]; f=next(q for q in ('a8new/'+m['src']+'.webp','old_a8/'+m['src']+'.webp') if __import__('os').path.exists(q)) if m.get('src') else f'sp1/{K}.webp'; S=Image.open(f).convert('RGBA'); c=m.get('cols') or m['n']; return S.crop((t%c*m['fw'],t//c*m['fh'],t%c*m['fw']+m['fw'],t//c*m['fh']+m['fh'])),m
if __name__=='__main__':
    act,d,t,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; CW,CH=400,400; im=Image.new('RGB',(CW*4,CH*4),(72,84,62)); D=ImageDraw.Draw(im)
    for r in range(4):
        for c,k in enumerate(('fire','water','wind','thunder')):
            K=f'ally_{k}{r+1}_{act}_{d}'; g,m=crop(K,min(t,M[K]['n']-1)); H=m['ay']; Z=360/max(H,1); g=g.resize((int(g.width*Z),int(g.height*Z)),Image.LANCZOS); ox=c*CW+200-m['ax']*Z; oy=r*CH+385-H*Z; im.paste(g,(int(ox),int(oy)),g)
            for q in range(-5,6): D.line([(c*CW+200+q*36,r*CH+20),(c*CW+200+q*36,r*CH+390)],fill=(255,255,255) if q==0 else (150,160,140))
            for q in range(0,11): y=r*CH+385-q*36; D.line([(c*CW+10,y),(c*CW+390,y)],fill=(255,220,120) if q in(0,5,10) else (150,160,140)); D.text((c*CW+2,y-10),str(q),fill='yellow')
            D.text((c*CW+20,r*CH+4),K,fill='white')
    im.save(out)
