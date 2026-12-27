import json,subprocess,os,glob,re
f=max(glob.glob('/tmp/claude-tool-results/*/*.txt'),key=os.path.getmtime); s=open(f).read(); L=json.JSONDecoder().raw_decode(s[s.index('['):])[0]; R='/home/claude/ch4o/'; W=[]; tot=0
for j in reversed(L):
    r=j['request_id'] or ''
    if not r.startswith('ch4y_'): continue
    k=r[5:]; t=j['task_type']; tot+=j['credits_charged']
    if j['status']!='succeeded': W.append((k,j['status'],j.get('error') or '')); continue
    x=j['result']; u=x[0]['url'] if isinstance(x,list) else x['url']
    o=R+(f'img/{k[1:]}.webp' if t=='editImage' else f'vo/{k}.mp3' if t in('createSpeech','createMusic') else f'vid/{k[1:]}.mp4')
    if not os.path.exists(o): subprocess.run(['curl','-s','-o',o,u]); open(R+'urls.txt','a').write(f'{os.path.relpath(o,R)} {u}\n'); print('받음',os.path.relpath(o,R))
print('합',round(tot,1),'기다림',W)
