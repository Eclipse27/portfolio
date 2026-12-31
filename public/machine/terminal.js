// Byte is a portfolio command interpreter. It never executes visitor-supplied code.
(()=>{
const win=$('#terminal'),line=$('#line'),log=$('#output'),viewport=$('.scrollback');
const keys=['help','experience','coffee','why-hire-rajat','architecture nourishnet','architecture fraudlens','architecture energy','simulate interview','unlock secrets','motherboard','void','bios','mountain','about','projects','role','role cloud','role backend','role ml','role frontend','skills','contact','resume','journey','research','github','linkedin','name','pass','play','whoami','ls','history','clear','reset','exit','sudo hire rajat','os','tour','badges','studio','demo','fixes'];
const briefs={
 cloud:['Cloud & DevOps','AWS deployment, observability and recovery when services go offline.',[
 [0,'Deployed a React site to S3 and a FastAPI service behind API Gateway and Elastic Beanstalk. Resolved memory pressure on the instance during XGBoost installation.'],
 [7,'Built with a team to monitor service latency and downtime. Uses Docker, Terraform and scheduled HTTP checks.'],
 [4,'Keeps irrigation decisions local when the cloud is unreachable, then syncs on reconnect.']]],
 backend:['Backend engineering','APIs, databases and workflows that fail safely.',[
 [1,'FastAPI and PostgreSQL coordinate food allocation, time-limited routing and QR hand-offs. The planner checks capacity and pickup order before dispatch.'],
 [6,'Full-text ranking and indexed filters on JSON attributes in MySQL 8.'],
 [0,'A service layer connects 11 DynamoDB tables and supports local JSON for offline development.']]],
 ml:['Machine learning','Forecasting, model comparison and measuring the limits of predictions.',[
 [3,'Co-authored a study benchmarking four models on 100,000 records from 500 homes. The best result reported a mean absolute error of 0.43 kWh.'],
 [2,'Gradient Boosting predicted surplus from synthetic data. A separate allocation step reduced the Gini coefficient from 0.725 to 0.600.'],
 [1,'A weak surplus forecast led us to use donor-declared quantities for planning. The model’s R² was only 0.097.']]],
 frontend:['Frontend & full stack','Web interfaces connected to live data and APIs.',[
 [5,'React, Leaflet and Socket.io for live positions and delay alerts on an interactive map.'],
 [1,'One Next.js application supports four roles, from dispatchers to drivers. Playwright tests cover key workflows.'],
 [7,'A React dashboard makes service latency and downtime visible to the team.']]]
};
const cmds=(arr)=>'<div class="termActions">'+arr.map(v=>{let [k,l]=Array.isArray(v)?v:[v,v];return '<button data-run="'+safe(k)+'">'+safe(l)+'</button>'}).join('')+'</div>';
const roles=()=>cmds([['role cloud','Cloud'],['role backend','Backend'],['role ml','ML'],['role frontend','Frontend']]);
const identity=()=>visitorName||'guest';
let visitorName='',history=[],index=0,draft='',lastRole='';
function alias(){return identity().toLowerCase().split(/\s/)[0]}
try{visitorName=sessionStorage.getItem('rp-guest')||''}catch{}
personalize();
function personalize(){
 try{sessionStorage.setItem('rp-guest',visitorName)}catch{}
 $('#alias').textContent=alias();
 $('#greeting').textContent=visitorName?'Welcome, '+visitorName+'!':'Hi, I’m Byte.';
}
function wipe(reset=false){
 log.replaceChildren();$('#startHere').hidden=false;$('#welcome').hidden=false;line.value='';viewport.scrollTop=0;
 if(reset){visitorName='';lastRole='';draft='';history=[];index=0;personalize()}
}
function liveFocus(){if(!matchMedia('(pointer:coarse)').matches)line.focus({preventScroll:true})}
function fitKeyboard(){
 const v=window.visualViewport;
 if(!v||!win.open)return;
 const raised=v.scale===1&&window.innerHeight-v.height>120;
 win.classList.toggle('keyboardUp',raised);
 if(raised){win.style.setProperty('--visibleH',v.height+'px');win.style.setProperty('--screenTop',v.offsetTop+'px')}
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
function open(command){
 if(!win.open)win.showModal();window.machineUI?.unlock('hello');fitKeyboard();
 if(command)run(command);
 liveFocus();fx(390,.085,.055,920)
}
window.openTerminal=open;
$('#terminalKey').onclick=()=>open();
$('#byRole').onclick=()=>open('role');
$('#makePass').onclick=()=>open('pass');
$('#wipe').onclick=()=>{wipe();liveFocus()};
$('#expand').onclick=e=>{
 const expanded=win.classList.toggle('large');e.currentTarget.setAttribute('aria-pressed',expanded);
 e.currentTarget.setAttribute('aria-label',expanded?'Restore terminal':'Expand terminal');liveFocus()
};
for(let [el,look] of [[$('#terminalKey'),'code'],[$('.networks a[aria-label="GitHub"]'),'code'],[$('.networks a[aria-label="Email Rajat"]'),'love'],[$('nav a[href="#contact"]'),'love']]){
 for(let type of ['pointerenter','focus'])el.addEventListener(type,()=>computer.dataset.look=look);
 for(let type of ['pointerleave','blur'])el.addEventListener(type,()=>computer.dataset.look='');
}
win.addEventListener('close',()=>{computer.dataset.look='';dirty=true});
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.repeat&&['t','T'].includes(e.key)&&!$('dialog[open]')&&!e.target.closest('input,textarea,[contenteditable]')){
 e.preventDefault();open()
 }
});
function project(id,why){
 const p=ps[id];return '<div class="entry"><button data-open="'+id+'">'+safe(p.name)+'</button><p>'+safe(why||p.highlight||p.summary)+'</p></div>'
}
const printSkills=()=>ss.map(s=>'<div class="entry"><b>'+safe(s.group)+'</b><p>'+safe(s.items.join(' · '))+'</p></div>').join('');
const contact=()=>'<p>Rajat is open to software and cloud roles across India.</p><div class="termActions">'+
 '<a href="mailto:'+P.email+'">Email Rajat</a>'+anchor('LinkedIn',P.linkedin)+anchor('GitHub',P.github)+'</div><p>'+P.email+'</p>';
