(()=>{
'use strict';
const ui=window.machineUI={},root=document.documentElement,studio=$('#studio'),shelf=$('#awardsPanel');
const get=(k,v)=>read('rp27-'+k,v),set=(k,v)=>write('rp27-'+k,v);
function show(dialog){if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
ui.show=show;
const openOS=()=>ui.desktop(),settings=()=>{sync();show(studio)},badges=()=>{collection();show(shelf)};
const routes={studio:settings,os:openOS,rajatos:openOS,achievements:badges,badges,tour:tour,fixes:()=>go('#fixes'),demo:()=>go('#work'),disks:()=>go('#work')};
function go(hash){if($('#os').open)$('#os').close();$(hash).scrollIntoView({block:'start'})}
ui.route=key=>routes[key]?.();
ui.actions=[['RajatOS',openOS],['30-second tour',tour],['Studio settings',settings],['Achievements',badges],['Things I broke & fixed',routes.fixes],['Behind the code',()=>go('#personal')],...['NourishNet','FraudLens AI','SmartKhet'].map((name,i)=>[name+' demo',()=>ui.demo(i)])].map(([label,fn])=>[label,'Explore',fn]);
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a'); if(!el)return;
 for(const [k,fn] of Object.entries({os:openOS,settings,badges,tour}))if(el.hasAttribute('data-'+k))fn();
 if(el.matches('a[href$=".pdf"]'))ui.resume()
});
$('#goPalette').onclick=()=>{studio.close();if($('#os').open)$('#os').close();$('#quick').click()};
const tones={amber:['#ffac58','#ffbc55','#ffe1ac'],crimson:['#ff7568','#ff8671','#ffcdc3'],ivory:['#ffeccd','#ffe1a8','#fff3df'],charcoal:['#e4d8ce','#ebd4ba','#f6e6db']};
let tone=get('tone','amber'),rainy=get('rain','on')==='on',light=get('light','auto'),day=false;
$('#lightMode').value=light;
function theme(next){
 tone=Object.hasOwn(tones,next)?next:'amber';root.dataset.tone=tone;set('tone',tone);
 const [a,,c]=tones[tone];root.style.setProperty('--amber',a);root.style.setProperty('--butter',c);
 $$('[data-tone]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tone===tone));
 $$('.hardware canvas,.shortTour canvas,.desktopLink canvas').forEach(el=>el.remove());paintIcons();
 dirty=true;lighting();window.dispatchEvent(new Event('palettechange'))
}
ui.phosphor=()=>tones[tone][1];
function on(id,v){$(id).setAttribute('aria-checked',String(v))}
function sync(){
 on('#motionMode',!quiet);on('#rainMode',rainy);on('#songMode',musicOn);on('#keyMode',sound);
 const any=sound||musicOn;
 $('#sound').setAttribute('aria-pressed',any);$('#sound').lastElementChild.textContent=any?'Sound on':'Sound off';
 $('#sound').setAttribute('aria-label',any?'Mute sound':'Enable sound');
}
$$('[data-tone]').forEach(b=>b.onclick=()=>theme(b.dataset.tone));
$('#lightMode').onchange=e=>{set('light',light=e.target.value);lighting()};
$('#rainMode').onclick=()=>{rainy=!rainy;set('rain',rainy?'on':'off');sync();dirty=true;root.classList.toggle('rainy',rainy)};
$('#motionMode').onclick=()=>$('#reduce').click();
$('#reduce').addEventListener('click',()=>{sync();dirty=true;updateRun()});
const music=new Audio();music.preload='none';music.loop=true;music.src='/machine/studio.mp3';let musicOn=read('rp-sound','1')!=='0'&&get('music','1')!=='0';
let activeWorld=window.frameElement?.id!=='world-frame', started=false;
function rememberAudio(){
 write('rp-sound',sound||musicOn?'1':'0');
 if(sound||musicOn){set('music',musicOn?'1':'0');set('effects',sound?'1':'0')}
}
const volume=$('#loud');volume.value=get('volume','38');music.volume=volume.value/100;
volume.oninput=()=>{music.volume=volume.value/100;set('volume',volume.value)};
function song(enable){
 musicOn=enable;sync();
 if(enable)music.play().catch(e=>{if(e.name==='NotAllowedError'){started=false;return}if(e.name!=='AbortError'){musicOn=false;sync();notice('This browser could not play the soundtrack.')}});else music.pause()
}
const sounds=[];
function effects(enable){
 try{
  if(enable){
   window.startEffects();
   if(!sounds.length)for(const path of ['/machine/key0.783.wav','/machine/key2.41.wav'])fetch(path).then(r=>r.arrayBuffer()).then(bytes=>audio.decodeAudioData(bytes)).then(buf=>sounds.push(buf)).catch(()=>{});
  }
  sound=enable;fx(530,.13,.05,870)
 }catch{sound=false;notice('Effects are unavailable in this browser.')}
 sync()
}
function startAudio(){
 if(!activeWorld||started||(!sound&&!musicOn))return;
 started=true;
 if(sound)effects(true);
 if(musicOn)song(true);
}
function unlockAudio(e){
 if(activeWorld&&sound&&audio?.state==='suspended')audio.resume();
 if(e.target.closest?.('#sound,#songMode,#keyMode,[data-switch]'))return;
 startAudio();
}
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlockAudio,true);
window.addEventListener('world:leave',()=>{activeWorld=started=false;music.pause();audio?.suspend()});
window.addEventListener('world:enter',()=>{
 activeWorld=true;
 const allowed=read('rp-sound','1')!=='0';
 sound=allowed&&get('effects','1')!=='0';
 musicOn=allowed&&get('music','1')!=='0';
 sync();startAudio();dirty=true
});
$('#songMode').onclick=()=>{song(!musicOn);rememberAudio();startAudio()};
$('#keyMode').onclick=()=>{effects(!sound);rememberAudio();startAudio()};
$('#sound').onclick=()=>{
 const enable=!sound&&!musicOn;started=enable;effects(enable);song(enable);rememberAudio()
};
function clack(deep=false){
 if(!activeWorld||!sound||!sounds.length)return;
 const node=audio.createBufferSource(),gain=audio.createGain();node.buffer=sounds[deep?1:0]||sounds[0];
 node.playbackRate.value=(deep?.93:1)+Math.random()*.09;
 gain.gain.value=.59;node.connect(gain).connect(audio.destination);node.start()
}
ui.clack=clack;
document.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&(e.key.length===1||['Enter','Backspace'].includes(e.key)))clack(e.key==='Enter'||e.key===' ')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(activeWorld&&musicOn&&started)song(true)});
// A seeded view across the water. All details are drawn at the pixel grid.
function coast(canvas,lit,offset=0){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 let seed=96;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const red=tone==='crimson',neutral=tone==='charcoal',cream=tone==='ivory';
 function box(x,y,b,d,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(b),Math.ceil(d))}
 const grad=c.createLinearGradient(0,0,0,h*.7);
 const shades=lit?['#8a4930','#ed9a56','#ffdfa4']:['#160f12','#572421','#f38041'];
 if(red)shades.splice(0,3,...(lit?['#912820','#ff7657','#ffdc94']:['#160c0d','#6b1316','#fa5336']));
 if(neutral)shades.splice(0,3,...(lit?['#67594d','#b5a390','#f4dfc3']:['#100e0f','#392e2b','#9e8067']));
 if(cream)shades.splice(0,3,...(lit?['#af6f44','#ffd08b','#fff3d9']:['#21171b','#744234','#ffc582']));
 shades.forEach((col,j)=>grad.addColorStop([0,.56,1][j],col));box(0,0,w,h,grad);
 for(let i=0;i<w*.5;i++)box(rnd()*w,rnd()*h*.58,1,1,lit?'#ffecd934':'#ffdbac95');
 const portrait=canvas.closest('#wall')&&innerWidth<innerHeight*.85;
 const sx=w*(portrait?.746:.68+offset),sy=h*(portrait?.18:lit?.27:.36),r=h*(portrait?.058:lit?.108:.079);
 for(let y=-Math.floor(r);y<=r;y++){let dx=Math.sqrt(r*r-y*y);box(sx-dx,sy+y,dx*2,1,lit?'#fff1ba':'#ffde97')}
 for(let j=0;j<30;j++){
  let x=rnd()*w,y=(.05+rnd()*.48)*h;
  for(let i=0;i<4;i++)box(x-i*6,y+i*2,rnd()*w*.13+w*.026,2,lit?'#ffdf962b':'#ffac4820')
 }
 const sea=Math.floor(h*.697);
 for(let layer=0;layer<3;layer++){
  for(let x=0;x<w;){
   let b=5+Math.floor(rnd()*w/28),d=Math.floor((.035+rnd()*.137)*h*(1.15-layer*.25));
   if(x>w*.53&&x<w*.86)d*=.56;
   let col=(lit?['#b86137','#743625','#351a15']:['#9a4627','#572322','#221114'])[layer];
   if(neutral)col=['#756256','#503e35','#251d19'][layer];
   box(x,sea-d,b,d+1,col);if(rnd()>.54)box(x+3,sea-d-3,5,4,col);
   for(let i=2;i<b-1;i+=4)for(let j=3;j<d-2;j+=5)if(rnd()>.58)box(x+i,sea-j,2,2,lit?'#ffc16b91':'#ffad50ce');
   x+=b+Math.floor(rnd()*4)
  }
 }
 // Marina lighthouse, alternating bands, balcony, beacon, aerial.
 let tx=w*(portrait?.815:.826),ty=Math.floor(.29*h),s=h/340;
 for(let j=0;ty+j<sea;j++){let dx=(7+j*.042)*s;box(tx-dx,ty+j,dx*2,1,Math.floor(j/(22*s))%2?'#ffd594':'#df492a');box(tx+dx*.3,ty+j,dx*.71,1,'#4e1f1aa3');if(j%(Math.round(16*s))<2)box(tx-2,ty+j,2,1,'#371e15')}
 box(tx-14*s,ty-5*s,28*s,6*s,'#321a14');box(tx-7*s,ty-17*s,14*s,12*s,'#371913');box(tx-5*s,ty-15*s,8*s,8*s,'#ffedb7');box(tx-10*s,ty-19*s,20*s,3*s,'#25130f');box(tx,ty-32*s,1,14*s,'#331919');
 for(let j=0;j<h-sea;j++){
  const jitter=Math.floor((rnd()-.5)*j*.35);c.drawImage(canvas,0,Math.max(0,sea-j-1),w,1,jitter,sea+j,w,1);
  box(0,sea+j,w,1,lit?'#6d261e73':'#160f12a4');
  box(sx+(rnd()-.5)*r*1.5,sea+j,1+rnd()*r*.64,1,'#ffc6749b')
 }
 for(let j=0;j<w*1.1;j++)box(w*rnd(),sea+rnd()*(h-sea),rnd()*13,1,'#f9a15a40');
 for(let i=0;i<4;i++){
  let x=w*(.43+i*.035),y=h*(.28+rnd()*.1);
  for(let a=-3;a<=3;a++)box(x+a,y-Math.abs(a)*.5,1,1,'#48221d')
 }
}
function lighting(){
 const hr=Number(clock.format(new Date()).split(':')[0]);
 day=light==='day'||(light==='auto'&&hr>=6&&hr<18);
 root.dataset.light=day?'day':'night';root.classList.toggle('rainy',rainy);
 coast($('#glass canvas'),day,.07);coast($('#wall canvas'),day);coast(track,false,-.08);drawRunner(runTime);dirty=true;
}
const rainLines=Array.from({length:183},(_,i)=>[(i*113%191)/191,(i*353%197)/197,(i*131%241)/241]);
ui.rain=(c,t,w,h,mobile)=>{
 if(!rainy)return;
 const y0=mobile?h*.54:h*.03,H=h*(mobile?.4:.88),x0=mobile?0:w*.432,W=w-x0;
 c.save();c.beginPath();c.rect(x0,y0,W,H);c.clip();
 for(const [a,b,j] of rainLines){
  let k=(b+(t*(j>.4?.45+j*.29:.015))%1)%1,x=x0+a*W-k*21,y=y0+k*H;
  c.globalAlpha=Math.min(1,k*6,(1-k)*6)*Math.sin(Math.PI*a)*(.12+j*.24);
  c.fillStyle=c.strokeStyle=ui.phosphor();c.lineWidth=.6;
  if(j<.4){c.fillRect(x,y,1.2,2);c.fillRect(x+1,y+1,1,1)}
  else {c.beginPath();c.moveTo(x,y);c.lineTo(x-1,y+16*j);c.stroke()}
 }c.restore()
};
const track=document.createElement('canvas'),runCanvas=$('.runScene canvas');track.width=runCanvas.width;track.height=runCanvas.height;
let running=false,runFrame=0,runVisible=false,runTime=0,lastRun=0;
function drawRunner(t){
 const c=runCanvas.getContext('2d');c.drawImage(track,0,0);
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x|0,y|0,w,h)}
 const ink='#201211';rect(0,164,336,27,ink);rect(0,163,336,2,'#f99654');
 for(let i=-1;i<12;i++)rect(32*i-(t*44)%32,177,18,2,'#6c4534');
 rect(0,146,336,2,ink);for(let i=0;i<10;i++)rect(i*48-(t*44)%48,148,2,16,ink);
 let a=t*9,x=104,y=142-Math.abs(Math.cos(a)*2);
 function limb(dx,dy,u,v,color){
  const count=Math.max(Math.abs(u-dx),Math.abs(v-dy));for(let i=0;i<=count;i++)rect(dx+(u-dx)*i/count,dy+(v-dy)*i/count,3,3,color)
 }
 for(let side of [-1,1]){
  const m=side*Math.sin(a),q=side*Math.cos(a),kx=x+3+7*m,ky=y+11-3*m;
  const footX=kx-4-6*Math.max(0,q),footY=Math.min(162,ky+8-7*Math.max(0,q));
  limb(x,y+4,kx,ky,side===1?'#dc7543':'#9f4e34');limb(kx,ky,footX,footY,side===1?'#ffb568':'#dc7543');rect(footX-1,footY,6,2,'#ffe1a0');
  const elbow=x+2-8*m;limb(x+2,y-5,elbow,y,'#ec8145');limb(elbow,y,elbow+5,y-5,'#ffd78c')
 }
 rect(x-2,y-7,8,13,'#ff6033');rect(x+1,y-15,7,8,'#ffbd79');rect(x,y-17,9,5,ink);rect(x,y-14,3,4,ink);rect(x,y-17,7,1,'#ffb46c');rect(x+6,y-11,1,1,ink);rect(x,y-6,4,7,'#ffe9b3');rect(x-3,y+3,9,4,'#913b2e')
}
function updateRun(){
 cancelAnimationFrame(runFrame);lastRun=0;
 $('[data-runner]').textContent=quiet?'Next stride':running?'Pause run':'Start a run';
 if(running&&runVisible&&!quiet)runFrame=requestAnimationFrame(runLoop)
}
function runLoop(now){
 if(!root.classList.contains('rp-lite')&&now-lastRun>40){if(lastRun)runTime+=Math.min(.09,(now-lastRun)/1000);drawRunner(runTime);lastRun=now}
 runFrame=requestAnimationFrame(runLoop)
}
$('[data-runner]').onclick=()=>{if(quiet){drawRunner(runTime+=.18);return}running=!running;updateRun()};
new IntersectionObserver(([e])=>{runVisible=e.isIntersecting;updateRun()}).observe(runCanvas);
theme(tone);sync();updateRun();setInterval(lighting,60000);
addEventListener('resize',()=>coast($('#wall canvas'),day));


