import json,re,csv,unicodedata,collections as C
def f(s):
    s=re.sub(r"[ØøŁłđĐ]",lambda m:{'Ø':'O','ø':'o','Ł':'L','ł':'l','đ':'d','Đ':'D'}[m[0]],s)
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower().replace('-',' ')
    return re.sub(r'\s+',' ',re.sub(r'[^a-z ]','',s)).strip()
def templates(x,pat):
    for m in re.finditer(r'\{\{\s*(?:'+pat+r')\s*(?=[|}])',x,re.I):
        d=0;i=m.start()
        while i<len(x)-1:
            if x[i:i+2]=='{{':d+=1;i+=2
            elif x[i:i+2]=='}}':
                d-=1;i+=2
                if d==0:break
            else:i+=1
        yield m.start(),x[m.start()+2:i-2]
def split(t):
    o=[];b=0;c=''
    i=0
    while i<len(t):
        if t[i:i+2] in('{{','[['):b+=1;c+=t[i:i+2];i+=2
        elif t[i:i+2] in('}}',']]'):b-=1;c+=t[i:i+2];i+=2
        elif t[i]=='|' and b==0:o.append(c);c='';i+=1
        else:c+=t[i];i+=1
    return o+[c]
def person(v):
    v=re.sub(r'<ref.*?(/>|</ref>)|<!--.*?-->','',v,flags=re.S)
    m=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]',v)
    if m:return (m[2] or m[1]).strip(),m[1].strip()
    m=re.search(r'\{\{\s*(?:sortname|sort)\s*\|([^{}]*)\}\}',v,re.I)
    if m:
        a=[z for z in m[1].split('|') if '=' not in z]
        return ' '.join(a[:2]),(None if 'nolink' in m[1] else ' '.join(a[:2]))
    return re.sub(r"\{\{.*?\}\}|'''?|\(c\)|†|\*|<.*?>",'',v).strip(),None
def num(s):
    s=re.sub(r'<ref.*?(/>|</ref>)|<!--.*?-->|<.*?>','',s,flags=re.S)
    n=re.findall(r'\d+',s);return [int(z) for z in n]
o=json.load(open('seasonpages.json'))
out={}
for t,x in o.items():
    m=re.match(r'(\d{4})–\d\d (.+) F\.C\. season',t)
    if not m:continue
    y,c=int(m[1]),m[2]
    st=[(p,[z.strip() for z in split(b)[1:] if not re.match(r'\s*\w+\s*=',z)]) for p,b in templates(x,'Efs start')]
    P={}
    for p,b in templates(x,'Efs player'):
        a=split(b)[1:];kv={};pos=[]
        for z in a:
            k=re.match(r'\s*(no|name|pos|nat|other|updated|sort|bg)\s*=(.*)',z,re.S)
            if k:kv[k[1]]=k[2].strip()
            else:
                k=re.match(r'\s*\d+\s*=(.*)',z,re.S);pos.append(k[1] if k else z)
        if 'name' not in kv:continue
        nm,link=person(kv['name'])
        apps=[num(z) for z in pos[0::2]]
        tot=sum(sum(v) for v in apps);
        P[link or nm]=dict(name=nm,link=link,pos=kv.get('pos','')[:2],nat=kv.get('nat',''),no=kv.get('no',''),apps=tot,lg=(apps[0] if apps else []),goals=sum(sum(num(z)[:1]) for z in pos[1::2]))
    out[f'{y}|{c}']=dict(cols=st[0][1] if st else [],players=P)
json.dump(out,open('apps.json','w'))
if __name__=='__main__':
    al={'Hearts':'Heart of Midlothian','Dunfermline':'Dunfermline Athletic','Inverness C':'Inverness Caledonian Thistle','Partick':'Partick Thistle'}
    G=C.Counter();names=set()
    for r in csv.DictReader(open('scotland.csv')):
        names|={r['home']}
        if int(r['Season'])>=2015:
            for k in('home','visitor'):G[(int(r['Season']),al.get(r[k],r[k]))]+=1
    ok=bad=none=0;B=[]
    for k,v in sorted(out.items()):
        y,c=k.split('|');n=G.get((int(y),c))
        if not v['players']:none+=1;B.append((k,'no table'));continue
        s=sum(p['lg'][0] for p in v['players'].values() if p['lg'])
        if n is None:B.append((k,'no fixture count',s/11,v['cols'][:1]));continue
        if s==11*n:ok+=1
        else:bad+=1;B.append((k,'starts',s,'expected',11*n,'diff',s-11*n,v['cols'][0][:60] if v['cols'] else''))
    print('exact',ok,'not exact',bad,'no table',none);print(*B,sep='\n')
