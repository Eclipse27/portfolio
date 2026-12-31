(()=>{
'use strict';
const root=document.documentElement,beam=$('#beam'),preference=$('#pixelCursor');
const fine=matchMedia('(any-pointer:fine) and (forced-colors:none)');
let custom=read('pixel-cursor','on')!=='off',x=0,y=0,move=0,showLight=false;
// Keep the visible cursor on the native pointer hotspot. No emulated mouse.
function shape(pen,type){
 const ink='#211510',dark='#0d0907',lit='#fff6df',glow=getComputedStyle(root).getPropertyValue('--amber').trim();
 const cells=new Map();
 function dot(x,y,c){cells.set(y*26+x,c)}
 function fill(x,y,w,h,c){
  for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,c)
 }
 if(type==='arrow'){
  for(let j=0;j<13;j++)fill(2,j+2,Math.min(j+1,11,13-j+3),1,lit);
  for(let j=0;j<6;j++)fill(6+Math.floor(j/2),12+j,3,1,glow);
  fill(2,14,3,1,lit);dot(2,15,lit);
  for(let i=0;i<8;i++)dot(4+i,5+i,glow);
  fill(3,5,1,7,glow);
 }else if(type==='hand'||type==='grab'||type==='hold'){
  const point=type==='hand',grab=type==='grab',k=point?5:grab?3:1;
  fill(5,8,12,6,lit);fill(6,14,10,1,lit);fill(7,15,8,3,glow);
  fill(5,8-k,3,k+4,lit);fill(5,7-k,2,2,lit);
  for(let i=0;i<3;i++){
   const start=point?7+i:grab?[3,4,6][i]:7;
   fill(8+i*3,start,3,11-start,lit);
   fill(8+i*3,start-1,2,2,lit);
   fill(7+i*3,start-1,1,point?4:grab?6:3,ink)
  }
  fill(3,10,3,3,lit);fill(4,12,2,2,lit);fill(2,9,2,2,lit);
  fill(5,9,1,3,ink);fill(6,13,1,1,glow);fill(15,10,2,3,glow);fill(13,13,3,1,glow);fill(8,15,2,2,lit);
 }else if(type==='beam'){
  fill(6,3,2,12,lit);fill(3,2,3,2,glow);fill(8,2,3,2,glow);fill(3,14,3,2,glow);fill(8,14,3,2,glow)
 }else{
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const d=Math.hypot(i,j);if(d>=4.1&&d<=5.8)dot(i+7,j+7,lit)}
  fill(5,7,5,1,glow);if(type==='plus')fill(7,5,1,5,glow);
  for(let k=0;k<5;k++)fill(k+11,k+11,2,2,glow);
 }
 for(let [index] of cells){
  const x=index%26,y=Math.floor(index/26);
  pen.fillStyle='#110b08aa';pen.fillRect(x-1,y,4,4);
 }
 for(let [index] of cells){pen.fillStyle=dark;pen.fillRect(index%26-1,Math.floor(index/26)-1,3,3)}
 for(let [index,c] of cells){pen.fillStyle=c;pen.fillRect(index%26,Math.floor(index/26),1,1)}
}
function cursors(){
 if(!fine.matches)return;
 for(const [type,px,py] of [['arrow',4,4],['hand',12,4],['grab',19,18],['hold',18,19],['beam',14,18],['plus',14,14],['minus',14,14]]){
   const cv=document.createElement('canvas');cv.width=cv.height=42;
   const g=cv.getContext('2d');g.scale(2,2);shape(g,type);
   root.style.setProperty('--rp-'+type,'url("'+cv.toDataURL('image/png')+'") '+px+' '+py)
 }
}
function refresh(){
 preference.setAttribute('aria-checked',String(custom));
 root.classList.toggle('pixelPointer',fine.matches&&custom);if(fine.matches&&custom)cursors()
}
preference.onclick=()=>{custom=!custom;write('pixel-cursor',custom?'on':'off');refresh()};
fine.addEventListener('change',refresh);
addEventListener('palettechange',cursors);
refresh();
function pointer(){
 move=0;
 beam.style.transform='translate3d('+Math.round(x-260)+'px,'+Math.round(y-260)+'px,0)';
 if(!showLight){beam.classList.add('on');showLight=true}
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||quiet||!custom||!fine.matches)return;
 x=e.clientX;y=e.clientY;if(!move)move=requestAnimationFrame(pointer)
},{passive:true});
function hide(){beam.classList.remove('on');showLight=false}
addEventListener('blur',hide);document.documentElement.addEventListener('pointerleave',hide);
// A small, one-shot pixel twinkle, not a trailing cursor.
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||!custom||quiet||e.pointerType!=='mouse'||!fine.matches||e.target.closest('input,select,textarea,.handle,dialog'))return;
 if(!e.target.closest('a,button,summary'))return;
 const dot=document.createElement('span');dot.className='pixClick';dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px';
 document.body.append(dot);dot.addEventListener('animationend',()=>dot.remove(),{once:true});setTimeout(()=>dot.remove(),450)
},{passive:true});


