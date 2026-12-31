const corners=[[0.2602999210357666, 0.2493334412574768], [0.65488600730896, 0.2939722537994385], [0.6479779481887817, 0.6123110353946686], [0.27024969458580017, 0.5474600791931152]];
// Map a working 2D display to the four projected corners from Blender.
const crt=$('#crt'),screenCtx=crt.getContext('2d'),computer=$('.machine'),hero=$('.intro'),sky=$('#specks'),skyCtx=sky.getContext('2d');
let width,height,particles=[],visible=true,moveX=0,moveY=0,eyeX=0,eyeY=0,hover=false,frameTime=-1000,dirty=true;
function resize(){
 let size=computer.clientWidth;
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=corners.map(([x,y])=>[x*size,y*size]);
 const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3;
 const g=(c*e-b*f)/(a*e-b*d),h=(a*f-c*d)/(a*e-b*d);
 const M=[(x1-x0+g*x1)/600,(y1-y0+g*y1)/600,0,g/600,(x3-x0+h*x3)/450,(y3-y0+h*y3)/450,0,h/450,0,0,1,0,x0,y0,0,1];
 crt.style.transform='matrix3d('+M.join(',')+')';crt.style.width='600px';crt.style.height='450px';
 width=hero.clientWidth;height=hero.clientHeight;
 const ratio=Math.min(devicePixelRatio,2);sky.width=width*ratio;sky.height=height*ratio;skyCtx.setTransform(ratio,0,0,ratio,0,0);
 let seed=42;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 particles=Array.from({length:Math.round(width/14)},()=>({x:rand(),y:rand(),phase:rand()*6.28,r:rand()*1.7+.6}));dirty=true
}
new ResizeObserver(resize).observe(computer);new ResizeObserver(resize).observe(hero);addEventListener('resize',resize);resize();
new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true}).observe(hero);
hero.addEventListener('pointermove',e=>{
 if(quiet||e.pointerType==='touch')return;
 const b=computer.getBoundingClientRect();moveX=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width*.46)/(b.width*.5)));moveY=Math.max(-1,Math.min(1,(e.clientY-b.top-b.width*.43)/(b.width*.5)));
 $('.motion').style.cssText='--rx:'+moveX*5+'deg;--ry:'+(-moveY*4)+'deg';
});
hero.addEventListener('pointerleave',()=>{moveX=moveY=0;$('.motion').style.cssText=''});
computer.onpointerenter=e=>{if(e.pointerType!=='touch')hover=true};computer.onpointerleave=()=>hover=false;
function sprite(ctx,map,x,y,k,color){
 ctx.fillStyle=color;
 for(let i=0;i<map.length;i++)for(let j=0;j<map[i].length;j++)if(map[i][j]==='1')ctx.fillRect(Math.round(x+j*k),Math.round(y+i*k),k,k)
}
const spark=['00100','00100','11111','00100','00100'],heart=['0110110','1111111','1111111','0111110','0011100','0001000'];
function face(t){
 const ctx=screenCtx;
 ctx.clearRect(0,0,600,450);ctx.save();ctx.beginPath();ctx.roundRect(10,10,580,430,70);ctx.clip();
 const light=ctx.createRadialGradient(300,215,10,300,220,355);light.addColorStop(0,'#ff810938');light.addColorStop(.9,'#fa500108');light.addColorStop(1,'#00000000');ctx.fillStyle=light;ctx.fillRect(0,0,600,450);
 eyeX+=((quiet?0:moveX)*30-eyeX)*.12;eyeY+=((quiet?0:moveY)*24-eyeY)*.12;
 const blink=!quiet&&((t+1.5)%4.35)<.145;
 ctx.translate(eyeX,eyeY+(quiet?0:Math.sin(t*2.3)*6));
 ctx.shadowBlur=32;ctx.shadowColor='#ff7904';ctx.fillStyle='#ffc95f';
 const amber=window.machineUI?.phosphor()||'#ffbc55';
 const mood=quiet?'':window.machineUI?.emotion(t);
 if(mood==='nap'){
  for(const x of [155,351])sprite(ctx,['1000001','1100011','0111110'],x,183,13,amber);
  sprite(ctx,['0110','1001','0110'],276,277,11,amber);
  sprite(ctx,['11111','00010','00100','01000','11111'],438,70+Math.sin(t*2)*11,12,amber)
 }else if(mood==='oops'){
  for(const x of [155,361])sprite(ctx,['11000011','01100110','00111100'],x,143,12,amber);
  sprite(ctx,['001111100','011000110','110000011'],218,277,18,amber)
 }else if(mood==='yay'){
  for(const x of [123,339])sprite(ctx,heart,x,115,19,amber);
  sprite(ctx,['1111111111','1111111111','0111111110','0011111100'],212,269,18,amber)
 }else if(mood==='static'){
  for(let j=0;j<19;j++){ctx.fillStyle=j%3?amber:'#fff3d9';ctx.fillRect(80+((j*117+t*1500)%350),95+j*15,(j*51)%131+8,5)}
 }else
 if(!quiet&&computer.dataset.look==='code'){
   sprite(ctx,['100000000','010000000','001000000','000100000','001000000','010000000','100011111'],175,140,28,amber);
 }else if(!quiet&&computer.dataset.look==='love'){
   sprite(ctx,heart,177,122,35,amber);
 }else{
 for(let x of [177,367]){
  if(hover&&!quiet)sprite(ctx,['0011100','0111110','1100011','1000001'],x-18,140,13,amber);
  else if(blink)ctx.fillRect(x-6,173,68,14);
  else{ctx.fillRect(x,129,56,93);ctx.fillRect(x+10,120,36,111)}
 }
 sprite(ctx,['110000000000011','110000000000011','011000000000110','001111111111100','000111111111000'],180,269,16,amber);
 ctx.shadowBlur=15;
 for(let x of [115,431])sprite(ctx,['010101','101010'],x,245,9,'#ff7a2c');
 }
 ctx.restore();
 ctx.save();ctx.beginPath();ctx.roundRect(9,12,580,421,65);ctx.clip();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#0005';for(let i=0;i<450;i+=6)ctx.fillRect(0,i,600,2);
 if(!quiet){ctx.globalCompositeOperation='source-over';ctx.fillStyle='#ffdf910c';ctx.fillRect(0,t*78%530-70,600,55)}
 ctx.restore()
}
function backdrop(t){
 const c=skyCtx,phone=width<801;c.clearRect(0,0,width,height);
 for(const p of particles){
 let x=width*(phone?p.x:.385+.615*p.x)+Math.sin(t*.34+p.phase)*9,y=(phone?height*.49:0)+(p.y*(phone?height*.46:height)-t*p.r*3%(phone?height*.46:height)+(phone?height*.46:height))%(phone?height*.46:height);
 c.fillStyle=p.phase>4?'#ffad4f':'#fff0d9';c.globalAlpha=.22+.18*Math.sin(t+p.phase);c.fillRect(x,y,p.r,p.r)
 }
 c.globalAlpha=1;window.machineUI?.rain(c,t,width,height,phone);
 const b=computer.getBoundingClientRect(),box=hero.getBoundingClientRect();
 [[.099,.31,3],[.94,.51,2],[.155,.17,1.7],[.04,.61,1.5],[.92,.72,2.6]].forEach(([x,y,k],i)=>{
 c.globalAlpha=.64+.23*Math.sin(t*1.7+i);sprite(c,spark,b.left-box.left+b.width*x,b.top-box.top+b.height*y+Math.cos(t+i)*7,Math.ceil(k*b.width/550),i%2?'#fff':'#ffab54')
 });c.globalAlpha=1;
}
function animate(ms){
 requestAnimationFrame(animate);
 if(!visible||document.hidden||(!dirty&&(quiet||document.documentElement.classList.contains("rp-lite")||ms-frameTime<32||$('dialog[open]'))))return;
 frameTime=ms;const t=quiet?0:ms/1000;face(t);backdrop(t);dirty=false;
}
requestAnimationFrame(animate);
// Packet Drop. Play with a pointer or keyboard.
const game=$('#game'),field=$('#playfield'),pen=field.getContext('2d'),overlay=$('#overlay'),start=$('#start'),pauseButton=$('#pause');
const bug=['0100010','0010100','0111110','1101011','1111111','1011101','0100010'];
let score=0,lives=3,high=Number(read('packet-best',0)),player,target,drops,phase='idle',last,elapsed,spawn,raf,left=false,right=false;
function updateScore(){$('#score').textContent='Score '+score;$('#lives').textContent='Lives '+lives;$('#best').textContent='Best '+high}
function openGame(){
 resetGame();phase='idle';showOverlay('Packet Drop','Catch gold. Dodge bugs. Pink diamonds pull gold your way.','Start game');drawGame();game.showModal();start.focus({preventScroll:true})
}
// The studio distinguishes single taps from the desktop shortcut.
function showOverlay(title,msg,action){overlay.hidden=false;overlay.querySelector('h2').textContent=title;overlay.querySelector('p').textContent=msg;start.textContent=action;pauseButton.disabled=true}
function launch(){if(phase==='running')return;if(phase!=='paused')resetGame();phase='running';overlay.hidden=true;pauseButton.disabled=false;last=performance.now();raf=requestAnimationFrame(step)}
function pause(){if(phase!=='running')return;phase='paused';left=right=false;cancelAnimationFrame(raf);showOverlay('Paused','Score '+score,'Resume');start.focus({preventScroll:true})}
function finish(){
 phase='over';high=Math.max(score,high);write('packet-best',high);updateScore();showOverlay(score>=10?'Bug Hunter!':'Game over','Score '+score+' · Best '+high,'Play again');start.focus({preventScroll:true});fx(200,.32,.13,45)
}
start.onclick=launch;pauseButton.onclick=pause;
game.onclose=()=>{cancelAnimationFrame(raf);phase='idle';hover=false;dirty=true};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('blur',pause);
function steer(e){if(phase!=='running')return;let r=field.getBoundingClientRect();target=(e.clientX-r.left)*640/r.width}
field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);steer(e)};
field.onpointermove=steer;
addEventListener('keydown',e=>{
 if(!game.open)return;
 if(['ArrowLeft','KeyA','ArrowRight','KeyD','Space','KeyP'].includes(e.code))e.preventDefault();
 if(e.code==='ArrowLeft'||e.code==='KeyA')left=true;
 if(e.code==='ArrowRight'||e.code==='KeyD')right=true;
 if(!e.repeat&&(e.code==='Space'||e.code==='KeyP')){ if(phase==='running')pause();else launch() }
});
addEventListener('keyup',e=>{if(e.code==='ArrowLeft'||e.code==='KeyA')left=false;if(e.code==='ArrowRight'||e.code==='KeyD')right=false});
let streak, shield, chargedUntil, dropNumber, sparks, alertText, alertUntil, lane;
function waveNumber() { return 1+Math.floor(score/10) }
function resetGame(){
 score=0;lives=3;player=target=lane=320;left=right=false;drops=[];elapsed=0;spawn=.3;
 streak=dropNumber=chargedUntil=alertUntil=0;shield=false;sparks=[];updateScore()
}
function flashPacket(x,color,label){
 alertText=label;alertUntil=elapsed+.77;
 if(!quiet)for(let i=0;i<14;i++)sparks.push({x,y:365,v:(Math.random()-.5)*330,u:-80-Math.random()*180,color,time:.4});
}
function nextPacket(){
 const wave=waveNumber();
 dropNumber++;
 const magnet=dropNumber%7===5;
 const bad=!magnet&&dropNumber>3&&Math.random()<Math.min(.39,.19+.04*wave);
 const speed=163+Math.min(160,elapsed*2.6+13*(wave-1));
 const reach=Math.min(255,spawnInterval() * 390);
 lane=dropNumber===1?320:Math.max(42,Math.min(598,lane+(Math.random()*2-1)*reach));
 drops.push({x:lane,base:lane,y:-20,bad,magnet,speed,weave:bad&&wave>1?Math.min(90,wave*24):0});
 spawn=spawnInterval()
}
function spawnInterval(){return Math.max(.48,.91-elapsed*.006-(waveNumber()-1)*.05)}
function step(ms){
 if(phase!=='running')return;
 let dt=Math.min((ms-last)*.001,.06);last=ms;elapsed+=dt;spawn-=dt;
 if(left||right)target=player+(+right-left)*530*dt;
 player=Math.max(42,Math.min(598,player+Math.max(-750*dt,Math.min(750*dt,target-player))));
 if(spawn<=0)nextPacket();
 for(let s of sparks){s.x+=s.v*dt;s.y+=s.u*dt;s.u+=660*dt;s.time-=dt}
 sparks=sparks.filter(s=>s.time>0);
 for(let item of drops){
   item.y+=dt*item.speed;
   if(item.weave)item.x=Math.max(24,Math.min(616,item.base+item.weave*Math.sin(item.y*.024)));
   if(!item.bad&&!item.magnet&&elapsed<chargedUntil&&item.y>155)
     item.x+=(player-item.x)*(1-Math.exp(-dt*10));
   const hit=item.y>=350&&item.y<391&&Math.abs(player-item.x)<54;
   if(!hit&&item.y<=411)continue;
   item.gone=true;
   if(item.magnet){
     if(hit){chargedUntil=elapsed+5;flashPacket(player,'#ff82b3','MAGNET +5s');fx(280,.25,.08,1320)}
   }else if(hit&&!item.bad){
     score++;streak++;
     if(score===10)window.machineUI?.unlock('bug');
     let message='+1';
     if(streak%4===0&&!shield){shield=true;message='SHIELD UP'}
     if(score%10===0)message='WAVE '+waveNumber();
     flashPacket(player,'#ffba51',message);
     fx(440+streak%4*65,message==='+1'?.08:.23,.08,score%10?1050:1730);
   }else if(hit||!item.bad){
     streak=0;
     if(shield){shield=false;flashPacket(player,'#fff1bd','BLOCKED');fx(480,.14,.08,210)}
     else{lives--;flashPacket(player,'#ff6454','−1 LIFE');fx(145,.15,.14,55)}
   }
   updateScore();if(!lives){finish();return}
 }
 drops=drops.filter(o=>!o.gone);drawGame();raf=requestAnimationFrame(step)
}
function drawGame(){
 const c=pen;c.clearRect(0,0,640,420);c.save();c.fillStyle='#f3aa4838';
 for(let i=16;i<640;i+=30)for(let j=(quiet?10:elapsed*45%30);j<420;j+=30)c.fillRect(i,j,2,2);
 c.beginPath();c.rect(0,46,640,374);c.clip();
 for(let o of drops){
   if(o.bad)sprite(c,bug,o.x-17,o.y-17,5,'#ff453c');
   else if(o.magnet){
     c.save();c.translate(o.x,o.y);c.rotate(Math.PI/4);c.fillStyle='#ff82b3';c.fillRect(-15,-15,30,30);
     c.rotate(-Math.PI/4);sprite(c,['10001','11011','10101','10001','10001'], -8,-7,3,'#270919');c.restore()
   }else{
     c.fillStyle='#ffc65a26';c.fillRect(o.x-13,o.y-42,26,36);
     c.fillStyle='#ffc65a';c.fillRect(o.x-13,o.y-13,26,26);c.fillStyle='#744310';c.fillRect(o.x-6,o.y-6,12,12)
   }
 }
 for(const s of sparks){c.fillStyle=s.color;c.fillRect(s.x,s.y,5,5)}
 if(shield){c.lineWidth=4;c.strokeStyle='#fff1bd';c.beginPath();c.arc(player,380,54,Math.PI,2*Math.PI);c.stroke()}
 sprite(c,['10000000001','11111111111','10110101101','01111111110'],player-44,366,8,elapsed<chargedUntil?'#ff82b3':'#ffab54');
 c.restore();c.save();c.font='bold 21px monospace';c.fillStyle='#ffd597';
 c.fillText('WAVE '+waveNumber(),20,32);c.textAlign='center';
 c.fillText(shield?'SHIELD ON':'SHIELD '+streak%4+'/4',320,32);
 if(elapsed<alertUntil){c.fillStyle='#ffeedb';c.fillText(alertText,Math.max(90,Math.min(550,player)),302+22*(alertUntil-elapsed))}
 c.textAlign='right';c.fillStyle=elapsed<chargedUntil?'#ff82b3':'#ffd597';
 c.fillText(elapsed<chargedUntil?'MAGNET '+Math.ceil(chargedUntil-elapsed)+'s':'STREAK '+streak,620,32);c.restore();
}
// Byte comes back to greet the visitor at the bottom of the page.
const companion=$('#companion'),buddy=companion.querySelector('canvas').getContext('2d');
companion.onclick=openGame;
let walking=false,foot=0;
const visitor=()=>{if(!walking||document.hidden||document.getElementById("other-world"))return;buddy.clearRect(0,0,34,34);
 const nod=quiet?0:Math.floor(foot/2)%2;
 const joy=companion.matches(':hover,:focus-visible')&&!quiet;
 buddy.fillStyle='#fff0dc';buddy.fillRect(6,11+nod,22,15);buddy.fillRect(8,10+nod,18,17);
 buddy.fillStyle='#27201b';buddy.fillRect(9,13+nod,16,10);
 sprite(buddy,['10001','00000','01110'],12,15+nod,2,'#ffb65e');
 if(joy)sprite(buddy,heart,14,1,1,'#ffb65e');
 buddy.fillStyle='#fff0dc';buddy.fillRect(3,20+nod,2,5);buddy.fillRect(29,joy?13:20+nod,2,5);
 buddy.fillRect(9,27,5,quiet||foot%2?6:3);buddy.fillRect(20,27,5,quiet||!(foot%2)?6:3);foot++;
};
new IntersectionObserver(es=>{walking=es[0].isIntersecting;visitor()}).observe(companion);
setInterval(visitor,180);
