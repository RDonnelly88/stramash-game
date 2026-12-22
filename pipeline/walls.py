"""Finds walls: four groups of four where most names fit more than one group, but only one sorting works.
Run from work/, which rebuild.sh fills.
  walls.py          proves every wall in ../data/game/walls.json still has one answer
  walls.py find 7   finds new ones and deals the year again after the first 7 days, which stay as they are"""
import json,re,random,itertools as I,collections as C,sys,time
from multiprocessing import Pool
src=open(__file__.replace('walls.py','mkboards.py')).read().split('F20=[')[0];exec(src)

CL={'Aberdeen':'Aberdeen','Celtic':'Celtic','Dundee':'Dundee','Dundee United':'Dundee United','Falkirk':'Falkirk','Heart of Midlothian':'Hearts','Hibernian':'Hibs','Kilmarnock':'Kilmarnock','Livingston':'Livingston','Motherwell':'Motherwell','Partick Thistle':'Partick Thistle','Rangers':'Rangers','Ross County':'Ross County','St Johnstone':'St Johnstone','St Mirren':'St Mirren','Hamilton Academical':'Hamilton','Inverness Caledonian Thistle':'Inverness'}
nm=C.Counter(f(p['name']) for p in P.values())
last_y={k:max(s[1] for s in p['s']) for k,p in P.items()}
OF={'Celtic','Rangers'}
def fame(k):return sum(s[2]*(1.6 if s[0] in OF or s[0] in('Aberdeen','Heart of Midlothian','Hibernian') else 1) for s in P[k]['s'])
pool=[k for k in P if fame(k)>=100 and k[0]!='~' and nm[f(P[k]['name'])]==1 and X.get(k) and len(P[k]['name'].split())==2]
cats={}
def add(t,typ,sure,maybe=None,h=None):cats[t]=dict(typ=typ,sure={k for k in pool if sure(k)},maybe={k for k in pool if (maybe or sure)(k)},h=h)
s_=lambda k:sur(P[k]['name']);first=lambda k:P[k]['name'].split()[0]
for c,l in CL.items():add(f'Played for {l}','club',lambda k,c=c:any(s[0]==c for s in P[k]['s']),lambda k,c=c:c in clubs(k))
# A senior cap: some pages link the full side but call it the under-21s, and some list a side he never played for
YOUTH=re.compile(r'under|youth|U-?\d\d|\bB\b|Olympic|women',re.I)
def capped(k,c):
    for i,t in re.findall(r'\|\s*national_?team(\d*)\s*=([^\n]*)',X[k]):
        sides=[l for l,name in re.findall(r'\[\[([^\]|]*)(?:\|([^\]]*))?\]\]',t) if not YOUTH.search(l+' '+name)] or ([] if '[[' in t or YOUTH.search(t) else [t.strip()])
        caps=re.search(r'\|\s*national_?caps'+i+r'\s*=\s*(\d+)',X[k])
        if any((l+' ').startswith(c+' ') for l in sides) and caps and int(caps[1]):return True
    return False
for c in('Scotland','Republic of Ireland','Northern Ireland','Wales','England','Australia','Canada','Finland','Sweden','Japan','Netherlands','Norway','United States'):
    add(f'Capped by {c}'.replace('United States','the USA'),'nation',lambda k,c=c:capped(k,c),lambda k,c=c:any(c in t for t in teams(k)) or (c!='Scotland' and False))
add('Goalkeepers','football',lambda k:P[k]['pos']=='GK' or 'oalkeeper' in re.findall(r'position\s*=\s*(.*)',X[k]+'\nposition = ')[0])
add('20 league goals in a season','football',lambda k:G[f(P[k]['name'])]>=20,lambda k:G[f(P[k]['name'])]>=17)
for n,c in C.Counter(first(k) for k in pool).items():
    if c>=6:add(f'Called {n}','first',lambda k,n=n:first(k)==n,lambda k,n=n:f(first(k))[:4]==f(n)[:4])