function docs(){
 return '<h3>Command guide</h3><div class="commandTable">'+[
 ['why-hire-rajat','See the hiring overview'],['simulate interview','Ask about engineering decisions'],['architecture nourishnet','Explore a system map'],['motherboard','Inspect the hardware'],['unlock secrets','Find the shared visitor log'],
 ['mountain','Switch to Mountain Mode'],['os','Enter RajatOS'],['demo','Load a project disk'],['tour','Watch the 30-second tour'],['badges','View achievements'],['studio','Change the lighting and sound'],['fixes','Read engineering notes'],['about','Meet Rajat'],['role','Browse by job role'],['projects','Explore all eight projects'],['skills','See the technical stack'],['research','Read about the IDCIoT paper'],['resume','Open or save the PDF'],['contact','Email and social links'],['pass','Make a pixel pass'],['play','Launch Packet Drop'],['clear','Clear the screen'],['reset','Forget your name and history'],['exit','Close the terminal']
 ].map(([c,m])=>'<button data-run="'+c+'">'+c+'</button><span>'+m+'</span>').join('')+'</div><p class="termNote">Try “What failed during deployment?”, “role cloud” or “name Maya”. Use T from the homepage to open this window.</p>'
}
function block(cmd){
 const b=document.createElement('section');b.className='termBlock';
 b.innerHTML='<div class="cmdRow"><span class="commandPrompt">'+safe(alias())+'@rp:~$</span><span>'+safe(cmd)+'</span></div><div class="answer"></div>';
 log.append(b);while(log.childElementCount>35)log.firstElementChild.remove();return b.lastElementChild
}
function scrollAnswer(box){
 let el=box.parentElement;
 requestAnimationFrame(()=>{if(!el.isConnected)return;const top=el.offsetTop;
 viewport.scrollTop=Math.max(0,Math.min(top-3,viewport.scrollHeight-viewport.clientHeight))})
}
function run(input){
 const text=input.trim().replace(/\s+/g,' ').slice(0,100);if(!text){line.focus();return}
 const c=text.toLowerCase().replace(/[?!]+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 line.value='';draft='';history.push(text);if(history.length>60)history.shift();index=history.length;
 fx(580,.052,.06,380);
 const explore=({__proto__:null,'why-hire-rajat':'brief','why hire rajat':'brief','simulate interview':'interview','interview':'interview','unlock secrets':'kit','secrets':'kit','motherboard':'board','bios':'bios','void':'void','architecture':'map','architecture nourishnet':'show-0','architecture fraudlens':'show-1','architecture fraudlens ai':'show-1','architecture energy':'show-2'})[c];
 const response= /^(what|why |how|who |did |tell me)/.test(c) ? (
 /fraudlens|aws|deploy/.test(c) ? (/fail|memory|install|issue/.test(c)?'answer-1':'answer-0'):
 /forecast|nourishnet|surplus|energy|feedify|fairness/.test(c) ? (/energy|time split/.test(c)?'answer-4':/feedify|fairness/.test(c)?'answer-3':'answer-2'):''):'';
 if(response){win.close();window.dispatchEvent(new CustomEvent('rp:open',{detail:response}));return}
 if(explore){win.close();window.dispatchEvent(new CustomEvent('rp:open',{detail:explore}));return}
 if(c==='exit'||c==='quit'){win.close();return}
 if(c==='mountain'){win.close();window.dispatchEvent(new Event('world:switch'));return}
 if(c==='clear'||c==='reset'||c==='home'){wipe(c==='reset');liveFocus();return}
 if(['os','rajatos','tour','badges','achievements','studio','fixes','demo','disks'].includes(c)){win.close();window.machineUI.route(c);return}
 if(c==='coffee'||c==='brew')window.machineUI.secret('brew');
 if(['coffee','brew','sudo hire','sudo hire rajat'].includes(c))window.machineUI.unlock('root');
 if(c==='play'||c==='game'||c==='arcade'){win.close();openGame();return}
 $('#startHere').hidden=true;$('#welcome').hidden=true;
 const box=block(text),who=visitorName?safe(visitorName)+', here are three projects to explore. ':'';
 const say=t=>box.innerHTML=t;
 const nameMatch=text.match(/^(?:name|my name is|call me)\s+(.+)$/i);
 const shorthand={__proto__:null,cloud:'cloud',aws:'cloud',devops:'cloud',backend:'backend',api:'backend',ml:'ml',ai:'ml',data:'ml','machine learning':'ml',frontend:'frontend','full stack':'frontend',fullstack:'frontend'};
 let role=shorthand[c.replace(/^(role|fit|hire)\s+/,'')]||'';
 if(!role&&!/^(projects?|skills|name)\b/.test(c)&&/\b(engineer|developer|roles?|hiring|jobs?|work)\b/.test(c)){
   role=/front.?end|full.?stack/.test(c)?'frontend':/backend|back.end|api/.test(c)?'backend':/cloud|devops|aws/.test(c)?'cloud':/\b(ml|ai|data|machine learning)\b/.test(c)?'ml':''
 }
 if(nameMatch||c==='pass'||c==='badge'||c==='name'||c==='pixel pass'){
   if(nameMatch){
    const name=[...nameMatch[1]].slice(0,24).join('');
    if(!/^[\p{L}\p{M}\p{N} ._’-]+$/u.test(name.replaceAll("'","’"))){say('<p>Use letters or numbers for your display name. Try <b>name Rajat</b>.</p>');scrollAnswer(box);return}
    visitorName=name;personalize()
   }
   pass(box);
 }else if(c==='help'||c==='commands'||text==='?')say(docs());
 else if(c==='whoami')say('<p>You’re '+(visitorName?safe(visitorName):'a guest')+' on Rajat’s RP–27. '+(lastRole?'You explored '+safe(briefs[lastRole][0])+'.':'')+'</p>'+cmds([['pass','Your pixel pass'],['about','Meet Rajat']]));
 else if(c==='hi'||c==='hello'||c==='hey'||c==='hello world')say('<p>Hello'+(visitorName?', '+safe(visitorName):'')+'! I’m Byte, Rajat’s portfolio guide. What would you like to explore?</p>'+cmds(['about','role','play','help']));
 else if(c==='ls'||c==='ls -la'||c==='dir'||c==='pwd')say('<p>~/rajat</p>'+cmds([['about','about.txt'],['projects','projects/'],['resume','resume.pdf'],['skills','skills.json'],['play','packet-drop']]));
 else if(c==='whois'||c==='rajat'||c==='cat about.txt'||c==='about'||c==='bio'||c==='neofetch'||/who is rajat|tell me about rajat/.test(c))say('<h3>Rajat Pandey</h3><p>Software &amp; Cloud Engineer · Chennai, India</p><p>Final-year B.Tech CSE student at SRM IST, specialising in Cloud Computing. Class of 2027. AWS Academy Graduate and co-author of a paper on smart-home energy forecasting.</p><p>Languages: English, Hindi and Tamil.</p>'+cmds(['projects','research','skills','resume']));
 else if(role){
   lastRole=role;const [title,desc,links]=briefs[role];
   say('<h3>'+safe(title)+'</h3><p>'+(who||safe(desc))+'</p>'+links.map(([id,w])=>project(id,w)).join('')+cmds([['resume','Résumé'],['contact','Get in touch'],['role','Change role']]));
 }
 else if(/^(roles?|fit|hire|recruiter|match|jobs)$/.test(c))say('<h3>What role are you hiring for?</h3><p>Choose a focus to see three relevant projects and what Rajat worked on.</p>'+roles());
 else if(/^(github|linkedin)$/.test(c))say('<div class="termActions">'+anchor(c==='github'?'GitHub · Eclipse27':'LinkedIn · Rajat Pandey',P[c])+'</div>');
 else if(/^(contact|email|mail|hire rajat|sudo hire rajat|sudo hire|connect)$/.test(c)||/get in touch/.test(c))say((c.startsWith('sudo')?'<p><b>Permission granted.</b> No root access needed.</p>':'')+contact());
 else if(/\b(resume|cv)\b/.test(c))say('<h3>Rajat Pandey · Résumé</h3><div class="termActions">'+anchor('Open PDF','/resume.pdf')+'<a href="/resume.pdf" download>Download PDF</a></div>');
 else if(c==='journey'||c==='education'||c==='experience'||c==='timeline')say(js.map(j=>'<div class="entry"><b>'+safe(j.period)+'</b><p>'+safe(j.title)+'</p></div>').join('')+cmds(['research','skills']));
 else if(c==='research'||c==='paper'||c==='publication'||c==='publications')say('<h3>Energy Consumption Forecasting in Smart Homes</h3><p>Co-authored and presented at IDCIoT 2026. The study compared Random Forest, XGBoost, SVR and LSTM on a time-aware split.</p>'+project(3,'100,000 records · 500 households · MAE 0.43 kWh')+'<div class="termActions">'+anchor('Research repository',ps[3].repo)+'</div>');
 else if(/^(skills|tech|stack|technologies|cat skills.json)$/.test(c)||/tech stack|what skills/.test(c))say(printSkills()+cmds(['role','projects']));
 else if(c==='history')say(history.slice(-12).map(x=>'<p>'+safe(x)+'</p>').join(''));
 else if(c==='date'||c==='time'||c==='location')say('<p>Chennai, India · '+clock.format(Date.now())+' IST</p>');
 else if(c==='coffee'||c==='brew'){
   say('<pre class="cup">   ( ( (\\n  ┌─────┐_\\n  │ RP  │ )\\n  └─────┘´\\n ─────────</pre>'.replaceAll('\\n','\n')+'<p>Freshly compiled. 0 bugs, 1 mug.</p>'+cmds(['play','pass']));
 }else{
  const key=c.replace(/^(?:cd |cat |open |show |ls |find |view |tell me about )/,'').replace(/^(?:all )?projects?(?:\/|\s+|$)/,'').replace(/\/$/,'');
  const normalize=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
  const matches=ps.map((p,i)=>({i,p})).filter(({p})=>!key||[p.name,...p.stack,p.summary].some(term=>normalize(key)&&normalize(term).includes(normalize(key))));
  if(matches.length===1)window.machineUI?.view(matches[0].i);
  if(matches.length)say('<h3>'+(matches.length===1?safe(matches[0].p.name):matches.length+' projects')+'</h3>'+matches.map(({p,i})=>matches.length===1?'<p>'+safe(p.summary)+'</p><p class="termNote">'+safe(p.stack.join(' · '))+'</p><div class="termActions"><button data-open="'+i+'">'+(i<2?'Read case study':'Open project')+'</button>'+anchor('Source code',p.repo)+'</div>':project(i,p.stack.slice(0,4).join(' · '))).join(''));
  else say('<p>That command isn’t in my portfolio guide. Try <b>help</b>, a project name or a tool like <b>Python</b>.</p>'+cmds(['help','role','projects']));
 }
 scrollAnswer(box);liveFocus()
}
function launchProject(i){
 window.machineUI?.view(i);if(i>=2&&$('#os').open)$('#os').close();
 if(i<2){showCase(1-i);return}
 win.close();filter(0);const el=$('#project-'+i);el.open=true;el.scrollIntoView({block:'center'});el.querySelector('summary').focus({preventScroll:true})
}
win.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-run]'),projectBtn=e.target.closest('[data-open]');
 if(cmd)run(cmd.dataset.run);else if(projectBtn)launchProject(Number(projectBtn.dataset.open))
});
$('#shell').onsubmit=e=>{e.preventDefault();run(line.value)};
line.addEventListener('keydown',e=>{
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
  e.preventDefault();if(index===history.length)draft=line.value;
  index=Math.max(0,Math.min(history.length,index+(e.key==='ArrowUp'?-1:1)));line.value=history[index]??draft;line.setSelectionRange(line.value.length,line.value.length)
 }
 if(e.key==='Tab'&&!e.shiftKey&&line.value.trim()){
  const possible=[...keys,...ps.map(x=>x.name)].filter(s=>s.toLowerCase().startsWith(line.value.toLowerCase()));
  if(possible.length&&line.value!==possible[0]){e.preventDefault();line.value=possible[0]}
 }
 if(e.ctrlKey&&e.key.toLowerCase()==='l'){e.preventDefault();wipe()}
});
const viewer=$('#viewer'),zoom=viewer.querySelector('img');
$('#content').addEventListener('click',e=>{
 const el=e.target.closest('.enlarge');if(!el)return;
 const src=el.querySelector('img');zoom.src=src.src;zoom.alt=src.alt;zoom.classList.remove('zoom');viewer.querySelector('p').textContent=src.alt;viewer.showModal()
});
zoom.onclick=()=>zoom.classList.toggle('zoom');

