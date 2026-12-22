import json,re,collections as C
from parse import f
from ctab import CL,rows
import cross
cross.CL=CL
D=json.load(open('data.json'));K=json.load(open('canon.json'));K.update({k:v for k,v in json.load(open('newred.json')).items()});K.update({k:k for k in json.load(open('newred.json')).values()})
X=json.load(open('boxes.json'));B=json.load(open('candpages.json'));X={**B,**{k:v for k,v in X.items() if v}}
S=json.load(open('careers.json'));old=json.load(open('players.json'));ck={(r[0],r[1]):r[2:] for r in json.load(open('checks.json')) if len(r)>3};o=json.load(open('seasonpages.json'))
P=json.loads(json.dumps(old['P']));NEW=CL[15:];YR=range(2013,2027)
MER={'~liam henderson':'Liam Henderson (footballer, born August 1996)','Lee Miller':'Lee Miller (footballer)','~connor allan':'Connor Allan','~oliver shaw':'Oli Shaw','~bradley smith':'Brad Smith (Scottish footballer)','~ethan brown':'Ethan Schilte-Brown','~jaime wilson':'~jaimie wilson','~alexander ferguson':'~alex ferguson'}
bare=lambda t:re.sub(r'\s*\(.*?\)$','',t)
linked=C.defaultdict(set)
for k,p in P.items():
    if k[0]!='~':linked[f(p['name'])].add(k)
def pid(n,l):
    if l:
        k=K.get(l) or(l if l in X or l in P else None)
        if k:return MER.get(k,k)
    s=linked.get(f(n),())
    return next(iter(s)) if len(s)==1 else MER.get('~'+f(n),'~'+f(n))
for c in NEW:
    for v in D.values():
        for p in v.values():
            k=K.get(p['link']) if p['link'] else None
            if k:linked[f(p['name'])].add(k)
    break
for c in NEW:
    for y in YR:
        for p in D.get(f'{y}|{c}',{}).values():
            if p['apps']<=0 or not f(p['name']):continue
            P.setdefault(pid(p['name'],p['link']),dict(name=p['name'],pos=p['pos'],s=[]))['s'].append([c,y,p['apps'],p['goals']])
# second source one: season rows in each player's own career table
tab={k:rows(v) for k,v in S.items() if v};proof=C.defaultdict(int);test=C.Counter();hits=C.Counter();new=[]
have={k:{(s[0],s[1]) for s in p['s']} for k,p in P.items()};hc={k:{s[0] for s in p['s']} for k,p in P.items()}
for k,R in tab.items():
    for c,y,n in R:
        if 2013<=y<=2026 and n>0:
            proof[k,c]+=n;t=f'{y}|{c}' in D;test[t]+=1
            if (c,y) in have.get(k,()):hits[t]+=1
            if c not in hc.get(k,()):new.append((k,c,y,n))
print('career table rows since 2013',sum(test.values()),'where we have a club table',test[True],'same season in ours',hits[True]);
print('PLAYER-CLUB PAIRS ADDED FROM CAREER TABLES',len({(a,b) for a,b,_,_ in new}),C.Counter(b for a,b in {(a,b) for a,b,_,_ in new}))
print('  outside the two new clubs',[z for z in new if z[1] not in NEW])
nmz=lambda k:P[k]['name'] if k in P else bare(k)
for k,c,y,n in new:P.setdefault(k,dict(name=bare(k),pos='',s=[]))['s'].append([c,y,n,0])
hc={k:{s[0] for s in p['s']} for k,p in P.items()}
# second source two: spells in the career box
un=set();box=C.Counter();yes=[]
for k,b in X.items():
    R=tab.get(k,[]);by=C.defaultdict(list)
    for c,a,e,n in cross.spells(b or ''):
        if e>=2013 and not(e==2013 and a<2013):by[c].append((a,e,n))
    for c,v in by.items():
        if c in hc.get(k,()):box['already in']+=1;continue
        if not any(n for *_,n in v):
            if c in NEW and any(n is None or n==0 for *_,n in v) and any(e>=2018 for _,e,_ in v) and not any(r[0]==c for r in R):un.add((k,c));box['0 league games, unsure']+=1
            continue
        if any(r[0]==c for r in R):box['career table says none since summer 2013']+=1;continue
        a,e,n=max((z for z in v if z[2]),key=lambda z:z[2])
        ok=[y for y in range(max(a,2013),min(e,2026)+1) if f'{y}|{c}' in D and ((ck.get((y,c)) or [0,0,None])[2] is not None and ck[y,c][1]-ck[y,c][2]>=-4)]
        full=len(ok)>=len([y for y in range(max(a,2013),min(e,2026)+1) if y<e or a==e])
        if a>2013:P.setdefault(k,dict(name=bare(k),pos='',s=[]))['s'].append([c,a,n,0]);hc.setdefault(k,set()).add(c);yes.append((k,c,a,e,n));box['spell inside the period: added']+=1
        elif full:box['complete table without him: before summer 2013']+=1
        else:un.add((k,c));box['spans 2013: unsure']+=1
