import re,sys
s=open('/home/claude/work/index_new.html',encoding='utf8').read(); w=int(sys.argv[1]); n=int(sys.argv[2])
for p in sys.argv[3:]:
    L=[m.start() for m in re.finditer(p,s)]; print('=====',p,len(L))
    for a in L[:n]: print(a,'|',s[max(0,a-60):a+w].replace('\n','⏎'))
