import json,sys   # gen.py gun 1 → SFV_T 조각
c,f=sys.argv[1],int(sys.argv[2]); T={f'{r[8]}:{r[9]}:{r[10]}':[r[4],r[5],r[6],r[7]] for r in json.load(open('/home/claude/svx/table.json')) if (r[8],r[9])==(c,f)}
print('Object.assign(SFV_T, '+json.dumps(T,ensure_ascii=False)+');')
