import json,re,os,collections as C
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB=ROOT+'/data/game/'
from parse import f
from ctab import CL
J=json.load(open('players3.json'));P=J['P'];nm=C.Counter(f(p['name']) for p in P.values());U=C.defaultdict(set)
for k,c in J['unsure']:U[k].add(CL.index(c))
# Clubs from before the 2013-14 season, for the grid: in the player's own career box with a league game, or in it without one
import cross;cross.CL=CL
from cross import spells
from ctab import rows as crows
S=json.load(open('careers.json'))
X={**json.load(open('candpages.json')),**{k:v for k,v in json.load(open('boxes.json')).items() if v}}
def before(k,since):
    sure=set();may=set()
    for c,a,e,n in spells(X.get(k) or ''):
        if a<=2013:(sure if n else may).add(CL.index(c))
    # In his season table but not his box: not settled either way
    may|={CL.index(c) for c,y,n in crows(S.get(k) or '') if y<2013 and n>0 and c in CL}
    return sorted(sure-since),sorted(may-sure-since)
def record(k):return bool(re.search(r'\|\s*clubs\d',X.get(k) or ''))
rows=[];OLD={}
for k in sorted(set(P)|set(U)):
    p=P.get(k);n=p['name'] if p else re.sub(r'\s*\(.*','',k).lstrip('~').title() if k[0]=='~' else re.sub(r'\s*\(.*','',k);h=''
    if nm[f(n)]>1:m=re.search(r'\((.*)\)',k);h=re.sub('footballer, |soccer','',m[1]).strip() if m else ''
    h={'Cammy Ballantyne':'defender','Ben Williamson (Scottish footballer)':'midfielder','Liam Smith (footballer, born 1996)':'right-back','Cameron Harper (footballer)':'defender','Cameron Harper (soccer)':'American'}.get(k,h)
    a=f(re.sub(r'\s*\(.*?\)','',k)) if k[0]!='~' else ''
    OLD[n,'' if h=='footballer' else h]=[*before(k,{CL.index(s[0]) for s in p['s']} if p else set()),0 if record(k) else 1]
    rows.append([n,sorted({CL.index(s[0]) for s in p['s']}) if p else [],sum(s[2] for s in p['s']) if p else 0,'' if h=='footballer' else h,a if a!=f(n) else '',sorted(U.get(k,[]))])
# A doubtful appearance with no page is the man of that name we already have at that club, not a second one
rows=[r for r in rows if r[1] or not any(q is not r and q[0]==r[0] and q[3]==r[3] and set(r[5])<=set(q[1]) for q in rows)]
rows=[[r[0],r[1],r[2],r[3],'' if 'season' in r[4] else r[4],r[5]] for r in rows]
assert len({(r[0],r[3]) for r in rows})==len(rows),'two players with the same name and nothing to tell them apart'
old_rows=json.load(open(PUB+'players.json')) if os.path.exists(PUB+'players.json') else []
# Only the players with something to say: [clubs before, clubs before with no league game recorded, 1 if there's no record to go by]
B4=[[r[0],r[3],*OLD[r[0],r[3]]] for r in rows if any(OLD[r[0],r[3]])]
open(PUB+'before.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in B4)+'\n]\n')
print('clubs from before 2013: players',sum(bool(r[2]) for r in B4),'pairs',sum(len(r[2]) for r in B4),'no league game',sum(len(r[3]) for r in B4),'no record',sum(r[4] for r in B4))
open(PUB+'players.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]')
old={(r[0],r[3]):set(r[1]) for r in old_rows};lost=[(r[0],r[3]) for r in rows if (r[0],r[3]) in old and not old[r[0],r[3]]<=set(r[1])]
print('rows',len(rows),'clubs lost since last version',lost,'names gone',[k for k in old if k not in {(r[0],r[3]) for r in rows}][:12])
# walls still have one answer with the new data
import itertools as I
B=json.load(open('boards.json'));SH={'Hearts':'Heart of Midlothian','Hibs':'Hibernian'};ix={f(p['name']):p for p in P.values()}
for i,b in enumerate(B):
    al=[n for g in b for n in g['m']]
    for g in b:
        m=re.match('Played for (.*)',g['t'])
        if m:
            c=SH.get(m[1],m[1]);now={n for n in al if f(n) in ix and c in {s[0] for s in ix[f(n)]['s']}}
            if not set(g['m'])<=now:print('WALL',i+1,g['t'],'lost',set(g['m'])-now)
import collections
pr=collections.Counter(x for r in rows for x in I.combinations(r[1],2));print('two or more clubs',sum(len(r[1])>1 for r in rows));print('fewest shared',[(CL[a],CL[b],pr[a,b]) for a,b in sorted(I.combinations(range(17),2),key=lambda z:pr[z])[:6]])
n=ok=0
for k,p in P.items():
    b=X.get(k) or ''
    if not re.search(r'clubs\d',b):continue
    R=crows(S.get(k) or '')
    for c in {z[0] for z in p['s']}:
        n+=1;ok+=bool(re.search(re.escape(c).replace('St\\ ','St\\.? ')+r'\s*(?:F\.?C\.?|FC)?\s*[|\]#]',b) or any(r[0]==c and r[2]>0 for r in R))
        if not(re.search(re.escape(c).replace('St\\ ','St\\.? ')+r'\s*(?:F\.?C\.?|FC)?\s*[|\]#]',b) or any(r[0]==c and r[2]>0 for r in R)):print('not backed',k,c)
un=len(J['unsure']);print('backed',ok,n,'unsure',un)
json.dump(dict(backed=ok,pairs=n,unsure=un,noRecord=sum(r[4] for r in B4),tableOnly=sum(len({z[0] for z in p['s']}) for p in P.values())-n),open(PUB+'pairs.json','w'))
# The names the boxes suggest from. These go to the browser, so they hold no clubs
NAMES=ROOT+'/public/names/';os.makedirs(NAMES,exist_ok=True)
entry=lambda r:{'n':r[0],**({'h':r[3]} if r[3] else {}),**({'k':r[4]} if r[4] else {})}
def write(fn,L):open(NAMES+fn,'w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L)+'\n]\n')
write('all.json',[entry(r) for r in sorted(rows,key=lambda r:(-r[2],r[0]))])
# With the days each is suggested for, as the squads change
from pathlib import Path
from refresh_squads import suggestions,write as save
save(Path(NAMES+'now.json'),suggestions(json.load(open(PUB+'squads.json'))))
