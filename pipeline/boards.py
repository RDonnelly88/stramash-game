import json,re,itertools as I,collections as C,sys
from parse import f
J=json.load(open('players3.json'));P=J['P'];N=json.load(open('nat.json'));F=json.load(open('clubfacts.json'))
NM=C.defaultdict(list)
for k,p in P.items():NM[f(p['name'])].append(k);NM[f(re.sub(r'\s*\(.*','',k))].append(k)
tot={k:sum(s[2] for s in p['s']) for k,p in P.items()}
def key(n):
    ks=sorted(set(NM.get(f(n),[])),key=lambda k:-tot[k]);assert ks,('unknown player',n);return ks
sur=lambda n:f(n).split()[-1]
uns=C.defaultdict(set)
for u in J['unsure']:uns[u[0]].add(u[1])
isp=lambda n:bool(NM.get(f(n)))
def both(a,b):return lambda n:isp(n) and any({a,b}<=({s[0] for s in P[k]['s']}|uns[k]) for k in key(n))
al={'IRE':'IRL','SCOTLAND':'SCO','ENGLAND':'ENG'}
def nat(c,extra=()):return lambda n:isp(n) and (any(al.get(N.get(k),N.get(k))==c for k in key(n)) or n in extra)
def gk(n):return isp(n) and any(P[k]['pos']=='GK' for k in key(n))
D=json.load(open('data.json'));T20={f(p['name']) for v in D.values() for p in v.values() if 20<=p['lgg']<45}
t20=lambda n:f(n) in T20
def hid(w):return lambda n:isp(n) and any(x in sur(n) for x in w.split())
def last(w):return lambda n:isp(n) and sur(n).split('-')[-1] in w.split()
def st(w):S=set(w.split('|'));return lambda n:n in S
BODY='arm shin leg hand foot hip chin shank eye ear lip rib skin knee toe'
ANI='cow swan ram hen fox ant rat bat boa bull emu gnu asp owl hare ape sow dog cat eel bear lion'
DR='gin ale port cola tea rum wine rye beer cider'
JOB='smith taylor cook cooper clark clarke butcher mason carter shepherd marshall miller baker archer fowler wright turner forrester potter hunter fisher judge porter harper draper butler steward bowman glover weaver'
PRES='grant kennedy johnson wilson ford jackson carter adams harrison hayes pierce cleveland nixon bush taylor tyler'
PLACE='dingwall irvine hamilton livingston crawford stirling denholm paisley lauder johnstone moffat dunbar nairn'
COL='brown white black gray green rose'
HH=both('Heart of Midlothian','Hibernian');DD=both('Dundee','Dundee United');CH=both('Celtic','Hibernian')
MAN={re.sub(r'\s*\(.*','',z).strip():c for c,v in F.items() for z in v['manager'].split(',')}
man=lambda n:n in MAN
LC='Livingston|Hibs|Kilmarnock|Aberdeen|Ross County|St Johnstone|St Mirren|Celtic|Rangers';SCL='Gretna|Queen of the South|Falkirk|Ross County|Dunfermline Athletic|Motherwell|Hearts|Dundee|Dundee United|Hibs|Aberdeen|Rangers|Celtic|Inverness'
OF='Livingston|Hibs|Kilmarnock|Aberdeen|Ross County|St Johnstone|St Mirren'
if len(sys.argv)>1:
    for n,g in(('HH',HH),('DD',DD),('CH',CH)):print(n,[(P[k]['name'],tot[k],N.get(k)) for k in sorted(P,key=lambda k:-tot[k]) if g(P[k]['name'])][:30])
    print('managers who are in the grid',{n:c for n,c in MAN.items() if isp(n)});print(sorted(T20));
    for n in('Craig Gordon','Glen Kamara','Oliver Antman','Christian Ramirez','Osman Sow','Efe Ambrose','Jackson Irvine','Scott Arfield','Liam Scales'):print(n,[(k,P[k]['pos'],N.get(k)) for k in key(n)])
