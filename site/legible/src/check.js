/* ================= legibility checks ================= */
function lum(hex){const c=hex.replace('#','');const v=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function contrast(a,b){const A=lum(a),B=lum(b);return(Math.max(A,B)+.05)/(Math.min(A,B)+.05)}
const ACR_OK=new Set(['CI','SD','SE','US','UK','EU','USA','DNA','RNA','QR','PDF','ID','AM','PM','TV','OK','II','III','IV','VI','PHD','MD','MSC','BSC','N/A','COVID']);
function acronyms(d){const txt=[d.title,d.claim,...d.sections.map(s=>s.h+' '+s.t),...d.figures.map(f=>f.cap)].join('\n');const found=new Map();
 (plain(txt).match(/\b[A-Z][A-Z0-9]{1,6}s?\b/g)||[]).forEach(a=>{const k=a.replace(/s$/,'');if(k.length<2||ACR_OK.has(k.toUpperCase())||/^\d/.test(k))return;found.set(k,(found.get(k)||0)+1)});
 return[...found.keys()].filter(k=>!new RegExp('\\(\\s*'+k+'s?\\s*[),;]').test(txt)&&!new RegExp(k+'\\s*\\(').test(txt))}
function measures(d){const sz=sizesPt(d);const tgt={T:4,C:d.layout==='classic'?3:5,H:2.5,B:1.5,Cap:1.2,R:.9};
 const nm={T:'Title',C:'Main finding',H:'Headings',B:'Body text',Cap:'Captions and labels',R:'References'};
 return Object.keys(nm).filter(k=>k!=='C'||d.claim).map(k=>{const pt=k==='T'&&d.layout==='board'?sz.T*.62:sz[k];const m=readM(pt);const st=m>=tgt[k]?'ok':m>=tgt[k]*.8?'warn':'err';return{k,n:nm[k],pt,m,tgt:tgt[k],st}})}
function analyze(d,el){const I=[];const add=(lv,t,p,fix)=>I.push({lv,t,p,fix});const th=themeOf(d);
 if(!String(d.title).trim())add('err','Add a title','The title is the first thing people read.','title');
 else if(words(d.title)>20)add('warn','Shorten the title','The title has '+words(d.title)+' words. Under 15 is easier to take in while walking past.','title');
 if(!String(d.claim).trim())add(d.layout==='classic'?'info':'warn','Write your main finding as one sentence','People decide in a few seconds whether to stop. A full sentence with your result, like "X raised Y by 14%", gives them a reason.','claim');
 else{const w=words(d.claim);if(w>25)add('warn','Shorten the main finding','It has '+w+' words. Aim for 12 to 20, so it fits on two or three lines.','claim');
  if(!/\d/.test(d.claim))add('info','Put a number in the main finding','A finding with its size, like "by 14 points", is more convincing than "improved".','claim')}
 if(!String(d.authors).trim())add('warn','Add the authors','Readers and judges look for who did the work.','authors');
 if(!String(d.email).trim())add('info','Add a contact email','People who miss you at the poster can still reach you.','email');
 if(!String(d.qr).trim())add('info','Add a link for the QR code','A QR code to your paper, preprint or slides lets people take the details with them.','qr');
 measures(d).forEach(m=>{if(m.st!=='ok')add(m.st,m.n+' is '+m.pt.toFixed(0)+' pt, readable from about '+m.m.toFixed(1)+' m','Aim for at least '+m.tgt+' m. Raise the text size in Style, or cut words so the text can grow.','scale')});
 const total=words(d.title)+words(d.claim)+d.sections.reduce((a,s)=>a+words(s.t)+words(s.h),0)+d.figures.reduce((a,f)=>a+words(f.cap),0);
 const lim={claim:450,board:500,classic:900}[d.layout];if(total>lim*1.4)add('err','Cut words: '+total+' on the poster','For this layout aim for under '+lim+'. Most visitors read for less than a minute.','sections');else if(total>lim)add('warn','Cut words: '+total+' on the poster','For this layout aim for under '+lim+'.','sections');
 d.sections.forEach(s=>{const w=words(s.t);if(w>150)add('warn','"'+(s.h||'Section')+'" has '+w+' words','Keep each section under about 120 words. Move detail to the paper behind the QR code.',s.id);
  const paras=String(s.t).split(/\n\s*\n/).map(p=>p.split('\n').filter(l=>!/^\s*[-•*]\s/.test(l)).join(' ')).filter(p=>words(p)>45);if(paras.length)add('warn','Turn the paragraph in "'+(s.h||'Section')+'" into bullets','Short points are easier to read standing up. Start each line with a dash.',s.id)});
 const ac=acronyms(d);if(ac.length)add('warn','Spell out '+ac.slice(0,5).join(', ')+(ac.length>5?' and '+(ac.length-5)+' more':''),'Write the full term once with the short form in brackets, like "randomised controlled trial (RCT)". Visitors from other fields will not know it.','sections');
 const cT=contrast(th.tx,th.bg),cA=contrast(th.acc,th.bg),cS=contrast(th.on,th.acc);if(cT<4.5)add('err','Text colour is too light','Contrast is '+cT.toFixed(1)+':1. Aim for at least 4.5:1.','theme');if(cA<3)add('warn','Heading colour is too light','Contrast is '+cA.toFixed(1)+':1. Aim for at least 3:1.','theme');
 if(d.layout==='classic'&&d.claim&&cS<4.5)add('warn','The finding strip is hard to read','Contrast is '+cS.toFixed(1)+':1.','theme');
 d.figures.forEach((f,i)=>{const lab='Figure '+(i+1);if(!f.cap)add('warn','Add a caption to '+lab,'Say what the figure shows in one sentence, so it makes sense on its own.','fig:'+f.id);
  if(f.kind!=='chart'&&f.src&&el){const im=el.querySelector('img[data-fig="'+f.id+'"]');const wmm=im?im.offsetWidth/MM:0;if(wmm>5&&f.nw){const dpi=f.nw/(wmm/25.4);if(dpi<100)add('err',lab+' will print blurry','It prints '+Math.round(wmm)+' mm wide at '+Math.round(dpi)+' dpi. Use an image at least '+Math.ceil(wmm/25.4*150)+' pixels wide, or export the chart as SVG.','fig:'+f.id);else if(dpi<150)add('warn',lab+' may look soft','It prints at '+Math.round(dpi)+' dpi. 150 or more looks sharp at poster distance.','fig:'+f.id)}}});
 if(d.figures.length&&(d.keyFig===''||d.keyFig==null)&&d.layout!=='classic')add('warn','Pick a main figure','This layout gives one figure the space beside your finding. Choose it in Figures.','figs');
 if(!d.figures.length)add('info','Add a figure','Posters with one clear figure draw more visitors than text alone.','figs');
 if(d.qr){const mm=qrSize(d);const m=mm*10/1000;if(String(d.qr).length>90)add('info','Use a shorter link','A long link makes a denser QR code. A DOI or a short link scans more easily.','qr');add('ok','QR code scans from about '+m.toFixed(1)+' m','It prints '+Math.round(mm)+' mm wide with extra error correction.','qr')}
 if(el)$$('[data-area]',el).forEach(a=>{const oy=a.scrollHeight-a.clientHeight,ox=a.scrollWidth-a.clientWidth;if(oy>2||ox>2){const over=oy>2?oy:ox,full=oy>2?a.scrollHeight:a.scrollWidth;const w=Math.max(0,...[words(a.textContent)]);const cut=Math.ceil(w*over/full/5)*5;
   add('err',a.dataset.area+' runs over by '+Math.round(over/MM)+' mm','Text past the edge will not print. '+(cut?'Cut about '+cut+' words, ':'')+'shrink a figure, or lower the text size a little.',{area:a.dataset.area})}});
 const err=I.filter(x=>x.lv==='err').length,warn=I.filter(x=>x.lv==='warn').length;const score=Math.max(0,100-15*err-6*warn);
 return{I:I.sort((a,b)=>({err:0,warn:1,info:2,ok:3}[a.lv])-({err:0,warn:1,info:2,ok:3}[b.lv])),score,err,warn,total,meas:measures(d),ac}}
