/* Generador de CV en PDF para la preview.
   Lee el contenido que se ve en pantalla (rubro de ejemplo, idioma, nombre/profesión/ciudad)
   y los colores del tema y modo elegidos. Usa pdf-lib (se carga solo al descargar). */
(function(){
'use strict';
const W=595.28,H=841.89,SB=176,MX=34,MR=36,TOP=44,BOT=36;

// ---------- color
const hex2=h=>{h=String(h||'').trim().replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return isNaN(n)||h.length!==6?[0,0,0]:[(n>>16)&255,(n>>8)&255,n&255]};
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const ratio=(a,b)=>{const x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return(hi+.05)/(lo+.05)};
// acerca el color hacia `to` (blanco o negro) hasta lograr el contraste mínimo contra `bg`
function fit(c,bg,to,min){let t=0,o=c;while(ratio(o,bg)<min&&t<1){t+=.05;o=mix(c,to,t)}return o}
const WHITE=[255,255,255],BLACK=[0,0,0];

function palette(){
  const cs=getComputedStyle(document.documentElement),v=n=>hex2(cs.getPropertyValue(n));
  const dark=document.documentElement.dataset.mode!=='light';
  const st=v('--st');
  let side=dark?v('--bg'):v('--hd');
  if(lum(side)>.08)side=mix(side,BLACK,.6);          // la barra lateral siempre es oscura, como en el CV
  const ink=mix(side,BLACK,.35);
  return{
    side,
    sideTx:mix(WHITE,side,.06),
    sideMut:mix(WHITE,side,.45),
    sideAc:fit(st,side,WHITE,4.6),
    chipLine:mix(side,WHITE,.28),
    chipTx:mix(WHITE,side,.12),
    ac:fit(st,WHITE,BLACK,4.6),
    ink,
    body:mix(ink,WHITE,.22),
    mut:mix(ink,WHITE,.52),
    rule:mix(WHITE,fit(st,WHITE,BLACK,2),.28),
    tint:mix(WHITE,st,.16),
    badge:mix(WHITE,st,.22)
  };
}

// ---------- lectura de la página
function readData(){
  const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
  const T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const name=T(q('#h1')),parts=name.split(' ').filter(Boolean);
  const last=parts.length>1?parts.pop():'';
  const sample=typeof SMP!=='undefined'&&!!SMP;
  const ab=qa('.about p');
  const edu1=q('.edu>div:first-child'),edu2=q('.edu>div:nth-child(2)');
  return{
    first:parts.join(' ')||name,last,
    roles:qa('.roles span').map(T).filter(Boolean),
    slogan:T(q('.slogan')),
    phone:T(q('.contact .ci b')),email:T(q('#ctE')),city:T(q('#ctC')),
    headline:T(q('.about h3')),paras:ab.map(T),
    strengths:qa('.chip').map(T),
    hl:qa('.hl li').map(li=>({b:T(li.querySelector('strong')),t:T(li.querySelector('span')).replace(T(li.querySelector('strong')),'').trim()})),
    exp:qa('#exp .exp').map(a=>({date:T(a.querySelector('.date')),org:T(a.querySelector('h3')),role:T(a.querySelector('.role')),
      desc:[...a.querySelectorAll(':scope>p')].filter(p=>!p.classList.contains('role')).map(T),bul:[...a.querySelectorAll('li')].map(T)})),
    groups:qa('.sk').map(s=>({title:T(s.querySelector('h3')),tags:[...s.querySelectorAll('.tags span')].map(T)})),
    edu:edu1?[...edu1.querySelectorAll('.eh')].map(e=>({t:T(e.querySelector('h4')),i:T(e.querySelector('em')),y:T(e.querySelector('.yr'))})):[],
    certs:edu1?[...edu1.querySelectorAll('.mini')].map(m=>({t:T(m.querySelector('h5')),p:T(m.querySelector('p'))})):[],
    courses:edu2?[...edu2.querySelectorAll('.mini')].map(m=>({t:T(m.querySelector('h5')),p:T(m.querySelector('p'))})):[],
    projects:sample?qa('#pg figcaption').map(f=>({t:T(f.querySelector('h3')),p:T(f.querySelector('p'))})):[],
    sample,en:document.documentElement.lang==='en'
  };
}

// ---------- texto compatible con las fuentes estándar del PDF
const MAP={'‑':'-','‒':'-','−':'-','→':'>','•':'•',' ':' ',' ':' ',' ':' ','​':''};
const OK='–—‘’“”•…€™';
function safe(s){
  return String(s==null?'':s).replace(/[^\n]/gu,ch=>{
    if(ch in MAP)return MAP[ch];
    const c=ch.codePointAt(0);
    if(c>=32&&c<=126||c>=160&&c<=255||OK.includes(ch))return ch;
    return '';
  });
}


// foto redonda (PNG con transparencia) lista para incrustar
async function circlePhoto(doc,url){
  try{
    const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});
    const S=360,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
    x.beginPath();x.arc(S/2,S/2,S/2,0,Math.PI*2);x.closePath();x.clip();
    x.drawImage(im,0,0,S,S);
    const b64=c.toDataURL('image/png').split(',')[1],bin=atob(b64),u=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    return await doc.embedPng(u);
  }catch(e){return null}
}

