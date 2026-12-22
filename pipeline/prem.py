import json,csv,re,collections as C
from full import *
t1=C.defaultdict(set)
for r in csv.DictReader(open('scotland.csv')):
    if r['tier']=='1' and int(r['Season'])>=2013:t1[int(r['Season'])]|={al.get(r['home'],r['home'])}
d=json.load(open('of25.json'));N=C.Counter();GG=C.Counter()
fix={'Hearts':'Heart of Midlothian'}
nm=lambda s:'St Mirren' if 'Mirren' in s else fix.get(re.sub(r'^FC | FC$','',s),re.sub(r'^FC | FC$','',s))
for m in d['matches']:
    if 'score' in m and 'ft' in m['score']:
        for t,g in((m['team1'],0),(m['team2'],1)):N[nm(t)]+=1;GG[nm(t)]+=m['score']['ft'][g]
print('2025-26 fixtures',dict(N))
t1[2025]=set(N);
for c in N:
    if (2025,c) in res and len(res[2025,c])>1:v=list(res[2025,c]);v[2]=418;v[4]=None;res[2025,c]=tuple(v)
cnt=C.Counter();bad=[]
for y in range(2013,2026):
    for c in sorted(t1[y]):
        v=res.get((y,c),('club not fetched',))
        if len(v)==1:k=v[0]
        else:
            q=v[1]-v[2];k='exact' if q==0 else 'within 1%' if abs(q)<=4 else 'over' if q>0 else 'short 5-11' if q>=-11 else 'short 12+'
        cnt[k]+=1
        if k not in('exact','within 1%','over'):bad.append((y,c,k,v))
        elif k=='over':bad.append((y,c,k,v[:3]))
print(sum(cnt.values()),cnt);print(*bad,sep='\n')
json.dump({y:sorted(s) for y,s in t1.items()},open('t1.json','w'))
# archive facts by season
T=json.load(open('truth.json'));r=C.Counter();M=[]
for n,c,ss in T:
    for s in ss:
        y=int(s[:4]);k=f'{y}|{c}'
        if y<2013 or k not in data:continue
        P=data[k];nn=f(n)
        S={f(p['name']) for p in P.values()}|{f(re.sub(r'\(.*?\)','',i)) for i in P}
        last={(x.split()[-1],x[0]) for x in S if x};l2={x.split()[-1] for x in S if x}
        st='exact' if nn in S else 'initial+surname' if (nn.split()[-1],nn[0]) in last else 'surname' if nn.split()[-1] in l2 else 'MISSING'
        r[st]+=1
        if st in('MISSING','surname'):M.append((n,c,y,st))
print('archive facts',sum(r.values()),r);print(M)
