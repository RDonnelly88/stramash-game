import json,re,os,time
from wp import pages
P=json.load(open('players.json'))['P'];X=json.load(open('boxes.json'));B=json.load(open('candpages.json'))
CL="Aberdeen|Celtic|Dundee|Dundee United|Falkirk|Heart of Midlothian|Hibernian|Kilmarnock|Livingston|Motherwell|Partick Thistle|Rangers|Ross County|St Johnstone|St Mirren|Hamilton Academical|Inverness Caledonian Thistle".split('|')
def relevant(b):
    kv={a.lower():w.strip() for a,w in re.findall(r'\|\s*((?:years|clubs)\d+)\s*=\s*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)*)',b or '')}
    for i in range(1,45):
        y=[int(z) for z in re.findall(r'\d{4}',kv.get(f'years{i}',''))]
        if y and (y[-1]>=2013 or re.search(r'[–-]\s*$',kv[f'years{i}'])) and any('[['+c+' F.C.' in kv.get(f'clubs{i}','') for c in CL):return True
S=json.load(open('careers.json')) if os.path.exists('careers.json') else {}
T=[k for k in P if k[0]!='~']+[k for d in(X,B) for k,b in d.items() if k not in P and relevant(b)]
T=sorted({t for t in T if t not in S});print('todo',len(T),flush=True);t0=time.time()
for i in range(0,len(T),50):
    p=pages(T[i:i+50]);p.pop('_red',None)
    for k,v in p.items():
        m=re.search(r'\n==+\s*[^=\n]*(?:statistics|Statistics|Appearances|Career record)[^=\n]*==+',v);S[k]=v[m.start():m.start()+16000] if m else ''
    for k in T[i:i+50]:S.setdefault(k,'')
    if i%200==0 or i+50>=len(T):json.dump(S,open('careers.json','w'));print(i,round(time.time()-t0),flush=True)
print('done',len(S),'with a table',sum('{|' in v for v in S.values()))
