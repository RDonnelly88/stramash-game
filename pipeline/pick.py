import json,glob,collections as C
P=json.load(open('players.json'))['P']
R=sum((json.load(open(x)) for x in sorted(glob.glob('hard?.json'))),[]);R.sort(key=lambda r:-r[0])
cu=C.Counter();pu=C.Counter();n=0;S=[]
for sc,t,c,g in R:
    non=[x for x in t if not x.startswith('Played')]
    if len(non)<2 or any(cu[x]>=(4 if x.startswith('Played') else 3) for x in t):continue
    T=[k for z in g for k in z]
    if sum(pu[k]>=2 for k in T)>3:continue
    n+=1;cu.update(t);pu.update(T);S.append([t,c,g])
    print('\n%d) %.0f fits %s'%(n,sc,c))
    for a,z in zip(t,g):print('   ',a,':',', '.join(P[k]['name'] for k in z))
    if n>=24:break
json.dump(S,open('short.json','w'),ensure_ascii=False)