// A fine dot grid and traces sit below the text. The lines meet the chip
// in the space between the demo shelf and the file index.
const ns='http://www.w3.org/2000/svg';
function svg(name,attrs={},parent){
 const element=document.createElementNS(ns,name);
 for(let [k,v] of Object.entries(attrs))element.setAttribute(k,v);
 if(parent)parent.append(element);return element
}
const wiring=$('.wiring');
function circuit(){
 const w=Math.ceil(wiring.clientWidth),h=wiring.clientHeight,m=w/2,y=Math.floor(h/2),tight=w<580;
 const art=svg('svg',{viewBox:'0 0 '+w+' '+h,width:w,height:h,fill:'none','stroke-width':1,stroke:'currentColor'});
 const size=tight?11:15;
 for(let flip of [false,true]){
  const layer=svg('g',{transform:flip?'translate('+w+' 0) scale(-1 1)':''},art);
  for(let i=-1;i<=1;i++){
   const p=i*(tight?5:7),off=(tight?10:18)*i;
   let pts='M-2 '+(y+p*2)+'H'+(m*.26+off)+'l'+(tight?10:16)+' '+(tight?10:16)+'H'+(m*.58+off)+'l'+(tight?10:16)+' -'+(tight?10:16)+'H'+(m*.7+off)+'l'+Math.abs(p)+' '+(-p)+'H'+(m-size-5);
   const path=svg('path',{d:pts,opacity:i===0?.77:.46},layer);
   if((!flip&&i===0)||(flip&&i===-1)){
    const pulse=path.cloneNode();layer.append(pulse);pulse.setAttribute('pathLength','100');pulse.setAttribute('class','packet')
   }
   svg('rect',{x:m-size-5,y:y+p-1.5,width:5,height:3,fill:'currentColor',stroke:'none'},layer)
  }
  for(let sign of [-1,1]){
    const anchor=m*(sign===-1?.46:.81),py=y+sign*(tight?22:31);
    svg('path',{d:'M'+(anchor-m*.27)+' '+py+'h'+(m*.17)+'l'+(tight?5:8)+' '+(-sign*(tight?5:8))+'H'+anchor,opacity:'.54'},layer);
    svg('circle',{cx:anchor,cy:py-sign*(tight?5:8),r:2.6},layer);
    svg('rect',{x:m+sign*6-2,y:y+size,width:4,height:5,fill:'currentColor',stroke:'none'},layer);
    svg('rect',{x:m+sign*6-2,y:y-size-5,width:4,height:5,fill:'currentColor',stroke:'none'},layer)
  }
 }
 svg('rect',{x:m-size,y:y-size,width:size*2,height:size*2,rx:2,fill:'var(--bg)',stroke:'currentColor','stroke-width':1.5},art);
 const chip=svg('g',{transform:'translate('+(m-7)+' '+(y-6)+')',class:'chipFace',stroke:'none',fill:'currentColor'},art);
 svg('path',{d:'M1 0h3v5H1zm9 0h3v5h-3zM1 7h2v2H1zm10 0h2v2h-2zM3 9h8v2H3z'},chip);
 wiring.replaceChildren(art)
}
new ResizeObserver(circuit).observe(wiring);circuit();
// The same eight glyphs identify the disks in both the shelf and archive.
const emblems=[
 'M3 3h5V1h4v2h5v9h-2V5H5v7H3zm2 9h2v2H5zm2 2h2v2H7zm2 2h2v2H9zm2-2h2v2h-2zm2-2h2v2h-2zM9 6h2v3H9zm0 4h2v2H9z',
 'M1 2h5v2h3v5H5V7H3V5H1zm12-1h5v5h-2v2h-2v2h-4V5h2V3h1zM9 10h2v7H9zM1 12h5v1h2v2H4v-1H1zm12 1h2v-1h4v2h-3v1h-3z',
 'M2 2h6v2h4V2h6v2h2v6h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V4h2z',
 'M10 1h6l-1 2h-2v2h-2v3h6v2h-2v2h-2v2h-2v2H9v2H6v-2h1v-3h2v-2H3V9h2V7h2V5h1V3h2z',
 'M8 0h4v2h2v2h-2v2H8V4H6V2h2zM9 7h2v11H9zM1 5h3v2h3v2h2v3H6v-2H3V8H1zm15 0h3v3h-2v2h-3v2h-3V9h2V7h3zM1 11h3v2h3v2h2v2H6v-2H3v-1H1zm15 0h3v3h-2v1h-3v2h-3v-2h2v-2h3z',
 'M9 0h2v2h1v5h2v1h2v1h2v1h2v3h-3v-1h-3v-1h-2v4h2v2h1v2H5v-2h1v-2h2v-4H6v1H3v1H0v-3h2V9h2V8h2V7h2V2h1z',
 'M4 1h9v2h2v2h2v8h-2v1h2v2h2v3h-3v-2h-2v-2H4v-2H2v-2H0V5h2V3h2zm1 3v1H3v6h2v1h7v-2h2V6h-2V4z',
 'M1 9h4V5h3V2h2v5h2v6h1V9h2V7h2v2h3v2h-4v3h-2v4h-3v-3H9v-5H7v1H1z'
];
function emblem(i){
 const e=svg('svg',{viewBox:'0 0 20 20',class:'projectMark',fill:'currentColor','fill-rule':'evenodd','aria-hidden':true});svg('path',{d:emblems[i]},e);return e
}
$$('.abstract h3').forEach((title,i)=>title.prepend(emblem([1,0,4][i])));
$$('#list summary').forEach((title,i)=>title.prepend(emblem(i)));
const folder=svg('svg',{viewBox:'0 0 26 21',class:'projectMark folder','aria-hidden':true});
svg('path',{d:'M1 1h10v2h2v1h11v4H3v10H1Z',fill:'currentColor',opacity:'.67'},folder);
svg('path',{d:'M4 6h17v4H4Z',fill:'var(--butter)'},folder);
svg('path',{d:'M4 8h22v5h-1v4h-1v3H1v-3h1v-4h1v-3h1Z',fill:'currentColor'},folder);
$('#archive h3').prepend(folder);
// City skyline. Keep the lit horizon below the main paragraph on small screens.
const skyline=document.createElement('canvas');skyline.className='skyline';skyline.setAttribute('aria-hidden','true');
hero.prepend(skyline);
const night=skyline.getContext('2d');
function drawSkyline(){
 const mobile=hero.clientWidth<801;
 const w=skyline.width=Math.ceil(hero.clientWidth/(mobile?1.65:2.5)),h=skyline.height=mobile?118:144;
 const seed=(num)=>()=>((num=num*48271%2147483647)/2147483647);
 const rng=seed(391),ground=Math.floor(h*.78);
 const tone=getComputedStyle(root).getPropertyValue('--amber').trim(),day=root.dataset.light==='day';
 function rect(x,y,width,height,color){
  night.fillStyle=color;night.fillRect(Math.floor(x),Math.round(y),Math.ceil(width),Math.ceil(height))
 }
 const mist=night.createLinearGradient(0,0,0,h);
 mist.addColorStop(0,tone+'00');mist.addColorStop(.53,tone+(day?'47':'28'));mist.addColorStop(.84,tone+'09');mist.addColorStop(1,tone+'00');
 rect(0,0,w,h,mist);
 for(let row=0;row<3;row++){
  const base=['#201610','#17110e','#0c0a09'][row];
  for(let x=-3;x<w;){
   const u=x/w,open=Math.pow(Math.abs(u-.43)*1.8,2);
   const b=Math.round((5+Math.round(14*rng()))*(.73+row*.2));
   const depth=mobile?.45+.45*open:.25+.62*open+.18*Math.sin(13*u+2);
   const tall=Math.floor(Math.max(7,depth*(45+50*rng())*(1-.23*row)));
   const y=ground-tall;
   rect(x,y,b,tall,base);
   if(rng()>.5)rect(x+1,y-3,b*.56,3,base);
   if(rng()>.7){
    rect(x+3,y-10,1,10,base);rect(x+3,y-10,1,1,tone+'9e')
   }
   if(rng()>.65)rect(x,y,b,1,tone+'3c');
   const lit=rng()>.6;
   for(let a=x+1;a<x+b-1;a+=3)for(let b=y+3;b<ground-1;b+=4){
    const color=rng();
    if(color>.51)rect(a,b,lit?2:1,1,tone+(color>.92?'bc':color>.77?'69':'30'))
   }
   x+=b+Math.round(rng()*3)
  }
 }
 for(let j=ground;j<h;j++){
  const shift=(rng()-.5)*(j-ground)*.9;
  night.drawImage(skyline,0,ground-1-(j-ground)*2,w,1,Math.round(shift),j,w,1);
  rect(0,j,w,1,'#0c09086d');
  for(let k=0;k<w/14;k++)rect(rng()*w,j,2+rng()*6,1,tone+'1a')
 }
}
new ResizeObserver(drawSkyline).observe(hero);
new MutationObserver(drawSkyline).observe(root,{attributes:true,attributeFilter:['data-tone','data-light']});
drawSkyline();
})();
