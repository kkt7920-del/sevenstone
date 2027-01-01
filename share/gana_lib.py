import re
s=open('/home/claude/work/index.html',encoding='utf8').read()
f=lambda n: dict(re.findall(r"[\"']?(\w+)[\"']?\s*:\s*[\"']([0-9a-f]{32})",re.search(n+r'\s*=\s*(\{[^}]*\})',s)[1]))
GR,VO,PRC=f('GR_BLOB'),f('BT_VO_BL'),f('PRC_BL')
