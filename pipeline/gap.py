import json,collections as C
from parse import f
import re
A=json.load(open('apps.json'));cats=json.load(open('cats.json'))
red=json.load(open('seasonpages.json'))['_red']
S={c:{f(re.sub(r'\s*\(.*?\)','',x)) for x in v} for c,v in cats.items()};X={c:set(v) for c,v in cats.items()}
seen={}
for k,v in A.items():
    y,c=k.split('|')
    for i,p in v['players'].items():
        if p['apps']>0:
            e=seen.setdefault((i,c),dict(n=p['name'],link=p['link'],apps=0,ys=[]));e['apps']+=p['apps'];e['ys'].append(int(y))
r=C.Counter();miss=[]
for (i,c),e in seen.items():
    ok=i in X[c] or f(re.sub(r'\s*\(.*?\)','',i)) in S[c] or f(e['n']) in S[c]
    st='in category' if ok else 'linked, not in category' if e['link'] else 'no page'
    r[st]+=1
    if not ok:miss.append((e['apps'],e['n'],c,min(e['ys']),st,e['link']))
print(len(seen),r)
miss.sort(key=lambda z:-z[0]);print('missing with 10+ apps',sum(m[0]>=10 for m in miss));print(*miss[:60],sep='\n')
print('median apps of missing',miss[len(miss)//2][0])
