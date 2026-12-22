import sys,json,os,re;sys.path.insert(0,'.')
from wp import *
cand,U=json.load(open('cand.json'))
B=json.load(open('candpages.json')) if os.path.exists('candpages.json') else {}
todo=[u for u in U if u not in B]
for i in range(0,len(todo),50):
    p=pages(todo[i:i+50]);p.pop('_red',None)
    for k,v in p.items():
        j=v.find('nfobox football biography');B[k]=v[j:j+6000] if j>=0 else ''
    json.dump(B,open('candpages.json','w'))
print('fetched',len(B),'of',len(U))
