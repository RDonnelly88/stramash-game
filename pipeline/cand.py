import json,collections as C
from parse import f
import re
D=json.load(open('data.json'));K=json.load(open('canon.json'));cats=json.load(open('cats.json'));sp=set(json.load(open('spfl.json')));t1={int(a):b for a,b in json.load(open('t1.json')).items()}
from full import TOP
have=C.defaultdict(set)
for k,v in D.items():
    c=k.split('|')[1]
    for i,p in v.items():have[c].add((K.get(p['link']) or p['name']));have[c].add(f(p['name']))
cand={c:[x for x in cats.get(c,[]) if x in sp and x not in have[c] and f(re.sub(r'\(.*?\)','',x)) not in have[c]] for c in TOP}
print({c:len(v) for c,v in cand.items()});U=sorted({x for v in cand.values() for x in v});print('to check',len(U));json.dump([cand,U],open('cand.json','w'))