// Byte notices the last interaction, including a quick exit from a case study.
let lastInput=performance.now(),mood='',moodUntil=0,dozing=false,wakeTap=0,caseAt=0,pressedAt=-1000,single=null;
const moodFor=(name,ms)=>{mood=name;moodUntil=performance.now()+ms;dirty=true};
function activity(e){
 const now=performance.now();
 if(dozing&&!quiet){
  if(e.type==='pointerdown'&&computer.contains(e.target))wakeTap=now;
  dozing=false;moodFor('yay',940)
 }
 lastInput=now
}
for(let event of ['pointermove','pointerdown','keydown','scroll'])document.addEventListener(event,activity,{passive:true});
ui.emotion=t=>{
 if(performance.now()<moodUntil)return mood;
 if(performance.now()-lastInput>24000){dozing=true;return 'nap'}
 if(t%21>20.65)return 'static';
 return ''
};
computer.onclick=e=>{
 let now=performance.now();clearTimeout(single);
 if(wakeTap&&now-wakeTap<620){wakeTap=0;pressedAt=now;return}
 if(e.detail===0){openGame();return}
 if(now-pressedAt<395){pressedAt=-1000;openOS();return}
 pressedAt=now;single=setTimeout(()=>{if(!$('dialog[open]'))openGame()},395)
};
computer.ondblclick=()=>{clearTimeout(single);if(!$('#os').open)openOS()};
computer.style.touchAction='manipulation';
const table=[
 ['hello','Hello World','Open Byte Terminal.'],
 ['disk','Disk Jockey','Explore all eight projects.'],
 ['root','Root Access','Find a hidden command. Try asking Byte for coffee.'],
 ['bug','Bug Hunter','Catch 10 packets in one game.'],
 ['talent','Talent Scout','Open the résumé.'],
 ['complete','Completionist','Earn the five badges and discover the three secrets.']
];
const secrets=[['desktop','Boot RajatOS.'],['bin','Read a rejected idea in the Recycle Bin.'],['brew','Order coffee from the terminal.']];
function saved(key){try{return new Set(JSON.parse(get(key,'[]')))}catch{return new Set()}}
const earned=saved('awards'),found=saved('secrets'),views=saved('views');
function notice(text){
 const d=$$('dialog[open]').filter(x=>x.matches(':modal')).find(x=>x.contains(document.activeElement))||$('dialog[open]');
 if(!d){toast(text);return}
 const n=document.createElement('div');n.className='flash';n.setAttribute('role','status');n.textContent=text;
 d.querySelector('.flash')?.remove();d.append(n);n.style.top=(d.scrollTop+12)+'px';setTimeout(()=>n.remove(),2000)
}
ui.notice=notice;
function complete(){
 if(earned.size===5&&!earned.has('complete')&&found.size===3)unlock('complete')
}
function unlock(key){
 if(earned.has(key))return;
 earned.add(key);set('awards',JSON.stringify([...earned]));
 window.dispatchEvent(new Event('rp:refresh'));$('#cup').classList.add('fresh');notice('Unlocked   ·   '+table.find(b=>b[0]===key)[1]);fx(610,.17,.05,1240);
 if(shelf.open)collection();complete()
}
ui.unlock=unlock;
ui.secret=key=>{found.add(key);set('secrets',JSON.stringify([...found]));window.dispatchEvent(new Event('rp:refresh'));complete()};
ui.resume=()=>{unlock('talent');moodFor('yay',3700);celebrate=true;setTimeout(()=>{celebrate=false},120000)};
ui.view=i=>{
 caseAt=performance.now();
 views.add(i);set('views',JSON.stringify([...views]));if(views.size===8)unlock('disk')
};
function quickExit(){
 if(performance.now()-caseAt>2800||quiet)return;
 moodFor('oops',3000);
 const face=$('#driveScreen');face.classList.add('pout');
 clearTimeout(quickExit.delay);quickExit.delay=setTimeout(()=>face.classList.remove('pout'),3000)
}
$('#detail').addEventListener('close',quickExit);$('#lab').addEventListener('close',quickExit);
let celebrate=false;
window.addEventListener('focus',()=>{if(celebrate)moodFor('yay',2300);celebrate=false});
$$('#list details').forEach((e,i)=>e.addEventListener('toggle',()=>{if(e.open)ui.view(i)}));
function collection(){
 $('#cup').classList.remove('fresh');
 $('#collection').innerHTML='<h3>'+earned.size+' of 6 unlocked</h3>'+table.map(([k,name,hint])=>'<div class="medal '+(earned.has(k)?'got':'')+'"><span>'+icon(earned.has(k)?'cup':'star')+'</span><div><b>'+name+'</b><p>'+hint+(k==='disk'?' '+views.size+' of 8 visited.':'')+'</p></div><small>'+(earned.has(k)?'Earned':'Locked')+'</small></div>').join('')+
 '<h4>Hidden in the machine</h4>'+secrets.map(([k,hint])=>'<p>'+(found.has(k)?'✓ ':'○ ')+hint+'</p>').join('')+'<p class="minor">Progress stays in this browser.</p><button class="btn" data-rp="kit">Both worlds &amp; game scores →</button>';paintIcons()
}
// Incident reader.
const fixes=[
 ['FraudLens AI','The install that ate 1 GB','Deployment kept timing out while Elastic Beanstalk downloaded a 305 MB XGBoost package. Installing it used up the memory on my t3.micro.','I added 2 GB of swap and moved the XGBoost install out of the timed dependency phase into a later deploy step.','Swap got the install through. It also made me separate build-time memory requirements from the memory a running service needs.',1],
 ['NourishNet','A forecast I couldn’t trust','Our surplus model scored about 0.10 for R² on a time-based test. A route based on that forecast could promise food that never arrived.','We kept the forecast as a planning signal and used quantities declared by donors to allocate food.','The weak score is still in the results. I want an operator to see where a prediction stops being useful.',0],
 ['FraudLens AI','A refresh turned into a 404','Opening the patients page inside React worked. Refreshing the same URL made S3 look for a file named /patients.','I configured the S3 website to serve index.html as its error document so React could resolve the path.','The page could render again, though the HTTP status could still be 404. I’d use a rewrite at the CDN for a production setup.',1],
 ['NourishNet','One late drop is still late','Counting individual deliveries hid an important failure. A plan could score well even if one NGO received food too close to expiry.','We added a plan-level check. Every drop has to clear the 60-minute safety margin for the scenario to pass.','All nine simulated plans passed that check. A field trial would still need to account for real pickup delays.',0]
];
const faults=$('.faults');
faults.innerHTML=fixes.map(([proj,name])=>'<button aria-controls="repair"><small class="mono">'+proj+'</small>'+name+'</button>').join('');
function fix(i){
 const [proj,name,a,b,c,project]=fixes[i];
 $$('.faults button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 $('#repair').innerHTML='<div class="mono">'+proj+' / Engineering log</div><h3>'+name+'</h3>'+[a,b,c].map((p,k)=>'<h4>'+['What went wrong','What changed','What I learned'][k]+'</h4><p>'+p+'</p>').join('')+'<button class="lineBtn">Read the '+proj+' case study</button>';
 $('#repair button').onclick=()=>showCase(project)
}
$$('.faults button').forEach((el,i)=>el.onclick=()=>fix(i));fix(0);
// Six timed scenes. Text stays available with motion paused.
const reel=$('#tour'),film=[
 ['Chennai, India · Class of 2027','Hi, I’m Rajat.','I study computer science at SRM, specialising in cloud computing.','/avatar.webp','About'],
 ['NourishNet · Food rescue','1,867.9 kg routed.','In nine simulations, every drop cleared the 60-minute safety margin.','/machine/disk0.webp','NourishNet'],
 ['FraudLens AI · Cloud','I deployed the API.','I connected FastAPI to API Gateway and Elastic Beanstalk. We tested 550 synthetic claims.','/machine/disk1.webp','FraudLens'],
 ['SmartKhet · Edge computing','The network goes down.','Local fog nodes still make irrigation decisions in about 4 ms.','/machine/disk2.webp','SmartKhet'],
 ['Research · IDCIoT 2026','500 homes. Four models.','I co-authored a paper comparing energy forecasts on 100,000 records.','chart','Research'],
 ['Software & cloud engineering','Let’s talk.','I’m graduating in 2027 and looking for roles across India.','/machine/byte.webp','Contact']
];
let ms=0,shot=-1,playing=false,previous=0,rafTour;
const chapter=$('#chapters'),stop=$('#stopShot');
chapter.innerHTML=film.map(s=>'<button aria-label="'+s[4]+' scene"><i></i></button>').join('');
function chart(){
 const values=[68,118,54,86,42,110,61,123,68,91,53,76,114,65,100,87,46,92,66,80];
 return '<div class="bars" aria-hidden="true">'+values.map((n,i)=>'<i style="--h:'+n/1.4+'%;--delay:'+i*.044+'s"></i>').join('')+'</div>'
}
function paintTour(){
 const i=Math.min(5,Math.floor(ms/5000));
 if(shot!==i){
  const [meta,title,txt,pic]=film[i];shot=i;
  $('#scenes').innerHTML='<div class="slide"><div class="sceneArt">'+(pic==='chart'?chart():'<img alt="" src="'+pic+'">')+'</div><div class="sceneText"><div class="eyebrow mono">'+meta+'</div><h2>'+title+'</h2><p>'+txt+'</p>'+(i===5?'<div class="row"><a href="mailto:'+P.email+'" class="btn primary">Email me</a>'+anchor('Résumé','/resume.pdf','btn')+'</div>':'')+'</div></div>';
 }
 [...chapter.children].forEach((c,j)=>c.style.setProperty('--p',Math.max(0,Math.min(100,ms/50-100*j))+'%'));
 $('#tourTime').textContent='0:'+String(Math.floor(ms/1000)).padStart(2,'0')+' / 0:30';
 $('#prevShot').disabled=i===0;$('#nextShot').textContent=i===5?'Finish':'Next';
 stop.textContent=ms>=30000?'Replay':playing?'Pause':'Play';reel.classList.toggle('still',!playing)
}
function frame(now){
 if(!playing||!reel.open)return;
 if(previous)ms=Math.min(30000,ms+now-previous);previous=now;
 if(ms>=30000)playing=false;paintTour();if(playing)rafTour=requestAnimationFrame(frame)
}
function position(n,play=playing){
 cancelAnimationFrame(rafTour);ms=Math.min(30000,Math.max(0,n));playing=play;previous=0;paintTour();
 if(play)rafTour=requestAnimationFrame(frame)
}
function tour(){show(reel);shot=-1;position(0,!quiet)}
reel.addEventListener('close',()=>{cancelAnimationFrame(rafTour);playing=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&reel.open)position(ms,false)});
[...chapter.children].forEach((el,j)=>el.onclick=()=>position(j*5000));
$('#nextShot').onclick=()=>{if(shot===5){reel.close();go('#contact')}else position((shot+1)*5000)};
$('#prevShot').onclick=()=>position((shot-1)*5000);
stop.onclick=()=>position(ms===30000?0:ms,!playing);
reel.addEventListener('keydown',e=>{if(e.key==='ArrowRight')$('#nextShot').click();if(e.key==='ArrowLeft')$('#prevShot').click()});
})();
