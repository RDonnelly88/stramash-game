import sys,json,os;sys.path.insert(0,'.')
from wp import pages
P=json.load(open('players.json'))['P'];X=json.load(open('boxes.json')) if os.path.exists('boxes.json') else {}
T=[k for k in P if k[0]!='~' and k not in X];print('todo',len(T),flush=True)
for i in range(0,len(T),50):
    p=pages(T[i:i+50]);p.pop('_red',None)
    for k,v in p.items():j=v.find('nfobox football biography');X[k]=v[j:j+9000] if j>=0 else ''
    for k in T[i:i+50]:X.setdefault(k,'')
    json.dump(X,open('boxes.json','w'))
print('done',len(X))