// Draw Byte and the visitor's own deterministic pixel character.
function bot(ctx,x,y,unit,variant,blink=false){
 const pal=[['#fff0cd','#ffad49','#cf5430'],['#ffc589','#fff1bd','#fa623d'],['#fff0db','#ff8769','#ef3b32'],['#ffe892','#ffb777','#e6731c']];
 const [body,accent,side]=pal[variant%4],ink='#241709';
 ctx.save();ctx.translate(x,y);ctx.scale(unit,unit);ctx.imageSmoothingEnabled=false;
 function rect(px,py,w,h,color){ctx.fillStyle=color;ctx.fillRect(px,py,w,h)}
 rect(5,16,3,3,side);rect(12,16,3,3,side);rect(4,18,4,2,body);rect(12,18,4,2,body);
 const top=(variant>>2)%4;
 if(top===0){rect(9,1,2,4,body);rect(8,0,4,2,accent)}
 if(top===1){rect(4,1,3,4,side);rect(13,1,3,4,side);rect(3,1,2,2,accent);rect(15,1,2,2,accent)}
 if(top===2){rect(6,1,8,4,accent);rect(4,3,14,2,body)}
 if(top===3){rect(7,2,6,2,side);rect(9,0,2,4,accent);rect(8,1,4,2,accent)}
 rect(1,8,18,5,side);rect(0,9,20,3,accent);rect(2,6,16,9,body);rect(4,4,12,13,body);
 rect(3,14,14,2,body);rect(3,5,14,1,body);rect(4,6,12,8,ink);
 rect(6,8,2,blink?1:3,accent);rect(12,8,2,blink?1:3,accent);
 if(variant%3===1){rect(8,11,4,1,accent);rect(9,12,2,1,accent)}
 else if(variant%3===2)rect(9,11,2,2,accent);
 else rect(8,12,4,1,accent);
 rect(6,15,4,1,side);rect(13,15,1,1,side);
 if(variant%5===2) {rect(4,8,12,2,side);rect(5,8,4,3,accent);rect(11,8,4,3,accent);rect(6,8,1,2,body);rect(12,8,1,2,body)}
 ctx.restore()
}
const mini=$('#miniByte').getContext('2d');
function blink(closed){mini.clearRect(0,0,144,144);bot(mini,12,12,6,0,closed)}
blink(false);setInterval(()=>{if(!win.open||quiet||document.hidden)return;blink(true);setTimeout(()=>blink(false),155)},3700);
function pass(box){
 const localName=visitorName||'Guest';let variant=0;
 for(let c of localName.toLowerCase())variant=(variant*31+c.codePointAt(0))%960;
 box.innerHTML='<h3>'+(visitorName?'Welcome, '+safe(visitorName)+'!':'Visitor pixel pass')+'</h3><p>'+(visitorName?'Use <b>reset</b> to clear your name and command history.':'Try <b>name Maya</b> with your name to make this pass yours.')+'</p><div class="passFrame"><img class="passPreview" alt="Pixel pass" width="1000" height="480"><div class="passButtons"><a class="save" download>Save PNG</a><button class="mix">Shuffle character</button><button class="rename">'+(visitorName?'Rename':'Set name')+'</button></div></div>';
 const card=document.createElement('canvas'),preview=box.querySelector('.passPreview'),save=box.querySelector('.save');
 card.width=1000;card.height=480;const g=card.getContext('2d');
 function renderCard(){
  const ink='#20140b',butter='#ffedcd',orange='#ffad51';
  g.fillStyle=orange;g.fillRect(0,0,1000,480);
  g.fillStyle=ink;g.fillRect(14,14,972,452);
  g.fillStyle='#302116';for(let y=39;y<460;y+=18)for(let x=38;x<975;x+=18)g.fillRect(x,y,3,3);
  g.fillStyle='#472812';g.fillRect(42,100,300,320);g.fillStyle='#322016';g.fillRect(52,110,280,300);
  bot(g,72,140,12,variant);
  g.fillStyle=orange;g.font='28px Mono, monospace';g.fillText('RP–27 / BYTE MACHINE',45,72);g.fillText('VISITOR PASS',720,72);
  g.fillStyle=butter;let fontSize=78;
  do{g.font='700 '+fontSize+'px Title, sans-serif';fontSize-=2}while(g.measureText(localName).width>553&&fontSize>27)
  g.fillText(localName,383,217,551);
  g.fillStyle=orange;g.font='30px Mono, monospace';g.fillText('Pixel guest · '+String(variant+1).padStart(3,'0'),385,278);
  g.fillStyle=butter;g.font='22px Mono, monospace';
  const scores=window.visitorStats?.();
  g.fillText('Packet '+(scores?.packet||0)+' / Ski '+(scores?.ski||0),385,375,276);
  g.fillText((scores?.total||0)+' discoveries',385,414,276);
  g.font='18px Mono, monospace';g.fillText('Rajat Pandey',385,329);
  for(let n=0;n<44;n++){g.fillRect(675+n*6,353,1+((n*13+variant)%5),64)}
  preview.alt='Pixel pass for '+localName;preview.src=card.toDataURL('image/png');
  save.href=preview.src;save.download='Byte-Pass-'+(variant+1)+'.png'
 }
 renderCard();
 box.querySelector('.mix').onclick=()=>{variant=(variant+37)%960;renderCard()};
 box.querySelector('.rename').onclick=()=>{line.value='name ';line.focus();line.setSelectionRange(5,5)};
}
})();
