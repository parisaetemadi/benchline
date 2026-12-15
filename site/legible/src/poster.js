/* ================= poster rendering ================= */
function geo(d){const{w,h}=sizeOf(d);const pad=Math.min(w,h)*.038,gap=pad*.48;return{w,h,pad,gap,iw:w-2*pad,ih:h-2*pad}}
function posterVars(d){const g=geo(d),sz=sizesPt(d),th=themeOf(d),f=fontOf(d);const mm=p=>(p*PT2MM).toFixed(2)+'mm';
 const qr=Math.max(Math.min(g.w,g.h)*.13,45);
 return'width:'+g.w+'mm;height:'+g.h+'mm;--pad:'+g.pad.toFixed(2)+'mm;--gap:'+g.gap.toFixed(2)+'mm;--fT:'+mm(sz.T)+';--fC:'+mm(sz.C)+';--fH:'+mm(sz.H)+';--fB:'+mm(sz.B)+';--fA:'+mm(sz.A)+';--fAf:'+mm(sz.Af)+';--fCap:'+mm(sz.Cap)+';--fR:'+mm(sz.R)+
  ';--qr:'+qr.toFixed(1)+'mm;--logo:'+(sz.T*PT2MM*1.1).toFixed(1)+'mm;--rule:'+(sz.k*.6).toFixed(2)+'mm;--pbg:'+th.bg+';--ptx:'+th.tx+';--pacc:'+th.acc+';--pband:'+th.band+';--pmut:'+th.mut+';--pline:'+th.line+';--pon:'+th.on+';--pff:'+f.css}
