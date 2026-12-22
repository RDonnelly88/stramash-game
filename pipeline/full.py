import json,re,csv,collections as C
from parse import templates,split,person,num,f
TOP="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County|Partick Thistle|Hamilton Academical|Inverness Caledonian Thistle".split('|')
o=json.load(open('seasonpages.json'));red=o['_red']
clean=lambda s:re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref[^>/]*>(?:(?!<ref).)*?</ref>','',s,flags=re.S)
def efs(x):
    P=[]
    for p,b in templates(x,r'Efs player\d*|Extended football squad player\d*'):
        kv={};pos=[]
        for z in split(b)[1:]:
            k=re.match(r'\s*([a-z]+)\s*=(.*)',z,re.S|re.I)
            if k:kv[k[1].lower()]=k[2].strip()
            else:
                k=re.match(r'\s*\d+\s*=(.*)',z,re.S);pos.append(k[1] if k else z)
        if kv.get('name'):P.append((kv['name'],[num(z) for z in pos[0::2]],[num(z) for z in pos[1::2]],kv.get('pos','')))
    return P
def fbss(x):
    P=[]
    for p,b in templates(x,'fb ss player'):
        kv={k.strip().lower():v.strip() for k,v in(z.split('=',1) for z in split(b)[1:] if '=' in z)}
        if kv.get('p'):P.append((kv['p'],[num(kv.get(f'c{i}a','')) for i in range(1,8)],[num(kv.get(f'c{i}g','')) for i in range(1,8)],kv.get('pos','')))
    return P
def wt(x):
    best=[]
    for t in re.findall(r'\n\{\|.*?\n\|\}',x,re.S):
        if not re.search(r'\bApps?\b|Appearance|\bPld\b',t) or not re.search('[Gg]oal|\\bG',t):continue
        R=[]
        for row in re.split(r'\n\|-+[^\n]*',t)[1:]:
            cells=[]
            for ln in row.split('\n'):
                if ln.startswith(('|','!')) and not ln.startswith(('|}','|+')):
                    for c in re.split(r'\|\||!!',ln[1:]):
                        m=re.match(r'^[^\[\{|]*=[^\[\{|]*\|(?!\|)(.*)$',c,re.S);cells.append((m[1] if m else c).strip())
            ni=next((i for i,c in enumerate(cells) if '[[' in c and not re.search(r'File:|season|F\.C\.|Cup|League',c)),None)
            if ni is None:ni=next((i for i,c in enumerate(cells[:5]) if re.search(r'[A-Za-z]{3,} +[A-Z]',re.sub(r'\{\{.*?\}\}','',c))),None)
            if ni is None:continue
            v=[c for c in cells[ni+1:]]
            while v and not re.search(r'\d|^[-–—]$',re.sub(r'\{\{.*?\}\}','',v[0])):v=v[1:]
            n=[num(re.sub(r'\{\{.*?\}\}','',c)) for c in v]
            if len(n)>=4:R.append((re.sub(r'\{\{\s*flag.*?\}\}','',cells[ni]),n[0::2],n[1::2],''))
        if len(R)>len(best):best=R
    return best if len(best)>=15 else []
al={'Hearts':'Heart of Midlothian','Dunfermline':'Dunfermline Athletic','Inverness C':'Inverness Caledonian Thistle','Partick':'Partick Thistle','Hamilton':'Hamilton Academical'}
G=C.Counter();GF=C.Counter()
for r in csv.DictReader(open('scotland.csv')):
    for k,g in(('home','hgoal'),('visitor','vgoal')):
        K=(int(r['Season']),al.get(r[k],r[k]));G[K]+=1;GF[K]+=int(r[g])
res={};data={}
for y in range(2013,2027):
    for c in TOP:
        t=f'{y}–{(y+1)%100:02d} {c} F.C. season';x=o.get(t) or o.get(red.get(t,''))
        if not x:res[y,c]=('no page',);continue
        x=clean(x);src=None
        for nm,fn in(('efs',efs),('fbss',fbss),('table',wt)):
            P=fn(x)
            if len(P)>=15:src=nm;break
        if not src:res[y,c]=('no table',);continue
        D={}
        for n,a,g,pos in P:
            nm,l=person(n)
            if not nm:continue
            k=l or nm
            if k in D:continue
            D[k]=dict(name=nm,link=l,pos=pos,lg=a[0] if a else[],apps=sum(sum(v) for v in a[:7]) if src!='table' else sum(a[0] if a else [0]),allz=any(any(v) for v in a),lgg=(g[0][0] if g and g[0] else 0),goals=sum(v[0] if v else 0 for v in g))
        data[f'{y}|{c}']=D
        s=sum(d['lg'][0] for d in D.values() if d['lg']);n=G.get((y,c));gs=sum(d['lgg'] for d in D.values())
        res[y,c]=(src,s,11*n if n else None,gs,GF.get((y,c)),sum(d['allz'] for d in D.values()))
json.dump(data,open('data.json','w'));json.dump([[*k,*v] for k,v in res.items()],open('checks.json','w'))
if __name__=='__main__':
    cnt=C.Counter()
    for (y,c),v in res.items():
        if len(v)==1:cnt[v[0]]+=1;print(y,c,v[0]);continue
        if v[2] is None:cnt['read, no fixture total']+=1;continue
        d=v[1]-v[2];k='exact' if d==0 else 'within 1%' if abs(d)<=4 else 'over (subs/play-offs counted)' if d>0 else 'short';cnt[k]+=1
        if k=='short':print('SHORT',y,c,v)
    print(cnt)
