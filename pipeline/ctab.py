import json,re,collections as C
CL="Aberdeen|Celtic|Dundee|Dundee United|Falkirk|Heart of Midlothian|Hibernian|Kilmarnock|Livingston|Motherwell|Partick Thistle|Rangers|Ross County|St Johnstone|St Mirren|Hamilton Academical|Inverness Caledonian Thistle".split('|')
def clean(s):
    s=re.sub(r'<!--.*?-->|<ref[^>]*/>|<ref[^>/]*>.*?</ref>','',s,flags=re.S)
    for _ in range(4):s=re.sub(r'\{\{(?:small|nowrap|center|nobold)\|([^{}]*)\}\}',r'\1',s,flags=re.I);s=re.sub(r'\{\{(?!\{)[^{}]*\}\}','',s)
    return s
def cells(row):
    out=[]
    for ln in row.split('\n'):
        ln=ln.strip()
        if not ln or ln[0] not in'|!' or ln.startswith(('|+','|}','|-')):continue
        for p in re.split(r'\|\||!!',ln[1:]):
            q=re.sub(r'\[\[[^\]]*\]\]',lambda m:m[0].replace('|','\x00'),p);at=''
            if '|' in q:at,q=q.split('|',1)
            rs=re.search(r'rowspan\s*=\s*"?(\d+)',at);cs=re.search(r'colspan\s*=\s*"?(\d+)',at)
            out.append((q.replace('\x00','|').strip().lstrip('|').strip(),int(rs[1]) if rs else 1,int(cs[1]) if cs else 1))
    return out
def grid(t):
    G=[];carry={}
    for row in re.split(r'\n\|-[^\n]*',t):
        cs=cells(row)
        if not cs:continue
        r=[];i=0;it=iter(cs);col=0;cur=next(it,None)
        while cur is not None or col in carry:
            if col in carry:
                v,n=carry[col];r.append(v)
                if n>1:carry[col]=(v,n-1)
                else:del carry[col]
                col+=1;continue
            v,rs,sp=cur
            for _ in range(sp):
                r.append(v)
                if rs>1:carry[col]=(v,rs-1)
                col+=1
            cur=next(it,None)
        G.append(r)
    return G
def club(c):
    if re.search(r'\bB\b|U-?\d\d|[Uu]nder|Reserve|Academy|Colts',re.sub(r'\[\[|\]\]','',c)):return
    return next((k for k in CL if re.search(r'\[\['+re.escape(k)+r'(?: F\.?C\.?)?\s*(?:[|\]])',c)),None) or next((k for k in CL if re.fullmatch(re.escape(k)+r'(?: \(loan\))?',re.sub(r"[\[\]']",'',c).strip())),None)
num=lambda s:int(re.sub(r"[^\d]",'',s)) if re.fullmatch(r"\s*'*\d+'*\s*(?:\[?[a-z]?\]?)?",s) else None
def rows(text):
    """(club, first year, total games, sure)"""
    text=clean(text);R=[]
    for t in re.findall(r'\{\|.*?(?:\n\|\}|$)',text,re.S):
        for r in grid(t):
            if len(r)<4:continue
            c=club(r[0]);j=next((i for i in(1,2) if i<len(r) and re.search(r'\b20\d\d\s*[–-]\s*\d\d\b',re.sub(r'\[\[[^|\]]*\|','',r[i]))),None)
            if not c or j is None:continue
            y=int(re.search(r'\b(20\d\d)\s*[–-]',re.sub(r'\[\[[^|\]]*\|','',r[j]))[1]);v=[n for n in(num(z) for z in r[j+1:]) if n is not None]
            if len(v)<2:continue
            R.append((c,y,max(v[0::2])))
    return R
if __name__=='__main__':
    A=json.load(open('unart.json'))
    for k in('Michael Gardyne','Botti Biabi','Tim Clancy','Daniel Higgins','Dale Hilson','Iain Flannigan'):
        t=A[k];i=re.search(r'\n==+[^=\n]*statistics',t);print(k,[r for r in rows(t[i.start():]) if r[1]>=2012])
