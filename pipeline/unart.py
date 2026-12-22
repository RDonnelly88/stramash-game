import json
from wp import pages
import time
time.sleep(1)
J=json.load(open('players.json'));T={a[0] for a in J['unsure']}|{'Jackson Irvine','Michael Gardyne','Joe Chalmers','Marcus Fraser (footballer)','Lewis Toshney','Daniel Higgins','Dale Hilson','Euan Deveney','Joe McKee','Jacob Jones (footballer)','Botti Biabi','Jordan Allan','Andy Winter (footballer)','JJ Hooper','Soufian El Hassnaoui','Henri Anier','Jo Inge Berget','Alex Harris (Scottish footballer)'}
T=sorted(t for t in T if t[0]!='~');print(len(T));A={}
for i in range(0,len(T),30):
    p=pages(T[i:i+30]);p.pop('_red',None);A.update(p)
json.dump(A,open('unart.json','w'));print('articles',len(A))
