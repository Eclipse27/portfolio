(()=>{
'use strict';
const ui=window.machineUI,os=$('#os'),wall=$('#wall'),windows=$('#windows'),menu=$('#startMenu'),tasks=$('#tasks'),start=$('#osStart'),boot=$('#bootScreen');
const apps={
 about:'My Computer',projects:'Project Explorer',terminal:'Terminal',resume:'Résumé',notes:'Personal Notes',games:'Packet Drop',badges:'Achievements',bin:'Recycle Bin',studio:'Settings',tour:'30s Tour'
};
function pixelIcon(type){
 const img=document.createElement('canvas');img.width=32;img.height=32;img.setAttribute('aria-hidden','true');
 const c=img.getContext('2d'),base='#261710',mid='#c89a68',light='#fff1c9',gold='#ffae3d',red='#e0562e',shadow='#88522d';
 const b=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function panel(x,y,w,h,col){
  b(x,y,w,h,base);b(x+1,y+1,w-2,h-2,shadow);b(x+1,y+1,w-3,h-3,light);b(x+3,y+3,w-5,h-5,col)
 }
 if(type==='about'){
  panel(4,1,24,23,mid);panel(2,23,28,7,mid);b(7,4,18,14,base);b(20,20,5,1,base);b(21,26,4,2,red);
  sprite(c,['10001','00000','01110'],11,8,2,gold)
 }else if(type==='projects'){
  panel(2,6,14,16,red);panel(2,10,27,17,gold);b(5,11,20,6,base);b(7,10,17,5,light);panel(4,14,27,14,'#ffad36');b(23,22,4,2,red)
 }else if(type==='terminal'){
  panel(1,4,30,24,mid);b(4,7,24,3,red);b(4,11,24,14,base);sprite(c,['1000000','0100000','0010000','0100000','1001111'],7,13,2,gold)
 }else if(type==='bin'){
  panel(7,7,18,23,mid);panel(5,5,22,5,mid);panel(12,2,8,4,mid);for(let x=11;x<24;x+=4)b(x,12,2,14,shadow)
 }else if(type==='badges'){
  b(10,4,12,12,gold);b(12,16,8,3,gold);b(15,18,3,7,gold);b(10,24,12,3,light);b(8,27,16,3,shadow);
  for(let x of [5,22]){b(x,6,6,2,gold);b(x<10?x:x+4,6,2,7,gold);b(x,12,6,2,gold)}
  b(12,5,3,8,light)
 }else if(type==='games'){
  panel(2,10,28,13,mid);panel(2,15,8,13,mid);panel(22,15,8,13,mid);b(5,16,9,3,base);b(8,13,3,9,base);b(19,17,3,3,red);b(23,14,3,3,red);b(16,4,2,7,light);b(17,3,6,2,light)
 }else if(type==='studio'||type==='tour'){
  panel(3,3,26,26,base);if(type==='tour')for(let k=0;k<7;k++)b(12+k,9+k,2,14-2*k,gold);
  else for(let x=0;x<3;x++){b(10+x*6,8,1,16,light);b(8+x*6,10+x*4,5,4,gold)}
 }else{
  panel(6,2,21,28,type==='notes'?'#ffcb69':light);b(8,6,16,4,red);
  for(let j=0;j<4;j++)b(10,13+3*j,j===3?9:13,1,shadow);
  if(type==='notes')for(let i=0;i<13;i++){b(15+i,26-i,4,4,base);b(17+i,26-i,2,2,gold)}
 }
 return img
}
const time=()=>$('#osTime').textContent=clock.format(Date.now())+' IST';
time();setInterval(time,15000);
let z=0,closing=false,bootTimer;
function launcher(key){
 const btn=document.createElement('button');btn.append(pixelIcon(key),document.createTextNode(apps[key]));btn.onclick=()=>launch(key);return btn
}
for(const key of Object.keys(apps)){
 if(!['studio','tour'].includes(key))$('#deskIcons').append(launcher(key));
 menu.append(launcher(key))
}
const off=document.createElement('button');off.textContent='Shut down';off.onclick=shutdown;menu.append(off);
function pop(v){menu.hidden=!v;start.setAttribute('aria-expanded',String(v))}
start.onclick=()=>pop(menu.hidden);
os.addEventListener('pointerdown',e=>{if(!e.target.closest('#startMenu,#osStart'))pop(false)});
const panes=new Map();
function focusPane(key){
 const p=panes.get(key);if(!p)return;
 for(const [,other] of panes)other.task.setAttribute('aria-pressed','false');
 p.win.hidden=false;p.win.style.zIndex=++z;p.task.setAttribute('aria-pressed','true');p.task.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
}
function highest(){
 return [...panes].filter(([,p])=>!p.win.hidden).sort((a,b)=>Number(b[1].win.style.zIndex)-Number(a[1].win.style.zIndex))[0]?.[0]
}
function minimise(key){
 const p=panes.get(key);p.win.hidden=true;p.task.setAttribute('aria-pressed','false');focusPane(highest())
}
function closePane(key){
 const p=panes.get(key);if(!p)return;
 p.win.remove();p.task.remove();panes.delete(key);focusPane(highest());if(!highest())start.focus({preventScroll:true})
}
function constrain(w,x,y){
 w.style.left=Math.max(0,Math.min(windows.clientWidth-w.offsetWidth,x))+'px';w.style.top=Math.max(0,Math.min(windows.clientHeight-w.offsetHeight,y))+'px'
}
addEventListener('resize',()=>{if(os.open)for(const [,p] of panes)if(!p.win.hidden)constrain(p.win,p.win.offsetLeft,p.win.offsetTop)});
function launch(key){
 pop(false);ui.clack();
 if(key==='terminal')return openTerminal();
 if(key==='games')return openGame();
 if(['studio','tour','badges'].includes(key))return ui.route(key);
 if(key==='resume')ui.resume();
 if(panes.has(key)){focusPane(key);return}
 const title=apps[key],win=document.createElement('section'),task=document.createElement('button');
 win.setAttribute('aria-label',title);win.className='pane '+key;
 win.innerHTML='<div class="handle"><b>'+title+'</b><button aria-label="Minimise '+title+'">−</button><button aria-label="Maximise '+title+'">□</button><button aria-label="Close '+title+'">×</button></div><div class="inside"></div>';
 const bar=win.firstElementChild,body=win.lastElementChild;
 bar.prepend(pixelIcon(key));task.append(pixelIcon(key),document.createTextNode(title));task.setAttribute('aria-label','Switch to '+title);tasks.append(task);windows.append(win);
 panes.set(key,{win,task});focusPane(key);
 const nth=panes.size-1;
 constrain(win,(windows.clientWidth-win.offsetWidth)/2+nth*28,(windows.clientHeight-win.offsetHeight)/2+nth*20);
 win.onpointerdown=()=>focusPane(key);win.onfocusin=()=>focusPane(key);
 task.onclick=()=>highest()===key?minimise(key):focusPane(key);
 const [min,max,bye]=bar.querySelectorAll('button');min.onclick=()=>minimise(key);
 max.onclick=()=>{const on=win.classList.toggle('max');max.setAttribute('aria-label',(on?'Restore ':'Maximise ')+title);if(!on)constrain(win,win.offsetLeft,win.offsetTop)};
 bye.onclick=()=>closePane(key);bar.ondblclick=e=>{if(!e.target.closest('button'))max.click()};
 let grab;
 bar.onpointerdown=e=>{
  if(e.target.closest('button')||win.classList.contains('max')||e.button!==0)return;
  bar.setPointerCapture(e.pointerId);grab=[e.clientX-win.offsetLeft,e.clientY-win.offsetTop]
 };
 bar.onpointermove=e=>{if(grab)constrain(win,e.clientX-grab[0],e.clientY-grab[1])};
 bar.onlostpointercapture=bar.onpointercancel=bar.onpointerup=()=>grab=null;
 if(key==='projects'){
  body.innerHTML='<div class="location">RajatOS / Projects / 8 items</div><div id="files"></div><div id="fileRead"></div>';
  const files=body.querySelector('#files'),read=body.querySelector('#fileRead');
  function select(i){
   const p=ps[i],disk=[1,0,4].indexOf(i);ui.view(i);
   [...files.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   read.innerHTML='<h3>'+p.name+'</h3><p>'+safe(p.summary)+'</p><p class="minor">'+safe(p.stack.join(' · '))+'</p><div class="row">'+(disk>=0?'<button data-demo="'+disk+'">Run demo</button>':'')+(i<2?'<button data-study="'+disk+'">Case study</button>':'')+anchor('GitHub',p.repo)+'</div>';
   read.scrollTop=0
  }
  ps.forEach((p,i)=>{const f=document.createElement('button');f.textContent=p.name;f.onclick=()=>select(i);files.append(f)});
  select(1)
 }else if(key==='about'){
  body.innerHTML='<div class="aboutOs"><img src="/machine/byte.webp" alt=""><div><h3>RP–27</h3><p>RajatOS · Chennai edition</p><p>Built by Rajat Pandey<br>Software &amp; Cloud Engineer</p></div></div><div class="location">System properties</div><p>SRM IST · Class of 2027<br>Computer science / Cloud computing</p><p>Eight projects · Three playable demos<br>Local storage for settings and achievements</p><div class="row"><button data-settings>Settings</button><button data-tour>Watch tour</button>'+anchor('GitHub',P.github)+'</div>'
 }else if(key==='resume'){
  body.innerHTML='<div class="location row">'+anchor('Open PDF','/resume.pdf')+'<a href="/resume.pdf" download>Download PDF</a></div><iframe title="Rajat Pandey résumé" style="width:100%;height:calc(100% - 56px);border:none" src="/resume.pdf#view=FitH"></iframe>';
 }else{
  const isBin=key==='bin',notes=isBin?[
   ['final_FINAL_v8.txt','A new version control system based on adding FINAL to filenames. Abandoned after final_FINAL_actually_use_this_one.zip.'],
   ['meeting.exe','An app that schedules a meeting to decide if we need a meeting. It’s still looking for a free slot.'],
   ['leg-day.skip','Permission denied. See you at the squat rack.']
  ]:[
   ['Next run','I’ve done 5 km. Next up is 10 km, one steady run at a time.'],
   ['RES','A personal voice assistant for my laptop. I’m experimenting with local models and voice commands. The fun part is getting it to listen only when I need it.'],
   ['Next chapter','I want to understand what happens after an API ships. I’m working on Python, cloud infrastructure and the habits that keep a service reliable.']
  ];
  body.innerHTML='<div class="location">'+(isBin?'Discarded ideas · just for fun':'From Rajat’s notebook')+'</div><div class="notelist"></div><article class="notepaper">Pick a '+(isBin?'file':'note')+' to read.</article>';
  const group=body.querySelector('.notelist');
  notes.forEach(([t,s])=>{const item=document.createElement('button');item.textContent=t;group.append(item);item.onclick=()=>{if(isBin)ui.secret('bin');[...group.children].forEach(el=>el.setAttribute('aria-pressed',el===item));body.querySelector('article').innerHTML='<h3>'+t+'</h3><p>'+s+'</p>'}});
  if(!isBin)group.firstChild.click()
 }
 win.querySelector('.handle button').focus({preventScroll:true})
}
function shutdown(){
 if(closing||!os.open)return;closing=true;pop(false);clearTimeout(bootTimer);
 wall.classList.add('powerDown');fx(420,.3,.07,39);
 setTimeout(()=>os.close(),quiet?0:620)
}
os.oncancel=e=>{e.preventDefault();if(!menu.hidden)pop(false);else if(highest())closePane(highest());else shutdown()};
$('#power').onclick=shutdown;
os.onclose=()=>{clearTimeout(bootTimer);closing=false;wall.classList.remove('powerDown');pop(false);for(const key of [...panes.keys()])closePane(key);dirty=true};
ui.desktop=()=>{
 if(os.open)return;time();ui.show(os);ui.secret('desktop');boot.hidden=false;fx(90,.25,.06,520);
 bootTimer=setTimeout(()=>{boot.hidden=true;start.focus({preventScroll:true})},quiet?0:820)
}
})();
