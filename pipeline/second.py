import json,re,collections as C
cand,U=json.load(open('cand.json'));B=json.load(open('candpages.json'));t1={int(a):b for a,b in json.load(open('t1.json')).items()};t1[2026]=t1.get(2026,[])
al={'Heart of Midlothian':'Heart of Midlothian|Hearts','Inverness Caledonian Thistle':'Inverness Caledonian|Inverness CT','Hamilton Academical':'Hamilton Acad'}
r=C.Counter();out=[]
for c,v in cand.items():
    for x in v:
        b=B.get(x)
        if not b:r['no box']+=1;continue
        kv={k.lower():w.strip() for k,w in re.findall(r'\|\s*((?:years|clubs|caps|goals)\d+)\s*=\s*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)*)',b)}
        hit=None
        for i in range(1,40):
            cl=kv.get(f'clubs{i}','')
            if not re.search(r'\b(?:'+al.get(c,re.escape(c))+r')\b(?! United)' if c=='Dundee' else r'\b(?:'+al.get(c,re.escape(c))+')',cl) or re.search(r'Reserves|Under|Academy|B team| B\b',cl):continue
            y=[int(z) for z in re.findall(r'\d{4}',kv.get(f'years{i}',''))]
            if not y:continue
            e=y[-1] if len(y)>1 else (2026 if re.search('[–-]\s*$',re.sub(r'<.*','',kv[f'years{i}'])) else y[0])
            cap=re.findall(r'\d+',kv.get(f'caps{i}',''));cap=int(cap[0]) if cap else None
            S=[s for s in range(max(2013,y[0]-1),min(2025,e)+1) if c in t1.get(s,[]) and s+1>=y[0] and s<=e and not(s==y[0]-1 and False)]
            if e>=2013 and S and (hit is None or (cap or 0)>(hit[0] or 0)):hit=(cap,y[0],e,S)
        if not hit:r['not at the club in a Premiership season']+=1
        elif hit[0]==0:r['at the club, 0 league games']+=1
        elif hit[0] is None:r['caps blank']+=1
        else:r['has league games: look']+=1;out.append((hit[0],x,c,hit[1],hit[2],hit[3]))
print(r);out.sort(key=lambda z:-z[0]);print(*out[:80],sep='\n');print(len(out));json.dump(out,open('second.json','w'))
