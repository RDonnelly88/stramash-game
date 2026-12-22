import json,itertools as I,sys
sys.argv=['x'];from hard import cats,P,f,sur
S=json.load(open('short.json'))
def find(*t):return next(s for s in S if s[0]==list(t))
PF='Played for '
W=[find('Same initials',PF+'Motherwell',PF+'Celtic','20 league goals in a season'),
find('Hidden body part',PF+'Dundee United',PF+'Livingston','Called Scott'),
find('US presidents',PF+'Aberdeen',PF+'Celtic','Goalkeepers'),
find('Hidden drink',PF+'Hibs','Capped by Scotland',PF+'Rangers'),
find(PF+'Hibs','Called Jamie',PF+'Hearts','Hidden animal'),
find('Called Liam','Surname is a first name',PF+'Dundee United',PF+'St Johnstone'),
'clubs',
find('Surname is a job',PF+'Dundee United',PF+'St Mirren','Capped by Northern Ireland'),
find('Goalkeepers','Surname is a first name',PF+'Ross County',PF+'Dundee United'),
find('Surname is a job','Called Lee',PF+'Kilmarnock',PF+'Falkirk')]
W[5]=[W[5][0],W[5][1],[['Liam Grimshaw' if k.startswith('Liam Smith') else k for k in z] for z in W[5][2]]]
W[7]=[W[7][0],W[7][1],[['Lee Miller (footballer)' if k.startswith('Liam Smith') else k for k in z] for z in W[7][2]]]
T={'20 league goals in a season':'Scored 20+ Scottish league goals in a season','US presidents':'Share a name with a US president','Hidden animal':'Hidden animal','Surname is a first name':'Surname is also a first name'}
SC='St Johnstone|Inverness|Dundee United|Hibs';LC='Livingston|Kilmarnock|St Mirren|Ross County|St Johnstone|Hibs';LS='Gretna|Queen of the South|Falkirk|Motherwell|Dunfermline|Dundee United|Inverness|Hibs|Ross County'
CLB=[('Clubs in Fife','Dunfermline|Raith Rovers|East Fife|Kelty Hearts',None),('Won the Scottish Cup since 2000',SC,SC),('Won the League Cup since 2000','Livingston|Kilmarnock|St Mirren|Ross County',LC),('Lost a Scottish Cup final since 2000','Gretna|Queen of the South|Falkirk|Motherwell',LS)]
out=[]
for bi,w in enumerate(W):
    if w=='clubs':
        g=[(t,m.split('|'),set((a or m).split('|')),None) for t,m,a in CLB]
    else:
        g=[(T.get(t,t),z,cats[t]['maybe'],cats[t]['h']) for t,z in zip(w[0],w[2])]
        for t,z in zip(w[0],w[2]):assert set(z)<=cats[t]['sure']
    al=[k for x in g for k in x[1]];assert len(set(al))==16
    pos=[[k for k in al if k in x[2]] for x in g]
    def rec(i,left):
        return 1 if i==4 else sum(rec(i+1,left-set(c)) for c in I.combinations([k for k in pos[i] if k in left],4))
    n=rec(0,set(al));multi=sum(sum(k in p for p in pos)>1 for k in al)
    print(bi+1,'answers',n,'| names that fit each group',[len(p) for p in pos],'| fit two or more',multi);assert n==1
    b=[]
    for t,m,_,h in g:
        q=dict(t=t,m=[P[k]['name'] if k in P else k for k in m])
        if h:q['h']=[next(x for x in h.split() if x in sur(P[k]['name'])) for k in m]
        b.append(q)
    out.append(b)
json.dump(out,open('boards.json','w'),ensure_ascii=False)
