import sys,json;sys.path.insert(0,'.')
from wp import *
s=[];k={}
while True:
    d=api(action='query',list='categorymembers',cmtitle='Category:Scottish Professional Football League players',cmlimit=500,cmnamespace=0,**k)
    s+=[x['title'] for x in d['query']['categorymembers']]
    if 'continue' not in d:break
    k=d['continue']
json.dump(s,open('spfl.json','w'));print('SPFL category',len(s),flush=True)
D=json.load(open('data.json'));L=sorted({p['link'] for v in D.values() for p in v.values() if p['link']})
r={};ex=set()
for i in range(0,len(L),50):
    d=api(action='query',titles='|'.join(L[i:i+50]),redirects=1)
    q=d['query']
    n={x['from']:x['to'] for x in q.get('normalized',[])};rr={x['from']:x['to'] for x in q.get('redirects',[])}
    miss={x['title'] for x in q['pages'] if x.get('missing')}
    for t in L[i:i+50]:
        a=n.get(t,t);a=rr.get(a,a);r[t]=None if a in miss else a.split('#')[0]
json.dump(r,open('canon.json','w'));print('links',len(L),'red links',sum(v is None for v in r.values()))