def words(t,sure,maybe):
    add(t,'word',lambda k:any(w in s_(k) for w in sure.split()),lambda k:any(w in s_(k) for w in (sure+' '+maybe).split()),h=sure+' '+maybe)
words('Hidden animal','cow swan ram hen fox ant rat bat boa bull owl hare ape sow emu','gnu asp dog cat eel bear lion hart ray cod carp bee elk deer doe pig hog kid lamb goat seal gull wren jay crow moth mole roe yak auk kite tern stag colt foal mare ass cub pup hawk drake cock duck bird buck toad newt fly mink puma lynx rook crab')
words('Hidden body part','arm shin leg hand foot hip chin shank skin toe','eye ear lip rib knee jaw brow palm heel nail calf rump gut cheek neck vein bone lung nose thigh wrist fist thumb gum back head hair')
words('Hidden drink','gin ale port cola tea','rum wine rye beer cider mead sake cava stout milk water juice coke lager malt')
def names(t,sure,maybe=''):add(t,'word',lambda k:s_(k) in sure.split(),lambda k:s_(k).split('-')[-1] in (sure+' '+maybe).split())
names('Surname is a job','smith taylor cook cooper butcher mason carter shepherd marshall miller baker archer fowler turner potter hunter fisher judge porter draper butler steward bowman glover weaver','wright clark clarke harper stewart barker chandler parker page tyler walker webster fuller sadler sawyer naismith forrester foster bannister king bishop pope abbott dean gardner gardiner goodwillie')
names('US presidents','grant kennedy johnson wilson ford jackson carter adams harrison hayes nixon taylor','pierce cleveland bush tyler lincoln monroe arthur hoover')
names('Scottish towns','dingwall irvine hamilton livingston stirling johnstone','crawford denholm paisley lauder moffat dunbar nairn alloa ayr kelso gordon grant fraser kirk ross douglas duncan lamont barr wallace houston barton lennox forrest forres glen campbell cumnock')
names('Surname is a first name','allan craig gordon lewis kelly scott stewart ross grant graham cameron murray alexander jack mitchell douglas fraser martin james paul henry simon gary russell keith oliver','kennedy marshall morgan nelson wilson clark taylor tyler hamilton jordan carson harvey logan blair riley reilly casey kent kane sterling mason parker hunter archer cooper carter porter tanner leigh dale clay reece shay shannon quinn brandon bradley curtis harris harrison jackson spencer stanley glen ryan owen wallace campbell duncan forrest docherty brown long may holt king joseph anthony thomas daniel john naismith bruce maxwell elliott elliot craigen rooney connolly robertson lee stevie jamieson lawrence neil neill tony marvin fox devlin declan murphy keane bailey rory ali clare shaw tait barry kerr boyd')
add('Same initials','word',lambda k:f(first(k))[0]==s_(k)[0] and f(P[k]['name'])[0]!='o',lambda k:f(first(k))[0]==s_(k)[0])

