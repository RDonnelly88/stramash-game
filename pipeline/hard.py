import json,re,random,itertools as I,collections as C,sys
src=open(__file__.replace('hard.py','mkboards.py')).read().split('F20=[')[0];exec(src)
CL={'Aberdeen':'Aberdeen','Celtic':'Celtic','Dundee':'Dundee','Dundee United':'Dundee United','Falkirk':'Falkirk','Heart of Midlothian':'Hearts','Hibernian':'Hibs','Kilmarnock':'Kilmarnock','Livingston':'Livingston','Motherwell':'Motherwell','Partick Thistle':'Partick Thistle','Rangers':'Rangers','Ross County':'Ross County','St Johnstone':'St Johnstone','St Mirren':'St Mirren'}
nm=C.Counter(f(p['name']) for p in P.values())
last_y={k:max(s[1] for s in p['s']) for k,p in P.items()}
OF={'Celtic','Rangers'}
def fame(k):return sum(s[2]*(1.6 if s[0] in OF or s[0] in('Aberdeen','Heart of Midlothian','Hibernian') else 1) for s in P[k]['s'])
pool=[k for k in P if fame(k)>=130 and k[0]!='~' and nm[f(P[k]['name'])]==1 and X.get(k) and len(P[k]['name'].split())==2]
cats={}
def add(t,typ,sure,maybe=None,h=None):cats[t]=dict(typ=typ,sure={k for k in pool if sure(k)},maybe={k for k in pool if (maybe or sure)(k)},h=h)
s_=lambda k:sur(P[k]['name']);first=lambda k:P[k]['name'].split()[0]
for c,l in CL.items():add(f'Played for {l}','club',lambda k,c=c:any(s[0]==c for s in P[k]['s']),lambda k,c=c:c in clubs(k))
def capped(k,c):return any(l.startswith(c+' ') and not re.search(r'under|U-?\d\d|\bB\b|Olympic|women',l) for t in teams(k) for l in (re.findall(r'\[\[([^\]|]*)',t) or [t]))
for c in('Scotland','Republic of Ireland','Northern Ireland','Wales','England','Australia','Canada','Finland','Sweden','Japan','Netherlands','Norway','United States'):
    add(f'Capped by {c}'.replace('United States','the USA'),'nation',lambda k,c=c:capped(k,c),lambda k,c=c:any(c in t for t in teams(k)) or (c!='Scotland' and False))
add('Goalkeepers','football',lambda k:P[k]['pos']=='GK' or 'oalkeeper' in re.findall(r'position\s*=\s*(.*)',X[k]+'\nposition = ')[0])
add('20 league goals in a season','football',lambda k:G[f(P[k]['name'])]>=20,lambda k:G[f(P[k]['name'])]>=17)
for n,c in C.Counter(first(k) for k in pool).items():
    if c>=6:add(f'Called {n}','first',lambda k,n=n:first(k)==n,lambda k,n=n:f(first(k))[:4]==f(n)[:4])
def words(t,sure,maybe):
    add(t,'word',lambda k:any(w in s_(k) for w in sure.split()),lambda k:any(w in s_(k) for w in (sure+' '+maybe).split()),h=sure+' '+maybe)
