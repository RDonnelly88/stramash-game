import json,re,collections as C
from parse import f,templates,split
o=json.load(open('seasonpages.json'));D=json.load(open('data.json'));ck={(r[0],r[1]):r[2:] for r in json.load(open('checks.json')) if len(r)>3}
T=sorted({k.split('|')[1] for k in D})
al={'Heart of Midlothian':['Heart of Midlothian','Hearts'],'Inverness Caledonian Thistle':['Inverness'],'Hamilton Academical':['Hamilton'],'Hibernian':['Hibernian','Hibs']}
def lab(y):return '%d–%02d'%(y,(y+1)%100)
def isc(s,c):
    s=re.sub(r'\{\{.*?\}\}|<.*?>',' ',re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',s)).strip(" '")
    return any(s.startswith(a) for a in al.get(c,[c])) and not(c=='Dundee' and 'United' in s)
out=[]
for y in range(2013,2027):
    for c in T:
        x=o.get(lab(y)+' '+c+' F.C. season')
        if not x or f'{y}|{c}' not in D:continue
        x=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref[^>/]*>.*?</ref>','',x,flags=re.S)
        fr=re.search(r'\n==+\s*(Pre-?season|Friendl)[^\n]*==+(.*?)(?=\n==+)',x,re.S|re.I)
        if fr:x=x.replace(fr[2],'')
        P=D[f'{y}|{c}'].values();nm={f(p['name']) for p in P if p['apps']>0 or p['allz']}|{f(re.sub(r'\(.*','',p['link'] or '')) for p in P if p['apps']>0 or p['allz']};last={n.split()[-1] for n in nm if n}
        miss=C.Counter();tot=0
        for _,b in templates(x,r'[Ff]ootball ?box(?: collapsible)?'):
            kv={k.strip().lower():v for k,v in(z.split('=',1) for z in split(b)[1:] if '=' in z)}
            for a,g in(('team1','goals1'),('team2','goals2')):
                if not isc(kv.get(a,''),c):continue
                for ln in re.split(r'<br ?/?>|\n\*?|(?<=\}\})\s*,?\s*(?=\[\[)',kv.get(g,'')):
                    if not re.search(r'goal|\d',ln) or re.search(r'o\.g|own ?goal|\|og|\(o',ln,re.I):continue
                    m=re.search(r'\[\[([^\]|]*)(?:\|([^\]]*))?\]\]',ln);n=(m[2] or m[1]) if m else re.sub(r'\{\{.*|<.*|\d.*','',ln,flags=re.S)
                    ti=f(re.sub(r'\(.*','',m[1])) if m else '';n=f(re.sub(r'\(.*','',n))
                    if len(n)<3:continue
                    tot+=1
                    if not(n in nm or ti in nm or n.split()[-1] in last or (ti and ti.split()[-1] in last)):miss[(m[1] if m else n)]+=1
        v=ck.get((y,c));s=v[1]-v[2] if v and v[2] else None
        out.append((y,c,tot,dict(miss),s))
json.dump(out,open('scorers.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print('club seasons',len(out),'with match scorers',sum(r[2]>0 for r in out),'goals checked',sum(r[2] for r in out),'with someone missing',sum(bool(r[3]) for r in out))
    for r in out:
        if r[3]:print(r)
    print('SHORT',[(r[0],r[1],r[4],'scorers seen',r[2]) for r in out if r[4] is not None and r[4]<-4])
