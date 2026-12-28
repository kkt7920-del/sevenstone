import re
s=open('/home/claude/ch4o/mix_ch4o.py').read()
s=s.replace("exec(open('/home/claude/ch4o/build_ch4o.py').read().split(\"if __name__=='__main__':\")[0])","exec(open('/home/claude/s30/topaz/b30.py').read().replace('exec(s)','exec(s.split(\"if __name__==\\'__main__\\':\")[0])'))\nS_=s")
i=s.index("g=rd('/home/claude/gemfx"); j=s.index("rng2=")
s=s[:i]+"""for a in(('2n',3.4,2.4,2.4,0,-32),('5',4.6,4.6,4.4,8.8,-31),('r3',1.2,7.2,6.4,12.9,-34),('9',.45,2.6,2.6,19.0,-29),('14',3.6,5.65,5.6,24.4,-36)): amb(*a)
"""+s[j:]
i=s.index("wn=noise("); j=s.index("def heart")
s=s[:i]+"""add(fx,boom(60,28,1.8),9.1,.26); rg=np.arange(int(4*SR))/SR; rg=(np.sin(2*np.pi*2790*rg)*np.exp(-rg*.9)*np.minimum(1,rg/.3)*.010).astype(np.float32); add(fx,np.stack([rg,rg],1),13.1,1.0)
"""+s[j:]
i=s.index("heart(102"); j=s.index("M=rd(")
s=s[:i]+"heart(13.2,18.6,.07,.18,1.1,.8); add(fx,whoosh(1.4),17.9,.15); add(fx,boom(70,28,1.8),19.15,.24); add(fx,boom(66,30,1.6),21.4,.20); add(fx,bell(196),24.5,.06)\n"+s[j:]
s=s.replace("exec(open(R+'/cues.py').read())","""mus=cue(20.3,10,0,.066,[(0,0),(.5,.9),(8.2,1),(9.4,0),(TOTAL,0)])
mus+=cue(60,12,8.6,.085,[(0,0),(8.6,0),(9.8,.9),(18.4,1.05),(19.4,0),(TOTAL,0)])
mus+=cue(83.4,7,18.9,.100,[(0,0),(18.9,0),(19.2,1),(21.5,.8),(24.2,.85),(25,0),(TOTAL,0)])
mus+=cue(1.5,6.5,24.0,.080,[(0,0),(24,0),(25,.85),(28.6,.9),(TOTAL-.2,0),(TOTAL,0)])""").replace('range(0,192,2)','range(0,30,2)').replace('TOTAL-1.7','TOTAL-1.1')
exec(s)