async function build(){
  const {PDFDocument,StandardFonts,rgb}=PDFLib;
  const D=readData(),P=palette(),L=(a,b)=>D.en?b:a;
  const doc=await PDFDocument.create();
  const F=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold),I=await doc.embedFont(StandardFonts.HelveticaOblique);
  const col=c=>rgb(c[0]/255,c[1]/255,c[2]/255);
  const fullName=safe((D.first+' '+D.last).trim()||'Nombre Apellido');
  doc.setTitle('CV - '+fullName);doc.setAuthor(fullName);doc.setSubject(L('Vista previa de CV','CV preview'));doc.setCreator('Portafolios virtuales');

  let photo=null;
  const av=document.getElementById('av');
  if(typeof PHOTO!=='undefined'&&PHOTO.url&&av&&!av.hidden)photo=await circlePhoto(doc,PHOTO.url);
  let pg,y,n=0;
  const mainW=W-SB-MX-MR,mx=SB+MX;
  const wid=(t,f,s)=>f.widthOfTextAtSize(t,s);
  const wrap=(t,f,s,w)=>{
    t=safe(t);const out=[];let cur='';
    t.split(/\s+/).filter(Boolean).forEach(word=>{
      const tr=cur?cur+' '+word:word;
      if(wid(tr,f,s)<=w||!cur)cur=tr;else{out.push(cur);cur=word}
    });
    if(cur)out.push(cur);return out;
  };
  const text=(t,x,yy,f,s,c)=>{t=safe(t);if(t)pg.drawText(t,{x,y:yy,font:f,size:s,color:col(c)})};
  const spaced=(t,x,yy,f,s,c,sp)=>{t=safe(t);let cx=x;for(const ch of t){pg.drawText(ch,{x:cx,y:yy,font:f,size:s,color:col(c)});cx+=wid(ch,f,s)+sp}return cx-x};
  const spW=(t,f,s,sp)=>[...safe(t)].reduce((a,ch)=>a+wid(ch,f,s)+sp,0)-sp;
  const rr=(w,h,r)=>`M ${r} 0 H ${w-r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h-r} A ${r} ${r} 0 0 1 ${w-r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h-r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
  const pill=(x,yTop,w,h,o)=>pg.drawSvgPath(rr(w,h,Math.min(h/2,o.r==null?h/2:o.r)),{x,y:yTop,color:o.fill?col(o.fill):undefined,borderColor:o.line?col(o.line):undefined,borderWidth:o.line?(o.bw||.7):0});

  const initials=()=>{
    const w=safe((D.first+' '+D.last).trim()).split(' ').filter(Boolean);
    const s=w.length>1?w[0][0]+w[w.length-1][0]:(w[0]||'NA').slice(0,2);
    return s.toLocaleUpperCase();
  };

  function sidebar(){
    pg.drawRectangle({x:0,y:0,width:SB,height:H,color:col(P.side)});
    if(n>1)return;
    let sy=H-TOP;const sx=18,sw=SB-sx-16;
    // foto (si el usuario subió una) o monograma
    if(photo){
      pg.drawImage(photo,{x:sx,y:sy-56,width:56,height:56});
      sy-=80;
    }else{
      pill(sx,sy,38,38,{r:10,fill:P.badge});
      const ini=initials();text(ini,sx+19-wid(ini,B,13)/2,sy-24,B,13,P.side);
      sy-=62;
    }
    const head=t=>{spaced(t.toUpperCase(),sx,sy,B,6.4,P.sideAc,1.7);sy-=14};
    // contacto
    head(L('Contacto','Contact'));
    const kv=(k,v)=>{text(k,sx,sy,B,7.4,P.sideTx);sy-=10;wrap(v,F,7.2,sw).forEach(l=>{text(l,sx,sy,F,7.2,P.sideMut);sy-=9.5});sy-=3.5};
    if(D.phone)kv(L('Teléfono','Phone'),D.phone);
    if(D.email)kv('Email',D.email);
    if(D.city)kv(L('Ubicación','Location'),D.city);
    kv(L('Referencias','References'),L('A solicitud.','On request.'));
    sy-=6;
    // grupos de habilidades como "chips"
    const chips=(tags)=>{
      let cx=sx,cy=sy;const h=13.5,gap=4.2;
      tags.forEach(t=>{
        const s=6.9,w=Math.min(sw,wid(safe(t),F,s)+13);
        if(cx+w>sx+sw+.5&&cx>sx){cx=sx;cy-=h+gap}
        pill(cx,cy,w,h,{line:P.chipLine,fill:mix(P.side,WHITE,.05)});
        text(t,cx+6.5,cy-h+4.4,F,s,P.chipTx);cx+=w+gap;
      });
      sy=cy-h-14;
    };
    D.groups.forEach(g=>{ if(!g.tags.length)return;head(g.title);chips(g.tags)});
    // cursos y capacitaciones
    if(D.courses.length){
      head(L('Cursos','Courses'));
      D.courses.forEach(c=>{
        wrap(c.t,B,7.6,sw).forEach(l=>{text(l,sx,sy,B,7.6,P.sideTx);sy-=10});
        if(c.p){wrap(c.p,F,7,sw).forEach(l=>{text(l,sx,sy,F,7,P.sideMut);sy-=9.2})}
        sy-=4;
      });
      sy-=6;
    }
    // certificaciones
    if(D.certs.length){
      head(L('Certificaciones','Certifications'));
      D.certs.forEach(c=>{
        wrap(c.t,B,7.6,sw).forEach(l=>{text(l,sx,sy,B,7.6,P.sideTx);sy-=10});
        if(c.p){wrap(c.p,F,7,sw).forEach(l=>{text(l,sx,sy,F,7,P.sideMut);sy-=9.2})}
        sy-=4;
      });
    }
  }

  function header2(){
    pill(mx,y+4,22,22,{r:6,fill:P.badge});
    const ini=initials();text(ini,mx+11-wid(ini,B,8)/2,y-14.6+.0,B,8,P.side);
    const nm=fullName;text(nm,mx+30,y-6,B,11,P.ink);
    text((D.roles[0]||''),mx+30,y-17,F,7.6,P.mut);
    y-=40;
  }
  const need=h=>{if(y-h<BOT){newPage2()}};
  function newPage2(){pg=doc.addPage([W,H]);n++;sidebar();y=H-TOP;header2()}

  function section(t,h0){
    need(40+(h0||0));
    spaced(t.toUpperCase(),mx,y,B,7.4,P.ac,2);
    const w=spW(t.toUpperCase(),B,7.4,2);
    pg.drawLine({start:{x:mx+w+8,y:y+2.6},end:{x:mx+mainW,y:y+2.6},thickness:.6,color:col(P.rule)});
    y-=16;
  }
  const para=(t,f,s,c,w,lh,x)=>{const ls=wrap(t,f,s,w);ls.forEach(l=>{text(l,x==null?mx:x,y,f,s,c);y-=lh});return ls.length};

  // ---------- página 1
  pg=doc.addPage([W,H]);n=1;sidebar();y=H-TOP;
  // nombre
  const ns=26,first=safe(D.first),lastN=safe(D.last);
  text(first,mx,y-ns+4,B,ns,P.ink);
  if(lastN)text(lastN,mx+wid(first+' ',B,ns),y-ns+4,B,ns,P.ac);
  y-=ns+13;
  const roleLine=D.roles.join('  ·  ');
  wrap(roleLine,F,9.2,mainW).forEach(l=>{text(l,mx,y,F,9.2,P.mut);y-=12.5});
  y-=8;

  // perfil
  section(L('Perfil','Profile'));
  if(D.headline){para(D.headline,B,9,P.ink,mainW,12.4);y-=2}
  if(D.slogan&&!D.headline)para(D.slogan,I,8.8,P.body,mainW,12.4);
  // el primer párrafo de la web arranca con "Soy <profesión>", se usa tal cual
  D.paras.forEach(p=>{para(p,F,8.6,P.body,mainW,12.2);y-=3.5});
  if(D.hl.length){
    y-=2;
    D.hl.forEach(h=>{
      const ls=wrap(h.b+' '+h.t,F,8.4,mainW-12);
      need(ls.length*11.6+4);
      pg.drawCircle({x:mx+3,y:y+2.8,size:1.5,color:col(P.ac)});
      ls.forEach((l,i)=>{
        if(i===0&&safe(h.b)&&l.startsWith(safe(h.b))){
          const b=safe(h.b);text(b,mx+12,y,B,8.4,P.ink);text(l.slice(b.length),mx+12+wid(b,B,8.4),y,F,8.4,P.body);
        }else text(l,mx+12,y,F,8.4,P.body);
        y-=11.6;
      });
      y-=1.6;
    });
  }
  if(D.strengths.length){
    y-=3;need(24);
    const lab=safe(L('Fortalezas: ','Strengths: ')),lw=wid(lab,B,8.2);
    text(lab,mx,y,B,8.2,P.ink);
    wrap(D.strengths.join(' \u00B7 '),F,8.2,mainW-lw).forEach((l,i)=>{text(l,mx+(i===0?lw:0),y,F,8.2,P.body);y-=11.4});
  }
  y-=6;

  // experiencia
  section(L('Experiencia laboral','Work experience'),50);
  D.exp.forEach(e=>{
    const tw=mainW-14;
    const orgL=wrap(e.org,B,9.6,tw-70);
    const dW=wid(safe(e.date),B,7.4);
    let h=orgL.length*12+(e.role?10.5:0)+6;
    const items=[...e.desc,...e.bul].filter(Boolean);
    const lines=items.map(t=>wrap(t,F,8.3,tw-10));
    lines.forEach(l=>h+=l.length*10.5+1.6);
    need(h+8);
    // punto de línea de tiempo
    pg.drawCircle({x:mx+3.4,y:y+3.2,size:3.4,color:col([255,255,255]),borderColor:col(P.ac),borderWidth:1.5});
    orgL.forEach((l,i)=>{text(l,mx+14,y,B,9.6,P.ink);if(i===0)text(e.date,mx+mainW-dW,y+.4,B,7.4,P.ac);y-=12});
    if(e.role){text(e.role,mx+14,y,F,8.2,P.mut);y-=10.5}
    y-=3;
    lines.forEach(ls=>{
      pg.drawCircle({x:mx+17,y:y+2.7,size:1.1,color:col(P.ac)});
      ls.forEach(l=>{text(l,mx+25,y,F,8.3,P.body);y-=10.5});
      y-=1.2;
    });
    y-=5;
  });

  // proyectos (solo con ejemplo por rubro)
  if(D.projects.length){
    section(L('Proyectos destacados','Featured projects'),40);
    D.projects.forEach(p=>{
      const ls=wrap(p.p,F,8.3,mainW-12);
      need(ls.length*10.5+16);
      pg.drawCircle({x:mx+3,y:y+2.8,size:1.5,color:col(P.ac)});
      text(p.t,mx+12,y,B,8.6,P.ink);y-=11.4;
      ls.forEach(l=>{text(l,mx+12,y,F,8.3,P.body);y-=10.5});
      y-=4;
    });
    y-=6;
  }

  // formación
  if(D.edu.length){
    section(L('Formación académica','Education'),40);
    D.edu.forEach(e=>{
      need(26);
      const tw=wid(safe(e.t),B,8.8),iw=wid(safe(' \u00B7 '+e.i),F,8.2),yw=wid(safe(e.y),B,7.4);
      text(e.t,mx,y,B,8.8,P.ink);
      text(e.y,mx+mainW-yw,y+.4,B,7.4,P.ac);
      if(tw+iw+yw+14<=mainW){text(' \u00B7 '+e.i,mx+tw,y,F,8.2,P.mut);y-=14}
      else{y-=10.8;text(e.i,mx,y,F,8.2,P.mut);y-=14}
    });
    y-=2;
  }
  // pie en todas las páginas
  const pages=doc.getPages(),note=safe(L('Ejemplo ilustrativo generado desde la preview de portafolios virtuales','Illustrative sample generated from the virtual portfolio preview'));
  pages.forEach((p,i)=>{
    p.drawText(note,{x:mx,y:22,font:F,size:6.4,color:col(P.mut)});
    const pn=(i+1)+' / '+pages.length,w=wid(pn,F,6.4);
    p.drawText(pn,{x:W-MR-w,y:22,font:F,size:6.4,color:col(P.mut)});
  });

  const bytes=await doc.save();
  const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const theme=document.documentElement.dataset.theme||'color';
  const mode=document.documentElement.dataset.mode==='light'?'claro':'oscuro';
  return{bytes,name:'cv-'+(slug(fullName)||'preview')+'-'+theme+'-'+mode+'.pdf'};
}

// ---------- hoja A4 de tarjetas de presentación (9 x 5 cm) con guías de corte
async function buildCards(){
  const {PDFDocument,StandardFonts,rgb}=PDFLib;
  const cs=getComputedStyle(document.documentElement),v=n=>hex2(cs.getPropertyValue(n));
  const C={bg:v('--bg'),line:v('--line'),hd:v('--hd'),si:v('--si'),tx:v('--txt'),st:v('--st')};
  const g=id=>document.getElementById(id),T=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';
  const en=document.documentElement.lang==='en',L=(a,b)=>en?b:a;
  const li=[...document.querySelectorAll('.bc li')].map(T);
  const D={name:T(g('bcN')),role:T(g('bcR')),items:li,cap:T(document.querySelector('.bq small')),qr:document.querySelector('.qr svg path').getAttribute('d'),qrFill:'#0b1312'};
  const doc=await PDFDocument.create();
  const F=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold);
  const col=c=>rgb(c[0]/255,c[1]/255,c[2]/255);
  const mm=x=>x*72/25.4;
  const CW=mm(90),CH=mm(50),COLS=2,ROWS=5;
  const pgW=595.28,pgH=841.89,gx=(pgW-CW*COLS)/2,gy=(pgH-CH*ROWS)/2;
  const pg=doc.addPage([pgW,pgH]);
  const wid=(t,f,s)=>f.widthOfTextAtSize(t,s);
  const wrap=(t,f,s,w)=>{t=safe(t);const out=[];let cur='';t.split(/\s+/).filter(Boolean).forEach(word=>{const tr=cur?cur+' '+word:word;if(wid(tr,f,s)<=w||!cur)cur=tr;else{out.push(cur);cur=word}});if(cur)out.push(cur);return out};
  const rr=(w,h,r)=>`M ${r} 0 H ${w-r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h-r} A ${r} ${r} 0 0 1 ${w-r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h-r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;

  function card(x,y){ // (x,y) = esquina inferior izquierda
    pg.drawRectangle({x,y,width:CW,height:CH,color:col(C.bg)});
    // cuadrícula sutil, como en la web
    const step=CW*.056;
    for(let i=1;i*step<CW;i++)pg.drawLine({start:{x:x+i*step,y},end:{x:x+i*step,y:y+CH},thickness:.35,color:col(C.line)});
    for(let j=1;j*step<CH;j++)pg.drawLine({start:{x,y:y+j*step},end:{x:x+CW,y:y+j*step},thickness:.35,color:col(C.line)});
    const pad=CW*.06,colW=(CW-pad*2-CW*.06)/2.15,lw=colW*1.15,rx=x+pad+lw+CW*.06;
    // texto (lado izquierdo)
    let ty=y+CH-pad-12;
    let ns=CW*.058,nl=wrap(D.name,B,ns,lw);
    while(nl.length>2&&ns>9){ns-=.6;nl=wrap(D.name,B,ns,lw)}
    nl.forEach(l=>{pg.drawText(l,{x:x+pad,y:ty,font:B,size:ns,color:col(C.hd)});ty-=ns*1.12});
    ty-=CW*.01;
    wrap(D.role,F,CW*.03,lw).forEach(l=>{pg.drawText(l,{x:x+pad,y:ty,font:F,size:CW*.03,color:col(C.si)});ty-=CW*.03*1.25});
    pg.drawRectangle({x:x+pad,y:ty-CW*.012,width:CW*.1,height:CW*.008,color:col(C.st)});
    ty-=CW*.04;
    const fs=Math.max(6,CW*.026);
    D.items.forEach(t=>{
      pg.drawCircle({x:x+pad+1.6,y:ty+fs*.33,size:1.2,color:col(C.st)});
      wrap(t,F,fs,lw-8).slice(0,2).forEach((l,i)=>{pg.drawText(l,{x:x+pad+7,y:ty,font:F,size:fs,color:col(C.tx)});ty-=fs*1.2});
      ty-=fs*.5;
    });
    // QR (lado derecho)
    const qs=Math.min(colW,CH-pad*2-14),qx=rx+(colW-qs)/2,qyTop=y+CH-pad-(CH-pad*2-14-qs)/2;
    pg.drawSvgPath(rr(qs,qs,qs*.1),{x:qx,y:qyTop,color:rgb(1,1,1)});
    const inner=qs*.84,k=inner/29;
    pg.drawSvgPath(D.qr,{x:qx+(qs-inner)/2,y:qyTop-(qs-inner)/2,scale:k,color:rgb(11/255,19/255,18/255),borderWidth:0});
    const cap=safe(D.cap),cfs=Math.max(4.6,CW*.0185);
    pg.drawText(cap,{x:qx+qs/2-wid(cap,F,cfs)/2,y:qyTop-qs-cfs-3,font:F,size:cfs,color:col(C.st)});
  }
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)card(gx+c*CW,gy+r*CH);

  // guías de corte: líneas punteadas sobre los bordes + marcas de recorte en los márgenes
  const gray=rgb(.55,.55,.55),xs=[...Array(COLS+1)].map((_,i)=>gx+i*CW),ys=[...Array(ROWS+1)].map((_,i)=>gy+i*CH);
  xs.forEach(x=>pg.drawLine({start:{x,y:ys[0]},end:{x,y:ys[ROWS]},thickness:.4,color:gray,dashArray:[3,3]}));
  ys.forEach(y=>pg.drawLine({start:{x:xs[0],y},end:{x:xs[COLS],y},thickness:.4,color:gray,dashArray:[3,3]}));
  const m=10,off=4,ink=rgb(.2,.2,.2);
  xs.forEach(x=>{pg.drawLine({start:{x,y:ys[0]-off},end:{x,y:ys[0]-off-m},thickness:.6,color:ink});pg.drawLine({start:{x,y:ys[ROWS]+off},end:{x,y:ys[ROWS]+off+m},thickness:.6,color:ink})});
  ys.forEach(y=>{pg.drawLine({start:{x:xs[0]-off,y},end:{x:xs[0]-off-m,y},thickness:.6,color:ink});pg.drawLine({start:{x:xs[COLS]+off,y},end:{x:xs[COLS]+off+m,y},thickness:.6,color:ink})});

  // textos de la hoja
  const mt=(t,x,y,f,s,c)=>pg.drawText(safe(t),{x,y,font:f,size:s,color:c});
  const t1=L('Preview de tarjetas de presentación  \u00B7  9 \u00D7 5 cm  \u00B7  10 por hoja A4','Business card preview  \u00B7  9 \u00D7 5 cm  \u00B7  10 per A4 sheet');
  mt(t1,gx,pgH-30,B,9,rgb(.15,.15,.15));
  mt(L('Cortá por las líneas punteadas y las marcas de los márgenes. Imprimila al 100 % (sin ajustar a la página).','Cut along the dotted lines and the margin marks. Print at 100% (do not fit to page).'),gx,pgH-43,F,7.2,rgb(.35,.35,.35));
  mt(L('El QR de este ejemplo es ilustrativo y no abre ningún sitio. Tu tarjeta llevará el QR real de tu portafolio.','The QR in this sample is illustrative and does not open any site. Your card will carry the real QR of your portfolio.'),gx,24,F,7,rgb(.35,.35,.35));

  doc.setTitle(L('Preview de tarjetas de presentación','Business card preview'));doc.setCreator('Portafolios virtuales');
  const bytes=await doc.save();
  const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const theme=document.documentElement.dataset.theme||'color',mode=document.documentElement.dataset.mode==='light'?'claro':'oscuro';
  return{bytes,name:'tarjetas-'+(slug(D.name)||'preview')+'-'+theme+'-'+mode+'.pdf'};
}
window.cardBuild=buildCards;
window.cvBuild=build;
})();
