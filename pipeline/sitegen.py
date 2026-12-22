import json,re,os,collections as C
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB,SRC=ROOT+'/public/',ROOT+'/src/'
from parse import f
from ctab import CL
J=json.load(open('players3.json'));P=J['P'];nm=C.Counter(f(p['name']) for p in P.values());U=C.defaultdict(set)
for k,c in J['unsure']:U[k].add(CL.index(c))
rows=[]
for k in sorted(set(P)|set(U)):
    p=P.get(k);n=p['name'] if p else re.sub(r'\s*\(.*','',k).lstrip('~').title() if k[0]=='~' else re.sub(r'\s*\(.*','',k);h=''
    if nm[f(n)]>1:m=re.search(r'\((.*)\)',k);h=re.sub('footballer, |soccer','',m[1]).strip() if m else ''
    h={'Cammy Ballantyne':'defender','Ben Williamson (Scottish footballer)':'midfielder','Liam Smith (footballer, born 1996)':'right-back'}.get(k,h)
    a=f(re.sub(r'\s*\(.*?\)','',k)) if k[0]!='~' else ''
    rows.append([n,sorted({CL.index(s[0]) for s in p['s']}) if p else [],sum(s[2] for s in p['s']) if p else 0,'' if h=='footballer' else h,a if a!=f(n) else '',sorted(U.get(k,[]))])
old_rows=json.load(open(PUB+'players.json')) if os.path.exists(PUB+'players.json') else []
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
s=open(SRC+'page.html').read();D=json.load(open('vowels.json'));D['grounds']=D['grounds'].replace('Starks','Stark’s').replace('’',"'")
s=s.replace('__NAMES__',open(SRC+'names.js').read().strip()).replace('__BOARDS__',json.dumps(B,ensure_ascii=False)).replace('__VOWELS__',json.dumps(D,ensure_ascii=False))
from ctab import rows as crows
S=json.load(open('careers.json'));X={**json.load(open('candpages.json')),**{k:v for k,v in json.load(open('boxes.json')).items() if v}};n=ok=0
for k,p in P.items():
    b=X.get(k) or ''
    if not re.search(r'clubs\d',b):continue
    R=crows(S.get(k) or '')
    for c in {z[0] for z in p['s']}:
        n+=1;ok+=bool(re.search(re.escape(c).replace('St\\ ','St\\.? ')+r'\s*(?:F\.?C\.?|FC)?\s*[|\]#]',b) or any(r[0]==c and r[2]>0 for r in R))
        if not(re.search(re.escape(c).replace('St\\ ','St\\.? ')+r'\s*(?:F\.?C\.?|FC)?\s*[|\]#]',b) or any(r[0]==c and r[2]>0 for r in R)):print('not backed',k,c)
un=len(J['unsure']);print('backed',ok,n,'unsure',un)
s=s.replace('__CR__',f'{ok:,} <small>of {n:,}</small>').replace('__UN__',str(un)).replace('__TB__',f'{sum(len({z[0] for z in p["s"]}) for p in P.values())-n:,}');assert '__' not in re.sub(r'__proto__','',s)
open(PUB+'index.html','w').write(s)
