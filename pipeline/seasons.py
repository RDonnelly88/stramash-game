import sys,json;sys.path.insert(0,'.')
from wp import *
top="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County|Partick Thistle".split('|')
def lab(y): return '%d–%02d'%(y,(y+1)%100)
T=['%s %s F.C. season'%(lab(y),c) for y in range(2015,2027) for c in top]+['2026–27 Scottish Premiership']
import os
o=json.load(open('seasonpages.json')) if os.path.exists('seasonpages.json') else {}
done=set(o.get('_done',[]))
for i in range(0,len(T),30):
    b=T[i:i+30]
    if b[0] in done: continue
    p=pages(b);r=p.pop('_red',{});o.update(p);o.setdefault('_red',{}).update(r);done.add(b[0]);o['_done']=sorted(done);json.dump(o,open('seasonpages.json','w'));print(i,len(p),flush=True)
print('missing',[t for t in T if t not in o and t not in o['_red']])
