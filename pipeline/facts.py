import sys,json,re,collections as C;sys.path.insert(0,'.')
from parse import templates,split,f,person
from wp import pages
cp=json.load(open('clubpages.json'));cp.pop('_red',None)
cl=lambda s:re.sub(r"\s+",' ',re.sub(r"\{\{.*?\}\}|<ref.*?(?:/>|</ref>)|<.*?>|'''?",' ',re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',s),flags=re.S)).strip()
F={}
for t,x in cp.items():
    x=re.sub(r'<!--.*?-->','',x,flags=re.S);i=x.find('nfobox football club');b=x[i:i+5000];r={}
    for k in('nickname','ground','founded','mgrtitle','manager','capacity'):
        m=re.search(r'\|\s*'+k+r's?\s*=\s*(.*?)(?=\n\s*\|)',b,re.S|re.I);r[k]=cl(re.sub(r'<br\s*/?>|\n\*',', ',m[1]))[:110] if m else ''
    F[t]=r;print(t[:-5],'|',r['nickname'],'|',r['ground'],'|',r['manager'],'|',r['founded'][:30])
json.dump(F,open('clubfacts.json','w'),ensure_ascii=False)
p=pages(['List of Scottish Cup finals','List of Scottish League Cup finals','Scotland national football team','2026–27 Scottish Premiership','List of Scottish football champions','List of Scotland national football team managers','List of Scotland national football team captains']);json.dump(p,open('comp.json','w'));print({k:len(v) for k,v in p.items()})
