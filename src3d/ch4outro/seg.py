# 바뀐 구간만 다시 그린다: seg.py F0초 F1초 OUT
import sys,os,subprocess
A0,B0,OO=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]; sys.argv=['x']
src=open('/home/claude/ch4o/build_ch4o.py').read().split("if __name__=='__main__':")[0]; exec(src); os.makedirs(R+'/tmp',exist_ok=True)
S1=[(t,c) for t,_,c in S]
for i,(t,c) in enumerate(S1):
    if i and t<B0 and float(c.q[:-4].split('_')[-1])+t>A0-.01 and not os.path.exists(c.q): c.prep(); print(c.q,os.path.getsize(c.q)>>20,flush=True)
os.environ.update(F0=str(round(A0*F)),F1=str(round(B0*F)),OUT=OO,CLEAN='1'); subprocess.run([sys.executable,R+'/build_ch4o.py','video'],check=True)
