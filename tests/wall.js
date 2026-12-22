const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs');const d=__dirname+'/../public/';
const s=http.createServer((q,r)=>{const p=q.url.split('?')[0];try{r.end(fs.readFileSync(d+(p==='/'?'index.html':p.slice(1))))}catch{r.statusCode=404;r.end()}}).listen(0);
const B=JSON.parse(fs.readFileSync(__dirname+'/../data/boards.json'));
fs.mkdirSync(__dirname+'/shots',{recursive:true});
(async()=>{const U='http://localhost:'+s.address().port+'/#wall',b=await chromium.launch(),errs=[];
await Promise.all([['dark',{...devices['Pixel 7'],colorScheme:'dark'}],['light',{viewport:{width:360,height:780},hasTouch:true,colorScheme:'light'}]].map(async([cs,o])=>{
const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>errs.push(e.message));await p.clock.install();await p.goto(U);
const shot=async n=>{await p.clock.runFor(500);await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});await p.waitForTimeout(400);await p.screenshot({path:`${__dirname}/shots/z-${cs}-${n}.png`,scale:'css'})};
const tap=n=>p.locator('#cg').getByRole('button',{name:n,exact:true}).tap(),act=n=>p.locator('#cr').getByRole('button',{name:n}).tap(),say=()=>p.locator('#cs').innerText(),four=async m=>{for(const n of m)await tap(n)};
const ok=(n,c)=>console.log(cs,c?'pass':'FAIL',n);
await shot(3);ok('names hidden before start',!(await p.locator('#cg').innerText()).match(/[a-z]/));
for(let i=0;i<B.length;i++){const g=B[i];await act('Start');const w=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('#cg button')].filter(e=>e.scrollWidth>e.clientWidth).map(e=>e.innerText)]);if(w[0]||w[1])console.log(cs,'too wide',i+1,w);
const bad=[g[0].m[0],g[0].m[1],g[1].m[0],g[2].m[0]];
if(i===0){for(let k=0;k<4;k++)await four(bad);ok('wrong tries free at first',await p.locator('.lives span').count()===0&&(await say())==='Two away.');await tap(g[0].m[0]);ok('hint stays while you pick again',(await say())==='Two away.');await tap(g[0].m[0]);await four([...g[0].m.slice(0,3),g[1].m[0]]);ok('one away',(await say())==='One away.');await shot(7);await four([g[0].m[0],g[1].m[0],g[2].m[0],g[3].m[0]]);ok('miles off',(await say())==='Miles off.');await four(g[0].m);await p.clock.runFor(45000);await four([...g[1].m.slice(0,2)]);await shot(4);await four(g[1].m.slice(2));ok('three lives after two groups',(await p.locator('.lives').innerText())==='♥♥♥');const b2=[g[2].m[0],g[2].m[1],g[3].m[0],g[3].m[1]];await four(b2);ok('life lost, still says how close',(await p.locator('.lives').innerText())==='♥♥'&&(await say())==='Two away.');await four(g[2].m);ok('fourth group fills in',(await say()).startsWith('4 of 4'));
await act('Show link');await shot(5);for(let k=0;k<4;k++){if(k)await act('Show link');await act('Got it')}ok('full marks is 10',(await say()).startsWith('10 of 10'));await shot(6)}
else if(i===1){await four(g[0].m);await p.clock.runFor(151000);ok('time runs out',(await say()).startsWith('1 of 4'));for(let k=0;k<4;k++){await act('Show link');await act(k<2?'Got it':'Missed it')}ok('part score 1+2',(await say()).startsWith('3 of 10'))}
else if(i===2){await four(g[3].m);await four(g[2].m);const b2=[g[0].m[0],g[0].m[1],g[1].m[0],g[1].m[1]];for(let k=0;k<3;k++)await four(b2);ok('out of lives ends it',(await say()).startsWith('2 of 4'));for(let k=0;k<4;k++){await act('Show link');await act('Missed it')}}
else{for(const k of[0,1,2])await four(g[k].m);for(let k=0;k<4;k++){await act('Show link');await act('Got it')}if(!(await say()).startsWith('10'))console.log(cs,'FAIL board',i+1)}
await act('New wall')}ok('all ten walls played',true)}));
console.log('errors',errs);await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
