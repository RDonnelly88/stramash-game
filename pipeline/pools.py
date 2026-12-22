import json,re,collections as C
from parse import f
D=json.load(open('data.json'));K=json.load(open('canon.json'));P=json.load(open('players.json'))['P'];o=json.load(open('seasonpages.json'))
from parse import templates,split,person
nat=C.defaultdict(C.Counter)
for t,x in o.items():
    if not re.match(r'\d{4}–',t) or 'season' not in t:continue
    for _,b in templates(x,r'Efs player\d*|Extended football squad player\d*'):
        kv={k.strip().lower():v.strip() for k,v in(z.split('=',1) for z in split(b)[1:] if re.match(r'\s*(nat|name)\s*=',z))}
        if kv.get('name') and kv.get('nat'):
            n,l=person(kv['name']);k=K.get(l) if l else None
            if k:nat[k][kv['nat'].strip().upper()]+=1
N={k:v.most_common(1)[0][0] for k,v in nat.items() if len(v)==1 or v.most_common(1)[0][1]>=2*v.most_common(2)[1][1]}
tot={k:sum(s[2] for s in p['s']) for k,p in P.items()}
json.dump(N,open('nat.json','w'))
print('\nNATIONS',{n:[P[k]['name'] for k in sorted((k for k in P if N.get(k)==n),key=lambda k:-tot[k])[:8]] for n,_ in C.Counter(N.values()).most_common(32)})
G=C.defaultdict(list)
for k,v in D.items():
    y,c=k.split('|')
    for p in v.values():
        if p['lgg']>=20 and p['lg'] and p['lgg']<45:G[p['name']].append((c,y,p['lgg']))
print('\n20+ LEAGUE GOALS',dict(G))
print('\nMOST CLUBS',[(P[k]['name'],sorted({s[0] for s in P[k]['s']})) for k in sorted(P,key=lambda k:-len({s[0] for s in P[k]['s']}))[:25]])
print('\nKEEPERS',[P[k]['name'] for k in sorted((k for k in P if P[k]['pos']=='GK'),key=lambda k:-tot[k])[:40]])
S=C.defaultdict(list)
for k in sorted(P,key=lambda k:-tot[k]):
    if tot[k]>=40:S[f(P[k]['name']).split()[-1]].append(P[k]['name'])
print('\nSURNAMES',' '.join(sorted(S)))
