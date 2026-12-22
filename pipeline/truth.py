import os
import json,re,collections as C
# folder holding the Thistle Archive files this reads; its output is saved as data/truth.json
S=os.environ['ARCHIVE_DIR']+'/'
import os
hp='/home/user/happy-hunting-ground/data/archive.json'
for f in (hp,S+'archive.orig.json'):
    d=json.load(open(f)); print(f,{k:len(v) for k,v in d.items()},d['matches'][-1]['date'])
d=json.load(open(S+'archive.orig.json'));m={x['id']:x for x in d['matches']}
nm={p['id']:p['name'] for p in d['players']}
club=lambda s:re.sub(r' XI$','',s)
T=C.defaultdict(set)
for g in d['goals']:
    x=m[g['match']]
    if re.search('friendly|testimonial',x['competition'],re.I):continue
    if g['side']=='thistle':T[(nm[g['player']],'Partick Thistle')].add(x['season'])
    else:T[(g['name'],club(x['opponent']))].add(x['season'])
json.dump([[a,b,sorted(s)] for (a,b),s in T.items()],open(S+'research/truth.json','w'))
r=[(a,b,s) for (a,b),s in T.items() if max(s)>='2015']
print('facts',len(T),'since 2015-16',len(r));print(C.Counter(b for a,b,s in r).most_common())
print([x[:2] for x in r if x[1]!='Partick Thistle'][:25])
print(sorted({m['competition'] for m in d['matches'] if m['season']>='2023'})[:40])
