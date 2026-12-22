import sys,json;sys.path.insert(0,'.')
from wp import *
C="Aberdeen|Celtic|Rangers|Heart of Midlothian|Hibernian|Dundee|Dundee United|Motherwell|Kilmarnock|St Mirren|Falkirk|Livingston|St Johnstone|Ross County|Partick Thistle|Ayr United|Raith Rovers|Dunfermline Athletic|Greenock Morton|Queen's Park|Arbroath|Airdrieonians|Hamilton Academical|Inverness Caledonian Thistle|Queen of the South|Alloa Athletic|Cove Rangers|Montrose|Kelty Hearts|Stenhousemuir|Peterhead|East Fife|Annan Athletic|Dumbarton|Clyde|Elgin City|Forfar Athletic|Stirling Albion|Stranraer|Edinburgh City|The Spartans|East Kilbride".split('|')
alt={'Airdrieonians':['Airdrieonians F.C. players','Airdrieonians F.C. (2002) players','Airdrie United F.C. players'],'The Spartans':['The Spartans F.C. players','Spartans F.C. players'],'Edinburgh City':['F.C. Edinburgh players','Edinburgh City F.C. players']}
import os
out=json.load(open('cats.json')) if os.path.exists('cats.json') else {}
for c in C:
    if c in out: continue
    s=set()
    for t in alt.get(c,[c+' F.C. players']):
        k={}
        while True:
            d=api(action='query',list='categorymembers',cmtitle='Category:'+t,cmlimit=500,cmnamespace=0,**k)
            s|={x['title'] for x in d['query']['categorymembers']}
            if 'continue' not in d:break
            k=d['continue']
    out[c]=sorted(s); json.dump(out,open('cats.json','w'))
print({c:len(v) for c,v in out.items()}); print('distinct',len({x for v in out.values() for x in v}))