words('Hidden animal','cow swan ram hen fox ant rat bat boa bull owl hare ape sow emu','gnu asp dog cat eel bear lion hart ray cod carp bee elk deer doe pig hog kid lamb goat seal gull wren jay crow moth mole roe yak auk kite tern stag colt foal mare ass cub pup hawk drake cock duck bird buck')
words('Hidden body part','arm shin leg hand foot hip chin shank skin toe','eye ear lip rib knee jaw brow palm heel nail calf rump gut cheek neck vein bone lung nose thigh wrist fist thumb gum back head hair')
words('Hidden drink','gin ale port cola tea','rum wine rye beer cider mead sake cava stout milk water juice coke lager malt')
def names(t,sure,maybe=''):add(t,'word',lambda k:s_(k) in sure.split(),lambda k:s_(k).split('-')[-1] in (sure+' '+maybe).split())
names('Surname is a job','smith taylor cook cooper butcher mason carter shepherd marshall miller baker archer fowler turner potter hunter fisher judge porter draper butler steward bowman glover weaver','wright clark clarke harper stewart barker chandler parker page tyler walker webster fuller sadler sawyer naismith forrester foster bannister king bishop pope abbott dean gardner gardiner goodwillie')
names('US presidents','grant kennedy johnson wilson ford jackson carter adams harrison hayes nixon taylor','pierce cleveland bush tyler lincoln monroe arthur hoover')
names('Scottish towns','dingwall irvine hamilton livingston stirling johnstone','crawford denholm paisley lauder moffat dunbar nairn alloa ayr kelso gordon grant fraser kirk ross douglas duncan lamont barr wallace houston barton lennox forrest forres glen campbell cumnock')
names('Surname is a first name','allan craig gordon lewis kelly scott stewart ross grant graham cameron murray alexander jack mitchell douglas fraser martin james paul henry simon gary russell keith oliver','kennedy marshall morgan nelson wilson clark taylor tyler hamilton jordan carson harvey logan blair riley reilly casey shannon quinn brandon bradley curtis harris harrison jackson spencer stanley glen ryan owen wallace campbell duncan forrest docherty brown long may holt king joseph anthony thomas daniel john naismith bruce maxwell elliott elliot craigen rooney connolly robertson lee stevie jamieson lawrence neil neill tony marvin fox devlin declan murphy keane bailey rory ali clare shaw tait barry kerr boyd')
add('Same initials','word',lambda k:f(first(k))[0]==s_(k)[0] and f(P[k]['name'])[0]!='o',lambda k:f(first(k))[0]==s_(k)[0])
bad={}
if __name__=='__main__':
    ix={k:i for i,k in enumerate(pool)};bits=lambda S:sum(1<<ix[k] for k in S)
    Q=[(t,c['typ'],bits(c['sure']),bits(c['maybe']-c['sure'])) for t,c in cats.items() if len(c['sure'])>=4]
    print(len(pool),'players',{t:len(cats[t]['sure']) for t,_,_,_ in Q})
    seed=int(sys.argv[1]) if len(sys.argv)>1 else 1;random.seed(seed);import time;t0=time.time();res=[]
    pc=int.bit_count
    while time.time()-t0<12:
        q=random.sample(Q,4);ty=C.Counter(x[1] for x in q)
        if ty['club']>2 or ty['club']<1 or ty['first']>1 or ty['nation']>1 or ty['word']<1:continue
        ok=~(q[0][3]|q[1][3]|q[2][3]|q[3][3]);a,b,c,d=[x[2]&ok for x in q]
        L1=a&(b|c|d);L2=b&~a&(c|d);L3=c&~a&~b&d;L4=d&~a&~b&~c
        if min(pc(L1),pc(L2),pc(L3),pc(L4))<4:continue
        res.append((q,L1,L2,L3,L4))
    print('category sets where every name in three groups also fits another',len(res),flush=True)
    seen=set();u=[]
    for r in res:
        z=tuple(x[0] for x in r[0])
        if z not in seen:seen.add(z);u.append(r)
    un=lambda m:[pool[i] for i in range(len(pool)) if m>>i&1]
    print('distinct',len(u));out=[]
    for q,*L in random.sample(u,min(len(u),900)):
        S=[x[2] for x in q];best=None;Ls=[sorted(un(l),key=lambda k:-fame(k))[:14] for l in L]
        for _ in range(60):
            g=[random.sample(l,4) for l in Ls];T=[k for z in g for k in z]
            n=[sum(S[j]>>ix[k]&1 for k in T) for j in range(4)]
            m2=sum(sum(S[j]>>ix[k]&1 for j in range(4))>=3 for k in T)
            if n[3]>12:pen=(n[3]-12)*3
            else:pen=0
            sc=min(n[1],7)*3+min(n[2],9)*2+m2-pen+sum(min(fame(k),500) for k in T)/1600
            if best is None or sc>best[0]:best=(sc,n,g)
        out.append((best[0],[x[0] for x in q],best[1],best[2]))
    out.sort(key=lambda r:-r[0]);json.dump(out,open(f'hard{seed}.json','w'),ensure_ascii=False);print('top',[ (round(r[0],1),r[1],r[2]) for r in out[:5]])
