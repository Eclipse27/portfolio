(()=>{
'use strict';
const ui=window.machineUI, rack=$('#rack'),lab=$('#lab'),demo=$('#demo');
const disks=[ps[1],ps[0],ps[4]],names=disks.map(p=>p.name),labels=['Route food','Audit a claim','Go offline'];
const blurbs=['In nine simulations, our food rescue planner routed 1,867.9 kg to NGOs without a late drop.','I deployed an insurance audit system to AWS. The team tested it on 550 synthetic claims.','A local fog node can run irrigation while the farm is offline and sync decisions later.'];
rack.innerHTML='<div class="sleeve"><div class="mono"><i data-icon="grid"></i> Interactive demos</div><p>Drag a disk into Byte or tap it to play.</p><div class="disks">'+
 disks.map((p,i)=>'<button data-disk="'+i+'" aria-label="Run '+p.name+' demo"><img class="diskArt" draggable="false" alt="" loading="lazy" src="/machine/disk'+i+'.webp"><span>'+p.name+'</span><small>'+labels[i]+'</small></button>').join('')+'</div></div>'+
 '<div id="drive"><img class="driveSkin" alt="" draggable="false" src="/machine/byte.webp"><div id="driveScreen"><span>INSERT DISK</span><i></i></div><div id="slot"></div></div>';
$('#features').innerHTML=disks.map((p,i)=>'<article class="abstract"><h3>'+p.name+'</h3><p>'+blurbs[i]+'</p>'+chips(p.stack.slice(0,4))+'<div class="row"><button data-demo="'+i+'">Run demo</button>'+(i===2?anchor('Source code',p.repo):'<button data-study="'+i+'">Case study</button>')+'</div></article>').join('');
const drive=$('#drive'),slot=$('#slot'),screen=$('#driveScreen'),buttons=$$('[data-disk]');paintIcons();
let holding=null,busy=false,ignoredUntil=0;
function onDrive(x,y){const r=drive.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
function ghost(i,x,y){
 const el=new Image();el.src='/machine/disk'+i+'.webp';el.className='traveller diskArt';el.style.left=x+'px';el.style.top=y+'px';document.body.append(el);return el
}
for(const [i,b] of buttons.entries()){
 b.addEventListener('pointerdown',e=>{
  if(e.button!==0||busy||holding)return;
  b.setPointerCapture(e.pointerId);holding={i,id:e.pointerId,x:e.clientX,y:e.clientY}
 });
 b.onpointermove=e=>{
  const h=holding;if(!h||h.id!==e.pointerId)return;
  if(!h.el&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>7){h.el=ghost(i,e.clientX,e.clientY);b.classList.add('lift');rack.classList.add('active')}
  if(!h.el)return;
  h.el.style.left=e.clientX+'px';h.el.style.top=e.clientY+'px';
  drive.classList.toggle('target',onDrive(e.clientX,e.clientY))
 };
 b.onpointercancel=b.onlostpointercapture=b.onpointerup=e=>{
  if(!holding||holding.id!==e.pointerId)return;
  const h=holding;holding=null;if(!h.el)return;
  b.classList.remove('lift');rack.classList.remove('active');drive.classList.remove('target');ignoredUntil=performance.now()+400;
  if(e.type==='pointerup'&&onDrive(e.clientX,e.clientY))insert(i,h.el);
  else h.el.remove()
 };
 b.onclick=e=>{if(!busy&&(!e.detail||performance.now()>ignoredUntil))insert(i)}
}
async function insert(i,img){
 if(busy){img?.remove();return}
 const rect=buttons[i].querySelector('img').getBoundingClientRect(),end=slot.getBoundingClientRect();
 busy=true;ui.clack(true);
 if(!quiet&&end.top>0&&end.bottom<innerHeight){
  const sprite=img||ghost(i,rect.left+rect.width/2,rect.top+rect.height/2);
  const dx=end.left+end.width/2-parseFloat(sprite.style.left),dy=end.top-parseFloat(sprite.style.top);
  try{await sprite.animate([
   {transform:'translate(-50%,-50%) scale(1)'},
   {transform:'translate(-50%,-50%) translate('+dx+'px,'+(dy+15)+'px) rotateX(52deg) scale(.57)',offset:.68},
   {transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) rotateX(87deg) scale(.37)',opacity:0}
  ],{duration:img?340:530,easing:'ease-in-out'}).finished}catch{}
  sprite.remove();
  screen.firstChild.textContent='LOADING…';drive.classList.add('loadingDisk');
  await new Promise(r=>setTimeout(r,375));drive.classList.remove('loadingDisk');screen.firstChild.textContent='INSERT DISK'
 }else img?.remove();
 busy=false;if(!$('dialog[open]'))load(i);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-demo]'),b=e.target.closest('[data-study]');
 if(a)load(Number(a.dataset.demo));if(b)showCase(Number(b.dataset.study))
});
let timer=0;
function load(i){
 clearTimeout(timer);ui.view([1,0,4][i]);ui.clack(true);$('#labName').textContent=names[i]+' / Interactive demo';
 demo.innerHTML='<div class="boot"><img class="diskArt" alt="" src="/machine/disk'+i+'.webp"><div><b>RP–27</b><br>Booting '+names[i]+'<i></i></div></div>';
 ui.show(lab);lab.dataset.boot='yes';
 timer=setTimeout(()=>{
 if(!lab.open)return;
 lab.dataset.boot='no';
 demo.innerHTML='<div id="sim"></div><div class="labEnd"><span>Illustrative simulation · Sample data</span><div class="row">'+(i===2?anchor('Source code',disks[i].repo):'<button data-study="'+i+'">Case study</button>')+'<button id="redo">Reset demo</button></div></div>';
 const run=()=>{const sim=$('#sim');[food,claims,farm][i](sim);demo.scrollTop=0};$('#redo').onclick=run;run();lab.scrollTop=0;
 },quiet?0:650)
}
lab.addEventListener('close',()=>{if(!lab.open){clearTimeout(timer);demo.replaceChildren()}});
ui.demo=load;
const txt=(label,text)=>'<div class="eyebrow mono">'+label+'</div><h3>'+text+'</h3>';
function food(sim){
 sim.innerHTML='<div class="labInfo">'+txt('NourishNet','Plan a food rescue.')+'<p>Two shelters need 40 kg and 60 kg. Split the donation, then choose who gets the first delivery.</p>'+
 '<label class="slideLabel" for="supply">Donation <output id="kg"></output></label><input id="supply" type="range" min="20" max="100" value="65" step="5">'+
 '<label class="slideLabel" for="split">Harbour <output id="splitLabel"></output></label><input id="split" type="range" min="5" max="40" step="1" value="26">'+
 '<div class="row choices"><button id="fair">Split by need</button><button id="swap">Reverse route</button></div><p id="assessment" aria-live="polite"></p><button class="btn primary" id="dispatch">Dispatch van</button></div>'+
 '<div class="visual routeMap"><svg aria-label="Route from the kitchen to Harbour and Park" viewBox="0 0 380 318"><defs><pattern id="blocks" width="50" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect x="4" y="3" width="42" height="30" rx="4" fill="#ffffff08" stroke="#ffffff0e"/></pattern></defs><rect width="380" height="318" fill="url(#blocks)"/><path d="M0 275Q140 256 153 177T380 105" fill="none" stroke="#ffc9990d" stroke-width="29"/><path id="route" stroke="currentColor" fill="none" stroke-width="4" stroke-linejoin="round" stroke-dasharray="7 4"/><g fill="var(--fg)" text-anchor="middle" font-family="Mono" font-size="15"><circle cx="62" cy="175" r="8"/><text x="62" y="158">Kitchen</text><circle cx="223" cy="64" r="8"/><text x="223" y="40" id="hqty"/><circle cx="304" cy="242" r="8"/><text x="280" y="274" id="pqty"/></g><g id="van"><circle r="13" fill="currentColor"/><path d="M-7 -5H2V3H-7ZM3 -3H6L9 0V3H3Z" fill="#221309"/><circle cx="-4" cy="5" r="2"/><circle cx="5" cy="5" r="2"/></g></svg><div id="order" class="mono"></div><p>Harbour has a 30-minute limit. Park has 55 minutes.</p></div>';
 let reverse=false,anim=0;
 const qty=$('#supply'),share=$('#split'),route=$('#route'),van=$('#van'),send=$('#dispatch');
 function draw(){
  cancelAnimationFrame(anim);
  const v=Number(qty.value);share.min=Math.max(1,v-60);share.max=Math.min(40,v-1);
  const h=Number(share.value),p=v-h,diff=Math.abs(h/40-p/60);
  share.disabled=share.min===share.max;
  $('#kg').textContent=v+' kg';$('#splitLabel').textContent=h+' kg · Park '+p+' kg';
  $('#hqty').textContent='Harbour '+h+' kg';$('#pqty').textContent='Park '+p+' kg';
  route.setAttribute('d',reverse?'M62 175L127 160L145 239L222 222L226 258L304 242L280 135L239 144L223 64':'M62 175L127 160L111 89L223 64L239 144L280 135L304 242');
  van.setAttribute('transform','translate(62 175)');
  $('#order').textContent=reverse?'Park 22 min · Harbour 42 min':'Harbour 15 min · Park 35 min';
  $('#assessment').textContent=reverse?'Harbour would be 12 minutes late. Reverse the route.':(diff<.03?'Balanced split. ':'')+'Needs met — Harbour '+Math.round(h/40*100)+'%, Park '+Math.round(p/60*100)+'%.';
  send.disabled=reverse;send.textContent='Dispatch van'
 }
 function balance(){share.min=1;share.max=40;share.value=Math.round(qty.value*.4);draw()}
 qty.oninput=balance;share.oninput=draw;$('#fair').onclick=balance;$('#swap').onclick=()=>{reverse=!reverse;draw()};
 send.onclick=()=>{
  const start=performance.now();send.disabled=true;send.textContent='En route…';
  const viewport=demo.getBoundingClientRect(),map=$('.routeMap').getBoundingClientRect();
  if(map.bottom>viewport.bottom)demo.scrollBy({top:map.bottom-viewport.bottom+12,behavior:quiet?'instant':'smooth'});
  function frame(t){
   if(!van.isConnected||!lab.open)return;
   const f=quiet?1:Math.min(1,(t-start)/3000),pt=route.getPointAtLength(f*route.getTotalLength());
   van.setAttribute('transform','translate('+pt.x+' '+pt.y+')');
   if(f<1)anim=requestAnimationFrame(frame);else{send.disabled=false;send.textContent='Replay trip';$('#assessment').textContent='Delivered '+qty.value+' kg. Both shelters received food on time.';fx(680,.18,.05,980)}
  }anim=requestAnimationFrame(frame)
 };draw()
}
function claims(sim){
 const examples=[
 ['CL-184','16 Apr','18 Apr','18 Apr','RX-674','RX-674',3200,3200,'The same invoice number appears in a previous claim. Ask for the original record before paying twice.'],
 ['CL-302','03 Jun','06 Jun','05 Jun','JH-305','JH-300',4800,4800,'The dates fall within coverage, the amounts match and the invoice ID is new. These checks pass.'],
 ['CL-427','17 Aug','18 Aug','18 Aug','BT-092','BT-072',8100,6100,'The requested amount exceeds the invoice by ₹2,000. A reviewer should reconcile the difference.']
 ];
 let n=0,points=0;
 function draw(){
  const [id,a,b,date,inv,old,want,actual,reason]=examples[n];
  sim.innerHTML='<div class="labInfo">'+txt('FraudLens AI','Would you flag it?')+'<p>Check the coverage dates, amount and invoice number against the previous claim. A flag means a person needs to look closer.</p><p class="mono smallLabel">Case '+(n+1)+' of 3 · '+points+' correct</p><div class="row choices"><button id="approve">Pass checks</button><button id="flag">Flag for review</button></div><p id="reason" aria-live="polite"></p><button class="btn primary" id="nextClaim" hidden></button></div>'+
  '<div class="paper"><div class="mono">SAMPLE CLAIM &nbsp; / &nbsp; '+id+'</div><h4>Claim summary</h4>'+[['Coverage',a+' – '+b],['Service date',date],['Invoice ID',inv],['Previous invoice',old],['Billed','₹'+actual.toLocaleString('en-IN')],['Requested','₹'+want.toLocaleString('en-IN')]].map(([l,v])=>'<div><span>'+l+'</span><b>'+v+'</b></div>').join('')+'<div class="barcode"></div></div>';
  function decide(flag){
   const right=flag===(inv===old||want>actual);if(right)points++;
   $('#approve').disabled=$('#flag').disabled=true;$('#reason').textContent=(right?'Correct. ':'Take another look. ')+reason;
   $('.smallLabel').textContent='Case '+(n+1)+' of 3 · '+points+' correct';
   const next=$('#nextClaim');next.hidden=false;next.textContent=n===2?'Try again':'Next claim';next.focus({preventScroll:true});next.onclick=()=>{n=(n+1)%3;if(!n)points=0;draw()};fx(right?550:260,.08,.05,right?980:190)
  }
  $('#approve').onclick=()=>decide(false);$('#flag').onclick=()=>decide(true)
 }draw()
}
function farm(sim){
 sim.innerHTML='<div class="labInfo">'+txt('SmartKhet','Pull the plug.')+'<p>Disconnect the farm from the cloud. Move soil moisture below 35% and watch the local controller switch the pump on.</p><button class="btn primary" id="network"></button><label class="slideLabel" for="soil">Soil moisture <output id="level"></output></label><input type="range" min="10" max="80" value="52" id="soil"><p id="syncLog" aria-live="polite"></p></div>'+
 '<div class="visual farming"><div class="row"><span class="mono">Local node</span><span class="mono" id="cloudMode"></span></div><canvas width="300" height="195" role="img" aria-label="Pixel field with irrigation pump"></canvas><div id="pump" class="mono"></div><p id="events"></p></div>';
 const ctx=$('.farming canvas').getContext('2d'),soil=$('#soil'),net=$('#network');
 let online=true,count=0,uploaded=0;
 function draw(msg=''){
  const v=Number(soil.value),on=v<35;
  $('#cloudMode').textContent=online?'Cloud online':'Cloud offline';net.textContent=online?'Disconnect cloud':'Reconnect cloud';net.setAttribute('aria-pressed',!online);
  $('#level').textContent=v+'%';$('#pump').textContent=on?'PUMP ON · Irrigating':'PUMP OFF · Soil moist';
  $('#events').textContent=count+' queued · '+uploaded+' synced';
  $('#syncLog').textContent=msg||(online?'The controller sends readings to the cloud.':'Decisions stay local. Changed readings queue until you reconnect.');
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  box(0,0,300,195,'#4d211a');const grad=ctx.createLinearGradient(0,0,0,96);grad.addColorStop(0,'#572126');grad.addColorStop(1,'#f89b49');box(0,0,300,98,grad);
  for(let y=-22;y<=22;y++){const r=Math.floor(Math.sqrt(484-y*y));box(224-r,57+y,2*r,1,'#ffda87')}
  for(let x=0;x<300;x+=4){let h=Math.floor(4+Math.sin(x*.063)*4+Math.sin(x*.17)*2);box(x,94-h,4,h+8,'#632919')}
  box(0,100,300,95,'#301818');
  for(let row=0;row<3;row++){
   let y=116+row*30;box(0,y,300,8,'#753520');
   for(let x=70;x<300;x+=35){
    box(x-1,y-13,3,14,'#ffb457');box(x-7,y-11,6,5,'#ffcc78');box(x+2,y-14,7,5,'#ef6d36');box(x-4,y,12,2,'#452119');
    if(on)for(let i=0;i<3;i++)box(x+i*5-7,y-22+i%2*4,2,4,'#ffebb0')
   }
  }
  box(25,62,5,96,'#271612');box(13,83,30,26,'#dfbe86');box(18,88,20,13,'#1b1613');box(22,92,11,4,on?'#ff9c38':'#736553');
  box(22,58,11,7,online?'#ffdb8e':'#eb5937');box(43,97,245,3,'#e4b56b')
 }
 net.onclick=()=>{online=!online;let msg='';if(online){msg=count?count+(count===1?' queued reading synced.':' queued readings synced.')+' The pump stayed under local control.':'Cloud link restored. Nothing was queued.';uploaded+=count;count=0}draw(msg)};
 soil.oninput=()=>draw();soil.onchange=()=>{if(online)uploaded++;else count++;draw()};draw()
}
})();
