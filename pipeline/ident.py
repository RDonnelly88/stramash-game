import sys,json;sys.path.insert(0,'.')
from wp import api
D=json.load(open('data.json'));K=json.load(open('canon.json'));sq=json.load(open('sq15.json'))
L=sorted({p['link'] for v in D.values() for p in v.values() if p['link'] and p['link'] not in K}|{s[3] for s in sq if s[3] and s[3] not in K})
print('unresolved links',len(L),L[:8])
for i in range(0,len(L),50):
    q=api(action='query',titles='|'.join(L[i:i+50]),redirects=1)['query']
    n={x['from']:x['to'] for x in q.get('normalized',[])};rr={x['from']:x['to'] for x in q.get('redirects',[])};miss={x['title'] for x in q['pages'] if x.get('missing')}
    for t in L[i:i+50]:a=n.get(t,t);a=rr.get(a,a);K[t]=None if a in miss else a.split('#')[0]
json.dump(K,open('canon.json','w'))
