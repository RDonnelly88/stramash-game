import json,re,collections as C
sq=json.load(open('squad_raw.json'));B,R=json.load(open('bios.json'))
out=[];no=C.Counter();raw=C.Counter()
for s in sq:
    if re.search('loan|Retired|Develop',s['sec'],re.I) :continue
    raw[s['club']]+=1
    t=R.get(s['link'],s['link']);x=B.get(t,'') if t else ''
    m=re.search(r'\{\{\s*(?:birth date and age|birth date|bda|dob)[^|}]*((?:\|[^|}]*)+)\}\}',x,re.I)
    d=None
    if m:
        n=[int(z) for z in re.findall(r'\|\s*(\d+)\s*(?=\||$)',m[1]) ]
        if len(n)>=3:d='%04d-%02d-%02d'%tuple(n[:3])
    num=re.sub(r'\D','',s['no'])
    why=[w for w,b in(('no page',not x),('no birth date',bool(x) and not d),('no number',not num),('no position',not s['pos'])) if b]
    for w in why:no[w]+=1
    if not why:out.append(dict(n=s['name'],c=s['club'],p=s['pos'][:2].upper(),no=int(num),nat=s['nat'],d=d))
print('listed',sum(raw.values()),'complete',len(out),no);print(C.Counter(o['c'] for o in out));print({c:raw[c] for c in raw});print(C.Counter(o['p'] for o in out),C.Counter(o['nat'] for o in out).most_common(60))
json.dump(out,open('guess.json','w'),ensure_ascii=False);print(out[:3])