print('career boxes',dict(box));print('  added, not new clubs',[z for z in yes if z[1] not in NEW]);print('  unsure spans',[z for z in un if z[1] not in NEW],len(un))
# this season's squads that still have no games recorded, and unlinked names on Inverness squad lists
for k,c,a,e,n in old['unsure']:
    k=MER.get(k,k)
    if a==2026 and c not in hc.get(k,()):un.add((k,c))
for y in range(2018,2027):
    x=o['%d–%02d Inverness Caledonian Thistle F.C. season'%(y,(y+1)%100)];m=re.search(r'\n==+\s*Current [Ss]quad\s*==+(.*?)(?=\n==)',x,re.S)
    for r in re.split(r'\n\|-',m[1]) if m else []:
        q=[z.strip() for z in re.split(r'\n\|',r)]
        if len(q)<5 or 'colspan' in q[1]:continue
        l=re.search(r'\[\[([^\]|]*)(?:\|([^\]]*))?\]\]',q[2]);n=re.sub(r'\{\{.*?\}\}|<.*?>|[\'\[\]]','',(l[2] or l[1]) if l else q[2]).strip()
        if len(n.split())<2 or re.search(r'\d',n):continue
        k=pid(n,l[1] if l else None);c=NEW[1]
        if c not in hc.get(k,()):un.add((k,c))
by=C.defaultdict(list)
for k,p in P.items():by[f(p['name'])].append(k)
for v in by.values():
    g=[k for k in v if k[0]=='~'];h=[k for k in v if k[0]!='~']
    if len(g)==1 and len(h)==1:
        cl={c for c,a,e,n in cross.spells(X.get(h[0]) or '')}|{r[0] for r in tab.get(h[0],[])}
        if {z[0] for z in P[g[0]]['s']}<=cl:print('merged',g[0],'->',h[0]);P[h[0]]['s']+=P.pop(g[0])['s'];un={(h[0] if k==g[0] else k,c) for k,c in un}
        else:print('kept apart',g[0],h[0],{z[0] for z in P[g[0]]['s']},cl)
# same name, different man: his own career record never mentions the club
for k,c,new in(('Liam Smith (footballer, born 1996)','Partick Thistle','Liam Smith (midfielder)'),('Cammy Ballantyne','St Johnstone','Cammy Ballantyne (midfielder)'),('Ben Williamson (Scottish footballer)','Ross County','Ben Williamson (defender)')):
    mv=[z for z in P[k]['s'] if z[0]==c];assert mv,k
    P[k]['s']=[z for z in P[k]['s'] if z[0]!=c];P[new]=dict(name=P[k]['name'],pos='',s=mv);print('split',new,mv)
g=P['Luca Gasparotto'];g['s']=[z for z in g['s'] if z[0]!='Rangers'];un.add(('Luca Gasparotto','Rangers'))
P={k:p for k,p in P.items() if p['s']};un={(k,c) for k,c in un if c not in {s[0] for s in P.get(k,{'s':[]})['s']}}
json.dump(dict(P=P,unsure=[[k,c] for k,c in sorted(un)]),open('players3.json','w'),ensure_ascii=False)
print('PLAYERS',len(P),'were',len(old['P']),'| unsure',len(un),C.Counter(c for _,c in un));print('Hamilton',sum(NEW[0] in {s[0] for s in p['s']} for p in P.values()),'Inverness',sum(NEW[1] in {s[0] for s in p['s']} for p in P.values()))
dup=C.defaultdict(list)
for k,p in P.items():dup[f(p['name'])].append(k)
print('shared names new',[v for v in dup.values() if len(v)>1 and any(k[0]=='~' for k in v)])
