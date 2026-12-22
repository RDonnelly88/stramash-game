import json,re,time
from wp import pages
X=json.load(open('boxes.json'));B=json.load(open('candpages.json'));c=json.load(open('cats.json'));o=json.load(open('seasonpages.json'))
T={t for cl in('Hamilton Academical','Inverness Caledonian Thistle') for t in c[cl]}
D=json.load(open('data.json'));K=json.load(open('canon.json'))
for k,v in D.items():
    if k.split('|')[1] in('Hamilton Academical','Inverness Caledonian Thistle'):T|={K.get(p['link'],p['link']) for p in v.values() if p['link']}
# everybody linked on the Inverness pages from 2018 on and Hamilton 2013
for t in ['2013–14 Hamilton Academical F.C. season']+['%d–%02d Inverness Caledonian Thistle F.C. season'%(y,(y+1)%100) for y in range(2018,2027)]:
    x=o[t]
    for m in re.findall(r'\[\[([^\]|#]*)(?:\|[^\]]*)?\]\]',x):
        if not re.search(r'F\.C\.|Park|Stadium|Season|season|League|Cup|Championship|File:|Category|Scotland|Island|Ireland|England|United Kingdom|\d{4}–|BBC|football$',m) and len(m.split())>1:T.add(m.strip())
T=sorted(t for t in T if t and t not in X and t not in B);print('fetch',len(T),flush=True);R={}
t0=time.time()
for i in range(0,len(T),50):
    p=pages(T[i:i+50]);R.update(p.pop('_red',{}) or {})
    for k,v in p.items():j=v.find('nfobox football biography');X[k]=v[j:j+9000] if j>=0 else ''
    for k in T[i:i+50]:X.setdefault(k,'')
    json.dump(X,open('boxes.json','w'))
    if i%200==0:print(i,round(time.time()-t0),flush=True)
json.dump(R,open('newred.json','w'));print('done',len(X))
