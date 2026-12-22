import json,re,collections as C,itertools as I
from parse import f
D=json.load(open('data.json'));K=json.load(open('canon.json'));cats=json.load(open('cats.json'));B=json.load(open('candpages.json'));cand,_=json.load(open('cand.json'));ck=json.load(open('checks.json'))
CL="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County|Partick Thistle".split('|')
YR=range(2013,2027)
have=[(y,c) for y in YR for c in CL if f'{y}|{c}' in D]
print('club-seasons readable',len(have),'of',len(CL)*len(YR),'missing',[(y,c) for y in YR for c in CL if f'{y}|{c}' not in D])
v={(r[0],r[1]):r[2:] for r in ck if len(r)>3 and r[0]<2025 and r[4] and r[1] in CL};s=[a[1]-a[2] for a in v.values()]
print('check on',len(s),'pass(>= -4)',sum(z>=-4 for z in s),'short 5-11',sum(-11<=z<-4 for z in s),'short 12+',sum(z<-11 for z in s))
# identity
bare=lambda t:re.sub(r'\s*\(.*?\)$','',t)
linked=C.defaultdict(set)
for v2 in D.values():
    for p in v2.values():
        if p['link'] and K.get(p['link']):linked[f(p['name'])].add(K[p['link']])
P={};merged=0
def pid(p):
    global merged
    if p['link'] and K.get(p['link']):return K[p['link']]
    s=linked.get(f(p['name']),())
    if len(s)==1:merged+=1;return next(iter(s))
    return '~'+f(p['name'])
for y,c in have:
    for p in D[f'{y}|{c}'].values():
        if p['apps']<=0 or not f(p['name']):continue
        q=P.setdefault(pid(p),dict(name=p['name'],pos=p['pos'],s=[]));q['s'].append([c,y,p['apps'],p['goals']])
print('players',len(P),'without page',sum(k[0]=='~' for k in P),'name merges',merged)
added=[];unsure=[]
for c in CL:
    for x in cand[c]:
        if x in P and any(s[0]==c for s in P[x]['s']):continue
        b=B.get(x) or ''
        kv={k.lower():w.strip() for k,w in re.findall(r'\|\s*((?:years|clubs|caps|goals)\d+)\s*=\s*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)*)',b)}
        for i in range(1,40):
            if not re.search(r'\[\['+re.escape(c)+r' F\.C\.(?:[\]|]|$)',kv.get(f'clubs{i}','')):continue
            cap=re.findall(r'\d+',kv.get(f'caps{i}',''));y=[int(z) for z in re.findall(r'\d{4}',kv.get(f'years{i}',''))]
            if not cap or int(cap[0])==0 or not y or y[-1]<2013 or y[0]>=2027:continue
            if y[-1]==2013 and y[0]<2013:continue
            (unsure if (y[0]==y[-1]==2013 or (y[0]<2013) or int(cap[0])<=2) else added).append((x,c,y[0],y[-1],int(cap[0])))
print('added',len(added),added);print('unsure',len(unsure),unsure)
NO=['Falkirk','Livingston','St Johnstone'];SQ=json.load(open('sq15.json'));BB,RR=json.load(open('bios15.json'));conf=C.Counter()
for c,sec,n,l in SQ:
    if c not in NO+['Kilmarnock']:continue
    k=pid(dict(link=l,name=n))
    if k in P and any(z[0]==c for z in P[k]['s']):conf[c,'already']+=1;continue
    x=BB.get(RR.get(l,l),'') if l else '';j=x.find('nfobox football biography');b=x[j:j+6000] if j>=0 else ''
    kv={a.lower():w.strip() for a,w in re.findall(r'\|\s*((?:years|clubs|caps|goals)\d+)\s*=\s*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)*)',b)};cap=0
    for i in range(1,40):
        if re.search(r'\[\['+re.escape(c)+r' F\.C\.(?:[\]|]|$)',kv.get(f'clubs{i}','')):
            z=re.findall(r'\d+',kv.get(f'caps{i}',''));cap=max(cap,int(z[0]) if z else 0)
    if cap:added.append((k,c,2026,2026,cap));conf[c,'box']+=1;P.setdefault(k,dict(name=n,pos='',s=[]))
    else:unsure.append((k,c,2026,2026,0));conf[c,'unsure']+=1
print('squads',dict(conf))
for x,c,a,e,n in added:P.setdefault(x,dict(name=bare(x),pos='',s=[]))['s'].append([c,a,n,0])
json.dump(dict(P=P,unsure=unsure,added=added),open('players.json','w'),ensure_ascii=False)
cl={k:{s[0] for s in p['s']} for k,p in P.items()}
pr=C.Counter(x for s in cl.values() for x in I.combinations(sorted(s),2));A=list(I.combinations(sorted(CL),2));vals=sorted((pr[a],a) for a in A)
print('pairs',len(A),'min',vals[:6],'median',vals[len(vals)//2][0]);print('2+ clubs',sum(len(s)>1 for s in cl.values()),'3+',sum(len(s)>2 for s in cl.values()))
dup=C.Counter(f(p['name']) for p in P.values());json.dump({k:p['name'] for k,p in P.items() if k[0]=='~'},open('nopage.json','w'))
print('shared names',[(n,[k for k,p in P.items() if f(p['name'])==n]) for n,z in dup.items() if z>1][:60])
