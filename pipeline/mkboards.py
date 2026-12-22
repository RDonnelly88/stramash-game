import json,re,itertools as I,collections as C
from parse import f
import boards as B
from boards import P,N,key,sur,isp,uns
from cross import spells
X=json.load(open('boxes.json'));D=json.load(open('data.json'))
G=C.defaultdict(int)
for v in D.values():
    for p in v.values():
        if p['lgg']<45:G[f(p['name'])]=max(G[f(p['name'])],p['lgg'])
def teams(k):return re.findall(r'\|\s*national_?team\d*\s*=\s*(.*)',X.get(k) or '')
def clubs(k):return {s[0] for s in P[k]['s']}|uns[k]|{c for c,a,e,n in spells(X.get(k) or '')}
SRC={'Australia':'AUS','Finland':'FIN','Canada':'CAN','Republic of Ireland':'IRL','Japan':'JPN','Netherlands':'NED','Sweden':'SWE','Northern Ireland':'NIR'}
# each kind returns (strict, possible)
def nat(c):
    def st(n):
        if not isp(n):return False
        for t in teams(key(n)[0]):
            for lab in re.findall(r'\[\[([^\]|]*)',t) or [t]:
                if lab.startswith(c+" ") and not re.search(r'under|U-?\d\d|\bB\b|women|Olympic',lab):return True
        return False
    def po(n):return isp(n) and any(N.get(k) in(SRC[c],c.upper(),'IRE' if c=='Republic of Ireland' else '') or any(c in t for t in teams(k)) for k in key(n))
    return c+' internationals',st,po
def both(a,b,la,lb):return f'Played for {la} and {lb}',lambda n:isp(n) and {a,b}<={s[0] for s in P[key(n)[0]]['s']},lambda n:isp(n) and any({a,b}<=clubs(k) for k in key(n))
goals=('Scored 20 or more league goals in a season since 2013',lambda n:isp(n) and G[f(n)]>=20,lambda n:isp(n) and G[f(n)]>=17)
def hidden(t,w):
    fn=lambda n:isp(n) and any(x in sur(n) for x in w.split());return t,fn,fn,w
def last(t,w):
    fn=lambda n:isp(n) and sur(n).split('-')[-1] in w.split();return t,fn,fn
gk=('Goalkeepers',lambda n:isp(n) and (P[key(n)[0]]['pos']=='GK' or 'oalkeeper' in (X.get(key(n)[0]) or '')[:3000]),)
gk=gk+(lambda n:isp(n) and any(P[k]['pos']=='GK' or 'oalkeeper' in (X.get(k) or '')[:3000] for k in key(n)),)
man=('Managing a Scottish club, December 2026',B.man,B.man)
def lst(t,s):
    S=set(s.split('|'));fn=lambda n:n in S;return t,fn,fn
