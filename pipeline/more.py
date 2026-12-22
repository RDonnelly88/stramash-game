import sys,json;sys.path.insert(0,'.')
from wp import *
top="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County|Partick Thistle".split('|')
lab=lambda y:'%d–%02d'%(y,(y+1)%100)
T=['%s %s F.C. season'%(lab(y),c) for y in (2013,2014) for c in top]+['%s %s F.C. season'%(lab(y),c) for y in range(2013,2027) for c in('Hamilton Academical','Inverness Caledonian Thistle')]
o=json.load(open('seasonpages.json'))
T=[t for t in T if t not in o and t not in o['_red']]
for i in range(0,len(T),30):
    p=pages(T[i:i+30]);r=p.pop('_red',{});o.update(p);o['_red'].update(r);json.dump(o,open('seasonpages.json','w'));print(i,len(p),flush=True)
print('missing',[t for t in T if t not in o and t not in o['_red']])
import re
P="Aberdeen|Celtic|Dundee|Dundee United|Falkirk|Heart of Midlothian|Hibernian|Kilmarnock|Motherwell|Rangers|St Johnstone|St Mirren".split('|')
from parse import templates,split,person
cp=json.load(open('clubpages.json'));sq=[]
for c in P:
    x=cp[c+' F.C.'];h=[(m.start(),m[1]) for m in re.finditer(r'\n==+\s*([^=\n]+?)\s*==+',x)]
    for pos,b in templates(x,'fs player|football squad player'):
        sec=[a for q,a in h if q<pos][-1];kv=dict((k.strip().lower(),v.strip()) for k,v in (z.split('=',1) for z in split(b)[1:] if '=' in z))
        n,l=person(kv.get('name',''));sq.append(dict(club=c,sec=sec,no=kv.get('no',''),pos=kv.get('pos',''),nat=kv.get('nat',''),name=n,link=l,other=kv.get('other','')))
json.dump(sq,open('squad_raw.json','w'))
from collections import Counter
print(Counter((s['club'],s['sec']) for s in sq))
L=sorted({s['link'] for s in sq if s['link']});print(len(sq),len(L))
b={};r={}
for i in range(0,len(L),50):
    p=pages(L[i:i+50]);r.update(p.pop('_red',{}));b.update(p)
json.dump([b,r],open('bios.json','w'));print('bios',len(b))
