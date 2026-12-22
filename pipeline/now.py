import sys,json,re,collections as C;sys.path.insert(0,'.')
from parse import templates,split,person,f
from wp import pages
CL="Aberdeen|Celtic|Dundee|Dundee United|Falkirk|Heart of Midlothian|Hibernian|Kilmarnock|Livingston|Motherwell|Partick Thistle|Rangers|Ross County|St Johnstone|St Mirren".split('|')
D=json.load(open('data.json'));o=json.load(open('seasonpages.json'));cp=json.load(open('clubpages.json'))
for c in CL:
    t=f'2026–27 {c} F.C. season';x=o.get(t);v=D.get(f'2026|{c}')
    u=re.findall(r'(?:updated\s*[|=]|[Aa]s of|match(?:es)? played(?: on)?)\s*\|?\s*([^}\n|<]{4,40}2026)',x or '')
    print(c,'| page',bool(x),'| listed',len(v) if v else None,'| played',sum(p['apps']>0 for p in v.values()) if v else None,'| dates',u[-3:])
sq=[]
for c in CL:
    x=cp[c+' F.C.'];h=[(m.start(),m[1]) for m in re.finditer(r'\n==+\s*([^=\n]+?)\s*==+',x)]
    for pos,b in templates(x,'fs player|football squad player'):
        sec=[a for q,a in h if q<pos][-1];kv=dict((k.strip().lower(),v.strip()) for k,v in (z.split('=',1) for z in split(b)[1:] if '=' in z))
        n,l=person(kv.get('name',''));
        if not re.search('Retired',sec) and f(n):sq.append((c,sec,re.sub("'''?",'',n),l))
json.dump(sq,open('sq15.json','w'))
b,r=json.load(open('bios.json'));L=sorted({l for *_,l in sq if l and r.get(l,l) not in b});print('to fetch',len(L))
for i in range(0,len(L),50):
    p=pages(L[i:i+50]);r.update(p.pop('_red',{}));b.update(p)
json.dump([b,r],open('bios15.json','w'));print('have',len(b),'squad entries',len(sq))