BODY=hidden('Body part hidden in the surname','arm shin leg hand foot hip chin shank eye ear lip rib skin knee toe jaw brow palm heel nail calf rump gut cheek neck vein bone lung nose thigh wrist fist thumb gum back head hair')
ANI=hidden('Animal hidden in the surname','cow swan ram hen fox ant rat bat boa bull emu gnu asp owl hare ape sow dog cat eel bear lion hart ray cod carp bee elk deer doe pig hog kid lamb goat seal gull wren jay crow moth mole roe yak auk kite tern stag colt foal mare ass cub pup hawk drake cock duck')
DR=hidden('Drink hidden in the surname','gin ale port cola tea rum wine rye beer cider mead sake cava stout milk water juice coke lager malt')
JOB=last('Surname is a job','smith taylor cook cooper butcher mason carter shepherd marshall miller baker archer fowler turner potter hunter fisher judge porter harper draper butler steward bowman glover weaver forrester')
PRES=last('Shares a surname with a US president','grant kennedy johnson wilson ford jackson carter adams harrison hayes pierce cleveland nixon bush taylor tyler lincoln monroe arthur hoover')
COL=last('Surname is a colour','brown white black gray green rose')
TOWN=last('Surname is a Scottish town','dingwall irvine hamilton livingston stirling paisley lauder johnstone moffat dunbar nairn alloa ayr kelso')
F20=[
 [(lst('___ Park: grounds','Fir|Dens|Rugby|Somerset|Tannadice|Celtic|Victoria|Links|Palmerston|Gayfield|East End|Almondvale'),'Fir|Dens|Rugby|Somerset'),
  (lst('Club nicknames','Spiders|Wasps|Sons|Pars|Bairns|Dons|Dee|Ton'),'Spiders|Wasps|Sons|Pars'),
  (lst('Scotland managers','McLeish|Strachan|Vogts|Levein|Smith|Burley|Clarke|Brown|Roxburgh'),'McLeish|Strachan|Vogts|Levein'),
  (lst('Former Scottish League clubs','Third Lanark|Clydebank|Gretna|Meadowbank Thistle'),'Third Lanark|Clydebank|Gretna|Meadowbank Thistle')],
 [(gk,'Liam Kelly|Trevor Carson|Joe Lewis|Alan Mannus'),(JOB,'David Marshall|Calum Butcher|Kenny Miller|Kyle Turner'),
  (TOWN,'Jack Hamilton|Tony Dingwall|Jackson Irvine|Denny Johnstone'),(ANI,'Scott Fox|David Turnbull|Danny Swanson|Luke McCowan')],
 [(COL,'David Gray|Scott Brown|Jordan White|Ian Black'),(nat('Republic of Ireland'),'Conor Sammon|Jonny Hayes|Liam Scales|Anthony Stokes'),
  (nat('Canada'),'Scott Arfield|Harry Paton|Theo Bair|Junior Hoilett'),(man,'Marvin Bartley|Steven Whittaker|Stuart Kettlewell|Nicky Clark')],
 [(nat('Japan'),'Daizen Maeda|Reo Hatate|Tomoki Iwata|Kyogo Furuhashi'),(goals,'Leigh Griffiths|Stevie May|Kevin van Veen|Liam Boyce'),
  (lst('Dutch','Kelle Roos|Jeremie Frimpong|Jeroen Tesselaar|Alex Schalk|Kevin van Veen'),'Kelle Roos|Jeremie Frimpong|Jeroen Tesselaar|Alex Schalk'),(BODY,'Lawrence Shankland|Ryotaro Meshino|Kirk Broadfoot|Stuart Armstrong')],
 [(lst('Clubs in Fife','Dunfermline|Raith Rovers|East Fife|Kelty Hearts'),'Dunfermline|Raith Rovers|East Fife|Kelty Hearts'),
  (lst('Clubs in Angus','Arbroath|Montrose|Forfar|Brechin'),'Arbroath|Montrose|Forfar|Brechin'),
  (lst('Won the League Cup since 2000',B.LC+'|Rangers'),'Livingston|Kilmarnock|St Mirren|Ross County'),
  (lst('Lost a Scottish Cup final since 2000','Gretna|Queen of the South|Falkirk|Motherwell|Ross County|Dunfermline'),'Gretna|Queen of the South|Falkirk|Motherwell')],
 [(nat('Sweden'),'Mikael Lustig|Melker Hallberg|Carl Starfelt|Filip Helander'),(nat('Northern Ireland'),'Trevor Carson|Liam Boyce|Matthew Kennedy|Niall McGinn'),
  (both('Dundee','Dundee United','Dundee','Dundee United'),'Declan Gallagher|Paul McMullan|Kevin Holt|Scott Fraser'),(ANI,'Osman Sow|Scott Fox|Jordan Turnbull|Danny Swanson')],
 [(goals,'Kyogo Furuhashi|Kevin van Veen|Brian Graham|Adam Rooney'),(both('Celtic','Hibernian','Celtic','Hibs'),'Anthony Stokes|Kris Commons|Efe Ambrose|Dylan McGeouch'),
  (PRES,'Jorge Grant|Danny Wilson|Marvin Johnson|Jonny Hayes'),(DR,'John McGinn|Ryan Porteous|Gary Teale|Liam Scales')],
 [(nat('Australia'),'Martin Boyle|Tom Rogić|Cameron Devlin|Jackson Irvine'),(nat('Finland'),'Glen Kamara|Ilmari Niskanen|Viljami Sinisalo|Juhani Ojala'),
  (BODY,'Topi Keskinen|Chris Erskine|Graeme Shinnie|Daniel Armstrong'),(ANI,'Kye Rowles|Oliver Antman|David Turnbull|Danny Swanson')],
]
out=[];bad=0
for bi,b in enumerate(F20):
    T=[n for g,m in b for n in m.split('|')];assert len(set(T))==16,T
    for g,m in b:
        for n in m.split('|'):
            if not g[1](n):bad+=1;print('board',bi+1,'NOT CONFIRMED',n,'|',g[0],teams(key(n)[0]) if isp(n) else '')
    pos=[{n for n in T if g[2](n)}|set(m.split('|')) for g,m in b];sol=0
    def rec(i,left):
        if i==4:return 1
        return sum(rec(i+1,left-set(c)) for c in I.combinations(sorted(left&pos[i]),4))
    sol=rec(0,set(T));dec=[(n,[b[i][0][0][:18] for i in range(4) if n in pos[i]]) for n in T if sum(n in p for p in pos)>1]
    if sol!=1:bad+=1
    print('board',bi+1,'solutions',sol,'fit two or more groups:',dec)
    gs=[]
    for g,m in b:
        q=dict(t=g[0],m=m.split('|'))
        if len(g)>3:
            q['h']=[next(x for x in sorted(g[3].split(),key=len,reverse=True) if x in sur(n)) for n in q['m']]
        gs.append(q)
    out.append(gs)
print('problems',bad);json.dump(out,open('boards.json','w'),ensure_ascii=False)
