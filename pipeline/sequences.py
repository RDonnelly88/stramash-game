"""Four clubs in a row from one player's career, for Sequences: three to see and the fourth to name.

Each club has to be backed up by something other than the player's infobox: the appearances counted
from the club's own season pages, or the career table further down the player's page. Loans are left
out, and the fourth club is always Scottish. Writes data/game/careers.json."""
import json,re,os,collections as C
from ctab import clean,grid
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KNOWN=60 # games for the seventeen clubs since 2013
SHORT={'Heart of Midlothian':'Hearts','Hibernian':'Hibs','Hamilton Academical':'Hamilton','Inverness Caledonian Thistle':'Inverness'}
# Every club in the league now, and those that have dropped out of it since 2013
SCOTTISH=[re.sub(r' F\.C\.$','',c) for c in json.load(open('clubfacts.json'))]+['Albion Rovers','Berwick Rangers','Bonnyrigg Rose','Brechin City','Cowdenbeath']
def title(t):
    """One name for a club, however a page links to it"""
    t=re.sub(r'\s+',' ',t.split('#')[0].replace('_',' ').replace('&nbsp;',' ')).strip();t=t[:1].upper()+t[1:]
    t=re.sub(r'\s*\((?:association )?(?:football|soccer)(?: club)?\)$','',t)
    t=re.sub(r'^(?:A\.?F\.?C\.?|F\.C\.)\s+(?=[A-Z][a-z]+ )','',t) if t.startswith('F.C.') else t
    t=re.sub(r'\s+(?:A\.F\.C\.|F\.C\.|AFC|FC|F\.C|A\.F\.C|L\.F\.C\.)$','',t).strip()
    return {'Heart Of Midlothian':'Heart of Midlothian','Hearts':'Heart of Midlothian','Hibs':'Hibernian','St. Mirren':'St Mirren','St. Johnstone':'St Johnstone','Airdrie United':'Airdrieonians','Airdrieonians (2002)':'Airdrieonians','Morton':'Greenock Morton','Spartans':'The Spartans','Spartans F.C.':'The Spartans','Bonnyrigg Rose Athletic':'Bonnyrigg Rose','Broomhill F.C. (Scotland)':'Broomhill','A.F.C. Fylde':'AFC Fylde','Limerick F.C. (1937–2020)':'Limerick','Columbus Crew SC':'Columbus Crew','Tractor S.C.':'Tractor','Aarhus Gymnastikforening':'AGF Aarhus','F.C. Rieti':'Rieti','Knattspyrnudeild Keflavík':'Keflavík','Gartcairn F. A. Juniors':'Gartcairn'}.get(t,t)
JUNK=re.compile(r"\bB team\b|\bB$|\bB \(|\bII\b|U-?\d\d|[Uu]nder-\d|Reserve|Academy|Colts|youth|Juvenil",re.I)
def param(t,name):
    return {int(n):v.strip() for n,v in re.findall(r'\|\s*'+name+r'(\d+)\s*=((?:\[\[[^\]]*\]\]|\{\{[^{}]*\}\}|[^|\n\[{])*)',t)}
def career(box):
    """[(club, first year, last year or None, on loan)] in order, or None where a line can't be read"""
    t=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref[^>/]*>.*?</ref>','',box,flags=re.S);t=t.replace('&ndash;','–').replace('{{ndash}}','–')
    t=re.split(r"\n\}\}\s*\n|\n'''",t)[0];c,y=param(t,'clubs'),param(t,'years');out=[]
    for n in sorted(c):
        v=c[n]
        if not v:continue
        l=re.search(r'\[\[([^\]|]+)',v);d=re.match(r'\s*(\d{4})\s*(?:([–-])\s*(\d{4}|\d\d)?)?\s*$',y.get(n,''))
        if not l or not d or re.search('trial|guest|indoor|amateur',v,re.I):out.append(None);continue
        a=int(d[1]);b=a if not d[2] else None if not d[3] else int(d[3]) if len(d[3])==4 else int(d[1][:2]+d[3])
        out.append((title(l[1]),a,b,'→' in v or 'loan' in v.lower()))
    return out
