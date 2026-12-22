import json,time,urllib.parse,urllib.request,urllib.error,sys
UA={'User-Agent':'football-data-coverage-check/0.1 (one-off, low rate)'}
def api(**k):
    k.update(format='json',formatversion=2,maxlag=5)
    data=urllib.parse.urlencode(k).encode()
    for i in range(8):
        try:
            r=urllib.request.Request('https://en.wikipedia.org/w/api.php',data=data,headers=UA)
            d=json.load(urllib.request.urlopen(r,timeout=60)); time.sleep(1.5)
            if 'error' in d and d['error'].get('code')=='maxlag': time.sleep(5);continue
            return d
        except urllib.error.HTTPError as e:
            ra=int(e.headers.get('Retry-After') or 10); print('HTTP',e.code,'retry-after',ra,flush=True)
            if ra>120: sys.exit(2)
            time.sleep(ra+3*(i+1))
    raise SystemExit('gave up')
def pages(titles):
    out={}
    for i in range(0,len(titles),50):
        q=dict(action='query',prop='revisions',rvprop='content|timestamp',rvslots='main',redirects=1,titles='|'.join(titles[i:i+50]));c={}
        while True:
            d=api(**q,**c)
            red={x['from']:x['to'] for x in d['query'].get('redirects',[])}
            for p in d['query']['pages']:
                if 'revisions' in p: out[p['title']]=p['revisions'][0]['slots']['main']['content']
            out.setdefault('_red',{}).update(red)
            if 'continue' not in d:break
            c=d['continue']
    return out