names('Scotland managers','brown smith clarke mcleish strachan levein burley vogts ferguson stein macleod roxburgh ormond docherty','clark mclean beattie')
names('Prime ministers','brown blair cameron johnson may major wilson heath thatcher callaghan eden campbell macmillan starmer truss attlee churchill baldwin','law grey gray home douglas russell peel north pitt walpole lamb pelham grenville canning perceval sunak macdonald gordon stewart stanley balfour chamberlain')
names('World snooker champions','hendry higgins robertson williams murphy dott griffiths taylor wilson johnson davis doherty selby bingham ebdon parrott thorburn reardon','allen spencer brecel sullivan pulman donaldson lindrum mcconachy smith')
names('Rolling Stones','jagger richards watts wood jones taylor wyman','stewart richard')
names('James Bond actors','moore craig dalton brosnan connery lazenby','niven')
names('Doctors Who','baker smith tennant capaldi davison mccoy mcgann whittaker hartnell troughton','hurt cushing martin tate')
names('Surname is a colour','brown white black gray green','grey rose reid read blackman redmond')
add('Mc surnames','word',lambda k:s_(k).startswith('mc'),lambda k:s_(k).startswith(('mc','mac')))
add('Surnames ending in -son','word',lambda k:s_(k).endswith('son'))
add('Four-letter surnames','word',lambda k:len(s_(k))==4)
add('Surname starts with a vowel','word',lambda k:s_(k)[0] in 'aeiou')
words('Hidden number','one ten six two','nine five four')
TITLE={'20 league goals in a season':'Scored 20+ Scottish league goals in a season','US presidents':'Share a name with a US president','Scottish towns':'Surname is a Scottish town','Surname is a first name':'Surname is also a first name','Scotland managers':'Share a name with a Scotland manager','Prime ministers':'Share a name with a Prime Minister','World snooker champions':'Share a name with a world snooker champion','Rolling Stones':'Share a name with a Rolling Stone','James Bond actors':'Share a name with a James Bond','Doctors Who':'Share a name with a Doctor Who'}
WEAK={'Mc surnames','Surnames ending in -son','Four-letter surnames','Surname starts with a vowel','Same initials'}
pc=int.bit_count
ix={k:i for i,k in enumerate(pool)};bits=lambda S:sum(1<<ix[k] for k in S)
Q=[(t,c['typ'],bits(c['sure']),bits(c['maybe'])) for t,c in cats.items() if len(c['sure'])>=4]
BIT=[1<<i for i in range(len(pool))]
def answers(names,may):
    """How many ways sixteen names sort into the four groups, counting every doubtful fit as a fit."""
    pos=[[n for n in names if m&BIT[n]] for m in may]
    def rec(i,left):
        if i==4:return 1
        t=0
        for c in I.combinations([n for n in pos[i] if n in left],4):
            t+=rec(i+1,left-set(c))
            if t>1:return t
        return t
    return rec(0,frozenset(names))
fm=[fame(k) for k in pool]
def search(seed):
    rnd=random.Random(seed);t0=time.time();out=[];seen=set()
    while time.time()-t0<40:
        q=rnd.sample(Q,4);ty=C.Counter(x[1] for x in q);z=frozenset(x[0] for x in q)
        if z in seen or ty['club']>2 or ty['club']<1 or ty['first']>1 or ty['nation']>1 or len(z&WEAK)>1 or not ty['word']+ty['first']:continue
        doubt=0
        for x in q:doubt|=x[3]&~x[2]
        q.sort(key=lambda x:pc(x[2]));a,b,c,d=[x[2]&~doubt for x in q]
        L=[a&(b|c|d),b&~a&(c|d),c&~a&~b&d,d&~a&~b&~c]
        if min(map(pc,L))<4:continue
        seen.add(z);Ls=[sorted([i for i in range(len(pool)) if m>>i&1],key=lambda i:-fm[i])[:45] for m in L];sure=[x[2] for x in q];may=[x[3] for x in q];got=[]
        for _ in range(60):
            g=[rnd.sample(l,4) for l in Ls];T=[n for y in g for n in y];n=[sum(m>>k&1 for k in T) for m in sure]
            if n[0]!=4 or not all(6<=x<=12 for x in n[1:3]) or n[3]>13:continue
            got.append((n[1]+n[2]+sum(min(fm[k],400) for k in T)/2000+rnd.random(),g))
        got.sort(key=lambda r:-r[0])
        for sc,g in got[:4]:
            if answers([n for y in g for n in y],may)==1:out.append((sc,[x[0] for x in q],g))
    return out
def group(t,g):
    ks=[pool[i] for i in g];r=dict(t=TITLE.get(t,t),m=[P[k]['name'] for k in ks]);h=cats[t]['h']
    if h:r['h']=[next(x for x in h.split() if x in s_(k)) for k in ks]
    return r
