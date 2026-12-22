import json,re,unicodedata,collections as C
f=lambda s:re.sub(r'[^a-z ]','',unicodedata.normalize('NFKD',s.replace('ø','o').replace('Ø','O').replace('ł','l')).encode('ascii','ignore').decode().lower().replace('-',' ')).strip()
bare=lambda t:f(re.sub(r'\s*\(.*?\)','',t))
cats=json.load(open('cats.json'));T=json.load(open('truth.json'))
print('clubs done',len(cats),'distinct players',len({x for v in cats.values() for x in v}))
idx={c:{bare(x) for x in v} for c,v in cats.items()}
allb=set().union(*idx.values())
def test(rows,l):
    r=C.Counter();miss=[]
    for n,c,s in rows:
        if c not in idx: continue
        k=f(n); st='hit' if k in idx[c] else 'has a page, not in this club' if k in allb else 'surname+initial match' if any(x.split()[-1]==k.split()[-1] and x[0]==k[0] for x in idx[c] if x and k) else 'absent'
        r[st]+=1
        if st!='hit':miss.append((n,c,s[-1],st))
    t=sum(r.values());print(l,t,dict(r),'%.1f%%'%(100*r['hit']/t)if t else'');return miss
a=[x for x in T if x[2][-1]>='2015'];o=[x for x in a if x[1]!='Partick Thistle']
test([x for x in T if x[2][-1]<'2015'],'before 2015')
test([x for x in a if x[1]=='Partick Thistle'],'Thistle 2015+')
M=test(o,'others 2015+')
for y in('2015','2018','2021','2024'):test([x for x in o if y<=x[2][-1][:4]<=str(int(y)+2)],y+'+3')
top="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County".split('|')
test([x for x in o if x[1] in top],'14 biggest 2015+')
json.dump(M,open('miss.json','w'));print(*M[:70],sep='\n')
