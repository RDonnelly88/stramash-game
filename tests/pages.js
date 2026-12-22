const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');const d=__dirname+'/../public/';
const s=http.createServer((q,r)=>{const p=q.url.split('?')[0];try{r.end(fs.readFileSync(d+(p==='/'?'index.html':p.slice(1))))}catch{r.statusCode=404;r.end()}}).listen(0);
fs.mkdirSync(__dirname+'/shots',{recursive:true});
(async()=>{const U='http://localhost:'+s.address().port+'/',b=await chromium.launch(),errs=[];const ctx=async(o)=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>errs.push(e.message));return p};
const of=p=>p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('section:not([hidden]) button,section:not([hidden]) .t span,section:not([hidden]) .grid>div')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)]);
const B=JSON.parse(fs.readFileSync(__dirname+'/../data/boards.json'));
for(const [cs,o] of [['dark',{...devices['Pixel 7'],colorScheme:'dark'}],['light',{viewport:{width:360,height:780},hasTouch:true,colorScheme:'light'}]]){
const p=await ctx(o),shot=async n=>(await p.waitForTimeout(450),await p.evaluate(()=>scrollTo(0,0)),p.screenshot({path:`${__dirname}/shots/z-${cs}-${n}.png`,scale:'css'}));await p.goto(U);await p.waitForFunction(()=>ps.textContent.includes('left'));
for(const n of['tavern','devl','mcgregor']){await p.fill('#pi',n);if(await p.locator('#pl li').count())await p.locator('#pl li').first().dispatchEvent('mousedown')}
await p.evaluate(()=>document.activeElement.blur());await shot(1);
const Q=JSON.parse(fs.readFileSync(d+'squads.json'));console.log(cs,'clue words too wide',await p.evaluate(q=>{const g=document.getElementById('pg'),h=g.innerHTML,bad=[];for(const[c,n]of q){g.innerHTML=`<div class="g"><div class="t"><span class="d">${c}<small>club</small></span><span class="d">GK</span><span class="d">${n}<small>nation</small></span><span class="d">33 ↑</span><span class="d">99 ↑</span></div></div>`;for(const e of g.querySelectorAll('span'))if(e.scrollWidth>e.clientWidth)bad.push(e.textContent)}g.innerHTML=h;return[...new Set(bad)]},Q.map(x=>[x[1],x[3]])));console.log(cs,'player',await p.textContent('#ps'),await of(p));
await p.goto(U+'#grid');await p.waitForFunction(()=>document.querySelectorAll('#gg button').length===9);
{const w=new Set();for(let i=0;i<40;i++){await p.evaluate(()=>gn.click());for(const x of(await of(p)).slice(1))w.add(x)}console.log(cs,'grid labels too wide',[...w])}
const PL=JSON.parse(fs.readFileSync(d+'players.json')),CL=['Aberdeen','Celtic','Dundee','Dundee United','Falkirk','Hearts','Hibs','Kilmarnock','Livingston','Motherwell','Partick Thistle','Rangers','Ross County','St Johnstone','St Mirren','Hamilton','Inverness'],used=new Set();
await p.fill('#gi','virgil');await p.locator('#gl li').first().dispatchEvent('mousedown');const m1=await p.textContent('#gs');
for(let k=0;k<4;k++){const[a,c]=(await p.locator(`#gg button[data-k="${k}"]`).getAttribute('aria-label')).split(' and ').map(x=>CL.indexOf(x));const x=PL.find(x=>x[1].includes(a)&&x[1].includes(c)&&!used.has(x)&&!x[3]);used.add(x);await p.tap(`#gg button[data-k="${k}"]`);await p.fill('#gi',x[0]);await p.locator('#gl li',{hasText:x[0]}).first().dispatchEvent('mousedown')}
await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});await shot(2);console.log(cs,'grid',m1,'|',await p.textContent('#gs'),await of(p));await p.tap('#gq');console.log(await p.textContent('#gs'));
await p.goto(U+'#data');await shot(8);console.log(cs,'data',await of(p))}
console.log('errors',errs);await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