GAME='../data/game/walls.json'
def prove():
    back={TITLE.get(t,t):t for t in cats};may={t:m for t,_,_,m in Q};byn={P[k]['name']:ix[k] for k in pool};W=json.load(open(GAME));bad=other=0
    for i,w in enumerate(W):
        if not all(g['t'] in back for g in w):other+=1;continue
        c=[back[g['t']] for g in w];g=[[byn.get(n) for n in x['m']] for x in w]
        ok=all(n is not None and pool[n] in cats[t]['sure'] for t,z in zip(c,g) for n in z) and answers([n for z in g for n in z],[may[t] for t in c])==1
        if not ok:bad+=1;print('WALL',i+1,'does not hold',c)
    print(len(W),'walls,',len(W)-bad-other,'with exactly one answer,',other,'proven in setboards.py instead');sys.exit(bad>0)
# Days that have to go by before each of these comes round again
NAME,CLUB,LINK,ALIKE=5,2,3,45
# About the most walls one player, one club or one other link is on in a year, spread evenly through it
MOST,CLUBS,LINKS=18,50,48
def find(keep):
    old=json.load(open(GAME));days=len(old);print(len(pool),'players;',{t:len(cats[t]['sure']) for t,*_ in Q},flush=True)
    R=sum(Pool(4).map(search,range(101,105)),[]);print('proven walls found',len(R),flush=True)
    club=lambda t:t.startswith('Played for')
    B=[w for w in json.load(open('boards.json')) if w not in old[:keep]]
    W=[(sc,[group(a,b) for a,b in zip(t,g)]) for sc,t,g in R]+[(14,w) for w in B]
    C_=[(sc,w,frozenset(n for g in w for n in g['m']),[g['t'] for g in w],[(g['t'],frozenset(g['m'])) for g in w]) for sc,w in W]
    order=[];on=C.Counter();of=C.Counter();seen={};last={};fours=C.defaultdict(list)
    def play(w):
        i=len(order);order.append(w)
        for g in w:
            on.update(g['m']);of[g['t']]+=1;last[g['t']]=i;fours[g['t']].append((i,frozenset(g['m'])))
            for n in g['m']:seen[n]=i
    for w in old[:keep]:play(w)
    while len(order)<days:
        i=len(order);best=None;sofar=i/days
        resting={n for n,d in seen.items() if i-d<=NAME}|{n for n,k in on.items() if k>=MOST*sofar+3}
        tired={t for t,d in last.items() if i-d<=(CLUB if club(t) else LINK)}
        worn={t for t,k in of.items() if k>=(CLUBS if club(t) else LINKS)*sofar+3}
        for x in C_:
            sc,w,ns,ts,fs=x
            if not resting.isdisjoint(ns) or not tired.isdisjoint(ts):continue
            # Never the same four for a link, nor three of them for weeks
            if any(len(m&o)==4 or len(m&o)==3 and i-d<=ALIKE for t,m in fs for d,o in fours[t]):continue
            v=sc*.35-sum(on[n] for n in ns)*.3-sum(of[t]*(.05 if club(t) else .13) for t in ts)+sum(min(i-seen.get(n,-40),40) for n in ns)*.01
            # A link past its share is only used when nothing else will do
            v=(-len(worn.intersection(ts)),v)
            if best is None or v>best[0]:best=(v,x)
        if not best:raise SystemExit(f'No wall fits day {i+1}: search for longer, or ease the gaps')
        play(best[1][1])
    open(GAME,'w').write('[\n'+',\n'.join(json.dumps(w,ensure_ascii=False,separators=(',',':')) for w in order)+'\n]\n')
    print(days,'walls, the first',keep,'kept;',len(on),'players, the most on',on.most_common(4));print(dict(of.most_common()))
if __name__=='__main__':
    find(int(sys.argv[2])) if sys.argv[1:2]==['find'] else prove()
