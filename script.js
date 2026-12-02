var CUR='ARS';try{if(window.name!=='pv-embed'&&localStorage.getItem('pv-cur')==='USD')CUR='USD'}catch(e){}
let LANG='es';const L=(a,b)=>LANG==='en'?b:a;
const EXSEL='.roles span:nth-child(n+2),.slogan,.about h3,.about p:nth-of-type(2),.chip,.hl li,.f:not([data-f=all]),#exp,.sk .tags,.edu .eh,.edu>div:first-child .mini,.edu>div:nth-child(2)>.card,#pg';
let EXS=[...document.querySelectorAll(EXSEL)].map(el=>[el,el.innerHTML]),EXT=null;
const EMB=window.name==='pv-embed';
const mm=document.getElementById('mm');
document.getElementById('mb').onclick=()=>mm.classList.toggle('open');
mm.querySelectorAll('a').forEach(a=>a.onclick=()=>mm.classList.remove('open'));
document.querySelectorAll('.f').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.f').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.exp').forEach(c=>c.style.display=(b.dataset.f==='all'||c.classList.contains(b.dataset.f))?'':'none');
});
let tt;
function toast(msg,ic){
  const t=document.getElementById('toast');
  document.getElementById('tm').textContent=tr(msg);
  document.getElementById('ti').className='fas '+ic;
  t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3000);
}
function copy(text,msg){
  const done=()=>toast(msg,'fa-copy');
  if(navigator.clipboard)navigator.clipboard.writeText(text).then(done,done);
  else{const i=document.createElement('input');i.value=text;document.body.appendChild(i);i.select();document.execCommand('copy');i.remove();done();}
}
// ---- descarga del CV en PDF (se arma en el navegador con los colores y el rubro elegidos)
const _ld={};
function loadJs(src){return _ld[src]||(_ld[src]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete _ld[src];ko(new Error('No se pudo cargar '+src))};document.head.appendChild(s)}))}
let cvBusy=false;
async function pdfDownload(fn,msg,done,track_){
  if(cvBusy)return;cvBusy=true;
  const bs=[...document.querySelectorAll('.dlcv')],orig=bs.map(b=>b.innerHTML);
  bs.forEach(b=>{b.disabled=true;b.classList.add('busy');const sp=b.querySelector('span');if(sp)sp.textContent=L('Generando...','Generating...')});
  toast(msg,'fa-file-pdf');
  try{
    if(!window.PDFLib)await loadJs('pdf-lib.min.js?v=1');
    if(!window.cvBuild)await loadJs('cvpdf.js?v=2');
    const r=await window[fn]();
    const url=URL.createObjectURL(new Blob([r.bytes],{type:'application/pdf'}));
    const a=document.createElement('a');a.href=url;a.download=r.name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    toast(done,'fa-file-arrow-down');
    try{track(track_[0],track_[1]+(SMP?' ('+SMP+')':''),true)}catch(e){}
  }catch(err){
    console.error(err);
    toast(L('No se pudo generar el PDF. Probá de nuevo.','Could not build the PDF. Please try again.'),'fa-triangle-exclamation');
  }
  bs.forEach((b,i)=>{b.innerHTML=orig[i];b.disabled=false;b.classList.remove('busy')});
  cvBusy=false;
}
function downloadCV(){return pdfDownload('cvBuild',L('Armando tu CV en PDF...','Building your CV as a PDF...'),L('Listo: se descargó la preview de tu CV','Done: your CV preview was downloaded'),['/descarga-cv-preview','Descarga de CV preview'])}
function downloadCards(){return pdfDownload('cardBuild',L('Armando la hoja de tarjetas...','Building the card sheet...'),L('Listo: se descargó la hoja de tarjetas','Done: the card sheet was downloaded'),['/descarga-tarjetas-preview','Descarga de tarjetas preview'])}
const root=document.documentElement,pv=document.getElementById('pv'),pp=document.getElementById('pp'),sws=document.querySelectorAll('.sw');
function openP(o){pp.classList.toggle('open',o);pv.setAttribute('aria-expanded',o);if(o)loadFonts()}
pv.onclick=()=>openP(!pp.classList.contains('open'));
document.getElementById('px').onclick=()=>openP(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')openP(false)});
function hints(){
  const g=id=>document.getElementById(id);
  const sb0=document.querySelector('#pp .sw[data-t="'+root.dataset.theme+'"]');
  if(sb0){
    g('ch').textContent=sb0.dataset.p==='1'?L('Este color es del Paquete completo +.','This color is part of the Complete package +.'):L('Incluido en el Paquete completo (3 colores).','Included in the Complete package (3 colors).');
    g('mh').textContent=sb0.dataset.p==='0'?L('Claro y oscuro de este color: incluido en el Paquete completo.','Light and dark mode for this color: included in the Complete package.'):L('Claro y oscuro de este color: Paquete completo +.','Light and dark mode for this color: Complete package +.');
  }
  const fb=document.querySelector('.ft[data-f="'+(root.dataset.font||'base')+'"]');
  if(fb)g('th').textContent=fb.dataset.p==='1'?L('Esta tipografía es del Paquete completo +.','This typeface is part of the Complete package +.'):L('Incluida en el Paquete completo (base, Elegante y Moderna).','Included in the Complete package (Base, Elegant and Modern).');
  const bb=root.dataset.bg&&document.querySelector('.bgb[data-b="'+root.dataset.bg+'"]');
  if(bb)g('bh').textContent=bb.dataset.p==='1'?L('Este fondo es del Paquete completo +.','This background is part of the Complete package +.'):L('Incluido en el Paquete completo (3 fondos: cuadrícula, aurora y liso).','Included in the Complete package (3 backgrounds: grid, aurora and plain).');
}
function theme(t,anim){
  if(anim){root.classList.add('tt');setTimeout(()=>root.classList.remove('tt'),400);}
  root.dataset.theme=t;hints();if(t==='white')mode('light');else if(t==='black')mode('dark');
  document.querySelectorAll('.sw').forEach(s=>s.setAttribute('aria-pressed',s.dataset.t===t));
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
  try{localStorage.setItem('pv-theme',t)}catch(e){}
}
sws.forEach(s=>s.onclick=()=>theme(s.dataset.t,true));
let sv,seen;
try{sv=localStorage.getItem('pv-theme');seen=sessionStorage.getItem('pv-seen')}catch(e){}
if(sv&&document.querySelector('.sw[data-t="'+sv+'"]'))theme(sv,false);
if(!seen&&!EMB&&!/[?&](t|m|f|b|p|n|r|c|e|cur)=/.test(location.search)){setTimeout(()=>openP(true),600);try{sessionStorage.setItem('pv-seen','1')}catch(e){}}
const bp=document.getElementById('bp'),cs=document.getElementById('cs');
document.getElementById('bv').onclick=()=>{openP(false);bp.showModal()};
bp.querySelector('.bx').onclick=()=>bp.close();
bp.onclick=e=>{const r=bp.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)bp.close()};
document.querySelectorAll('#pp .sw').forEach(n=>cs.appendChild(n.cloneNode(true)));
cs.querySelectorAll('.sw').forEach(b=>b.onclick=()=>theme(b.dataset.t,true));
theme(root.dataset.theme||'green',false);
const cf=document.getElementById('cf'),cm=document.getElementById('cm'),cform=document.getElementById('cform');
document.getElementById('qm').onclick=()=>openForm();
cf.querySelector('.bx').onclick=()=>cf.close();
cf.onclick=e=>{const r=cf.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cf.close()};
cform.onsubmit=async e=>{
  e.preventDefault();
  const b=cform.querySelector('button[type=submit]');
  b.disabled=true;cm.className='';cm.textContent=L('Enviando...','Sending...');
  try{
    const r=await fetch(cform.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(cform)});
    const j=await r.json();
    if(!j.success)throw 0;
    cform.reset();cm.className='ok';cm.textContent=L('¡Listo! Recibí tu mensaje y te respondo por mail.','Done! I got your message and I will reply by email.');
  }catch(err){cm.className='er';cm.textContent=L('No se pudo enviar. Probá de nuevo en un momento.','Could not send. Please try again in a moment.')}
  b.disabled=false;
};
// ---- aviso de novedades (email opcional)
const nform=document.getElementById('nform'),nlm=document.getElementById('nlm');
nform.onsubmit=async e=>{
  e.preventDefault();
  const b=nform.querySelector('button[type=submit]');
  b.disabled=true;nlm.className='';nlm.textContent=L('Enviando...','Sending...');
  nform.elements.idioma.value=LANG;
  try{
    const r=await fetch(nform.action,{method:'POST',headers:{Accept:'application/json'},body:new FormData(nform)});
    const j=await r.json();
    if(!j.success)throw 0;
    nform.reset();nlm.className='ok';nlm.textContent=L('¡Gracias! Te aviso cuando haya novedades.','Thanks! I will let you know when there is news.');
    track('/novedades-suscripcion','Suscripción a novedades',true);
  }catch(err){nlm.className='er';nlm.textContent=L('No se pudo enviar. Probá de nuevo en un momento.','Could not send. Please try again in a moment.')}
  b.disabled=false;
};
const md=document.getElementById('md');
function mode(m,anim){
  if(anim){root.classList.add('tt');setTimeout(()=>root.classList.remove('tt'),400);}
  root.dataset.mode=m;
  document.querySelectorAll('#md button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
  try{localStorage.setItem('pv-mode',m)}catch(e){}
}
md.querySelectorAll('button').forEach(b=>b.onclick=()=>mode(b.dataset.m,true));
let sm;try{sm=localStorage.getItem('pv-mode')}catch(e){}
mode(sm==='light'?'light':'dark',false);
// WhatsApp: reemplazá por tu número con código de país, sin + ni espacios (Argentina: 549 + código de área + número)
const WA_NUM='5492914499050';
document.getElementById('wa').href='https://wa.me/'+WA_NUM+'?text='+encodeURIComponent('Hola! Vi la preview de portafolios virtuales y quiero el mío.');
document.getElementById('fwa').href=document.getElementById('wa').href;
function goPlans(){document.getElementById('planes').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
document.getElementById('goplans').onclick=goPlans;
document.getElementById('gofaq').onclick=()=>{const f=document.getElementById('faq');f.open=true;f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
document.getElementById('vp').onclick=()=>{openP(false);bp.showModal();setTimeout(goPlans,60)};
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>openForm(b.dataset.plan));
const XF='https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=DM+Serif+Display&family=Nunito:wght@700;800&family=Bebas+Neue&family=Montserrat:wght@600;700&family=Cormorant+Garamond:wght@600;700&family=Orbitron:wght@600;700&family=Fraunces:wght@600;700&family=Josefin+Sans:wght@600;700&family=Abril+Fatface&family=Pacifico&family=Roboto+Slab:wght@600;700&display=swap';
let xfOk=false;
function loadFonts(){if(xfOk)return;xfOk=true;const l=document.createElement('link');l.rel='stylesheet';l.href=XF;document.head.appendChild(l)}
function font(f){
  if(!['base','serif','wide','mono'].includes(f))loadFonts();
  root.dataset.font=f;
  document.querySelectorAll('.ft[data-f]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));
  const bt=document.querySelector('.ft[data-f="'+f+'"]');
  hints();
}
document.querySelectorAll('.ft[data-f]').forEach(b=>b.onclick=()=>font(b.dataset.f));
font('base');
const av=document.getElementById('av');
document.querySelectorAll('#pf button').forEach(b=>b.onclick=()=>{av.hidden=b.dataset.p!=='on';document.querySelectorAll('#pf button').forEach(x=>x.setAttribute('aria-pressed',x===b))});


// ---- fondos animados (Paquete completo +): "Código" (lluvia en canvas) y "Foco" (halo que sigue al cursor)
const FXH=document.querySelector('.hero');
const FX={mode:null,raf:0,cv:null,cx:null,drops:[],fs:16,last:0,col:'#8fbdac',hd:'#fff',vis:true,mvT:0,x:0,y:0,tx:0,ty:0,rm:matchMedia('(prefers-reduced-motion:reduce)')};
const FXC='01{}()<>/;=+*#$%&|~[]!?:.abcdefxyz'.split('');
const fxStill=()=>FX.rm.matches||EMB;
function fxColors(){const s=getComputedStyle(root);FX.col=s.getPropertyValue('--st').trim()||'#8fbdac';FX.hd=s.getPropertyValue('--hd').trim()||'#fff'}
function fxCanvas(){
  if(FX.cv)return;
  const c=document.createElement('canvas');c.id='fxc';c.setAttribute('aria-hidden','true');
  FXH.insertBefore(c,FXH.firstChild);FX.cv=c;FX.cx=c.getContext('2d');
}
function fxStep(){
  const cx=FX.cx,fs=FX.fs,w=FXH.clientWidth,h=FXH.clientHeight;
  cx.globalCompositeOperation='destination-out';cx.fillStyle='rgba(0,0,0,.1)';cx.fillRect(0,0,w,h);
  cx.globalCompositeOperation='source-over';
  for(let i=0;i<FX.drops.length;i++){
    const d=FX.drops[i],p=Math.floor(d.y);d.y+=d.v;const r=Math.floor(d.y);
    if(r!==p&&r>=0&&r*fs<h){cx.fillStyle=Math.random()<.08?FX.hd:FX.col;cx.fillText(FXC[Math.random()*FXC.length|0],i*fs,r*fs)}
    if(d.y*fs>h&&Math.random()>.97){d.y=-Math.random()*24;d.v=.22+Math.random()*.5}
  }
}
function fxSize(){
  if(!FX.cv)return;
  const dpr=Math.min(window.devicePixelRatio||1,2),w=FXH.clientWidth,h=FXH.clientHeight;
  FX.cv.width=Math.round(w*dpr);FX.cv.height=Math.round(h*dpr);
  FX.fs=w<600?14:16;
  FX.drops=Array.from({length:Math.ceil(w/FX.fs)},()=>({y:Math.random()*(h/FX.fs)*1.2-8,v:.22+Math.random()*.5}));
  FX.cx.setTransform(dpr,0,0,dpr,0,0);
  FX.cx.font='600 '+FX.fs+'px "Space Mono",ui-monospace,Menlo,Consolas,"Courier New",monospace';
  FX.cx.textBaseline='top';
  for(let k=0;k<45;k++)fxStep();
}
function fxLoop(t){
  FX.raf=0;
  if(FX.mode!=='codigo'||!FX.cv||!FX.vis||fxStill())return;
  if(!document.hidden&&!document.querySelector('dialog[open]')&&t-FX.last>=45){FX.last=t;fxStep()}
  FX.raf=requestAnimationFrame(fxLoop);
}
function fxFocoSet(x,y){FXH.style.setProperty('--mx',x.toFixed(1)+'px');FXH.style.setProperty('--my',y.toFixed(1)+'px')}
function fxFocoLoop(t){
  FX.raf=0;
  if(FX.mode!=='foco'||!FX.vis||fxStill())return;
  if(!document.hidden&&!document.querySelector('dialog[open]')){
    const w=FXH.clientWidth,h=FXH.clientHeight;
    if(t-FX.mvT>2500){FX.tx=w*(.5+.3*Math.sin(t/2600));FX.ty=h*(.42+.2*Math.sin(t/1900+1))}
    FX.x+=(FX.tx-FX.x)*.12;FX.y+=(FX.ty-FX.y)*.12;fxFocoSet(FX.x,FX.y);
  }
  FX.raf=requestAnimationFrame(fxFocoLoop);
}
function fxRun(){
  if(FX.raf||!FX.vis||!FX.mode||fxStill())return;
  FX.raf=requestAnimationFrame(FX.mode==='codigo'?fxLoop:fxFocoLoop);
}
function fxMove(e){
  if(FX.mode!=='foco')return;
  const r=FXH.getBoundingClientRect();
  FX.tx=e.clientX-r.left;FX.ty=e.clientY-r.top;FX.mvT=performance.now();
  if(fxStill()){FX.x=FX.tx;FX.y=FX.ty;fxFocoSet(FX.x,FX.y)}else fxRun();
}
function fxSet(b){
  FX.mode=b==='codigo'||b==='foco'?b:null;
  cancelAnimationFrame(FX.raf);FX.raf=0;
  removeEventListener('pointermove',fxMove);
  if(FX.cv&&FX.mode!=='codigo'){FX.cv.remove();FX.cv=null}
  if(FX.mode!=='foco'){FXH.style.removeProperty('--mx');FXH.style.removeProperty('--my')}
  if(FX.mode==='codigo'){fxCanvas();fxColors();fxSize();fxRun()}
  if(FX.mode==='foco'){
    FX.x=FX.tx=FXH.clientWidth*.5;FX.y=FX.ty=FXH.clientHeight*.38;FX.mvT=performance.now();
    fxFocoSet(FX.x,FX.y);addEventListener('pointermove',fxMove,{passive:true});fxRun();
  }
}
if('IntersectionObserver' in window)new IntersectionObserver(es=>{FX.vis=es[0].isIntersecting;fxRun();if(FXD.el)FXD.el.classList.toggle('off',!FX.vis)}).observe(FXH);
if('ResizeObserver' in window){let rt;new ResizeObserver(()=>{if(FX.mode!=='codigo')return;clearTimeout(rt);rt=setTimeout(fxSize,150)}).observe(FXH)}
new MutationObserver(()=>{fxColors();if(FX.mode==='codigo'&&fxStill())fxSize()}).observe(root,{attributes:true,attributeFilter:['data-theme','data-mode']});
FX.rm.addEventListener('change',()=>fxSet(FX.mode));

// ---- fondos que se dibujan solos (Fibonacci y Pi): toma el SVG del mismo CSS, lo pone en línea y lo anima
const FXD={cache:{},el:null};
function fxdSvg(b){
  if(FXD.cache[b])return FXD.cache[b];
  try{
    const cs=getComputedStyle(FXH,'::after'),v=cs.webkitMaskImage||cs.maskImage||'';
    const m=v.match(/url\("?(data:image\/svg\+xml,[^"]*)"?\)/);if(!m)return null;
    let s=decodeURIComponent(m[1].slice(m[1].indexOf(',')+1));
    s=s.replace(/#000/g,'currentColor').replace(/id='p'/,"id='fxp'").replace(/#p'/g,"#fxp'");
    const d=new DOMParser().parseFromString(s,'image/svg+xml');
    if(d.querySelector('parsererror'))return null;
    return FXD.cache[b]=d.documentElement;
  }catch(e){return null}
}
function fxdSet(b){
  if(FXD.el){FXD.el.remove();FXD.el=null}
  FXH.classList.remove('fxd-on');
  if(b!=='fibo'&&b!=='pi')return;
  const src=fxdSvg(b);if(!src)return;               // si algo falla, queda el fondo estático del CSS
  const svg=document.importNode(src,true);
  svg.id='fxd';svg.setAttribute('class',b+(EMB?' still':''));svg.setAttribute('aria-hidden','true');
  svg.removeAttribute('width');svg.removeAttribute('height');
  if(b==='fibo'){
    const ps=svg.querySelectorAll('path');
    ps.forEach((p,i)=>{p.setAttribute('pathLength','1');p.classList.add('dr');
      if(i<ps.length-1){p.classList.add('sq');p.style.setProperty('--fxd',(i*.3).toFixed(1)+'s')}});
    svg.style.setProperty('--fxt','14s');
  }else{
    const ns='http://www.w3.org/2000/svg',def=svg.querySelector('#fxp'),txt=svg.querySelector('text');
    const mk=document.createElementNS(ns,'mask');mk.id='fxm';mk.setAttribute('maskUnits','userSpaceOnUse');
    ['x','y'].forEach(a=>mk.setAttribute(a,'0'));['width','height'].forEach(a=>mk.setAttribute(a,'1000'));
    const sp=document.createElementNS(ns,'path');
    sp.setAttribute('d',def.getAttribute('d'));sp.setAttribute('fill','none');sp.setAttribute('stroke','#fff');
    sp.setAttribute('stroke-width','40');sp.setAttribute('pathLength','1');sp.setAttribute('class','dr');
    mk.appendChild(sp);svg.querySelector('defs').appendChild(mk);
    txt.setAttribute('mask','url(#fxm)');                // los dígitos se revelan siguiendo la espiral
    svg.querySelector('text:last-of-type').classList.add('dt'); // el símbolo π entra con fade
    svg.style.setProperty('--fxt','22s');
  }
  FXH.insertBefore(svg,FXH.firstChild);FXD.el=svg;FXH.classList.add('fxd-on');
  svg.classList.toggle('off',!FX.vis);
}
const bh=document.getElementById('bh');
function bg(b){
  root.dataset.bg=b;
  fxSet(b);fxdSet(b);
  document.querySelectorAll('.bgb').forEach(x=>x.setAttribute('aria-pressed',x.dataset.b===b));
  hints();
  try{localStorage.setItem('pv-bg',b)}catch(e){}
}
document.querySelectorAll('.bgb').forEach(b=>b.onclick=()=>bg(b.dataset.b));
let sb;try{sb=localStorage.getItem('pv-bg')}catch(e){}
bg(sb&&document.querySelector('.bgb[data-b="'+sb+'"]')?sb:'grid');

// ---- "Probalo con tu nombre": nombre, profesión y ciudad en vivo
const ME={n:'',r:'',c:''},T0=document.title;
var SMP=null;
function V(){const p=SMP?exPersona():null;return{n:ME.n||(p&&p.n)||'',r:ME.r||(p&&p.r)||'',c:ME.c||(p&&p.c)||''}}
const mTx=el=>[...el.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());
const g$=id=>document.getElementById(id);
const mn=g$('mn'),mr=g$('mr'),mc=g$('mc');
const SMALLW=new Set(['de','del','la','las','los','el','y','e','da','do','dos','das','van','von','di','du','le','al']);
const mClean=s=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
const up1=w=>w.charAt(0).toLocaleUpperCase('es')+w.slice(1);
const capWords=s=>s.split(' ').map((w,i)=>(i>0&&SMALLW.has(w))?w:(w===w.toLowerCase()?up1(w):w)).join(' ');
const capFirst=s=>s===s.toLowerCase()?up1(s):s;
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const MAIL0='nombre.apellido@email.com';
const slots=[
  ['lgI',()=>{const w=V().n.split(' '),a=[...w[0]],b=[...w[w.length-1]];return(w.length>1?a[0]+b[0]:a.slice(0,2).join('')).toLocaleUpperCase('es')},'n'],
  ['lgN',()=>V().n.toLocaleUpperCase('es'),'n'],
  ['h1',()=>{const w=V().n.split(' ');return w.length>1?w.slice(0,-1).join(' ')+' ':''},'n',()=>g$('h1').firstChild],
  ['h1b',()=>{const w=V().n.split(' ');return w[w.length-1]},'n'],
  ['bdC',()=>V().c,'c'],
  ['rlA',()=>V().r,'r'],
  ['abR',()=>V().r,'r'],
  ['bcN',()=>V().n,'n'],
  ['bcR',()=>V().r,'r'],
  ['bcE',()=>meMail()||null,'n'],
  ['bcC',()=>V().c,'c'],
  ['ctE',()=>meMail()||null,'n'],
  ['ctC',()=>V().c,'c'],
  ['ftC',()=>V().c,'c']
].map(([id,f,k,nd])=>{const node=nd?nd():mTx(g$(id));return{node,o:node.nodeValue,f,k}});
function meMail(){
  const w=V().n.split(' ').filter(Boolean);if(!w.length)return'';
  const a=slug(w[0]),b=w.length>1?slug(w[w.length-1]):'';
  if(!a)return'';return(b?a+'.'+b:a)+'@email.com';
}
function trKeep(o){const m=o.match(/^(\s*)([\s\S]*?)(\s*)$/);return m[1]+tr(m[2])+m[3]}
function applyMe(){
  slots.forEach(s=>{const E=V(),v=E[s.k]?s.f():null;s.node.nodeValue=(v||v==='')&&E[s.k]?v:trKeep(s.o)});
  const mail=meMail()||MAIL0;
  g$('ctM').href='mailto:'+mail;
  g$('ctEc').onclick=()=>copy(mail,'Email copiado');
  document.title=(ME.n||ME.r)?[ME.n,ME.r,'Preview'].filter(Boolean).join(' | '):L(T0,'Professional virtual portfolios | Preview');
}
function meText(){
  const b=[];if(ME.n)b.push('nombre '+ME.n);if(ME.r)b.push('profesión '+ME.r);if(ME.c)b.push('ciudad '+ME.c);
  return b.join(', ');
}
function readMe(){ME.n=capWords(mClean(mn.value));ME.r=capFirst(mClean(mr.value));ME.c=capWords(mClean(mc.value))}
function setMe(o){
  ME.n=capWords(mClean(o.n));ME.r=capFirst(mClean(o.r));ME.c=capWords(mClean(o.c));
  mn.value=ME.n;mr.value=ME.r;mc.value=ME.c;
}
function saveMe(){try{if(ME.n||ME.r||ME.c)sessionStorage.setItem('pv-me',JSON.stringify(ME));else sessionStorage.removeItem('pv-me')}catch(e){}}
[mn,mr,mc].forEach(i=>{
  i.oninput=()=>{readMe();applyMe();saveMe();renderSummary()};
  i.onkeydown=e=>{if(e.key==='Enter'&&matchMedia('(max-width:700px)').matches){e.preventDefault();g$('mgo').click()}};
});
g$('mgo').onclick=()=>{openP(false);window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
try{const s=JSON.parse(sessionStorage.getItem('pv-me')||'null');if(s)setMe(s)}catch(e){}

// ---- Sorprendeme / Empezar de nuevo
function setPhoto(on){av.hidden=!on;document.querySelectorAll('#pf button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.p==='on')===on))}
function rndOther(list,cur){const o=list.filter(x=>x!==cur);return o[Math.floor(Math.random()*o.length)]}
let diceRot=0;
g$('sur').onclick=()=>{
  const T=[...document.querySelectorAll('#pp .sw')].map(x=>x.dataset.t);
  const F=[...document.querySelectorAll('.ft[data-f]')].map(x=>x.dataset.f);
  const B=[...document.querySelectorAll('.bgb')].map(x=>x.dataset.b);
  theme(rndOther(T,root.dataset.theme),true);
  font(rndOther(F,root.dataset.font||'base'));
  bg(rndOther(B,root.dataset.bg));
  diceRot+=180;g$('sur').querySelector('i').style.transform='rotate('+diceRot+'deg)';
};
g$('rst').onclick=()=>{
  theme('green',true);mode('dark',true);font('base');bg('grid');setPhoto(false);
  setSample('');setMe({n:'',r:'',c:''});applyMe();saveMe();renderSummary();
  try{history.replaceState(null,'',location.pathname)}catch(e){}
};

// ---- idioma del portafolio (ES / EN)
const EN=new Map(Object.entries({"NOMBRE APELLIDO": "FIRST LAST", "Inicio": "Home", "Sobre mí": "About me", "Experiencia": "Experience", "Habilidades": "Skills", "Formación": "Education", "Contacto": "Contact", "Ciudad, País · Disponible para nuevas oportunidades": "City, Country · Open to new opportunities", "Nombre": "First", "Apellido": "Last", "Profesión principal": "Main profession", "Especialidad": "Specialty", "Otro rol o servicio": "Another role or service", "Una frase breve que resume tu propuesta de valor y tu forma de trabajar.": "A short sentence that sums up your value and how you work.", "Ver experiencia": "View experience", "Contactarme": "Contact me", "Descargar CV": "Download CV", "Sobre": "About", "mí": "me", "Un título breve que muestre tu perfil profesional en una sola línea.": "A short headline that shows your professional profile in one line.", "Soy": "I am a", "con formación en tu área de estudio y experiencia en tu rubro. Acá va una presentación corta: quién sos, qué hacés y cómo ayudás a quienes trabajan con vos.": "with training in your field of study and experience in your industry. A short introduction goes here: who you are, what you do and how you help the people you work with.", "También podés sumar experiencia complementaria, tus fortalezas y el tipo de oportunidades que buscás. Un texto claro, directo y en primera persona.": "You can also add complementary experience, your strengths and the kind of opportunities you are looking for. A clear, direct text in the first person.", "Comunicación": "Communication", "Responsabilidad": "Responsibility", "Trabajo en equipo": "Teamwork", "Adaptabilidad": "Adaptability", "Certificación destacada": "Key certification", "Licencia de conducir": "Driver's license", "Valor agregado": "Added value", "Tu fortaleza principal:": "Your main strength:", "describí en una o dos líneas qué te distingue del resto.": "describe in one or two lines what sets you apart.", "Tu diferencial:": "Your edge:", "una experiencia, método o enfoque propio que aporte valor.": "an experience, method or approach of your own that adds value.", "Versatilidad y movilidad:": "Versatility and mobility:", "habilidades complementarias y disponibilidad.": "complementary skills and availability.", "Trayectoria": "Work", "laboral": "experience", "Recorrido profesional por tus áreas de trabajo.": "Your professional path across your areas of work.", "Todos": "All", "Área principal": "Main area", "Área secundaria": "Secondary area", "Complementaria": "Complementary", "Mes Año – Actualidad": "Month Year – Present", "Institución o empresa 1": "Institution or company 1", "Cargo actual": "Current position", "Breve descripción del puesto y de tus responsabilidades principales.": "Short description of the role and your main responsibilities.", "Tarea o logro destacado.": "Key task or achievement.", "Mes Año – Mes Año": "Month Year – Month Year", "Institución o empresa 2": "Institution or company 2", "Cargo o función": "Position or role", "Descripción del trabajo realizado y del rol que cumpliste en el equipo.": "Description of the work done and the role you played in the team.", "Resultado o aporte concreto.": "Concrete result or contribution.", "Otra tarea o logro relevante.": "Another relevant task or achievement.", "Año": "Year", "Institución o empresa 3": "Institution or company 3", "Descripción breve de la experiencia y de las tareas desempeñadas.": "Short description of the experience and the tasks performed.", "Año – Año": "Year – Year", "Proyecto o trabajo independiente": "Project or freelance work", "Rol desempeñado": "Role performed", "Contá de qué trató el proyecto y cuál fue tu participación.": "Tell what the project was about and what your part was.", "Mes Año": "Month Year", "Institución o empresa 4": "Institution or company 4", "Descripción breve de las tareas realizadas.": "Short description of the tasks performed.", "Experiencia previa": "Previous experience", "Institución o empresa 5": "Institution or company 5", "Experiencia complementaria": "Complementary experience", "Experiencia complementaria 1": "Complementary experience 1", "Área o rubro": "Area or industry", "Tareas que te dieron versatilidad y capacidad de trabajo en equipo.": "Tasks that gave you versatility and teamwork skills.", "Tarea o responsabilidad 1.": "Task or responsibility 1.", "Tarea o responsabilidad 2.": "Task or responsibility 2.", "Tarea o responsabilidad 3.": "Task or responsibility 3.", "Oficios y otros trabajos": "Trades and other jobs", "Experiencia complementaria 2": "Complementary experience 2", "Oficios o trabajos que te dieron adaptación y autonomía.": "Trades or jobs that gave you adaptability and autonomy.", "Habilidades &": "Skills &", "competencias": "competencies", "Lo que sabés hacer y cómo lo aplicás en cada trabajo.": "What you can do and how you apply it in each job.", "Competencias principales": "Core competencies", "Las habilidades centrales de tu profesión.": "The central skills of your profession.", "Habilidad principal 1": "Core skill 1", "Habilidad principal 2": "Core skill 2", "Habilidad principal 3": "Core skill 3", "Resolución de problemas": "Problem solving", "Complementarias": "Complementary", "Versatilidad para distintos entornos de trabajo.": "Versatility for different work environments.", "Atención al público": "Customer service", "Herramienta o software": "Tool or software", "Idioma": "Language", "Organización": "Organization", "Habilidad técnica 1": "Technical skill 1", "Habilidad técnica 2": "Technical skill 2", "Diseño gráfico": "Graphic design", "Formación &": "Education &", "certificaciones": "certifications", "Formación académica": "Academic education", "Título universitario o terciario": "University or vocational degree", "Universidad o institución": "University or institution", "Estudios secundarios": "Secondary education", "Nombre de la institución": "Name of the institution", "Completo": "Completed", "Estudios primarios": "Primary education", "Certificación o carnet": "Certification or card", "Vigente": "Valid", "Categoría": "Category", "Cursos y capacitaciones": "Courses and training", "Curso o capacitación 1": "Course or training 1", "Curso o capacitación 2": "Course or training 2", "Curso o capacitación 3": "Course or training 3", "Curso o capacitación 4": "Course or training 4", "Curso o capacitación 5": "Course or training 5", "Institución": "Institution", "Institución · Año": "Institution · Year", "Taller o seminario": "Workshop or seminar", "Hablemos y": "Let's talk and", "trabajemos": "work together", "¿Tenés un proyecto o una oportunidad en mente? Escribime.": "Got a project or an opportunity in mind? Write to me.", "Teléfono / WhatsApp": "Phone / WhatsApp", "Email": "Email", "Ubicación": "Location", "Ciudad, Provincia": "City, State", "Referencias laborales": "Work references", "Disponibles a solicitud": "Available on request", "WhatsApp": "WhatsApp", "Enviar mail": "Send email", "© 2026 \"@rebelkidfbrii\". Todos los derechos reservados.": "© 2026 \"@rebelkidfbrii\". All rights reserved.", "Ciudad, País": "City, Country", "Abrir menú": "Open menu", "Copiar teléfono": "Copy phone", "Copiar email": "Copy email", "Espacio para foto de perfil": "Profile photo space", "Acá se descarga tu currículum": "Your résumé downloads here", "Teléfono copiado": "Phone copied", "Email copiado": "Email copied", "Acá se abre WhatsApp con tu número y un mensaje ya escrito": "WhatsApp opens here with your number and a ready-made message"}));
const EN2={"Código": "Code", "Foco": "Spotlight", "Fucsia": "Fuchsia", "Café": "Brown", "Índigo": "Indigo", "Esmeralda": "Emerald", "Bordó": "Burgundy", "Retro": "Retro", "Robusta": "Sturdy", "Cálida": "Warm", "Rombos": "Diamonds", "Rayos": "Rays", "Tablero": "Checkerboard", "Beneficios": "Benefits", "Bienvenido/a a la preview de portafolios virtuales": "Welcome to the virtual portfolio preview", "Así puede verse tu portafolio. Probá distintos colores y elegí el que más vaya con vos.": "This is how your portfolio could look. Try different colors and pick the one that suits you best.", "Probalo con tu nombre": "Try it with your name", "Se ve en vivo en la preview. Si compartís tu combinación o pedís tu portafolio, estos datos viajan en el link y en el mensaje.": "Shown live in the preview. If you share your combination or request your portfolio, these details travel in the link and in the message.", "Tu nombre": "Your name", "Tu profesión": "Your profession", "Tu ciudad": "Your city", "Ejemplo completo por rubro": "Full example by industry", "Cargá un perfil de muestra para imaginar el resultado final. Tu nombre, profesión y ciudad se ponen encima.": "Load a sample profile to picture the final result. Your name, profession and city go on top of it.", "Gastronomía": "Food & hospitality", "Salud": "Health", "Tecnología": "Technology", "Sin ejemplo": "No example", "Ver cómo queda": "See how it looks", "Sorprendeme": "Surprise me", "Empezar de nuevo": "Start over", "Vista de celular": "Phone view", "Mirá la portada como la verán tus contactos.": "See the cover page as your contacts will see it.", "Verde": "Green", "Azul": "Blue", "Violeta": "Violet", "Rojo": "Red", "Negro": "Black", "Blanco": "White", "Rosa": "Pink", "Naranja": "Orange", "Amarillo": "Yellow", "Turquesa": "Teal", "Lima": "Lime", "Modo claro u oscuro": "Light or dark mode", "Oscuro": "Dark", "Claro": "Light", "Tipografía": "Typography", "Elegante": "Elegant", "Moderna": "Modern", "Creativa": "Creative", "Técnica": "Technical", "Amigable": "Friendly", "Impacto": "Impact", "Geométrica": "Geometric", "Clásica": "Classic", "Futurista": "Futuristic", "Fondo": "Background", "Cuadrícula": "Grid", "Liso": "Plain", "Puntos": "Dots", "Ondas": "Waves", "Malla": "Mesh", "Franjas": "Stripes", "Papel": "Paper", "Foto de perfil (Paquete completo +)": "Profile photo (Complete package +)", "Sin foto": "No photo", "Con foto": "With photo", "Tu combinación": "Your combination", "Compartir mi combinación": "Share my combination", "Ver planes y precios": "See plans and prices", "Salir de la vista de celular": "Exit phone view", "¿Por qué un portafolio virtual?": "Why a virtual portfolio?", "Tu perfil profesional siempre disponible, a un link de distancia.": "Your professional profile, always available, one link away.", "Ir a los planes": "Go to the plans", "Preguntas frecuentes": "Frequently asked questions", "Beneficios de tener el tuyo": "Benefits of having your own", "Siempre disponible": "Always available", "Tu perfil online las 24 horas, para que lo vea quien quiera, cuando quiera.": "Your profile online 24/7, so anyone can see it whenever they want.", "Se comparte con un toque": "Shared with one tap", "Un link o un QR y listo: por WhatsApp, redes o mail.": "A link or a QR code and you are done: by WhatsApp, social media or email.", "Se actualiza al instante": "Updates instantly", "Nuevo trabajo o curso: se agrega sin reimprimir nada.": "New job or course: it gets added without reprinting anything.", "Muestra mucho más": "Shows much more", "Experiencia, habilidades, formación y contacto directo en un solo lugar.": "Experience, skills, education and direct contact in one place.", "Se ve bien en el celular": "Looks great on your phone", "Diseño adaptable, pensado para abrirse desde el teléfono.": "Responsive design, made to be opened from a phone.", "Con tu estilo": "In your style", "Colores y contenido a tu medida, para una imagen profesional y propia.": "Colors and content tailored to you, for a professional image of your own.", "Portafolio virtual vs. CV impreso": "Virtual portfolio vs. printed CV", "Portafolio virtual": "Virtual portfolio", "CV impreso": "Printed CV", "Alcance": "Reach", "Llega a cualquiera, en cualquier lugar": "Reaches anyone, anywhere", "Solo a quien se lo entregás": "Only the people you hand it to", "Actualización": "Updates", "En minutos, sin costo de impresión": "In minutes, with no printing cost", "Hay que reimprimir": "Has to be reprinted", "WhatsApp, mail y llamada con un toque": "WhatsApp, email and calls with one tap", "Hay que copiar los datos a mano": "Details have to be copied by hand", "Contenido": "Content", "Secciones, filtros y descarga de CV": "Sections, filters and CV download", "Una hoja con espacio limitado": "One sheet with limited space", "Durabilidad": "Durability", "No se pierde ni se arruga": "It cannot get lost or crumpled", "Se desgasta y se pierde": "It wears out and gets lost", "Imagen": "Image", "Diseño moderno y personalizado": "Modern, personalized design", "Formato fijo y común": "Fixed, generic format", "Tarjetas de presentación con QR personalizado": "Business cards with a personalized QR code", "Escaneá para ver mi portafolio": "Scan to view my portfolio", "También hacemos tarjetas con tus datos y un QR que abre tu portafolio: lo escanean y tu perfil laboral completo queda en su celular, listo para consultar cuando quieran.": "We also make cards with your details and a QR code that opens your portfolio: they scan it and your full professional profile ends up on their phone, ready whenever they want to look.", "Probá el color de la tarjeta": "Try the card color", "El QR de este ejemplo es ilustrativo y no abre ningún sitio.": "The QR code in this example is for illustration only and does not open any site.", "Cómo funciona": "How it works", "Me contás sobre vos": "Tell me about yourself", "Me pasás tu CV o tus datos: experiencia, estudios y habilidades. Sumás la foto si tu plan la incluye y los colores que te gusten.": "You send me your CV or your details: experience, studies and skills. You add a photo if your plan includes it, and the colors you like.", "Lo hacés en unos 10 minutos": "Takes about 10 minutes", "Armo tu borrador": "I build your draft", "Cargo todo en el diseño y te muestro cómo queda tu portafolio para que lo revises.": "I load everything into the design and show you how your portfolio looks so you can review it.", "1 a 3 días": "1 to 3 days", "Ajustamos los detalles": "We fine-tune the details", "Me pedís los cambios que necesites: textos, colores u orden de las secciones. Tenés 20 días hábiles para pedirlos.": "You ask for the changes you need: texts, colors or section order. You have 20 business days to request them.", "Según los cambios": "Depends on the changes", "Lo recibís y lo compartís": "You receive it and share it", "Te entrego el link de tu portafolio, y la tarjeta con QR si elegiste el Paquete completo +. Listo para mandar por WhatsApp o redes.": "I hand you the link to your portfolio, plus the QR card if you chose the Complete package +. Ready to send by WhatsApp or social media.", "El mismo día de la aprobación": "The same day you approve it", "¿Qué necesito para empezar?": "What do I need to get started?", "¿Cuánto tarda en estar listo?": "How long does it take?", "¿Puedo pedir cambios?": "Can I request changes?", "¿Qué pasa después de que me lo entregan?": "What happens after it is delivered?", "¿Qué diferencia hay entre los dos paquetes?": "What is the difference between the two packages?", "¿Cómo lo comparto?": "How do I share it?", "¿Se ve bien en el celular?": "Does it look good on a phone?", "¿Puedo probar cómo queda antes de pedirlo?": "Can I try it out before ordering?", "¿Qué pasa con mis datos?": "What happens with my data?", "¿Cómo hago el pedido y el pago?": "How do I place the order and pay?", "Elegí tu plan": "Choose your plan", "Comparación de los paquetes": "Package comparison", "Paquete completo": "Complete package", "Paquete completo +": "Complete package +", "Colores": "Colors", "3 (verde, azul y violeta)": "3 (green, blue and violet)", "16 (los 3 anteriores y 13 más)": "16 (the 3 above plus 13 more)", "Modo claro y oscuro": "Light and dark mode", "En los 3 colores": "In the 3 colors", "En todos los colores": "In every color", "Tipografías": "Typefaces", "Fondos": "Backgrounds", "Sí": "Yes", "Foto de perfil": "Profile photo", "Tarjeta con QR personalizado": "Card with personalized QR", "Precio": "Price", "Tu combinación en la preview": "Your combination in the preview", "Recomendado para tu combinación": "Recommended for your combination", "Portafolio virtual como esta preview": "Virtual portfolio like this preview", "3 colores a elección (verde, azul y violeta), cada uno en modo claro y oscuro": "3 colors of your choice (green, blue and violet), each in light and dark mode", "3 fondos a elección (cuadrícula, aurora y liso)": "3 backgrounds of your choice (grid, aurora and plain)", "3 tipografías a elección (base, Elegante y Moderna)": "3 typefaces of your choice (Base, Elegant and Modern)", "Contacto por WhatsApp y mail": "Contact by WhatsApp and email", "Sin foto de perfil": "No profile photo", "Sin tarjeta de presentación con QR": "No business card with QR code", "Elegir este plan": "Choose this plan", "11% OFF en tu primera compra": "11% OFF your first purchase", "Todo lo del paquete completo": "Everything in the Complete package", "13 colores más: rojo, negro, blanco, rosa, naranja, amarillo, turquesa, lima, fucsia, café, índigo, esmeralda y bordó (16 en total)": "13 more colors: red, black, white, pink, orange, yellow, teal, lime, fuchsia, brown, indigo, emerald and burgundy (16 in total)", "Foto de perfil a elección": "Profile photo of your choice", "Los 16 fondos a elección": "All 16 backgrounds of your choice", "Modo claro y oscuro en todos los colores y las 16 tipografías a elección": "Light and dark mode in every color, and all 16 typefaces of your choice", "Tarjeta de presentación con QR personalizado": "Business card with a personalized QR code", "Quiero el mío": "I want mine", "Escribir por WhatsApp": "Message me on WhatsApp", "Pedí tu portafolio virtual": "Request your virtual portfolio", "Dejame tus datos y te respondo por mail para coordinar.": "Leave me your details and I will reply by email to coordinate.", "form::Nombre": "Name", "Plan de interés": "Plan of interest", "Quiero consultar": "I just want to ask a question", "Paquete completo ($15.000 ARS)": "Complete package ($15,000 ARS)", "Paquete completo + ($19.500 ARS)": "Complete package + ($19,500 ARS)", "Mensaje": "Message", "Enviar mensaje": "Send message", "Cerrar": "Close", "Preview de portafolios virtuales": "Virtual portfolio preview", "Verde (base)": "Green (base)", "Ej: Lucía Fernández": "E.g. Lucía Fernández", "Ej: Diseñadora gráfica": "E.g. Graphic designer", "Ej: Rosario, Santa Fe": "E.g. Rosario, Santa Fe", "Vista de celular de tu portafolio": "Phone view of your portfolio", "Link de tu combinación copiado": "Your combination link was copied", "Cargamos la combinación del link": "We loaded the combination from the link"};
Object.entries(EN2).forEach(([k,v])=>EN.set(k,v));
Object.entries({"Peluquería": "Hairdressing", "Construcción": "Construction", "Educación": "Education"}).forEach(([k,v])=>EN.set(k,v));
Object.entries({"Política de privacidad y recolección de datos": "Privacy policy and data collection", "Política de privacidad": "Privacy policy", "Leí y acepto": "I have read and accept", "Quién es el responsable": "Who is responsible", "Qué datos recolecto y para qué": "What data I collect and why", "Qué se guarda en tu navegador": "What is stored in your browser", "Con quién se comparten los datos": "Who the data is shared with", "Cuánto tiempo conservo tus datos": "How long I keep your data", "Tus derechos": "Your rights", "Menores de edad": "Minors", "Aviso legal": "Legal notice", "Cambios en esta política": "Changes to this policy"}).forEach(([k,v])=>EN.set(k,v));
Object.entries({"Quién está detrás": "Who is behind this", "Desarrollador web · 21 años · Bahía Blanca, Buenos Aires": "Web developer · 21 · Bahía Blanca, Buenos Aires", "Sin límite de espacio": "No space limit", "Oficios, diplomas, estudios y experiencia en un solo lugar, sin recortar nada.": "Trades, diplomas, studies and experience in one place, with nothing cut out.", "Más humano": "More human", "Tu foto, tu estilo y tu forma de contacto: una persona, no una hoja con datos.": "Your photo, your style and your way of being contacted: a person, not a sheet of facts.", "Siempre al día": "Always up to date", "Sumás un trabajo o un curso y se actualiza al instante. Lo ve cualquiera con un link.": "Add a job or a course and it updates instantly. Anyone can see it with a link.", "Diseño responsive": "Responsive design", "¿Tengo que pagar un hosting?": "Do I have to pay for hosting?"}).forEach(([k,v])=>EN.set(k,v));
Object.entries({"¿Querés enterarte de las novedades del proyecto? Estamos en la versión v12.26.":"Want to hear about project updates? We are on version v12.26.","Avisame":"Notify me","Tu email":"Your email","tu@email.com":"you@email.com"}).forEach(([k,v])=>EN.set(k,v));
EN.set('Ciudad, País','City, Country');EN.set('· Disponible para nuevas oportunidades','· Open to new opportunities');EN.set('Nombre Apellido','First Last');EN.set('Aviso de privacidad','Privacy notice');
Object.entries({"Proyectos":"Projects","Proyectos &":"Projects &","galería":"gallery","Una selección de tus trabajos más representativos.":"A selection of your most representative work.","Proyecto destacado 1":"Featured project 1","Proyecto destacado 2":"Featured project 2","Proyecto destacado 3":"Featured project 3","Trabajo personal":"Personal work","Proyecto en equipo":"Team project","Trabajo para un cliente":"Client work","Breve descripción del trabajo y de tu participación.":"Short description of the work and your role.","Fotografía":"Photography","Diseño textil":"Textile design","Copiar mi combinación como texto":"Copy my combination as text"}).forEach(([k,v])=>EN.set(k,v));
function tr(s){return LANG==='en'&&EN.has(s)?EN.get(s):s}
const origTx=new Map(),origAt=new Map(),origHtml=new Map();
const TRSEL='#fabs,#pp,#bp,#cf,#priv,#pvb,#ph,header,main,footer';
const DYN='#ch,#mh,#th,#bh,#sp,#n1,#n2,#sc,#sc2,#cm,#nlm,#toast,#p1,#p2,#po,#t1,#t2,.vmore,#pgc,#plan option[value^="Paquete"]';
const SKIPSEL='[data-en],'+DYN;
const ATTRS=['aria-label','placeholder','title'];
function setLang(l){
  LANG=l;document.documentElement.lang=l;
  document.querySelectorAll(TRSEL).forEach(el=>{
    el.lang=l;
    el.querySelectorAll('[data-en]').forEach(e=>{
      if(!origHtml.has(e))origHtml.set(e,e.innerHTML);
      e.innerHTML=l==='en'?e.dataset.en:origHtml.get(e);
    });
    const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return(!p||p.closest(SKIPSEL))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
    let n;
    while(n=w.nextNode()){
      if(!origTx.has(n))origTx.set(n,n.nodeValue);
      const o=origTx.get(n),m=o.match(/^(\s*)([\s\S]*?)(\s*)$/),c=n.parentElement.dataset.c;
      let v;if(l==='en'){v=c&&EN.get(c+'::'+m[2]);if(v==null)v=EN.get(m[2])}
      n.nodeValue=v!=null?m[1]+v+m[3]:o;
    }
    [el,...el.querySelectorAll('[aria-label],[placeholder],[title]')].forEach(a=>{
      if(a.tagName==='IFRAME')return;
      ATTRS.forEach(at=>{
        if(!a.hasAttribute(at))return;
        let rec=origAt.get(a);if(!rec){rec={};origAt.set(a,rec)}
        if(!(at in rec))rec[at]=a.getAttribute(at);
        const o=rec[at];a.setAttribute(at,l==='en'&&EN.has(o)?EN.get(o):o);
      });
    });
  });
  document.querySelectorAll('#lg span[data-l]').forEach(x=>x.classList.toggle('on',x.dataset.l===l));
  if(phoneFrame)phoneFrame.title=L('Vista de celular de tu portafolio','Phone view of your portfolio');
  if(SMP)exApply();
  applyMe();
  applyCur();
  hints();
  if(!EMB)try{localStorage.setItem('pv-lang',l)}catch(e){}
  try{renderSummary()}catch(e){}
}
document.getElementById('lg').onclick=()=>setLang(LANG==='es'?'en':'es');
let sl;try{sl=localStorage.getItem('pv-lang')}catch(e){}
if(sl==='en')setLang('en');
// ---- botón de WhatsApp de la demo: muestra el aviso en lugar de abrir un número
document.getElementById('cwa').onclick=e=>{e.preventDefault();toast('Acá se abre WhatsApp con tu número y un mensaje ya escrito','fa-circle-check')};
// ---- aparición al hacer scroll
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const sel='.hero .wrap>*,.sh,main .card,.chip';
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll(sel).forEach(el=>{
    const sib=[...el.parentElement.children].filter(x=>x.matches(sel));
    el.style.setProperty('--d',Math.min(sib.indexOf(el),5)*70+'ms');
    el.classList.add('rv');io.observe(el);
  });
}

// ---- resumen de la combinación, plan recomendado y link para compartir
const nmTx=b=>[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim();
const esT=n=>(origTx.has(n)?origTx.get(n):n.nodeValue).trim();
const nmTxE=b=>[...b.childNodes].filter(n=>n.nodeType===3).map(esT).join(' ').trim();
function combo(){return{t:root.dataset.theme,m:root.dataset.mode,f:root.dataset.font||'base',b:root.dataset.bg,p:!av.hidden}}
function comboInfo(){
  const c=combo(),en=LANG==='en';
  const cb=document.querySelector('#pp .sw[data-t="'+c.t+'"]'),col=nmTx(cb),colE=nmTxE(cb),colPlus=cb.dataset.p==='1';
  const fb=document.querySelector('.ft[data-f="'+c.f+'"]'),fsp=fb.querySelector('span'),ft=fsp.textContent.trim(),ftE=esT(fsp.firstChild),ftPlus=fb.dataset.p==='1';
  const bb=document.querySelector('.bgb[data-b="'+c.b+'"]');
  const bgn=nmTx(bb),bgE=nmTxE(bb),bgPlus=bb.dataset.p==='1';
  const nat=c.t==='white'?'light':'dark';
  const modePlus=colPlus&&c.m!==nat;
  const modeN=c.m==='light'?L('Claro','Light'):L('Oscuro','Dark'),modeE=c.m==='light'?'Claro':'Oscuro';
  const chips=[{x:'Color '+col,up:colPlus},{x:L('Modo ','Mode ')+modeN,up:modePlus},{x:L('Fondo ','Background ')+bgn,up:bgPlus},{x:L('Tipografía ','Typography ')+ft,up:ftPlus},{x:c.p?L('Con foto','With photo'):L('Sin foto','No photo'),up:c.p}];
  const plus=[];
  if(colPlus)plus.push('color '+col.toLowerCase());
  if(modePlus)plus.push(en?modeN.toLowerCase()+' mode in '+col.toLowerCase():'modo '+modeN.toLowerCase()+' en '+col.toLowerCase());
  if(bgPlus)plus.push(L('fondo ','background ')+bgn);
  if(ftPlus)plus.push(L('tipografía ','typography ')+ft.toLowerCase());
  if(c.p)plus.push(L('foto de perfil','profile photo'));
  const def=c.t==='green'&&c.m==='dark'&&c.f==='base'&&c.b==='grid'&&!c.p;
  // el texto para el mensaje al dueño va siempre en español
  const text='color '+colE+' (modo '+modeE.toLowerCase()+'), fondo '+bgE+', tipografía '+ftE.toLowerCase()+', '+(c.p?'con':'sin')+' foto de perfil';
  return{c,chips,plus,def,text,me:meText(),ex:SMP?EJ[SMP].lb:''};
}
function shareURL(){
  const c=combo(),q=new URLSearchParams();
  q.set('t',c.t);q.set('m',c.m);if(c.f!=='base')q.set('f',c.f);q.set('b',c.b);if(c.p)q.set('p','1');if(SMP)q.set('e',SMP);if(ME.n)q.set('n',ME.n);if(ME.r)q.set('r',ME.r);if(ME.c)q.set('c',ME.c);if(LANG==='en')q.set('l','en');if(CUR==='USD')q.set('cur','usd');
  const cn=document.querySelector('link[rel=canonical]');
  const base=/^https?:/.test(location.href)?location.href.split(/[?#]/)[0]:(cn?cn.href:location.href.split(/[?#]/)[0]);
  return base+'?'+q.toString();
}
function renderSummary(){
  const i=comboInfo();
  const h=i.chips.map(k=>'<span'+(k.up?' class="up"':'')+'>'+k.x+'</span>').join('');
  document.getElementById('sc').innerHTML=h;document.getElementById('sc2').innerHTML=h;
  const need=i.plus.length>0;
  document.getElementById('sp').innerHTML=need?L('Usa elementos del <b>Paquete completo +</b> (los marcados con +).','Uses elements from the <b>Complete package +</b> (the ones marked with +).'):L('Incluida en el <b>Paquete completo</b>.','Included in the <b>Complete package</b>.');
  const n1=document.getElementById('n1'),n2=document.getElementById('n2'),pk=document.querySelectorAll('.pk');
  if(need){n1.className='nt wn';n1.textContent=L('Tu combinación usa: ','Your combination uses: ')+i.plus.join(', ')+L('. Eso es del Paquete completo +.','. That is part of the Complete package +.')}
  else{n1.className='nt ok';n1.textContent=L('Incluye tu combinación actual.','Includes your current combination.')}
  n2.className='nt ok';n2.textContent=L('Incluye todo lo que elegiste.','Includes everything you chose.');
  pk[0].classList.toggle('rec',!need&&!i.def);pk[1].classList.toggle('rec',need);
  const bits=[];if(!i.def)bits.push('Mi combinación: '+i.text+'.');if(i.me)bits.push('Mis datos: '+i.me+'.');if(i.ex)bits.push('Rubro de ejemplo: '+i.ex+'.');
  const msg='Hola! Vi la preview de portafolios virtuales y quiero el mío.'+(bits.length?' '+bits.join(' ')+' '+shareURL():'');
  document.getElementById('wa').href='https://wa.me/'+WA_NUM+'?text='+encodeURIComponent(msg);
  document.getElementById('fwa').href=document.getElementById('wa').href;
  syncPhone();
}
const moS=new MutationObserver(renderSummary);
moS.observe(root,{attributes:true,attributeFilter:['data-theme','data-mode','data-font','data-bg']});
moS.observe(av,{attributes:true,attributeFilter:['hidden']});
let lastAuto='';
function openForm(plan){
  const i=comboInfo(),m=cform.elements.message,sel=document.getElementById('plan');
  if(plan)sel.value=plan;else if(!i.def)sel.value=i.plus.length?'Paquete completo +':'Paquete completo';
  const ab=[];if(!i.def)ab.push('Esta es mi combinación de la preview: '+i.text+'.');if(i.me)ab.push('Mis datos: '+i.me+'.');if(i.ex)ab.push('Rubro de ejemplo: '+i.ex+'.');
  const auto=ab.length?'Hola! '+ab.join(' '):'';
  if(m.value.trim()===''||m.value===lastAuto){m.value=auto;lastAuto=auto}
  document.getElementById('cl').value=(i.def&&!i.me&&!i.ex)?'':shareURL();
  cf.showModal();
}
async function shareCombo(){
  const u=shareURL();
  if(navigator.share){
    try{await navigator.share({title:L('Mi portafolio virtual','My virtual portfolio'),text:L('Mirá la combinación que elegí para mi portafolio virtual:','Check out the combination I picked for my virtual portfolio:'),url:u});return}
    catch(e){if(e&&e.name==='AbortError')return}
  }
  copy(u,'Link de tu combinación copiado');
}
document.getElementById('sh').onclick=shareCombo;
// ---- ejemplo completo por rubro (perfiles de muestra, en español)
const EJ={
gastro:{lb:'Gastronomía',n:'Martina Quiroga',r:'Cocinera profesional',c:'Mendoza, Argentina',
ro:['Cocina de autor','Gestión de equipos'],sl:'Cocina con identidad: sabor, orden y trabajo en equipo en cada servicio.',
ah:'Cocinera con 8 años de experiencia en restaurantes, hoteles y eventos.',
a1:' con formación terciaria en gastronomía. Trabajé en cocinas de alto volumen, armé cartas de temporada y coordiné equipos de hasta 12 personas.',
a2:'Busco sumarme a un proyecto gastronómico donde pueda aportar creatividad, orden y buen clima de trabajo.',
ch:['Cocina caliente','Pastelería','Costos y stock','Liderazgo','Manipulación de alimentos','Licencia de conducir'],
hl:[['Producto local:','platos de autor con ingredientes de la región.'],['Orden en servicio:','organización de la partida y control de tiempos.'],['Disponibilidad:','horarios rotativos, fines de semana y temporada alta.']],
fl:['Cocina','Salón y barra','Eventos'],
ex:[['a','2022 – Actualidad','Restaurante Raíz','Jefa de partida','Coordino la cocina caliente y el pase en un salón de 80 cubiertos.',['Carta de temporada con producto local.','Menos desperdicio gracias al control de stock.']],
['a','2019 – 2022','Hotel Andes','Cocinera','Desayunos, banquetes y servicio a la carta.',['Servicio para eventos de hasta 200 personas.']],
['b','2018 – 2019','Bar Malbec','Barista y servicio de barra','Atención de barra y salón en horarios pico.',['Café de especialidad y coctelería básica.']],
['b','2017 – 2018','Café Plaza','Ayudante de cocina','Mise en place y pastelería diaria.',[]],
['c','Temporada 2024','Catering Sabores','Cocinera de eventos','Producción de menús para casamientos y eventos corporativos.',['Trabajo en equipo bajo presión.','Logística y armado en el lugar.']]],
tg:[['Cocina caliente','Pastelería','Mise en place','Costos y stock','Armado de cartas','Trabajo bajo presión'],['Atención al público','Barista','Coctelería básica','Inglés básico','Planilla de stock','Organización']],
ed:[['Tecnicatura en Gastronomía','Instituto Cuyo','2018'],['Bachiller en Economía','Escuela Nº 4-012','Completo'],['Estudios primarios','Escuela Nº 1-345','Completo']],
ce:[['Carnet de manipulación de alimentos','Vigente'],['Licencia de conducir','Categoría B1']],
cu:[['Cocina de autor','Escuela de Cocineros'],['Pastelería profesional','Instituto Cuyo'],['Costos gastronómicos','Cámara de Turismo'],['Inglés para el servicio','Centro de Idiomas · 2023']]},
salud:{lb:'Salud',n:'Camila Sosa',r:'Kinesióloga',c:'Rosario, Argentina',
ro:['Rehabilitación deportiva','Atención domiciliaria'],sl:'Acompaño a cada paciente con un plan claro para recuperar movimiento y bienestar.',
ah:'Kinesióloga con 6 años de experiencia en rehabilitación y atención domiciliaria.',
a1:' graduada de la Universidad Nacional de Rosario. Trabajo con pacientes de todas las edades, combinando ejercicio terapéutico, educación y seguimiento personalizado.',
a2:'Busco sumar mi experiencia a un centro de salud o equipo interdisciplinario que priorice la atención cercana.',
ch:['Trato con pacientes','Empatía','Trabajo interdisciplinario','Historia clínica','Primeros auxilios','Licencia de conducir'],
hl:[['Plan a medida:','objetivos claros y seguimiento de cada etapa.'],['Enfoque deportivo:','recuperación de lesiones y prevención.'],['Movilidad:','atención en consultorio y a domicilio.']],
fl:['Clínica','Domiciliaria','Deporte'],
ex:[['a','2021 – Actualidad','Centro Kinésico Litoral','Kinesióloga','Rehabilitación traumatológica y deportiva en consultorio.',['Más de 40 pacientes por mes.','Planes de ejercicio terapéutico a medida.']],
['a','2019 – 2021','Clínica Del Parque','Kinesióloga de guardia','Atención de pacientes internados y ambulatorios.',['Trabajo junto a traumatólogos y enfermería.']],
['b','2020 – Actualidad','Atención domiciliaria','Kinesióloga independiente','Sesiones a domicilio para adultos mayores y posoperatorios.',['Seguimiento y registro de la evolución.']],
['b','2019','Obra social Salud Sur','Prestadora','Atención de afiliados con derivación médica.',[]],
['c','2018 – 2019','Club Atlético Rosario','Kinesióloga de juveniles','Prevención de lesiones y recuperación de deportistas.',['Entrenamiento de movilidad y fuerza.','Charlas de prevención para entrenadores.']]],
tg:[['Evaluación funcional','Ejercicio terapéutico','Rehabilitación deportiva','Terapia manual','Seguimiento de pacientes','Educación al paciente'],['Historia clínica','Trabajo en equipo','Atención domiciliaria','Primeros auxilios','Paquete Office','Organización']],
ed:[['Licenciatura en Kinesiología','Universidad Nacional de Rosario','2018'],['Bachiller en Ciencias Naturales','Escuela Nº 3-210','Completo'],['Estudios primarios','Escuela Nº 1-120','Completo']],
ce:[['Matrícula profesional','Vigente'],['Licencia de conducir','Categoría B1']],
cu:[['RCP y primeros auxilios','Cruz Roja'],['Rehabilitación deportiva','Colegio de Kinesiólogos'],['Kinesiología respiratoria','Hospital Provincial'],['Ejercicio terapéutico','Universidad Nacional · 2023']]},
tech:{lb:'Tecnología',n:'Nicolás Paz',r:'Desarrollador web',c:'Buenos Aires, Argentina',
ro:['Frontend y diseño web','Proyectos freelance'],sl:'Construyo sitios rápidos, claros y fáciles de mantener para negocios y marcas personales.',
ah:'Desarrollador web con 5 años creando sitios y aplicaciones para clientes de distintos rubros.',
a1:' con base en frontend y experiencia en proyectos freelance y de equipo. Cuido el diseño, la velocidad y la experiencia de uso en el celular.',
a2:'Busco un equipo de producto donde seguir creciendo y aportar código limpio y buena comunicación.',
ch:['JavaScript','HTML y CSS','Diseño responsive','Git y GitHub','Resolución de problemas','Inglés técnico'],
hl:[['Entrega prolija:','código claro, documentado y fácil de mantener.'],['Foco en el usuario:','sitios rápidos que se ven bien en el celular.'],['Autonomía:','trabajo remoto con buena comunicación.']],
fl:['Empresa','Freelance','Soporte'],
ex:[['a','2023 – Actualidad','Estudio Pixel','Desarrollador frontend','Sitios y tiendas online para los clientes del estudio.',['Mejoras de velocidad de carga en sitios existentes.','Trabajo en equipo con diseño y producto.']],
['a','2021 – 2023','Startup Nube','Desarrollador web junior','Mantenimiento de una plataforma web y nuevas funciones.',['Integración con APIs de pago.']],
['b','2020 – Actualidad','Proyectos independientes','Desarrollador freelance','Portafolios, landings y sistemas a medida para pequeños negocios.',['Más de 20 sitios entregados.']],
['b','2020','Agencia Norte','Pasante de desarrollo','Maquetado y correcciones en sitios de clientes.',[]],
['c','2019 – 2020','Soporte técnico','Técnico de soporte','Atención de consultas y resolución de problemas de usuarios.',['Documentación de soluciones frecuentes.','Comunicación clara con personas no técnicas.']]],
tg:[['JavaScript','HTML y CSS','React','Node.js','Git y GitHub','APIs REST'],['Diseño responsive','Figma','SEO básico','Inglés técnico','Metodologías ágiles','Comunicación']],
ed:[['Tecnicatura en Desarrollo de Software','Instituto Politécnico','2021'],['Bachiller en Informática','Escuela Técnica Nº 7','Completo'],['Estudios primarios','Escuela Nº 12','Completo']],
ce:[['Certificación en JavaScript','Vigente'],['Licencia de conducir','Categoría B1']],
cu:[['React desde cero','Plataforma online'],['Diseño UX/UI','Escuela de Diseño'],['Git y trabajo en equipo','Bootcamp Code'],['Inglés técnico','Instituto de Idiomas · 2024']]},
peluqueria:{"lb": "Peluquería", "n": "Nicolás Paredes", "r": "Peluquero y colorista", "c": "Mar del Plata, Argentina", "ro": ["Colorimetría", "Barbería"], "sl": "Cortes y color con criterio: cada cliente se va con un estilo que le queda bien y que puede mantener.", "ah": "Peluquero con 7 años de experiencia en salones, barbería y atención a domicilio.", "a1": " con formación en peluquería profesional y colorimetría. Trabajé en salones de mucho movimiento, atendí clientes de todas las edades y me especialicé en cortes masculinos, barba y color.", "a2": "Busco sumarme a un salón o barbería donde pueda aportar técnica, buen trato y compromiso con cada cliente.", "ch": ["Cortes y peinados", "Colorimetría", "Barbería", "Atención al cliente", "Higiene y bioseguridad", "Licencia de conducir"], "hl": [["Color a medida:", "diagnóstico y fórmula pensados para cada tipo de cabello."], ["Barbería:", "perfilado de barba y cortes clásicos y modernos."], ["Disponibilidad:", "turnos de tarde, fines de semana y temporada alta."]], "fl": ["Salón", "Barbería y color", "Eventos"], "ex": [["a", "2022 – Actualidad", "Salón Espejo", "Peluquero y colorista", "Corte, color y peinados en un salón con más de 15 turnos por día.", ["Especialista en balayage y color de fantasía.", "Fidelización de clientes con seguimiento posterior."]], ["a", "2019 – 2022", "Estética Marea", "Peluquero", "Cortes, brushing, alisados y tratamientos capilares.", ["Atención de hasta 12 clientes por jornada."]], ["b", "2021 – Actualidad", "Barbería Norte", "Barbero", "Cortes clásicos, degradé y perfilado de barba.", ["Turnos por reserva y atención personalizada."]], ["b", "2018 – 2019", "Peluquería Don Bosco", "Ayudante de peluquería", "Lavado, preparación de color y asistencia al equipo.", []], ["c", "2020 – Actualidad", "Servicio a domicilio", "Peinados para eventos", "Peinados y recogidos para novias, fiestas de 15 y eventos.", ["Atención a domicilio con equipo propio.", "Prueba previa de peinado con cada clienta."]]], "tg": [["Corte y degradé", "Colorimetría", "Balayage", "Alisados", "Barba y perfilado", "Peinados de evento"], ["Atención al cliente", "Higiene y bioseguridad", "Manejo de agenda", "Redes sociales", "Trabajo en equipo", "Control de stock"]], "ed": [["Tecnicatura en Peluquería y Colorimetría", "Instituto de Belleza del Mar", "2018"], ["Bachiller en Economía", "Escuela Nº 5", "Completo"], ["Estudios primarios", "Escuela Nº 21", "Completo"]], "ce": [["Curso de bioseguridad en peluquería", "Vigente"], ["Licencia de conducir", "Categoría B1"]], "cu": [["Colorimetría avanzada", "Academia Capilar"], ["Redes sociales para negocios", "Plataforma online"], ["Atención al cliente en inglés", "Centro de Idiomas · 2024"], ["Gestión de un salón", "Cámara de Comercio"]]},
construccion:{"lb": "Construcción", "n": "Diego Salinas", "r": "Maestro mayor de obra", "c": "Neuquén, Argentina", "ro": ["Dirección de obra", "Reformas y refacciones"], "sl": "Obras bien planificadas, en tiempo y forma: orden, seguridad y trato claro con cada cliente.", "ah": "Maestro mayor de obra con 9 años de experiencia en construcción y reformas.", "a1": " con título técnico y experiencia en obras residenciales y comerciales. Dirigí cuadrillas, controlé avances y costos, y coordiné proveedores y oficios como electricistas, plomeros y pintores.", "a2": "Busco sumarme a una constructora o proyecto de obra donde pueda aportar organización, criterio técnico y compromiso con los plazos.", "ch": ["Lectura de planos", "Dirección de cuadrillas", "Presupuestos y costos", "Seguridad en obra", "Reformas y refacciones", "Licencia de conducir"], "hl": [["Obra ordenada:", "planificación por etapas y control de avances."], ["Seguridad:", "cumplimiento de las normas de higiene y seguridad en obra."], ["Disponibilidad:", "traslados y obras en otras localidades."]], "fl": ["Obra", "Reformas", "Oficios"], "ex": [["a", "2021 – Actualidad", "Constructora Patagonia", "Maestro mayor de obra", "Dirección de obras residenciales de hasta 12 viviendas.", ["Control de avance, materiales y costos.", "Coordinación de cuadrillas de hasta 15 personas."]], ["a", "2018 – 2021", "Estudio Cordillera", "Ayudante técnico de obra", "Relevamientos, replanteos y seguimiento de obra.", ["Apoyo en la lectura de planos y la documentación."]], ["b", "2019 – Actualidad", "Reformas independientes", "Contratista de reformas", "Ampliaciones, refacciones y obras en viviendas particulares.", ["Presupuestos claros y trato directo con el cliente."]], ["b", "2017 – 2018", "Barraca Del Sur", "Asesor de materiales", "Asesoramiento y venta de materiales de construcción.", []], ["c", "2016 – 2017", "Oficios de obra", "Ayudante de oficios", "Tareas básicas de albañilería, electricidad y plomería durante la formación técnica.", ["Conocimiento práctico de cada oficio.", "Buena comunicación con los equipos de obra."]]], "tg": [["Lectura de planos", "Replanteo", "Presupuestos", "Hormigón y estructuras", "Albañilería", "Reformas"], ["Seguridad e higiene", "Liderazgo de equipos", "Gestión de proveedores", "AutoCAD básico", "Planificación de obra", "Trato con clientes"]], "ed": [["Maestro mayor de obra", "Escuela Técnica Nº 1", "2016"], ["Capacitación en construcción en seco", "Instituto de la Construcción", "2019"], ["Estudios primarios", "Escuela Nº 30", "Completo"]], "ce": [["Curso de seguridad e higiene en obra", "Vigente"], ["Licencia de conducir", "Categoría B1"]], "cu": [["Lectura e interpretación de planos", "Colegio de Técnicos"], ["AutoCAD básico", "Plataforma online"], ["Inglés técnico", "Centro de Idiomas · 2023"], ["Presupuestos y costos de obra", "Cámara de la Construcción"]]},
educacion:{"lb": "Educación", "n": "Julieta Ferrari", "r": "Profesora de inglés", "c": "Córdoba, Argentina", "ro": ["Clases particulares", "Preparación de exámenes"], "sl": "Enseño inglés con clases claras, dinámicas y a medida de cada alumno, para que se anime a hablar.", "ah": "Profesora de inglés con 8 años de experiencia en institutos, escuelas y clases particulares.", "a1": " con profesorado de inglés y certificación internacional de nivel C1. Doy clases a chicos, adolescentes y adultos, y preparo exámenes internacionales y entrevistas laborales.", "a2": "Busco sumarme a un instituto o colegio donde pueda aportar clases dinámicas, planificación y seguimiento de cada alumno.", "ch": ["Planificación de clases", "Exámenes internacionales", "Clases online", "Evaluación y seguimiento", "Trabajo con familias", "Paciencia y empatía"], "hl": [["Clases a medida:", "objetivos claros según el nivel y el ritmo de cada alumno."], ["Modalidad flexible:", "presencial, online y grupos reducidos."], ["Resultados:", "seguimiento continuo y preparación para exámenes."]], "fl": ["Institutos", "Particulares", "Formación"], "ex": [["a", "2020 – Actualidad", "Instituto Lengua Viva", "Profesora de inglés", "Clases para adolescentes y adultos, de nivel básico a avanzado.", ["Más de 60 alumnos por año.", "Planificación anual y evaluaciones por nivel."]], ["a", "2017 – 2020", "Colegio San Martín", "Docente de inglés", "Clases en nivel primario y secundario.", ["Proyectos de lectura y conversación por grupo."]], ["b", "2018 – Actualidad", "Clases particulares", "Profesora independiente", "Clases individuales y en grupos reducidos, presenciales y online.", ["Preparación de exámenes internacionales.", "Material propio y seguimiento por alumno."]], ["b", "2017", "Academia Horizonte", "Tutora de conversación", "Talleres de conversación para adultos.", []], ["c", "2016 – 2017", "Práctica profesional", "Docente practicante", "Residencia docente en una escuela secundaria.", ["Diseño de secuencias didácticas.", "Acompañamiento de una docente tutora."]]], "tg": [["Enseñanza de inglés", "Planificación didáctica", "Preparación de exámenes", "Clases online", "Evaluación", "Conversación"], ["Comunicación", "Paciencia", "Organización", "Trabajo con familias", "Google Classroom", "Creatividad"]], "ed": [["Profesorado de Inglés", "Instituto Superior de Lenguas", "2017"], ["Bachiller en Humanidades", "Escuela Nº 8", "Completo"], ["Estudios primarios", "Escuela Nº 15", "Completo"]], "ce": [["Certificación de inglés nivel C1", "Vigente"], ["Licencia de conducir", "Categoría B1"]], "cu": [["Didáctica de la conversación", "Instituto de Lenguas"], ["Educación virtual", "Plataforma online"], ["Preparación de exámenes", "Centro de Idiomas · 2024"], ["Evaluación por competencias", "Capacitación docente"]]}
,
fotografia:{"lb": "Fotografía", "n": "Lucas Benítez", "r": "Fotógrafo profesional", "c": "Salta, Argentina", "ro": ["Retrato y bodas", "Paisaje y viajes"], "sl": "Imágenes con luz natural y mirada propia: cada sesión cuenta una historia que vale la pena recordar.", "ah": "Fotógrafo con 9 años de experiencia en bodas, retratos y proyectos de paisaje.", "a1": " con formación en fotografía y edición digital. Cubrí bodas, sesiones de retrato y trabajos editoriales, y armé series de paisaje en distintas provincias del país.", "a2": "Busco sumarme a un estudio o proyecto editorial donde pueda aportar mirada visual, puntualidad y buen trato con los clientes.", "ch": ["Retrato", "Bodas y eventos", "Paisaje", "Edición en Lightroom", "Luz natural", "Licencia de conducir"], "hl": [["Mirada propia:", "encuadres cuidados y luz natural en cada sesión."], ["Entrega ordenada:", "galería online con selección y edición en plazos claros."], ["Disponibilidad:", "viajes dentro y fuera de la provincia."]], "fl": ["Eventos", "Retrato", "Paisaje"], "ex": [["a", "2020 – Actualidad", "Estudio Lumen", "Fotógrafo de bodas y eventos", "Cobertura completa de bodas, civiles y fiestas, con entrega de galería online.", ["Más de 60 bodas fotografiadas.", "Edición y entrega en 30 días."]], ["a", "2017 – 2020", "Revista Norte Andino", "Fotógrafo editorial", "Fotografía de notas de viajes, gastronomía y cultura del noroeste.", ["Reportajes en edición impresa y digital."]], ["b", "2018 – Actualidad", "Sesiones de retrato", "Fotógrafo independiente", "Retratos personales, de familia y de marca en estudio y exteriores.", ["Guía de poses durante toda la sesión."]], ["b", "2016 – 2017", "Fotografía Andina", "Asistente de fotografía", "Armado de luces, carga de equipo y respaldo de archivos.", []], ["c", "Proyectos personales", "Series de paisaje", "Fotógrafo de viajes", "Salidas de campo para armar series de paisaje y muestras locales.", ["Dos muestras colectivas.", "Impresiones en gran formato."]]], "tg": [["Retrato", "Bodas y eventos", "Paisaje", "Lightroom y Photoshop", "Luz natural", "Edición de color"], ["Atención al cliente", "Cámaras y lentes", "Respaldo de archivos", "Puntualidad", "Inglés básico", "Organización"]], "ed": [["Tecnicatura en Fotografía", "Escuela de Artes Visuales", "2016"], ["Bachiller en Arte", "Escuela Nº 5-021", "Completo"], ["Estudios primarios", "Escuela Nº 2-150", "Completo"]], "ce": [["Habilitación para vuelo de dron", "Vigente"], ["Licencia de conducir", "Categoría B1"]], "cu": [["Iluminación de estudio", "Escuela de Artes Visuales"], ["Edición en Lightroom", "Plataforma online"], ["Fotografía de bodas", "Taller de campo"], ["Inglés para clientes", "Instituto de Idiomas · 2024"]]},
textil:{"lb": "Diseño textil", "n": "Valentina Ríos", "r": "Diseñadora textil y de indumentaria", "c": "San Miguel de Tucumán, Argentina", "ro": ["Diseño de estampados", "Colecciones de ropa"], "sl": "Diseño telas y prendas con identidad: estampas propias, buena confección y colecciones pensadas para usarse.", "ah": "Diseñadora textil con 8 años de experiencia en estampados, moldería y colecciones de indumentaria.", "a1": " con formación en diseño de indumentaria y textil. Desarrollé estampas, armé moldes y coordiné la confección de colecciones cápsula con talleres locales.", "a2": "Busco sumarme a una marca o taller donde pueda aportar diseño de producto, criterio para elegir materiales y trabajo en equipo.", "ch": ["Diseño de estampados", "Moldería", "Confección", "Selección de telas", "Colecciones cápsula", "Licencia de conducir"], "hl": [["Materiales con criterio:", "telas elegidas por caída, durabilidad y costo."], ["De la idea a la prenda:", "boceto, molde, prueba y producción."], ["Trabajo con talleres:", "coordinación de tiempos y calidad."]], "fl": ["Colecciones", "Taller", "Freelance"], "ex": [["a", "2021 – Actualidad", "Taller Hilván", "Diseñadora de colecciones", "Diseño de colecciones cápsula de indumentaria básica, de la idea a la producción.", ["Dos colecciones por año.", "Fichas técnicas para cada prenda."]], ["a", "2018 – 2021", "Textil Norte", "Diseñadora de estampados", "Desarrollo de estampas y selección de telas para líneas de temporada.", ["Más de 40 estampas diseñadas."]], ["b", "2019 – Actualidad", "Trabajos independientes", "Diseñadora freelance", "Prendas a medida y arreglos para clientes particulares.", ["Pruebas de talle y atención personalizada."]], ["b", "2017 – 2018", "Atelier Sur", "Ayudante de moldería", "Trazado de moldes y corte de telas.", []], ["c", "2016 – 2017", "Venta de telas", "Atención en local", "Asesoramiento sobre telas y avíos para clientes de costura.", ["Atención al público.", "Control de stock de rollos."]]], "tg": [["Diseño de estampados", "Moldería", "Confección", "Selección de telas", "Fichas técnicas", "Bocetos a mano"], ["Máquina de coser", "Overlock", "Atención al cliente", "Illustrator", "Costos de producción", "Organización"]], "ed": [["Tecnicatura en Diseño de Indumentaria y Textil", "Instituto Superior de Diseño", "2017"], ["Bachiller en Arte", "Escuela Nº 8-140", "Completo"], ["Estudios primarios", "Escuela Nº 1-420", "Completo"]], "ce": [["Curso de moldería industrial", "Certificado"], ["Licencia de conducir", "Categoría B1"]], "cu": [["Moldería y escalado", "Centro de Capacitación Textil"], ["Estampas en Illustrator", "Plataforma online"], ["Tejidos y materiales", "Cámara de la Industria Textil"], ["Inglés técnico", "Instituto de Idiomas · 2024"]]}
};
const EJEN={
gastro:{lb:'Food & hospitality',n:'Martina Quiroga',r:'Professional cook',c:'Mendoza, Argentina',
ro:['Signature cuisine','Team management'],sl:'Cuisine with identity: flavor, order and teamwork in every service.',
ah:'Cook with 8 years of experience in restaurants, hotels and events.',
a1:' with vocational training in gastronomy. I worked in high-volume kitchens, built seasonal menus and coordinated teams of up to 12 people.',
a2:'I am looking to join a food project where I can contribute creativity, organization and a good work atmosphere.',
ch:['Hot kitchen','Pastry','Costs and inventory','Leadership','Food handling',"Driver's license"],
hl:[['Local produce:','signature dishes with regional ingredients.'],['Order in service:','station organization and timing control.'],['Availability:','rotating shifts, weekends and high season.']],
fl:['Kitchen','Dining room and bar','Events'],
ex:[['a','2022 – Present','Raíz Restaurant','Station chief','I run the hot kitchen and the pass in an 80-seat dining room.',['Seasonal menu with local produce.','Less waste thanks to inventory control.']],
['a','2019 – 2022','Hotel Andes','Cook','Breakfasts, banquets and à la carte service.',['Service for events of up to 200 people.']],
['b','2018 – 2019','Bar Malbec','Barista and bar service','Bar and dining room service during peak hours.',['Specialty coffee and basic cocktails.']],
['b','2017 – 2018','Café Plaza','Kitchen assistant','Mise en place and daily pastry.',[]],
['c','2024 season','Sabores Catering','Event cook','Menu production for weddings and corporate events.',['Teamwork under pressure.','On-site logistics and setup.']]],
tg:[['Hot kitchen','Pastry','Mise en place','Costs and inventory','Menu building','Working under pressure'],['Customer service','Barista','Basic cocktails','Basic English','Inventory sheet','Organization']],
ed:[['Vocational degree in Gastronomy','Instituto Cuyo','2018'],['High school diploma in Economics','School No. 4-012','Completed'],['Primary education','School No. 1-345','Completed']],
ce:[['Food handler card','Valid'],["Driver's license",'Category B1']],
cu:[['Signature cuisine',"Cooks' School"],['Professional pastry','Instituto Cuyo'],['Food service costing','Chamber of Tourism'],['English for service','Language Center · 2023']]},
salud:{lb:'Health',n:'Camila Sosa',r:'Physical therapist',c:'Rosario, Argentina',
ro:['Sports rehabilitation','Home care'],sl:'I support each patient with a clear plan to regain movement and well-being.',
ah:'Physical therapist with 6 years of experience in rehabilitation and home care.',
a1:' graduated from the National University of Rosario. I work with patients of all ages, combining therapeutic exercise, education and personalized follow-up.',
a2:'I am looking to bring my experience to a health center or interdisciplinary team that prioritizes close, personal care.',
ch:['Patient care','Empathy','Interdisciplinary work','Medical records','First aid',"Driver's license"],
hl:[['Tailored plan:','clear goals and follow-up at every stage.'],['Sports focus:','injury recovery and prevention.'],['Mobility:','care at the clinic and at home.']],
fl:['Clinic','Home care','Sports'],
ex:[['a','2021 – Present','Litoral Physical Therapy Center','Physical therapist','Orthopedic and sports rehabilitation at the clinic.',['Over 40 patients per month.','Tailored therapeutic exercise plans.']],
['a','2019 – 2021','Del Parque Clinic','On-call physical therapist','Care for inpatients and outpatients.',['Worked alongside orthopedic surgeons and nursing staff.']],
['b','2020 – Present','Home care','Independent physical therapist','Home sessions for older adults and post-surgery patients.',['Follow-up and progress records.']],
['b','2019','Salud Sur health plan','Provider','Care for members with a medical referral.',[]],
['c','2018 – 2019','Club Atlético Rosario','Youth team physical therapist','Injury prevention and athlete recovery.',['Mobility and strength training.','Prevention talks for coaches.']]],
tg:[['Functional assessment','Therapeutic exercise','Sports rehabilitation','Manual therapy','Patient follow-up','Patient education'],['Medical records','Teamwork','Home care','First aid','Office suite','Organization']],
ed:[['Degree in Physical Therapy','National University of Rosario','2018'],['High school diploma in Natural Sciences','School No. 3-210','Completed'],['Primary education','School No. 1-120','Completed']],
ce:[['Professional license','Valid'],["Driver's license",'Category B1']],
cu:[['CPR and first aid','Red Cross'],['Sports rehabilitation','College of Physical Therapists'],['Respiratory physiotherapy','Provincial Hospital'],['Therapeutic exercise','National University · 2023']]},
tech:{lb:'Technology',n:'Nicolás Paz',r:'Web developer',c:'Buenos Aires, Argentina',
ro:['Frontend and web design','Freelance projects'],sl:'I build fast, clear and easy-to-maintain sites for businesses and personal brands.',
ah:'Web developer with 5 years building sites and applications for clients in different industries.',
a1:' with a frontend background and experience in freelance and team projects. I care about design, speed and the mobile experience.',
a2:'I am looking for a product team where I can keep growing and contribute clean code and good communication.',
ch:['JavaScript','HTML and CSS','Responsive design','Git and GitHub','Problem solving','Technical English'],
hl:[['Clean delivery:','clear, documented, easy-to-maintain code.'],['User focus:','fast sites that look great on a phone.'],['Autonomy:','remote work with good communication.']],
fl:['Company','Freelance','Support'],
ex:[['a','2023 – Present','Pixel Studio','Frontend developer',"Websites and online stores for the studio's clients.",['Loading speed improvements on existing sites.','Teamwork with design and product.']],
['a','2021 – 2023','Nube Startup','Junior web developer','Maintenance of a web platform and new features.',['Integration with payment APIs.']],
['b','2020 – Present','Independent projects','Freelance developer','Portfolios, landing pages and custom systems for small businesses.',['Over 20 sites delivered.']],
['b','2020','Norte Agency','Development intern','Layout work and fixes on client sites.',[]],
['c','2019 – 2020','Technical support','Support technician','Handling inquiries and solving user problems.',['Documentation of common solutions.','Clear communication with non-technical people.']]],
tg:[['JavaScript','HTML and CSS','React','Node.js','Git and GitHub','REST APIs'],['Responsive design','Figma','Basic SEO','Technical English','Agile methodologies','Communication']],
ed:[['Vocational degree in Software Development','Polytechnic Institute','2021'],['High school diploma in Computer Science','Technical School No. 7','Completed'],['Primary education','School No. 12','Completed']],
ce:[['JavaScript certification','Valid'],["Driver's license",'Category B1']],
cu:[['React from scratch','Online platform'],['UX/UI design','Design School'],['Git and teamwork','Code Bootcamp'],['Technical English','Language Institute · 2024']]},
peluqueria:{"lb": "Hairdressing", "n": "Nicolás Paredes", "r": "Hairdresser and colorist", "c": "Mar del Plata, Argentina", "ro": ["Color specialist", "Barbering"], "sl": "Cuts and color with purpose: every client leaves with a style that suits them and that they can maintain.", "ah": "Hairdresser with 7 years of experience in salons, barbershops and home services.", "a1": " with professional hairdressing and color training. I worked in busy salons, served clients of all ages and specialized in men's cuts, beards and color.", "a2": "I am looking to join a salon or barbershop where I can contribute technique, good service and commitment to every client.", "ch": ["Cuts and styling", "Colorimetry", "Barbering", "Customer service", "Hygiene and biosafety", "Driver's license"], "hl": [["Custom color:", "diagnosis and formula designed for each hair type."], ["Barbering:", "beard shaping and classic and modern cuts."], ["Availability:", "afternoon shifts, weekends and high season."]], "fl": ["Salon", "Barbering and color", "Events"], "ex": [["a", "2022 – Present", "Salón Espejo", "Hairdresser and colorist", "Cuts, color and styling in a salon with over 15 appointments a day.", ["Specialist in balayage and fantasy color.", "Client loyalty through follow-up after each visit."]], ["a", "2019 – 2022", "Estética Marea", "Hairdresser", "Cuts, blow-drying, straightening and hair treatments.", ["Up to 12 clients per day."]], ["b", "2021 – Present", "Barbería Norte", "Barber", "Classic cuts, fades and beard shaping.", ["Appointment-based service and personal attention."]], ["b", "2018 – 2019", "Peluquería Don Bosco", "Hairdresser assistant", "Washing, color preparation and team support.", []], ["c", "2020 – Present", "Home service", "Event styling", "Updos and styling for brides, sweet-fifteen parties and events.", ["Home visits with my own equipment.", "Trial styling session with every client."]]], "tg": [["Cutting and fades", "Colorimetry", "Balayage", "Straightening", "Beard shaping", "Event styling"], ["Customer service", "Hygiene and biosafety", "Appointment management", "Social media", "Teamwork", "Stock control"]], "ed": [["Vocational degree in Hairdressing and Colorimetry", "Mar Beauty Institute", "2018"], ["High school diploma in Economics", "School No. 5", "Completed"], ["Primary education", "School No. 21", "Completed"]], "ce": [["Biosafety course for hairdressers", "Valid"], ["Driver's license", "Category B1"]], "cu": [["Advanced colorimetry", "Hair Academy"], ["Social media for businesses", "Online platform"], ["Customer service in English", "Language Center · 2024"], ["Running a salon", "Chamber of Commerce"]]},
construccion:{"lb": "Construction", "n": "Diego Salinas", "r": "Master builder", "c": "Neuquén, Argentina", "ro": ["Site management", "Renovations and repairs"], "sl": "Well-planned work, on time and done right: order, safety and clear dealings with every client.", "ah": "Master builder with 9 years of experience in construction and renovations.", "a1": " with a technical degree and experience in residential and commercial projects. I led crews, tracked progress and costs, and coordinated suppliers and trades such as electricians, plumbers and painters.", "a2": "I am looking to join a construction company or building project where I can contribute organization, technical judgment and commitment to deadlines.", "ch": ["Reading blueprints", "Crew management", "Budgets and costs", "Site safety", "Renovations and repairs", "Driver's license"], "hl": [["Orderly site:", "stage-by-stage planning and progress control."], ["Safety:", "compliance with health and safety rules on site."], ["Availability:", "travel and work in other towns."]], "fl": ["Construction", "Renovations", "Trades"], "ex": [["a", "2021 – Present", "Constructora Patagonia", "Master builder", "Management of residential projects of up to 12 homes.", ["Control of progress, materials and costs.", "Coordination of crews of up to 15 people."]], ["a", "2018 – 2021", "Estudio Cordillera", "Technical site assistant", "Surveys, layout staking and site follow-up.", ["Support with blueprint reading and documentation."]], ["b", "2019 – Present", "Independent renovations", "Renovation contractor", "Extensions, repairs and works in private homes.", ["Clear quotes and direct dealings with the client."]], ["b", "2017 – 2018", "Barraca Del Sur", "Materials advisor", "Advice and sales of construction materials.", []], ["c", "2016 – 2017", "Site trades", "Trades assistant", "Basic masonry, electrical and plumbing tasks during technical training.", ["Hands-on knowledge of each trade.", "Good communication with site teams."]]], "tg": [["Reading blueprints", "Layout staking", "Budgeting", "Concrete and structures", "Masonry", "Renovations"], ["Health and safety", "Team leadership", "Supplier management", "Basic AutoCAD", "Site planning", "Client relations"]], "ed": [["Master builder", "Technical School No. 1", "2016"], ["Dry construction training", "Construction Institute", "2019"], ["Primary education", "School No. 30", "Completed"]], "ce": [["Site health and safety course", "Valid"], ["Driver's license", "Category B1"]], "cu": [["Reading and interpreting blueprints", "Technicians' Association"], ["Basic AutoCAD", "Online platform"], ["Technical English", "Language Center · 2023"], ["Construction budgets and costs", "Chamber of Construction"]]},
educacion:{"lb": "Education", "n": "Julieta Ferrari", "r": "English teacher", "c": "Córdoba, Argentina", "ro": ["Private lessons", "Exam preparation"], "sl": "I teach English with clear, dynamic lessons tailored to each student, so they feel confident to speak.", "ah": "English teacher with 8 years of experience in institutes, schools and private lessons.", "a1": " with a teaching degree in English and an international C1 certification. I teach children, teenagers and adults, and I prepare international exams and job interviews.", "a2": "I am looking to join an institute or school where I can contribute dynamic lessons, planning and follow-up of each student.", "ch": ["Lesson planning", "International exams", "Online classes", "Assessment and follow-up", "Working with families", "Patience and empathy"], "hl": [["Tailored lessons:", "clear goals based on each student's level and pace."], ["Flexible format:", "in person, online and small groups."], ["Results:", "ongoing follow-up and exam preparation."]], "fl": ["Institutes", "Private", "Training"], "ex": [["a", "2020 – Present", "Instituto Lengua Viva", "English teacher", "Lessons for teenagers and adults, from beginner to advanced level.", ["Over 60 students a year.", "Yearly planning and level-based assessments."]], ["a", "2017 – 2020", "Colegio San Martín", "English teacher", "Lessons at primary and secondary level.", ["Reading and conversation projects for each group."]], ["b", "2018 – Present", "Private lessons", "Independent teacher", "One-to-one and small-group lessons, in person and online.", ["International exam preparation.", "Own materials and per-student follow-up."]], ["b", "2017", "Academia Horizonte", "Conversation tutor", "Conversation workshops for adults.", []], ["c", "2016 – 2017", "Teaching practicum", "Student teacher", "Teaching residency in a secondary school.", ["Design of teaching sequences.", "Guidance from a tutor teacher."]]], "tg": [["English teaching", "Lesson design", "Exam preparation", "Online classes", "Assessment", "Conversation"], ["Communication", "Patience", "Organization", "Working with families", "Google Classroom", "Creativity"]], "ed": [["English Teaching Degree", "Higher Institute of Languages", "2017"], ["High school diploma in Humanities", "School No. 8", "Completed"], ["Primary education", "School No. 15", "Completed"]], "ce": [["C1 English certification", "Valid"], ["Driver's license", "Category B1"]], "cu": [["Teaching conversation", "Language Institute"], ["Virtual education", "Online platform"], ["Exam preparation", "Language Center · 2024"], ["Competency-based assessment", "Teacher training"]]}
,
fotografia:{"lb": "Photography", "n": "Lucas Benítez", "r": "Professional photographer", "c": "Salta, Argentina", "ro": ["Portraits and weddings", "Landscape and travel"], "sl": "Images with natural light and a point of view of their own: every session tells a story worth remembering.", "ah": "Photographer with 9 years of experience in weddings, portraits and landscape projects.", "a1": " with training in photography and digital editing. I covered weddings, portrait sessions and editorial work, and built landscape series across several provinces.", "a2": "I am looking to join a studio or editorial project where I can contribute a visual eye, punctuality and good rapport with clients.", "ch": ["Portraits", "Weddings and events", "Landscape", "Lightroom editing", "Natural light", "Driving license"], "hl": [["Own point of view:", "careful framing and natural light in every session."], ["Organized delivery:", "online gallery with selection and editing on clear deadlines."], ["Availability:", "travel within and outside the province."]], "fl": ["Events", "Portraits", "Landscape"], "ex": [["a", "2020 – Present", "Lumen Studio", "Wedding and event photographer", "Full coverage of weddings, civil ceremonies and parties, with online gallery delivery.", ["More than 60 weddings photographed.", "Editing and delivery within 30 days."]], ["a", "2017 – 2020", "Norte Andino Magazine", "Editorial photographer", "Photography for travel, food and culture stories from the northwest.", ["Features in print and digital editions."]], ["b", "2018 – Present", "Portrait sessions", "Independent photographer", "Personal, family and brand portraits in studio and outdoors.", ["Pose guidance throughout the session."]], ["b", "2016 – 2017", "Fotografía Andina", "Photography assistant", "Lighting setup, equipment loading and file backups.", []], ["c", "Personal projects", "Landscape series", "Travel photographer", "Field trips to build landscape series and local exhibitions.", ["Two group exhibitions.", "Large-format prints."]]], "tg": [["Portraits", "Weddings and events", "Landscape", "Lightroom and Photoshop", "Natural light", "Color editing"], ["Customer service", "Cameras and lenses", "File backups", "Punctuality", "Basic English", "Organization"]], "ed": [["Technical degree in Photography", "School of Visual Arts", "2016"], ["High school diploma in Art", "School No. 5-021", "Completed"], ["Primary education", "School No. 2-150", "Completed"]], "ce": [["Drone flight authorization", "Valid"], ["Driving license", "Category B1"]], "cu": [["Studio lighting", "School of Visual Arts"], ["Lightroom editing", "Online platform"], ["Wedding photography", "Field workshop"], ["English for clients", "Language Institute · 2024"]]},
textil:{"lb": "Textile design", "n": "Valentina Ríos", "r": "Textile and fashion designer", "c": "San Miguel de Tucumán, Argentina", "ro": ["Print design", "Clothing collections"], "sl": "I design fabrics and garments with identity: original prints, good construction and collections made to be worn.", "ah": "Textile designer with 8 years of experience in prints, pattern making and clothing collections.", "a1": " with training in fashion and textile design. I developed prints, drafted patterns and coordinated the production of capsule collections with local workshops.", "a2": "I am looking to join a brand or workshop where I can contribute product design, good judgment in choosing materials and teamwork.", "ch": ["Print design", "Pattern making", "Garment making", "Fabric selection", "Capsule collections", "Driving license"], "hl": [["Materials with judgment:", "fabrics chosen for drape, durability and cost."], ["From idea to garment:", "sketch, pattern, fitting and production."], ["Working with workshops:", "coordination of deadlines and quality."]], "fl": ["Collections", "Workshop", "Freelance"], "ex": [["a", "2021 – Present", "Hilván Workshop", "Collection designer", "Design of basic clothing capsule collections, from the idea to production.", ["Two collections per year.", "Technical sheets for every garment."]], ["a", "2018 – 2021", "Textil Norte", "Print designer", "Development of prints and fabric selection for seasonal lines.", ["More than 40 prints designed."]], ["b", "2019 – Present", "Independent work", "Freelance designer", "Made-to-measure garments and alterations for private clients.", ["Fittings and personal attention."]], ["b", "2017 – 2018", "Atelier Sur", "Pattern-making assistant", "Pattern drafting and fabric cutting.", []], ["c", "2016 – 2017", "Fabric shop", "Store assistant", "Advice on fabrics and sewing supplies for customers.", ["Customer service.", "Fabric roll stock control."]]], "tg": [["Print design", "Pattern making", "Garment making", "Fabric selection", "Technical sheets", "Hand sketching"], ["Sewing machine", "Overlock", "Customer service", "Illustrator", "Production costs", "Organization"]], "ed": [["Technical degree in Fashion and Textile Design", "Higher Institute of Design", "2017"], ["High school diploma in Art", "School No. 8-140", "Completed"], ["Primary education", "School No. 1-420", "Completed"]], "ce": [["Industrial pattern-making course", "Certificate"], ["Driving license", "Category B1"]], "cu": [["Pattern making and grading", "Textile Training Center"], ["Prints in Illustrator", "Online platform"], ["Fabrics and materials", "Textile Industry Chamber"], ["Technical English", "Language Institute · 2024"]]}
};
// galería de proyectos de cada rubro (en fotografía y diseño textil, con imágenes de uso libre)
const PR_ES={"gastro": [["utensils", "Menú de otoño", "Carta de temporada con producto local para 80 cubiertos."], ["cake-candles", "Línea de pastelería", "Postres para eventos y banquetes de hasta 200 personas."], ["wine-glass", "Cena de maridaje", "Menú de cinco pasos coordinado con la bodega."]], "salud": [["person-walking", "Programa de movilidad", "Plan de 8 semanas para la recuperación posoperatoria."], ["dumbbell", "Prevención en deporte juvenil", "Charlas y rutinas para entrenadores y jugadores."], ["house-medical", "Atención domiciliaria", "Seguimiento de adultos mayores con registro de evolución."]], "tech": [["code", "Portafolio freelance", "Sitio responsive hecho con HTML, CSS y JavaScript."], ["cart-shopping", "Tienda online", "Comercio electrónico con medios de pago y panel de pedidos."], ["gauge-high", "Mejora de velocidad", "Sitio existente optimizado para cargar mucho más rápido."]], "peluqueria": [["scissors", "Cambio de color", "Tonos fríos con un mantenimiento simple."], ["user", "Barbería clásica", "Degradé y perfilado de barba."], ["palette", "Color fantasía", "Decoloración y tonos vivos con cuidado del cabello."]], "construccion": [["house", "Reforma de cocina", "Demolición, instalaciones y terminaciones en seis semanas."], ["warehouse", "Ampliación de vivienda", "Dos ambientes nuevos con dirección de obra."], ["bath", "Refacción de baño", "Cambio de revestimientos y sanitarios."]], "educacion": [["book-open", "Curso de conversación", "Grupos reducidos para animarse a hablar desde la primera clase."], ["graduation-cap", "Preparación para exámenes", "Material propio y simulacros de examen."], ["comments", "Taller de entrevistas", "Práctica de inglés para entrevistas de trabajo."]], "fotografia": [["camera", "Paisaje al amanecer", "Serie de montaña con la luz del alba.", "https://images.pexels.com/photos/2437289/pexels-photo-2437289.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Calles en blanco y negro", "Fotografía urbana de calle.", "https://images.pexels.com/photos/3801165/pexels-photo-3801165.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Geometría urbana", "Líneas y formas de la arquitectura.", "https://images.pexels.com/photos/3291466/pexels-photo-3291466.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Retrato en blanco y negro", "Retrato de perfil con edición monocromática.", "https://images.pexels.com/photos/1396538/pexels-photo-1396538.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Cobertura de bodas", "Ceremonia y retratos de la pareja.", "https://images.pexels.com/photos/37554427/pexels-photo-37554427/free-photo-of-bride-and-groom-in-traditional-church-ceremony.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Minimalismo urbano", "Detalles de ciudad con composición simple.", "https://images.pexels.com/photos/3373992/pexels-photo-3373992.jpeg?auto=compress&cs=tinysrgb&w=800"]], "textil": [["shirt", "Estampados de temporada", "Rollos de telas estampadas para una colección cápsula.", "https://images.pexels.com/photos/20531142/pexels-photo-20531142/free-photo-of-choice-of-textiles.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Confección en taller", "Costura y terminaciones prenda por prenda.", "https://images.pexels.com/photos/3342364/pexels-photo-3342364.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Colección cápsula", "Prendas básicas listas para la tienda.", "https://images.unsplash.com/photo-1453486030486-0a5ffcd82cd9?auto=format&fit=crop&w=800&q=70"], ["shirt", "Muestrario de color", "Paleta de telas para la próxima temporada.", "https://images.pexels.com/photos/36296433/pexels-photo-36296433/free-photo-of-colorful-fabric-display-at-vietnamese-market.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Selección de telas", "Texturas y gramajes elegidos para cada prenda.", "https://images.pexels.com/photos/4614231/pexels-photo-4614231.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Tejidos y texturas", "Pruebas de materiales en el taller.", "https://images.pexels.com/photos/4614119/pexels-photo-4614119.jpeg?auto=compress&cs=tinysrgb&w=800"]]};
const PR_EN={"gastro": [["utensils", "Autumn menu", "Seasonal menu with local produce for 80 covers."], ["cake-candles", "Pastry line", "Desserts for events and banquets of up to 200 guests."], ["wine-glass", "Pairing dinner", "Five-course menu coordinated with the winery."]], "salud": [["person-walking", "Mobility program", "8-week plan for post-surgery recovery."], ["dumbbell", "Youth sports prevention", "Talks and routines for coaches and players."], ["house-medical", "Home care", "Follow-up of older adults with progress records."]], "tech": [["code", "Freelance portfolio", "Responsive site built with HTML, CSS and JavaScript."], ["cart-shopping", "Online store", "E-commerce with payment methods and an order panel."], ["gauge-high", "Speed improvement", "Existing site optimized to load much faster."]], "peluqueria": [["scissors", "Color change", "Cool tones with easy upkeep."], ["user", "Classic barbering", "Fade and beard shaping."], ["palette", "Fantasy color", "Bleaching and vivid tones with hair care."]], "construccion": [["house", "Kitchen remodel", "Demolition, installations and finishes in six weeks."], ["warehouse", "Home extension", "Two new rooms with site supervision."], ["bath", "Bathroom renovation", "New tiles and fixtures."]], "educacion": [["book-open", "Conversation course", "Small groups to get you speaking from the first class."], ["graduation-cap", "Exam preparation", "Own materials and mock exams."], ["comments", "Interview workshop", "English practice for job interviews."]], "fotografia": [["camera", "Landscape at dawn", "Mountain series in the light of early morning.", "https://images.pexels.com/photos/2437289/pexels-photo-2437289.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Black and white streets", "Urban street photography.", "https://images.pexels.com/photos/3801165/pexels-photo-3801165.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Urban geometry", "Lines and shapes of architecture.", "https://images.pexels.com/photos/3291466/pexels-photo-3291466.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Black and white portrait", "Profile portrait with monochrome editing.", "https://images.pexels.com/photos/1396538/pexels-photo-1396538.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Wedding coverage", "Ceremony and portraits of the couple.", "https://images.pexels.com/photos/37554427/pexels-photo-37554427/free-photo-of-bride-and-groom-in-traditional-church-ceremony.jpeg?auto=compress&cs=tinysrgb&w=800"], ["camera", "Urban minimalism", "City details with simple composition.", "https://images.pexels.com/photos/3373992/pexels-photo-3373992.jpeg?auto=compress&cs=tinysrgb&w=800"]], "textil": [["shirt", "Seasonal prints", "Rolls of printed fabric for a capsule collection.", "https://images.pexels.com/photos/20531142/pexels-photo-20531142/free-photo-of-choice-of-textiles.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Workshop sewing", "Stitching and finishing garment by garment.", "https://images.pexels.com/photos/3342364/pexels-photo-3342364.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Capsule collection", "Basic garments ready for the store.", "https://images.unsplash.com/photo-1453486030486-0a5ffcd82cd9?auto=format&fit=crop&w=800&q=70"], ["shirt", "Color swatches", "Fabric palette for the next season.", "https://images.pexels.com/photos/36296433/pexels-photo-36296433/free-photo-of-colorful-fabric-display-at-vietnamese-market.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Fabric selection", "Textures and weights chosen for each garment.", "https://images.pexels.com/photos/4614231/pexels-photo-4614231.jpeg?auto=compress&cs=tinysrgb&w=800"], ["shirt", "Weaves and textures", "Material tests in the workshop.", "https://images.pexels.com/photos/4614119/pexels-photo-4614119.jpeg?auto=compress&cs=tinysrgb&w=800"]]};
const PC_ES="Imágenes de ejemplo de Pexels y Unsplash, de uso libre. En tu portafolio van tus propias fotos.",PC_EN="Sample images from Pexels and Unsplash, free to use. Your portfolio will use your own photos.";
Object.keys(PR_ES).forEach(k=>{EJ[k].pr=PR_ES[k];EJEN[k].pr=PR_EN[k];if(PR_ES[k].some(p=>p[3])){EJ[k].pc=PC_ES;EJEN[k].pc=PC_EN}});
function exPersona(){return (LANG==='en'?EJEN:EJ)[SMP]}
function setT(el,v){
  let n=[...el.childNodes].filter(x=>x.nodeType===3).pop();
  if(!n){n=document.createTextNode('');el.appendChild(n)}
  if(!origTx.has(n))origTx.set(n,n.nodeValue);
  n.nodeValue=v;
}
function exApply(){
  const E=(LANG==='en'?EJEN:EJ)[SMP],Q=s=>[...document.querySelectorAll(s)];
  if(!EXT)EXT=[...document.querySelector('.about p').childNodes].filter(n=>n.nodeType===3).pop();
  const rs=Q('.roles span');setT(rs[1],E.ro[0]);setT(rs[2],E.ro[1]);
  setT(document.querySelector('.slogan'),E.sl);setT(document.querySelector('.about h3'),E.ah);
  if(!origTx.has(EXT))origTx.set(EXT,EXT.nodeValue);EXT.nodeValue=E.a1;
  setT(Q('.about p')[1],E.a2);
  Q('.chip').forEach((c,i)=>E.ch[i]&&setT(c,E.ch[i]));
  Q('.hl li').forEach((li,i)=>{const h=E.hl[i];if(h){li.querySelector('strong').textContent=h[0];setT(li.querySelector('span'),' '+h[1])}});
  Q('.f:not([data-f=all])').forEach((f,i)=>setT(f,E.fl[i]));
  const ic=['building','briefcase','user-tie','diagram-project','concierge-bell'];
  document.getElementById('exp').innerHTML=E.ex.map((x,i)=>'<article class="card exp '+(x[0]==='c'?'cat-c wide':'cat-'+x[0])+'"><div class="top"><span class="date">'+x[1]+'</span><i class="fas fa-'+ic[i%5]+'"></i></div><h3>'+x[2]+'</h3><p class="role">'+x[3]+'</p><p>'+x[4]+'</p>'+(x[5].length?'<ul>'+x[5].map(l=>'<li>'+l+'</li>').join('')+'</ul>':'')+'</article>').join('');
  const f=document.querySelector('.f[data-f=all]');if(f)f.click();
  Q('.sk .tags').forEach((t,i)=>t.innerHTML=E.tg[i].map(x=>'<span>'+x+'</span>').join(''));
  Q('.edu .eh').forEach((e,i)=>{setT(e.querySelector('h4'),E.ed[i][0]);setT(e.querySelector('em'),E.ed[i][1]);setT(e.querySelector('.yr'),E.ed[i][2])});
  Q('.edu>div:first-child .mini').forEach((m,i)=>{setT(m.querySelector('h5'),E.ce[i][0]);setT(m.querySelector('p'),E.ce[i][1])});
  const ci=['pen-ruler','laptop-code','language','chart-line'];
  document.querySelector('.edu>div:nth-child(2)>.card').innerHTML=E.cu.map((c,i)=>'<div class="mini"><i class="fas fa-'+ci[i]+'"></i><div><h5>'+c[0]+'</h5><p>'+c[1]+'</p></div></div>').join('');
  renderGallery(E);
}
function renderGallery(E){
  const pg=document.getElementById('pg'),pc=document.getElementById('pgc');
  if(!pg||!E.pr)return;
  pg.innerHTML=E.pr.map(p=>{
    const m=p[3]
      ?'<button type="button" class="pjb" aria-label="'+L('Ampliar: ','Enlarge: ')+p[1]+'"><img loading="lazy" decoding="async" src="'+p[3]+'" alt="'+p[1]+'" onerror="this.parentNode.classList.add(\'bad\')"></button>'
      :'<div class="pjm"><i class="fas fa-'+p[0]+'"></i></div>';
    return '<figure class="card pj"><div class="pjw">'+m+'</div><figcaption><h3>'+p[1]+'</h3><p>'+p[2]+'</p></figcaption></figure>';
  }).join('');
  if(pc){pc.textContent=E.pc||'';pc.hidden=!E.pc}
}
function exClear(){
  if(!EXS)return;
  const pc=document.getElementById('pgc');if(pc)pc.hidden=true;
  EXS.forEach(([el,h])=>{el.innerHTML=h;el.querySelectorAll('.rv').forEach(x=>x.classList.remove('rv','in'))});
  const o=origTx.get(EXT);if(o!=null)EXT.nodeValue=o;
  const f=document.querySelector('.f[data-f=all]');if(f)f.click();
  if(LANG==='en')setLang('en');
}
function setSample(id){
  const had=!!SMP;
  SMP=Object.prototype.hasOwnProperty.call(EJ,id)?id:null;
  document.querySelectorAll('#ex button[data-e]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===(SMP||'')));
  if(SMP)exApply();else if(had)exClear();
  applyMe();
  try{if(SMP)sessionStorage.setItem('pv-ex',SMP);else sessionStorage.removeItem('pv-ex')}catch(e){}
  try{renderSummary()}catch(e){}
}
document.querySelectorAll('#ex button[data-e]').forEach(b=>b.onclick=()=>setSample(b.dataset.e));
try{const x=sessionStorage.getItem('pv-ex');if(x)setSample(x)}catch(e){}

// ---- cargar la combinación desde el link (?t=…&m=…&f=…&b=…&p=1&n=…&r=…&c=…&l=en)
(function(){
  let q;try{q=new URLSearchParams(location.search)}catch(e){return}
  const has=(sel,a,v)=>v&&[...document.querySelectorAll(sel)].some(x=>x.dataset[a]===v);
  const t=q.get('t'),m=q.get('m'),f=q.get('f'),b=q.get('b');let any=false;
  if(has('#pp .sw','t',t)){theme(t,false);any=true}
  if(m==='dark'||m==='light'){mode(m,false);any=true}
  if(has('.ft[data-f]','f',f)){font(f);any=true}
  if(has('.bgb','b',b)){bg(b);any=true}
  if(q.get('p')==='1'){av.hidden=false;document.querySelectorAll('#pf button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p==='on'));any=true}
  const le=q.get('e');if(le&&Object.prototype.hasOwnProperty.call(EJ,le)){setSample(le);any=true}
  const ln=q.get('n'),lr=q.get('r'),lc=q.get('c');
  if(ln||lr||lc){setMe({n:ln,r:lr,c:lc});applyMe();saveMe();any=true}
  if(q.get('l')==='en')setLang('en');
  if((q.get('cur')||'').toLowerCase()==='usd')setCur('USD',true);
  if(any)setTimeout(()=>toast('Cargamos la combinación del link','fa-link'),900);
})();

// ---- estadísticas simples y sin cookies (GoatCounter)
// Pegá acá tu código de GoatCounter (el de https://CODIGO.goatcounter.com). Vacío = no se mide nada.
const GC_CODE='rebelkidfbrii';
function track(path,title,ev){
  if(!GC_CODE||EMB||navigator.doNotTrack==='1'||!/^https?:$/.test(location.protocol)||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))return;
  try{
    const q=new URLSearchParams({p:path,t:title||path});
    if(ev)q.set('e','1');
    else if(document.referrer&&document.referrer.indexOf(location.origin)!==0)q.set('r',document.referrer);
    q.set('s',[screen.width,screen.height,window.devicePixelRatio||1].join(','));
    q.set('rnd',Math.random().toString(36).slice(2,8));
    new Image().src='https://'+GC_CODE+'.goatcounter.com/count?'+q.toString();
  }catch(e){}
}
function comboKey(){const c=combo();return c.t+'-'+c.m+'-'+c.f+'-'+c.b+(c.p?'-foto':'')}
// Solo se registran elecciones hechas con un clic (no las que llegan por link ni el sorteo); nunca se envían nombre, profesión ni ciudad.
document.addEventListener('click',e=>{
  const t=e.target.closest?e.target:null;if(!t)return;
  const b=t.closest('#pp .sw,#cs .sw,.ft[data-f],.bgb,#md button[data-m],#pf button[data-p],#ex button[data-e]');
  if(b){
    if(b.getAttribute('aria-pressed')==='true')return;
    if(b.matches('#ex button'))track('ejemplo/'+(b.dataset.e||'generico'),'Ejemplo: '+(EJ[b.dataset.e]?EJ[b.dataset.e].lb:'Sin ejemplo'),1);
    else if(b.matches('.sw'))track('color/'+b.dataset.t,'Color: '+nmTxE(b),1);
    else if(b.matches('.ft'))track('tipografia/'+b.dataset.f,'Tipografía: '+esT(b.querySelector('span').firstChild),1);
    else if(b.matches('.bgb'))track('fondo/'+b.dataset.b,'Fondo: '+nmTxE(b),1);
    else if(b.dataset.m)track('modo/'+b.dataset.m,'Modo '+(b.dataset.m==='light'?'claro':'oscuro'),1);
    else track('foto/'+b.dataset.p,'Foto de perfil: '+(b.dataset.p==='on'?'con foto':'sin foto'),1);
    return;
  }
  const a=t.closest('#sur,#rst,#vmb,#sh,#qm,#wa,#cwa,#bv,#vp,[data-plan]');
  if(!a)return;
  const k=a.id;
  if(k==='sur')track('accion/sorprendeme','Botón Sorprendeme',1);
  else if(k==='rst')track('accion/empezar-de-nuevo','Botón Empezar de nuevo',1);
  else if(k==='vmb'){if(a.getAttribute('aria-checked')==='false')track('accion/vista-celular','Vista de celular',1)}
  else if(k==='bv')track('accion/beneficios','Botón Beneficios',1);
  else if(k==='vp')track('accion/ver-planes','Botón Ver planes y precios',1);
  else{
    // acciones de interés: guardan la combinación con la que llegó hasta acá
    const name=k==='sh'?'compartir':k==='qm'?'quiero-el-mio':k==='wa'?'whatsapp':k==='fwa'?'whatsapp-flotante':'plan';
    track('accion/'+name,'Acción: '+name,1);
    if(a.dataset.plan)track('plan/'+a.dataset.plan.toLowerCase().replace(/[^a-z]+/g,'-').replace(/-$/,''),'Plan: '+a.dataset.plan,1);
    track('combo/'+comboKey(),'Combinación final: '+comboKey(),1);
  }
},true);
// la visita de página la cuenta el script oficial de GoatCounter (al final del <body>); acá solo se registran los eventos

// ---- vista de celular (marco de teléfono con la misma página adentro)
var phoneFrame=null,phoneReady=false,phoneOn=false;
const phEl=g$('ph'),pwEl=g$('pw'),vmb=g$('vmb');
if(EMB||!/^(https?|file):$/.test(location.protocol))g$('vm').hidden=true;
function phoneSrc(){const u=shareURL();return location.href.split(/[?#]/)[0]+u.slice(u.indexOf('?'))}
function phoneState(){const c=combo();return{t:c.t,m:c.m,f:c.f,b:c.b,p:c.p,n:ME.n,r:ME.r,c:ME.c,e:SMP||'',l:LANG,cur:CUR,ph:PHOTO.url}}
function syncPhone(){
  if(!phoneFrame||!phoneReady||!phoneOn)return;
  try{phoneFrame.contentWindow.postMessage({pv:'state',s:phoneState()},'*')}catch(e){}
}
function fitPhone(){
  const r=phEl.getBoundingClientRect();
  pwEl.style.setProperty('--ps',Math.max(.4,Math.min(1,(r.height-64)/788,(r.width-24)/414)).toFixed(3));
}
function phone(on){
  phoneOn=on;phEl.hidden=!on;vmb.setAttribute('aria-checked',on?'true':'false');
  if(!on)return;
  if(!phoneFrame){
    phoneFrame=document.createElement('iframe');
    phoneFrame.name='pv-embed';phoneFrame.title=L('Vista de celular de tu portafolio','Phone view of your portfolio');
    phoneFrame.src=phoneSrc();
    g$('ps').appendChild(phoneFrame);
  }else syncPhone();
  fitPhone();
}
vmb.onclick=()=>phone(vmb.getAttribute('aria-checked')!=='true');
g$('phx').onclick=()=>phone(false);
phEl.onclick=e=>{if(e.target===phEl)phone(false)};
if('ResizeObserver' in window)new ResizeObserver(fitPhone).observe(phEl);
else addEventListener('resize',fitPhone);
addEventListener('message',e=>{
  if(!phoneFrame||e.source!==phoneFrame.contentWindow||!e.data||e.data.pv!=='ready')return;
  phoneReady=true;syncPhone();
});
// dentro del marco: la página recibe los cambios del panel
function pvApply(s){
  if(!s||typeof s!=='object')return;
  const has=(sel,a,v)=>typeof v==='string'&&[...document.querySelectorAll(sel)].some(x=>x.dataset[a]===v);
  if(has('#pp .sw','t',s.t))theme(s.t,true);
  if(s.m==='dark'||s.m==='light')mode(s.m,true);
  if(has('.ft[data-f]','f',s.f))font(s.f);
  if(has('.bgb','b',s.b))bg(s.b);
  if(typeof s.ph==='string'&&s.ph!==PHOTO.url)setPhotoImg(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s.ph)?s.ph:'');
  setPhoto(s.p===true);
  setSample(typeof s.e==='string'?s.e:'');
  setMe({n:s.n,r:s.r,c:s.c});applyMe();
  if((s.l==='en'||s.l==='es')&&s.l!==LANG)setLang(s.l);
  if(s.cur==='ARS'||s.cur==='USD')setCur(s.cur,true);
}
if(EMB){
  addEventListener('message',e=>{if(e.source===parent&&e.data&&e.data.pv==='state')pvApply(e.data.s)});
  try{parent.postMessage({pv:'ready'},'*')}catch(e){}
}
// ---- moneda (ARS / USD). Base en USD: completo 10, completo + 13 con 11% OFF => precio sin descuento = 13 / 0.89
var PRICES={ARS:{a:15000,b:19500,o:22000},USD:{a:10,b:13,o:Math.round(13/0.89*100)/100}};
function money(v,c){
  const loc=LANG==='en'?'en-US':'es-AR';
  if(c==='USD'){const d=Number.isInteger(v)?0:2;return '$'+v.toLocaleString(loc,{minimumFractionDigits:d,maximumFractionDigits:d})}
  return '$'+Math.round(v).toLocaleString('es-AR');
}
function applyCur(){
  if(!PRICES)return;
  const P=PRICES[CUR]||PRICES.ARS,g=id=>document.getElementById(id);
  if(!g('p1'))return;
  const u='<small>'+CUR+'</small>';
  g('p1').innerHTML=money(P.a,CUR)+' '+u;
  g('p2').innerHTML=money(P.b,CUR)+' '+u;
  g('po').textContent=money(P.o,CUR)+' '+CUR;
  g('t1').textContent=money(P.a,CUR)+' '+CUR;
  g('t2').textContent=money(P.b,CUR)+' '+CUR;
  const opts=document.querySelectorAll('#plan option[value^="Paquete"]');
  opts[0].textContent=L('Paquete completo','Complete package')+' ('+money(P.a,CUR)+' '+CUR+')';
  opts[1].textContent=L('Paquete completo +','Complete package +')+' ('+money(P.b,CUR)+' '+CUR+')';
  document.querySelectorAll('#cu span[data-k]').forEach(x=>x.classList.toggle('on',x.dataset.k===CUR));
}
function setCur(c,silent){
  CUR=c==='USD'?'USD':'ARS';
  applyCur();
  if(!silent&&!EMB)try{localStorage.setItem('pv-cur',CUR)}catch(e){}
  if(typeof renderSummary==='function'&&g$)try{renderSummary()}catch(e){}
}
document.getElementById('cu').onclick=()=>setCur(CUR==='ARS'?'USD':'ARS');
applyCur();
applyMe();
renderSummary();

// ---- política de privacidad: aviso chico abajo en la primera visita (no bloquea la página), se recuerda con localStorage
(function(){
  const pv=document.getElementById('priv'),bn=document.getElementById('pvb');if(!pv)return;
  const KEY='pv-priv',done=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
  const hideB=()=>{if(!bn)return;bn.hidden=true;document.body.classList.remove('pvb-on')};
  const showB=()=>{if(!bn)return;bn.hidden=false;document.documentElement.style.setProperty('--pvbh',bn.offsetHeight+'px');document.body.classList.add('pvb-on')};
  const accept=msg=>{try{localStorage.setItem(KEY,'1')}catch(e){}hideB();if(msg)toast(L('Gracias, política aceptada','Thanks, policy accepted'),'fa-circle-check')};
  pv.querySelector('.bx').onclick=()=>pv.close();
  pv.onclick=e=>{const r=pv.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pv.close()};
  document.getElementById('priva').onclick=()=>{accept(true);pv.close()};
  document.getElementById('privl').onclick=e=>{e.preventDefault();if(!pv.open)pv.showModal()};
  if(bn){
    document.getElementById('pvba').onclick=()=>accept(true);
    document.getElementById('pvbl').onclick=e=>{e.preventDefault();if(!pv.open)pv.showModal()};
    addEventListener('resize',()=>{if(!bn.hidden)document.documentElement.style.setProperty('--pvbh',bn.offsetHeight+'px')});
    if(!EMB&&!done())setTimeout(showB,1200);
  }
})();

// ---- "Ver más" en colores, fondos y tipografías: primero se muestra lo esencial y el resto se despliega
// Lo que está elegido siempre queda visible (aunque esté en la parte plegada), así nadie pierde de vista su selección.
(function(){
  const G=[
    {sel:'#pp .sws',vis:8,art:['los','all'],n:['colores','colors']},
    {sel:'#cs',vis:8,art:['los','all'],n:['colores','colors']},
    {sel:'#pp .fts',vis:4,art:['las','all'],n:['tipografías','typefaces']},
    {sel:'#pp .bgs',vis:4,art:['los','all'],n:['fondos','backgrounds']}
  ];
  const items=[];
  G.forEach(g=>{
    const box=document.querySelector(g.sel);
    if(!box)return;
    const total=box.children.length;
    if(total<=g.vis)return;
    box.classList.add('mc','mc'+g.vis);
    const b=document.createElement('button');
    b.type='button';b.className='vmore';b.setAttribute('aria-expanded','false');
    b.innerHTML='<span class="vt"></span><i class="fas fa-chevron-down" aria-hidden="true"></i>';
    box.insertAdjacentElement('afterend',b);
    b.onclick=()=>{box.classList.toggle('open');paint(it)};
    const it={g,box,b,total};
    items.push(it);
    paint(it);
  });
  function paint(it){
    const open=it.box.classList.contains('open');
    it.b.setAttribute('aria-expanded',open?'true':'false');
    it.b.firstChild.textContent=open
      ?L('Ver menos','Show less')
      :L('Ver '+it.g.art[0]+' '+it.total+' '+it.g.n[0],'Show all '+it.total+' '+it.g.n[1]);
  }
  // el cambio de idioma vuelve a escribir los textos del botón
  if(items.length){
    const prev=setLang;
    setLang=function(l){prev(l);items.forEach(paint)};
  }
})();

// ---- galería de proyectos: ver las fotos en grande (flechas del teclado para pasar de una a otra)
(function(){
  const lb=document.getElementById('lb'),pg=document.getElementById('pg');
  if(!lb||!pg)return;
  const im=lb.querySelector('img'),cp=lb.querySelector('figcaption');
  let list=[],i=0;
  function show(n){
    i=(n+list.length)%list.length;
    const b=list[i],f=b.closest('.pj'),img=b.querySelector('img');
    im.src=img.src.replace(/w=\d+/,'w=1600');im.alt=img.alt;
    cp.textContent=f.querySelector('h3').textContent+' · '+f.querySelector('p').textContent+'  ('+(i+1)+'/'+list.length+')';
    const many=list.length>1;lb.querySelector('.lbp').hidden=!many;lb.querySelector('.lbn').hidden=!many;
  }
  pg.addEventListener('click',e=>{
    const b=e.target.closest('.pjb');if(!b||b.classList.contains('bad'))return;
    list=[...pg.querySelectorAll('.pjb:not(.bad)')];
    lb.querySelector('.lbx').setAttribute('aria-label',L('Cerrar','Close'));
    lb.querySelector('.lbp').setAttribute('aria-label',L('Anterior','Previous'));
    lb.querySelector('.lbn').setAttribute('aria-label',L('Siguiente','Next'));
    lb.setAttribute('aria-label',L('Galería de proyectos','Project gallery'));
    show(list.indexOf(b));if(!lb.open)lb.showModal();
  });
  lb.querySelector('.lbp').onclick=()=>show(i-1);
  lb.querySelector('.lbn').onclick=()=>show(i+1);
  lb.querySelector('.lbx').onclick=()=>lb.close();
  lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1)});
})();

// ---- copiar la combinación como texto (para pegarla en una nota o en un chat)
function comboText(){
  const c=combo(),i=comboInfo();
  const cb=document.querySelector('#pp .sw[data-t="'+c.t+'"]'),fb=document.querySelector('.ft[data-f="'+c.f+'"]'),bb=document.querySelector('.bgb[data-b="'+c.b+'"]');
  const ln=[L('Mi combinación para mi portafolio virtual:','My combination for my virtual portfolio:'),
    '• '+L('Color: ','Color: ')+nmTx(cb),
    '• '+L('Modo: ','Mode: ')+(c.m==='light'?L('Claro','Light'):L('Oscuro','Dark')),
    '• '+L('Fondo: ','Background: ')+nmTx(bb),
    '• '+L('Tipografía: ','Typography: ')+fb.querySelector('span').textContent.trim(),
    '• '+L('Foto de perfil: ','Profile photo: ')+(c.p?L('Con foto','With photo'):L('Sin foto','No photo'))];
  if(SMP)ln.push('• '+L('Rubro de ejemplo: ','Sample industry: ')+(LANG==='en'?EJEN:EJ)[SMP].lb);
  const me=[];if(ME.n)me.push(ME.n);if(ME.r)me.push(ME.r);if(ME.c)me.push(ME.c);
  if(me.length)ln.push('• '+L('Mis datos: ','My details: ')+me.join(' · '));
  ln.push(L('Plan que le corresponde: ','Matching plan: ')+(i.plus.length?L('Paquete completo +','Complete package +')+' ('+L('incluye ','includes ')+i.plus.join(', ')+')':L('Paquete completo','Complete package')));
  ln.push(L('Mirá cómo queda: ','See how it looks: ')+shareURL());
  return ln.join('\n');
}
document.getElementById('cptx').onclick=()=>copy(comboText(),L('Combinación copiada como texto','Combination copied as text'));

// ---- video de demo ampliado
(function(){
  const z=document.getElementById('vz'),d=document.getElementById('vd'),dv=document.getElementById('vdv'),sm=document.querySelector('#pp video');
  if(!z||!d||!dv)return;
  z.onclick=e=>{e.stopPropagation();if(sm)sm.pause();dv.src='demo-portafolio.mp4';d.showModal();dv.play().catch(()=>{})};
  const close=()=>{dv.pause();d.close()};
  d.querySelector('.bx').onclick=close;
  d.addEventListener('click',e=>{if(e.target===d)close()});
  d.addEventListener('close',()=>{dv.removeAttribute('src');dv.load();if(sm)sm.play().catch(()=>{})});
})();

// ---- foto de prueba: se procesa en el navegador y no sale de él
var PHOTO={url:'',img:null};
function setPhotoImg(url){
  PHOTO.url=url||'';PHOTO.img=null;
  const x=document.getElementById('pfx');if(x)x.hidden=!PHOTO.url;
  if(PHOTO.url){
    const im=new Image();im.alt='';im.onload=()=>{PHOTO.img=im};im.src=PHOTO.url;
    av.innerHTML='';av.appendChild(im.cloneNode());av.classList.add('has');
  }else{av.innerHTML='<i class="fas fa-user"></i>';av.classList.remove('has')}
}
async function readPhoto(file){
  if(!file||!/^image\//.test(file.type)||file.size>25*1024*1024)throw 0;
  let src,w,h;
  try{src=await createImageBitmap(file,{imageOrientation:'from-image'});w=src.width;h=src.height}
  catch(e){
    const u=URL.createObjectURL(file);
    src=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
    URL.revokeObjectURL(u);w=src.naturalWidth;h=src.naturalHeight;
  }
  if(!w||!h)throw 0;
  const S=Math.min(480,w,h),c=document.createElement('canvas');c.width=c.height=S;
  const m=Math.min(w,h),cx=c.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,S,S);
  cx.drawImage(src,(w-m)/2,(h-m)/2,m,m,0,0,S,S);
  if(src.close)src.close();
  return c.toDataURL('image/jpeg',.86);
}
(function(){
  const fi=document.getElementById('pfi'),fb=document.getElementById('pfb'),fx=document.getElementById('pfx');
  if(!fi||!fb||!fx)return;
  fb.onclick=()=>fi.click();
  fi.onchange=async()=>{
    const f=fi.files&&fi.files[0];fi.value='';if(!f)return;
    try{setPhotoImg(await readPhoto(f));setPhoto(true);renderSummary();toast(L('Listo: así se ve tu foto','Done: this is how your photo looks'),'fa-camera');try{track('/foto-prueba','Probó con su foto',true)}catch(e){}}
    catch(e){toast(L('No se pudo leer esa imagen. Probá con otra (JPG o PNG).','Could not read that image. Try another one (JPG or PNG).'),'fa-triangle-exclamation')}
  };
  fx.onclick=()=>{setPhotoImg('');renderSummary();toast(L('Foto quitada','Photo removed'),'fa-trash-can')};
})();
