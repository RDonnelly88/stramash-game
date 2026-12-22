import sys,json;sys.path.insert(0,'.')
from wp import *
exec(open('cats.py').read().split('\nalt=')[0].split('from wp import *')[1])
t=[('The Spartans' if c=='The Spartans' else c)+' F.C.' for c in C]
p=pages(t); json.dump(p,open('clubpages.json','w')); print(len(p)-1,[x for x in t if x not in p], p['_red'])
