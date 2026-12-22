/* name box: suggests by typed letters, never says which clubs a player had */
function names(inp,ul,items,min,pick){let at=-1,hits=[];
 const draw=()=>{ul.innerHTML=hits.map((h,i)=>`<li role="option" id="${ul.id}${i}" aria-selected="${i===at}" data-i="${i}">${esc(h.n)}${h.h?` <small>${esc(h.h)}</small>`:''}</li>`).join('');inp.setAttribute('aria-expanded',hits.length>0);at<0?inp.removeAttribute('aria-activedescendant'):inp.setAttribute('aria-activedescendant',ul.id+at)};
 const go=i=>{const h=hits[i];hits=[];at=-1;inp.value='';draw();if(h)pick(h)};
 inp.oninput=()=>{const q=fold(inp.value).trim();at=-1;hits=q.length<min?[]:items().filter(p=>p.k.some(k=>k.startsWith(q)||k.includes(' '+q))).slice(0,8);draw()};
 inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(hits.length){at=(at+(e.key==='ArrowDown'?1:hits.length-(at<0?0:1)))%hits.length;draw()}}else if(e.key==='Enter'){e.preventDefault();if(hits.length)go(at<0?(hits.length===1?0:-1):at)}else if(e.key==='Escape'){hits=[];draw()}};
 ul.onmousedown=e=>{e.preventDefault();const l=e.target.closest('li');if(l)go(+l.dataset.i)}}
