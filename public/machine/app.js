const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const read=(k,f)=>{try{return localStorage.getItem(k)??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let quiet=read('motion',matchMedia('(prefers-reduced-motion:reduce)').matches?'off':'on')==='off';
function setMotion(){document.documentElement.classList.toggle('quiet',quiet);$('#reduce').textContent=quiet?'Enable motion':'Pause motion';$('.motion').style.cssText=''}
setMotion();
$('#reduce').onclick=()=>{quiet=!quiet;write('motion',quiet?'off':'on');setMotion();window.dispatchEvent(new Event('resize'))};
const icons={
cup:'M7 3h10v6c0 7-10 7-10 0ZM7 5H3v2q0 4 5 4M17 5h4v2q0 4-5 4M12 15v5M7 21h10',
settings:'M3 6h4M11 6h10M3 18h10M17 18h4M9 4a2 2 0 1 1 0 4a2 2 0 1 1 0-4M15 16a2 2 0 1 1 0 4a2 2 0 1 1 0-4M3 12h11M18 12h3M16 10a2 2 0 1 1 0 4a2 2 0 1 1 0-4',
power:'M12 2v10M6.5 5.5a9 9 0 1 0 11 0',

trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7M14 10v7',
expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 6v2m0 3v2m0 3v2',
file:'M5 2h9l5 5v15H5Z M14 2v6h5 M9 12h6M9 16h5',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
mail:'M2 5h20v14H2ZM2 6l10 8L22 6',linkedin:'M3 3h18v18H3ZM7 10v7M7 7h.1M11 17v-7m0 3c0-4 6-4 6 0v4',
github:'M9 22v-3c-4 1-4-2-6-3m12 6v-3.3c0-1-.2-1.6-.8-2.1 3.2-.4 6.2-1.4 6.2-7 0-1.5-.6-2.6-1.5-3.6.3-1.2.3-2.5-.2-3.6-1.5 0-3.3.9-4 1.5a13 13 0 0 0-5.5 0c-.9-.7-2.7-1.5-4-1.5-.5 1.2-.6 2.5-.2 3.6a5 5 0 0 0-1.5 3.6c0 5.5 3 6.6 6.3 7-.6.4-.8 1.1-.8 2.4',
globe:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20Z',
close:'M5 5l14 14M5 19L19 5',menu:'M3 7h18M3 16h18',search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6',
download:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',
command:'M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3Z',
cloud:'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 2 4 4 0 0 1-1 8Z',
chip:'M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',screen:'M2 4h20v13H2ZM12 17v4m-4 0h8',
star:'M12 2l3 7 7 .5-5.5 5L18 22l-6-4-6 4 1.5-7.5-5.5-5L9 9Z',
database:'M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6M4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
stack:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
book:'M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15'};
function paintIcons(){for(let el of $$('[data-icon]')){
 if(el.children.length) continue;
 const c=document.createElement('canvas');c.width=c.height=72;c.setAttribute('aria-hidden','true');el.append(c);
 const ctx=c.getContext('2d');ctx.scale(3,3);ctx.strokeStyle=getComputedStyle(el).color;ctx.lineWidth=1.83;ctx.lineJoin=ctx.lineCap='round';ctx.stroke(new Path2D(icons[el.dataset.icon]));
}}
function logo(){
 const g=$('.brand canvas').getContext('2d');
 ['1111100111110','1100110110011','1100110110011','1111100111110','1111000110000','1101100110000','1100110110000'].forEach((r,i)=>[...r].forEach((b,j)=>{g.fillStyle='#fff8ec';if(+b)g.fillRect(j*9,7+i*9,9,9)}));g.fillStyle='#ffab54';g.fillRect(106,61,48,9);
 const a=$('.doodle canvas').getContext('2d');a.strokeStyle='#ffab54';a.lineWidth=5;a.lineJoin=a.lineCap='round';a.stroke(new Path2D('M37 8C143 13 126 117 36 110 M62 83Q51 100 30 110Q41 122 66 128'));
}
logo();
let sound=read("rp-sound","1")!=="0" && read("rp27-effects","1")!=="0",audio;
window.startEffects=()=>{audio??=new AudioContext();audio.resume()};
function fx(freq=370,len=.045,vol=.037,end=160){
 if(!sound||!audio)return;
 try{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.00001,t+len);o.connect(g).connect(audio.destination);o.start();o.stop(t+len)}catch{}
}
document.addEventListener('click',e=>{if(e.target.closest('button:not(#sound),a,summary'))fx()});
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'});
function tick(){$('time').textContent=clock.format(Date.now())+' IST'}tick();setInterval(tick,15000);
const labels=['Cloud & ML','Optimization','Machine learning','Research','Edge computing','Real-time web','Databases','DevOps'];
const chips=a=>'<div class="tech">'+a.map(x=>'<span>'+safe(x)+'</span>').join('')+'</div>';
const icon=k=>'<i data-icon="'+k+'"></i>';
const anchor=(label,href,cls='')=>'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener">'+safe(label)+'</a>';
for(const p of ps)if(p.stack.includes('FastAPI')&&!p.stack.includes('Python'))p.stack.push('Python');
const tags=[[0,1,2,3,4,5,6,7],[0,1,4,7],[0,1,2,3],[0,1,2,4,5,6,7]];
$('.filters').innerHTML=['All','Cloud & edge','ML','Web'].map((name,i)=>'<button aria-pressed="'+(!i)+'">'+name+'</button>').join('');
$('#list').innerHTML=ps.map((p,i)=>'<details id="project-'+i+'"><summary>'+p.name+'<small>'+labels[i]+'</small></summary><div class="desc"><p>'+safe(p.summary)+'</p>'+chips(p.stack)+(p.highlight?'<b>'+safe(p.highlight)+'</b>':'')+'<div class="row">'+(i<2?'<button data-case="'+(1-i)+'">Read case study</button>':'')+anchor('GitHub',p.repo)+(p.live?anchor('Live app',p.live):'')+'</div></div></details>').join('');
$$('#list [data-case]').forEach(b=>b.onclick=()=>showCase(Number(b.dataset.case)));
function filter(i){$$('.filters button').forEach((e,j)=>e.setAttribute('aria-pressed',i===j));$$('#list details').forEach((e,j)=>{e.hidden=!tags[i].includes(j);if(e.hidden)e.open=false})}
$$('.filters button').forEach((b,i)=>b.onclick=()=>filter(i));
$('#skills').innerHTML=ss.map((s,i)=>'<article class="category"><h4>'+icon(['code','screen','cloud','chip','database','stack'][i])+safe(s.group)+'</h4><p>'+s.items.map(safe).join(' · ')+'</p></article>').join('');
js[6].title='B.Tech in Computer Science';js[6].period='2023 – 2027';js[6].text='I’m specialising in cloud computing at SRM IST, Kattankulathur. My current CGPA is 8.46/10.';
js[1].text='I handled the AWS deployment, API routing, monitoring and data storage for our insurance claim verification platform.';
js[3].title='Smart-home energy forecasting';js[3].period='Feb 2026';js[3].org='IDCIoT · Co-author';
$('#timeline').innerHTML=[0,1,4,2,3,5,6].map(i=>js[i]).map(j=>'<article class="event"><div class="mono">'+safe(j.period)+' · '+safe(j.org)+'</div><h3>'+safe(j.title)+'</h3><p>'+safe(j.text)+'</p></article>').join('');
$('#awards').innerHTML=[...as,'Cisco Networking Basics'].map(x=>'<div class="award">'+icon('star')+'<span>'+safe(x)+'</span></div>').join('');
paintIcons();
function menu(on){$('#menu').setAttribute('aria-expanded',on);$('nav').classList.toggle('open',on)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
const sections=$$('main>section[id]');
function current(){let active='';for(let e of sections)if(e.getBoundingClientRect().top<innerHeight*.38)active=e.id;
if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)active='contact';$$('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active))}
addEventListener('scroll',current,{passive:true});current();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{rootMargin:'0px 0px 6% 0px'});
$$('.feature,.sectionTitle,.event,.bio,.picture,.category,.award').forEach(e=>{e.classList.add('reveal');io.observe(e)});
function toast(t){const o=$('#toast');o.textContent=t;o.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>o.classList.remove('visible'),2300)}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(P.email);toast('Email address copied')}catch{let range=document.createRange();range.selectNodeContents($('.inbox a'));getSelection().removeAllRanges();getSelection().addRange(range);toast('Address selected. Use Copy.')}};
$$('dialog:not(#crossing,#rp-panel,#other-world)').forEach(d=>{d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
const paragraphs=xs=>xs.map(s=>'<p>'+safe(s)+'</p>').join('');
const bullets=xs=>'<ul>'+xs.map(s=>'<li>'+safe(s)+'</li>').join('')+'</ul>';
const blocks=xs=>xs.map(o=>'<h4>'+safe(o.title)+'</h4><p>'+safe(o.text)+'</p>').join('');
function showCase(i){
 window.machineUI?.view(i?0:1);
 const c=cases[i],d=$('#detail'),r=c.results;
 $('#content').innerHTML='<div class="eyebrow mono">'+safe(c.kicker)+'</div><h2 id="caseTitle">'+c.name+'</h2><p class="lead">'+safe(c.tagline)+'</p><div class="row">'+c.links.map((l,j)=>anchor(l.label,l.href,j?'btn':'btn primary')).join('')+'</div>'+
 (i?'<p>AWS deployment retired. The results below reflect the November 2026 tests on synthetic claims.</p>':'<p>We tested the planner in nine simulated routing scenarios.</p>')+
 '<div class="stats">'+c.stats.map(o=>'<div><b>'+safe(o.v)+'</b>'+safe(o.k)+'</div>').join('')+'</div>'+
 c.meta.map(o=>'<div class="layer"><b>'+o.k+'</b>'+safe(o.v)+'</div>').join('')+'<h3>The problem</h3>'+paragraphs(c.problem)+'<h3>Architecture</h3><p>'+safe(c.approach)+'</p>'+c.flow.map(o=>'<div class="layer"><b>'+safe(o.label)+'</b>'+chips(o.nodes)+'</div>').join('')+
 '<h3>Implementation</h3>'+blocks(c.built)+(c.shots||[]).map(o=>'<figure><button class="enlarge" aria-label="Enlarge project screenshot"><img loading="lazy" alt="'+safe(o.caption)+'" src="'+o.src.slice(1)+'"></button><figcaption>'+safe(o.caption)+'</figcaption></figure>').join('')+
 '<h3>Engineering decisions</h3>'+blocks(c.hard)+'<h3>Results</h3><p>'+safe(r.title)+'</p><div class="table"><table>'+r.rows.map((row,k)=>'<tr>'+row.map(x=>k?'<td>'+safe(x)+'</td>':'<th>'+safe(x)+'</th>').join('')+'</tr>').join('')+'</table></div><p>'+safe(r.text)+'</p><h3>Limitations</h3>'+bullets(c.honest)+'<h3>Next steps</h3>'+bullets(c.next)+'<div class="row"><button class="btn" id="nextCase">Read '+cases[1-i].name+'</button></div>';
 $('#nextCase').onclick=()=>showCase(1-i);if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('[data-close]').focus({preventScroll:true});
}
const palette=$('#commands'),q=$('#query');
let options=[],index=0;
function search(){
 const items=[...['Hiring overview','Motherboard','Architecture','Visitor log'].map((name,i)=>[name,'Explore',()=>window.dispatchEvent(new CustomEvent('rp:open',{detail:['brief','board','map','kit'][i]}))]),['Mountain Mode','Switch world',()=>window.dispatchEvent(new Event('world:switch'))],...(window.machineUI?.actions||[]),['Byte Terminal','Interactive',()=>openTerminal()],...['Work','About','Journey','Contact'].map(x=>[x,'Page',()=>{location.hash=x.toLowerCase()}]),['Résumé','PDF',()=>{window.machineUI?.resume();window.open('/resume.pdf','_blank','noopener')}],['Play Packet Drop','Game',()=>openGame()],['Toggle motion','Setting',()=>$('#reduce').click()],...ps.map((p,i)=>[p.name,i<2?'Case study':'Project',()=>{if(i<2)showCase(1-i);else{filter(0);const el=$('#project-'+i);el.open=true;el.scrollIntoView({block:'center'})}},p.stack.join(' ')])];
 options=items.filter(o=>(o[0]+' '+o[1]+' '+(o[3]||'')).toLowerCase().includes(q.value.trim().toLowerCase()));index=0;
 $('#results').innerHTML=options.map((o,i)=>'<button class="'+(!i?'chosen':'')+'">'+o[0]+'<small>'+o[1]+'</small></button>').join('')||'<p>No matches. Try a project or technology.</p>';
 $$('#results button').forEach((b,i)=>b.onclick=()=>{palette.close();options[i][2]()});$('#results').scrollTop=0;
}
$('#quick').onclick=()=>{q.value='';search();palette.showModal();q.focus()};q.oninput=search;
q.onkeydown=e=>{const bs=$$('#results button');if(!options.length)return;if(e.key==='Enter')bs[index].click();if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();index=(index+(e.key==='ArrowUp'?-1:1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle('chosen',index===i));bs[index].scrollIntoView({block:'nearest',behavior:'instant'})}};
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false);if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(palette.open)palette.close();else if(!$('dialog[open]'))$('#quick').click()}});
if(!/Mac|iPhone|iPad/.test(navigator.platform))$('#quick').classList.add('pc');
$('.under').addEventListener('click',()=>filter(0));