def table(text):
    """{club: {season}} and the same for loans, from a career table"""
    own,loan=C.defaultdict(set),C.defaultdict(set)
    for t in re.findall(r'\{\|.*?(?:\n\|\}|$)',clean(text),re.S):
        for r in grid(t):
            if len(r)<4:continue
            l=re.search(r'\[\[([^\]|]+)',r[0]);k=title(l[1]) if l else title(re.sub(r"\(.*?\)|'",'',r[0]))
            s=next((m for z in r[1:3] if (m:=re.search(r'\b((?:19|20)\d\d)\b',re.sub(r'\[\[[^|\]]*\|','',z)))),None)
            if s and k:(loan if 'loan' in r[0].lower() else own)[k].add(int(s[1]))
    return own,loan
P=json.load(open('players3.json'))['P'];S=json.load(open('careers.json'))
X={**json.load(open('candpages.json')),**{k:v for k,v in json.load(open('boxes.json')).items() if v}}
why=C.Counter();runs=[];paths={}
def spells(k):
    """The clubs in order without the loans, a second line for the same club joined to the first"""
    o=[]
    for e in career(X[k]):
        if e is None or JUNK.search(e[0]):o.append(None)
        elif e[3]:continue
        elif o and o[-1] and o[-1][0]==e[0]:o[-1]=(e[0],o[-1][1],e[2])
        else:o.append(e[:3])
    return o
for k in X:
    if re.search(r'clubs\d',X[k]):paths[k]=spells(k)
for k,p in P.items():
    path=paths.get(k)
    if not path or sum(s[2] for s in p['s'])<KNOWN:continue
    ours=C.defaultdict(set)
    for c,y,n,_ in p['s']:ours[c].add(y)
    own,loan=table(S.get(k) or '');lent={e[0] for e in career(X[k]) if e and e[3]}
    for i in range(len(path)-3):
        q=path[i:i+4]
        if None in q:why['a line not read']+=1;continue
        if len({c for c,*_ in q})<4:why['same club twice']+=1;continue
        if any(e[2] is None for e in q[:3]) or any(a[1]>b[1] or a[2]>b[1]+1 for a,b in zip(q,q[1:])):why['years out of order']+=1;continue
        if q[3][0] not in SCOTTISH or sum(c in SCOTTISH for c,*_ in q)<2:why['not Scottish enough']+=1;continue
        def backed(e):
            c,a,b=e;near=lambda ys:any(a-1<=y<=(b or 2026) for y in ys)
            return near(ours.get(c,())) or near(own.get(c,()))
        if not all(map(backed,q)):why['not backed up']+=1;continue
        a,b=q[0][1],q[3][1];names={c for c,*_ in q}
        extra={c for c,ys in [*ours.items(),*own.items()] if c not in names and c not in lent and any(a<y<b for y in ys)}
        if extra:why['a club the infobox leaves out']+=1;continue
        runs.append((k,p,q))
# Nobody else we know of went from the same three to a different fourth, loans counted or not
after=C.defaultdict(set)
for k in paths:
    full=[e and e[0] for e in career(X[k])]
    for path in ([e and e[0] for e in paths[k]],full):
        for i in range(len(path)-3):
            if None not in path[i:i+4]:after[tuple(path[i:i+3])].add(path[i+3])
one=[r for r in runs if len(after[tuple(c for c,*_ in r[2][:3])])==1]
why['two answers']=len(runs)-len(one)
name=lambda c:SHORT.get(c,c)
rows=sorted(([p['name'],sum(s[2] for s in p['s']),[[name(c),a,b] for c,a,b in q]] for k,p,q in one),key=lambda r:(-r[1],r[0],r[2][0][1]))
open(ROOT+'/data/game/careers.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
print('sequences',len(rows),'players',len({k for k,*_ in one}),'left out',dict(why))