function qrSize(d){const g=geo(d);return Math.max(Math.min(g.w,g.h)*.13,45)}
function qrBlock(d){if(!d.qr)return'';let q;try{q=QR.encode(d.qr.trim(),{ecl:'Q'})}catch(e){try{q=QR.encode(d.qr.trim(),{ecl:'L'})}catch(e2){return''}}
 const th=themeOf(d);return'<div class="qr">'+QR.svg(q,{border:2,dark:'#000',light:'#fff',label:'QR code linking to '+esc(d.qr)})+'<div><b>'+inl(d.qrLabel||'Scan for more')+'</b>'+esc(d.qr.replace(/^https?:\/\//,''))+'</div></div>'}
function headHTML(d){return'<div class="hd"><h1 class="ttl">'+inl(d.title||'Your title')+'</h1>'+(d.authors?'<div class="aut">'+inl(d.authors)+'</div>':'')+(d.affil?'<div class="aff">'+inl(d.affil)+'</div>':'')+'</div>'}
function logosHTML(d){return(d.logos||[]).length?'<div class="logos">'+d.logos.map(l=>'<img src="'+l.src+'" alt="'+esc(l.alt||'Logo')+'">').join('')+'</div>':''}
function refsHTML(d){const r=String(d.refs||'').trim();const a=String(d.ack||'').trim();if(!r&&!a)return'';
 return'<div class="refs">'+(r?r.split('\n').filter(Boolean).map(l=>'<div>'+inl(l)+'</div>').join(''):'')+(a?'<div style="margin-top:.4em">'+inl(a)+'</div>':'')+'</div>'}
function contactHTML(d){return d.email?'<div class="contact">Contact: '+esc(d.email)+'</div>':''}
function claimHTML(d){return d.claim?'<p class="claim">'+inl(d.claim)+'</p>':''}
function keyFig(d){return d.keyFig!==''&&d.keyFig!=null?d.figures[d.keyFig]:null}
function sectionsHTML(d,colMm){const kf=keyFig(d);const used=new Set();let h='';
 d.sections.forEach(s=>{const f=s.fig?d.figures.find(x=>x.id===s.fig):null;if(f&&f!==kf)used.add(f.id);
  h+='<section class="s" data-sec="'+s.id+'">'+(s.h?'<h2 class="sh">'+inl(s.h)+'</h2>':'')+'<div class="sx">'+md(s.t)+'</div>'+(f&&f!==kf?figHTML(f,colMm,d):'')+'</section>'});
 const rest=d.figures.filter(f=>f!==kf&&!used.has(f.id));return{h,rest}}
function renderPoster(d){const g=geo(d),L=d.layout,land=d.orient==='land';const kf=keyFig(d);let body='';const ex=d.example?'<div class="ex">Example poster</div>':'';
 if(L==='claim'&&land){const side=(g.iw-2*1.6*g.gap)*.27,mid=(g.iw-2*1.6*g.gap)*.46-1.8*g.pad;const{h,rest}=sectionsHTML(d,side);
  body='<div class="grid"><div class="col"><div>'+logosHTML(d)+'</div>'+headHTML(d)+'<div class="flow" data-area="Left column">'+h+'</div></div>'+
   '<div class="col mid" data-area="Centre">'+claimHTML(d)+'<div class="kf" data-area="Main figure">'+(kf?figHTML(kf,mid,d):'<div class="ph">Add a figure and pick it as the main figure</div>')+'</div></div>'+
   '<div class="col"><div class="flow" data-area="Right column">'+qrBlock(d)+'<div style="height:var(--gap)"></div>'+rest.map(f=>figHTML(f,side,d)).join('')+refsHTML(d)+'</div>'+contactHTML(d)+'</div></div>'}
 else if(L==='claim'){const col=(g.iw-1.6*g.gap)/2;const{h,rest}=sectionsHTML(d,col);
  body='<div class="grid"><div class="band" style="margin-bottom:0">'+headHTML(d)+logosHTML(d)+'</div>'+
   '<div class="col mid" data-area="Centre">'+claimHTML(d)+'<div class="kf" data-area="Main figure">'+(kf?figHTML(kf,g.iw*.8,d):'<div class="ph">Add a figure and pick it as the main figure</div>')+'</div></div>'+
   '<div class="flow2" data-area="Sections">'+h+rest.map(f=>figHTML(f,col,d)).join('')+'</div>'+
   '<div class="foot">'+refsHTML(d)+contactHTML(d)+qrBlock(d)+'</div></div>'}
 else if(L==='classic'){const n=land?3:2,col=(g.iw-(n-1)*1.6*g.gap)/n;const{h,rest}=sectionsHTML(d,col);
  body='<div class="band">'+headHTML(d)+logosHTML(d)+'</div>'+(d.claim?'<div class="strip">'+claimHTML(d)+'</div>':'')+
   '<div class="flow" data-area="Columns">'+(kf?figHTML(kf,col,d):'')+h+rest.map(f=>figHTML(f,col,d)).join('')+'</div>'+
   '<div class="foot">'+refsHTML(d)+contactHTML(d)+qrBlock(d)+'</div>'}
 else{const fw=land?(g.iw-1.6*g.gap)*.58:g.iw,col=land?(g.iw-1.6*g.gap)*.42:(g.iw-1.6*g.gap)/2;const{h,rest}=sectionsHTML(d,col);
  body='<div class="hero">'+(d.claim?'<p class="claim">'+inl(d.claim)+'</p>':'<h1 class="ttl">'+inl(d.title||'Your title')+'</h1>')+(d.claim?'<h1 class="ttl">'+inl(d.title||'')+'</h1>':'')+(d.authors?'<div class="aut">'+inl(d.authors)+'</div>':'')+(d.affil?'<div class="aff">'+inl(d.affil)+'</div>':'')+'</div>'+
   '<div class="body"><div class="kf" data-area="Main figure">'+(kf?figHTML(kf,fw,d):'<div class="ph">Add a figure and pick it as the main figure</div>')+'</div><div class="flow" data-area="Sections">'+h+rest.map(f=>figHTML(f,col,d)).join('')+'</div></div>'+
   '<div class="foot">'+logosHTML(d)+refsHTML(d)+contactHTML(d)+qrBlock(d)+'</div>'}
 return'<div class="pst L-'+L+' '+(land?'land':'port')+'" style="'+posterVars(d)+'">'+ex+body+'</div>'}
function handoutHTML(d){const th=themeOf(d),f=fontOf(d),kf=keyFig(d);let q='';if(d.qr){try{q=QR.svg(QR.encode(d.qr.trim(),{ecl:'Q'}),{border:2})}catch(e){}}
 const fig=kf?(kf.kind==='chart'?chartSVG(kf.chart||{},170,10,th):kf.src?'<img src="'+kf.src+'" alt="'+esc(kf.alt||'')+'">':''):'';
 return'<div class="handout" style="--pacc:'+th.acc+';--pff:'+f.css+'"><div><h1>'+inl(d.title)+'</h1><div class="hm">'+inl(d.authors)+(d.affil?'<br>'+inl(d.affil):'')+'</div></div>'+(d.claim?'<div class="hc">'+inl(d.claim)+'</div>':'')+
  '<div class="hf">'+fig+'</div>'+(kf&&kf.cap?'<div class="hm">'+inl(kf.cap)+'</div>':'')+
  '<div class="hs">'+d.sections.filter(s=>s.t.trim()).map(s=>'<div><h4>'+inl(s.h)+'</h4>'+md(s.t)+'</div>').join('')+'</div>'+
  '<div class="hq">'+q+'<div>'+(d.qr?'<b>'+inl(d.qrLabel)+'</b><br>'+esc(d.qr)+'<br>':'')+(d.email?'Contact: '+esc(d.email):'')+'</div></div></div>'}
