import json,re,collections as C
J=json.load(open('players3.json'));P=J['P'];X=json.load(open('boxes.json'))
CL="Aberdeen|Celtic|Dundee|Dundee United|Falkirk|Heart of Midlothian|Hibernian|Kilmarnock|Livingston|Motherwell|Partick Thistle|Rangers|Ross County|St Johnstone|St Mirren".split('|')
uns={(u[0],u[1]) for u in J['unsure']}
def spells(b):
    kv={a.lower():w.strip() for a,w in re.findall(r'\|\s*((?:years|clubs|caps)\d+)\s*=\s*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)*)',b)}
    for i in range(1,45):
        c=next((c for c in CL if re.search(r'\[\['+re.escape(c)+r' F\.C\.(?:[\]|]|$)',kv.get(f'clubs{i}',''))),None)
        y=[int(z) for z in re.findall(r'\d{4}',kv.get(f'years{i}',''))]
        if not c or not y:continue
        yr=re.sub(r'<.*|\{\{.*','',kv[f'years{i}']).strip();e=y[-1] if len(y)>1 else(2027 if re.search(r'[–-]$',yr) else y[0])
        n=re.findall(r'\d+',kv.get(f'caps{i}',''));yield c,y[0],e,int(n[0]) if n else None
if __name__=='__main__':
    tested=0;M=[]
    for k,p in P.items():
        b=X.get(k)
        if not b:continue
        have={s[0] for s in p['s']};by=C.defaultdict(list)
        for c,a,e,n in spells(b):
            if e>=2013 and not(e==2013 and a<2013):by[c].append((a,e,n))
        for c,v in by.items():
            if not any(n for *_,n in v):continue
            tested+=1
            if c not in have:M.append((k,c,v,(k,c) in uns,sorted(have)))
    print('player-club pairs with league games in the career box',tested,'missing from grid',len(M),'already flagged unsure',sum(m[3] for m in M));print(*M,sep='\n')
    for k in('Liam Henderson','Liam Henderson (footballer, born August 1996)','Ben Gordon (footballer, born 1991)','Ben Gordon (footballer, born 1985)','Lee Miller (footballer)','Oli Shaw','Brad Smith (Scottish footballer)','Connor Allan','Ethan Schilte-Brown'):print(k,list(spells(X.get(k,''))))
