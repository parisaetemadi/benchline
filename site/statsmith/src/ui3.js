
/* ================= Charts (SVG strings; every mark has a data-tip) ================= */
const CH=(()=>{const W=560,H=300,M={l:54,r:18,t:16,b:46};const IW=W-M.l-M.r,IH=H-M.t-M.b;
 const GRID='#e7e7e7',AX='#c2c2c2',T2='#666666',T1='#191919';
 function ticks(lo,hi,n=5){if(lo===hi){lo-=1;hi+=1}const span=hi-lo,st=Math.pow(10,Math.floor(Math.log10(span/n))),err=span/n/st;const step=st*(err>=7.5?10:err>=3.5?5:err>=1.5?2:1);const a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step;const out=[];for(let v=a;v<=b+step/2;v+=step)out.push(+v.toPrecision(12));return out}
 const lin=(d0,d1,r0,r1)=>v=>r0+(v-d0)/(d1-d0||1)*(r1-r0);
 const fmt=v=>Math.abs(v)>=1e4||Math.abs(v)<1e-3&&v!==0?v.toExponential(1):String(+v.toPrecision(4));
 const tip=s=>' data-tip="'+esc(s)+'"';
 const svg=(inner,label,h=H)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+esc(label)+'" font-family="Geist,system-ui,sans-serif">'+inner+'</svg>';
 function yAxis(ys,ty,label){let s='';ty.forEach(v=>{const y=ys(v);s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+y+'" y2="'+y+'" stroke="'+GRID+'"/><text x="'+(M.l-8)+'" y="'+(y+4)+'" text-anchor="end" font-size="11.5" fill="'+T2+'">'+fmt(v)+'</text>'});
  s+='<text transform="translate(14 '+(M.t+IH/2)+') rotate(-90)" text-anchor="middle" font-size="12" fill="'+T2+'">'+esc(label)+'</text>';return s}
 function xAxis(xs,tx,label){let s='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="'+AX+'"/>';tx.forEach(v=>{const x=xs(v);s+='<text x="'+x+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="11.5" fill="'+T2+'">'+fmt(v)+'</text>'});
  s+='<text x="'+(M.l+IW/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="12" fill="'+T2+'">'+esc(label)+'</text>';return s}
 /* rounded-top bar anchored to the baseline */
 function bar(x,y,w,h,fill,t){if(h<=0)return'';const r=Math.min(4,w/2,h);return'<path d="M'+x+' '+(y+h)+'V'+(y+r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'H'+(x+w-r)+'Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+r)+'V'+(y+h)+'Z" fill="'+fill+'"'+tip(t)+'/>'}
 function hist(v,label,mu){const d=ST.describe(v);const n=v.length;const iqr=d.q3-d.q1;let bw=iqr>0?2*iqr/Math.cbrt(n):(d.max-d.min)/Math.max(1,Math.ceil(Math.log2(n)+1));if(!(bw>0))bw=1;
  let nb=Math.min(40,Math.max(5,Math.ceil((d.max-d.min)/bw)));const tx=ticks(d.min,d.max,6);const lo=Math.min(tx[0],d.min),hi=Math.max(tx[tx.length-1],d.max);bw=(d.max-d.min)/nb||1;const b0=d.min;
  const cnt=new Array(nb).fill(0);v.forEach(x=>{cnt[Math.min(nb-1,Math.floor((x-b0)/bw))]++});
  const xs=lin(lo,hi,M.l,W-M.r);const dens=x=>n*bw*Math.exp(-((x-d.mean)**2)/(2*d.sd*d.sd))/(d.sd*Math.sqrt(2*Math.PI));const ymax=Math.max(...cnt,dens(d.mean))*1.08;const ty=ticks(0,ymax,4);const ys=lin(0,ty[ty.length-1],M.t+IH,M.t);
  let s=yAxis(ys,ty,'Count');cnt.forEach((c,i)=>{const x0=xs(b0+i*bw)+1,x1=xs(b0+(i+1)*bw)-1;s+=bar(x0,ys(c),Math.max(1,x1-x0),M.t+IH-ys(c),PAL[0],fmt(b0+i*bw)+' to '+fmt(b0+(i+1)*bw)+'\n'+c+' value'+(c===1?'':'s'))});
  if(d.sd>0){let p='';for(let i=0;i<=80;i++){const x=lo+(hi-lo)*i/80;p+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(dens(x)).toFixed(1)}s+='<path d="'+p+'" fill="none" stroke="'+PAL[1]+'" stroke-width="2"'+tip('Normal curve with the same mean and SD')+'/>'}
  if(mu!=null&&isFinite(mu)){const x=xs(mu);s+='<line x1="'+x+'" x2="'+x+'" y1="'+M.t+'" y2="'+(M.t+IH)+'" stroke="'+T1+'" stroke-dasharray="4 4" stroke-width="1.5"'+tip('Test value: '+mu)+'/><text x="'+(x+5)+'" y="'+(M.t+12)+'" font-size="11.5" fill="'+T1+'">test value '+esc(mu)+'</text>'}
  s+=xAxis(xs,tx.filter(t=>t>=lo&&t<=hi),label);
  return{svg:svg(s,'Histogram of '+label),legend:[[PAL[0],'Count of values'],[PAL[1],'Normal curve']],title:'Distribution'}}
 function qq(v,label){const s0=v.slice().sort((a,b)=>a-b),n=s0.length;const d=ST.describe(v);const th=s0.map((_,i)=>ST.qnorm((i+1-.375)/(n+.25)));
  const tx=ticks(th[0],th[n-1],5),ty=ticks(s0[0],s0[n-1],5);const xs=lin(tx[0],tx[tx.length-1],M.l,W-M.r),ys=lin(ty[0],ty[ty.length-1],M.t+IH,M.t);
  let s=yAxis(ys,ty,label);const x0=tx[0],x1=tx[tx.length-1];s+='<line x1="'+xs(x0)+'" y1="'+ys(d.mean+d.sd*x0)+'" x2="'+xs(x1)+'" y2="'+ys(d.mean+d.sd*x1)+'" stroke="'+PAL[1]+'" stroke-width="2"/>';
  const step=Math.max(1,Math.floor(n/400));for(let i=0;i<n;i+=step)s+='<circle cx="'+xs(th[i]).toFixed(1)+'" cy="'+ys(s0[i]).toFixed(1)+'" r="4" fill="'+PAL[0]+'" stroke="#fff" stroke-width="1.5"'+tip('Value '+fmt(s0[i])+'\nExpected if normal: '+fmt(d.mean+d.sd*th[i]))+'/>';
  s+=xAxis(xs,tx,'Theoretical quantile (normal)');return{svg:svg(s,'Normal Q-Q plot of '+label),title:'Normal Q-Q plot',legend:[[PAL[0],'Values'],[PAL[1],'Where normal values would fall']],note:'Points near the line mean the values are close to normal.'}}
 function groups(names,vals,label,glabel){const all=vals.flat();const ty=ticks(Math.min(...all),Math.max(...all),5);const ys=lin(ty[0],ty[ty.length-1],M.t+IH,M.t);const k=names.length;const bw=IW/k;
  let s=yAxis(ys,ty,label);s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="'+AX+'"/>';
  vals.forEach((v,i)=>{const c=PAL[i%PAL.length];const cx=M.l+bw*(i+.5);const d=ST.describe(v);const w=Math.min(46,bw*.34);const r=rng(i+17);
   s+='<rect x="'+(cx-w/2)+'" y="'+ys(d.q3)+'" width="'+w+'" height="'+Math.max(1,ys(d.q1)-ys(d.q3))+'" rx="4" fill="'+c+'" fill-opacity=".14" stroke="'+c+'" stroke-width="1.5"'+tip(names[i]+'\nMedian '+fmt(d.median)+'\nQ1 '+fmt(d.q1)+', Q3 '+fmt(d.q3))+'/>';
   s+='<line x1="'+(cx-w/2)+'" x2="'+(cx+w/2)+'" y1="'+ys(d.median)+'" y2="'+ys(d.median)+'" stroke="'+c+'" stroke-width="2.5"/>';
   const iq=d.q3-d.q1,lw=Math.min(...v.filter(x=>x>=d.q1-1.5*iq)),hw=Math.max(...v.filter(x=>x<=d.q3+1.5*iq));s+='<line x1="'+cx+'" x2="'+cx+'" y1="'+ys(d.q3)+'" y2="'+ys(hw)+'" stroke="'+c+'" stroke-width="1.5"/><line x1="'+cx+'" x2="'+cx+'" y1="'+ys(d.q1)+'" y2="'+ys(lw)+'" stroke="'+c+'" stroke-width="1.5"/>';
   const step=Math.max(1,Math.floor(v.length/150));for(let j=0;j<v.length;j+=step){const jx=cx-w/2-14-r()*Math.min(30,bw*.22);s+='<circle cx="'+jx.toFixed(1)+'" cy="'+ys(v[j]).toFixed(1)+'" r="3.2" fill="'+c+'" fill-opacity=".7"'+tip(names[i]+': '+fmt(v[j]))+'/>'}
   const mx=cx+w/2+16;if(d.n>1){s+='<line x1="'+mx+'" x2="'+mx+'" y1="'+ys(d.ciLo)+'" y2="'+ys(d.ciHi)+'" stroke="'+T1+'" stroke-width="2"/>'}
   s+='<path d="M'+mx+' '+(ys(d.mean)-6)+'l6 6l-6 6l-6-6z" fill="'+T1+'"'+tip(names[i]+'\nMean '+fmt(d.mean)+'\n95% CI '+fmt(d.ciLo)+' to '+fmt(d.ciHi)+'\nn = '+d.n)+'/>';
   s+='<text x="'+cx+'" y="'+(M.t+IH+18)+'" text-anchor="middle" font-size="12.5" fill="'+T1+'">'+esc(String(names[i]).slice(0,18))+'</text><text x="'+cx+'" y="'+(M.t+IH+33)+'" text-anchor="middle" font-size="11" fill="'+T2+'">n = '+d.n+'</text>'});
  return{svg:svg(s,label+' by '+glabel,H+6),title:label+' by '+glabel,note:'Box: middle half with the median. Dots: each value. Diamond and line: mean with its 95% confidence interval.'}}
 function paired(a,b,la,lb){const all=a.concat(b);const ty=ticks(Math.min(...all),Math.max(...all),5);const ys=lin(ty[0],ty[ty.length-1],M.t+IH,M.t);const xa=M.l+IW*.28,xb=M.l+IW*.72;
  let s=yAxis(ys,ty,'Value');const step=Math.max(1,Math.floor(a.length/120));for(let i=0;i<a.length;i+=step){const up=b[i]>a[i];s+='<line x1="'+xa+'" x2="'+xb+'" y1="'+ys(a[i])+'" y2="'+ys(b[i])+'" stroke="'+(up?PAL[1]:PAL[0])+'" stroke-opacity=".45" stroke-width="1.5"'+tip('Row '+(i+1)+': '+fmt(a[i])+' → '+fmt(b[i]))+'/>'}
  const ma=ST.mean(a),mb=ST.mean(b);s+='<line x1="'+xa+'" x2="'+xb+'" y1="'+ys(ma)+'" y2="'+ys(mb)+'" stroke="'+T1+'" stroke-width="3"'+tip('Mean '+fmt(ma)+' → '+fmt(mb))+'/>';
  [[xa,ma],[xb,mb]].forEach(([x,m])=>s+='<circle cx="'+x+'" cy="'+ys(m)+'" r="6" fill="'+T1+'" stroke="#fff" stroke-width="2"/>');
  s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="'+AX+'"/><text x="'+xa+'" y="'+(M.t+IH+18)+'" text-anchor="middle" font-size="12.5" fill="'+T1+'">'+esc(la)+'</text><text x="'+xb+'" y="'+(M.t+IH+18)+'" text-anchor="middle" font-size="12.5" fill="'+T1+'">'+esc(lb)+'</text>';
  return{svg:svg(s,la+' versus '+lb),title:'Each person, before and after',legend:[[PAL[0],'Went down'],[PAL[1],'Went up'],[T1,'Mean']]}}
 function scatter(pts,lx,ly,fit){const xs0=pts.map(p=>p[0]),ys0=pts.map(p=>p[1]);const tx=ticks(Math.min(...xs0),Math.max(...xs0),6),ty=ticks(Math.min(...ys0),Math.max(...ys0),5);
  const xs=lin(tx[0],tx[tx.length-1],M.l,W-M.r),ys=lin(ty[0],ty[ty.length-1],M.t+IH,M.t);let s=yAxis(ys,ty,ly);
  const step=Math.max(1,Math.floor(pts.length/600));for(let i=0;i<pts.length;i+=step)s+='<circle cx="'+xs(pts[i][0]).toFixed(1)+'" cy="'+ys(pts[i][1]).toFixed(1)+'" r="4" fill="'+PAL[0]+'" fill-opacity=".75" stroke="#fff" stroke-width="1"'+tip(lx+' '+fmt(pts[i][0])+'\n'+ly+' '+fmt(pts[i][1]))+'/>';
  if(fit){const[b,a]=fit,x0=tx[0],x1=tx[tx.length-1];const cy=v=>Math.max(M.t,Math.min(M.t+IH,ys(v)));s+='<line x1="'+xs(x0)+'" x2="'+xs(x1)+'" y1="'+cy(a+b*x0)+'" y2="'+cy(a+b*x1)+'" stroke="'+PAL[1]+'" stroke-width="2"'+tip('Fit: '+ly+' = '+fmt(a)+(b<0?' − ':' + ')+fmt(Math.abs(b))+' × '+lx)+'/>'}
  s+=xAxis(xs,tx,lx);return{svg:svg(s,ly+' against '+lx),title:ly+' against '+lx,legend:fit?[[PAL[0],'Rows'],[PAL[1],'Straight-line fit']]:null}}
 function stacked(t,la,lb){const k=t.R.length,bh=Math.min(30,(IH-10)/k-8);const L=110;const xs=lin(0,100,L,W-M.r);let s='';
  [0,25,50,75,100].forEach(v=>{s+='<line x1="'+xs(v)+'" x2="'+xs(v)+'" y1="'+M.t+'" y2="'+(M.t+k*(bh+10))+'" stroke="'+GRID+'"/><text x="'+xs(v)+'" y="'+(M.t+k*(bh+10)+16)+'" text-anchor="middle" font-size="11.5" fill="'+T2+'">'+v+'%</text>'});
  t.R.forEach((r,i)=>{const y=M.t+i*(bh+10)+4;let acc=0;s+='<text x="'+(L-8)+'" y="'+(y+bh/2+4)+'" text-anchor="end" font-size="12.5" fill="'+T1+'">'+esc(String(r).slice(0,14))+'</text>';
   t.C.forEach((c,j)=>{const pc=t.O[i][j]/t.rs[i]*100;const x0=xs(acc),x1=xs(acc+pc);if(x1-x0>0){s+='<rect x="'+(x0+(acc>0?1:0))+'" y="'+y+'" width="'+Math.max(.5,x1-x0-(acc>0?1:0)-(acc+pc<99.9?1:0))+'" height="'+bh+'" rx="'+(acc===0||acc+pc>99.9?4:0)+'" fill="'+PAL[j%PAL.length]+'"'+tip(la+' = '+r+'\n'+lb+' = '+c+'\n'+t.O[i][j]+' of '+t.rs[i]+' ('+pc.toFixed(0)+'%)')+'/>';if(x1-x0>34)s+='<text x="'+((x0+x1)/2)+'" y="'+(y+bh/2+4)+'" text-anchor="middle" font-size="11.5" fill="'+(j%PAL.length===3?'#0b0b0b':'#fff')+'">'+pc.toFixed(0)+'%</text>'}acc+=pc})});
  const h=M.t+k*(bh+10)+30;return{svg:svg(s,lb+' within each '+la,h),title:'Share of '+lb+' within each '+la,legend:t.C.map((c,j)=>[PAL[j%PAL.length],String(c)])}}
 function bars(cats,counts,label){const k=cats.length;const ty=ticks(0,Math.max(...counts)*1.05,4);const ys=lin(0,ty[ty.length-1],M.t+IH,M.t);const bw=IW/k;let s=yAxis(ys,ty,'Count');const tot=counts.reduce((a,b)=>a+b,0);
  cats.forEach((c,i)=>{const w=Math.min(48,bw*.6),x=M.l+bw*(i+.5)-w/2;s+=bar(x,ys(counts[i]),w,M.t+IH-ys(counts[i]),PAL[0],c+': '+counts[i]+' ('+(counts[i]/tot*100).toFixed(1)+'%)');if(k<=14)s+='<text x="'+(x+w/2)+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="12" fill="'+T1+'">'+esc(String(c).slice(0,12))+'</text>'});
  s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="'+AX+'"/>';return{svg:svg(s,'Counts of '+label),title:'Counts of '+label}}
 function coefs(cf,mode){const lg=mode==='or';const v=c=>lg?Math.log(c.or):c.b,lo=c=>lg?Math.log(c.lo):c.lo,hi=c=>lg?Math.log(c.hi):c.hi;const fin=cf.filter(c=>isFinite(lo(c))&&isFinite(hi(c)));if(!fin.length)return null;
  const mn=Math.min(0,...fin.map(lo)),mx=Math.max(0,...fin.map(hi));const L=150;const xs=lin(mn-(mx-mn)*.05,mx+(mx-mn)*.05,L,W-M.r);const rh=28;const h=M.t+cf.length*rh+34;let s='';
  const pick=L0=>L0.map(Math.log).filter(t=>t>=mn-1e-9&&t<=mx+1e-9);let tx=ticks(mn,mx,5);if(lg){tx=pick([0.01,0.02,0.05,0.1,0.2,0.5,1,2,5,10,20,50,100]);if(tx.length<3)tx=pick([0.25,0.5,0.75,1,1.25,1.5,2,3,4]);}tx.forEach(t=>{const x=xs(t);if(x<L-1||x>W-M.r+1)return;s+='<line x1="'+x+'" x2="'+x+'" y1="'+M.t+'" y2="'+(M.t+cf.length*rh)+'" stroke="'+GRID+'"/><text x="'+x+'" y="'+(M.t+cf.length*rh+16)+'" text-anchor="middle" font-size="11.5" fill="'+T2+'">'+(lg?String(+Math.exp(t).toPrecision(2)):fmt(t))+'</text>'});
  s+='<line x1="'+xs(0)+'" x2="'+xs(0)+'" y1="'+(M.t-4)+'" y2="'+(M.t+cf.length*rh)+'" stroke="'+T1+'" stroke-width="1.2"/>';
  cf.forEach((c,i)=>{const y=M.t+i*rh+rh/2;const sg=c.p<.05;const col=sg?PAL[0]:'#9c9c9c';s+='<text x="'+(L-10)+'" y="'+(y+4)+'" text-anchor="end" font-size="12.5" fill="'+T1+'">'+esc(c.name.slice(0,22))+'</text>';
   if(isFinite(lo(c))&&isFinite(hi(c)))s+='<line x1="'+xs(lo(c))+'" x2="'+xs(hi(c))+'" y1="'+y+'" y2="'+y+'" stroke="'+col+'" stroke-width="2.5" stroke-linecap="round"/>';
   s+='<circle cx="'+xs(Math.max(mn,Math.min(mx,v(c))))+'" cy="'+y+'" r="5.5" fill="'+col+'" stroke="#fff" stroke-width="2"'+tip(c.name+'\n'+(lg?'Odds ratio '+fmt(c.or):'b = '+fmt(c.b))+'\n95% CI '+fmt(c.lo)+' to '+fmt(c.hi)+'\np '+fpT(c.p))+'/>'});
  s+='<text x="'+((L+W-M.r)/2)+'" y="'+(h-4)+'" text-anchor="middle" font-size="12" fill="'+T2+'">'+(lg?'Odds ratio (log scale)':'Coefficient b with 95% CI')+'</text>';
  return{svg:svg(s,'Coefficient plot',h),title:'Effect of each predictor',legend:[[PAL[0],'p < .05'],['#9c9c9c','Not significant']]}}
 function resid(fit,res){const pts=fit.map((f,i)=>[f,res[i]]);const tx=ticks(Math.min(...fit),Math.max(...fit),5),ty=ticks(Math.min(...res),Math.max(...res),5);const xs=lin(tx[0],tx[tx.length-1],M.l,W-M.r),ys=lin(ty[0],ty[ty.length-1],M.t+IH,M.t);
  let s=yAxis(ys,ty,'Residual');s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+ys(0)+'" y2="'+ys(0)+'" stroke="'+T1+'" stroke-dasharray="4 4"/>';const step=Math.max(1,Math.floor(pts.length/500));
  for(let i=0;i<pts.length;i+=step)s+='<circle cx="'+xs(pts[i][0]).toFixed(1)+'" cy="'+ys(pts[i][1]).toFixed(1)+'" r="3.6" fill="'+PAL[0]+'" fill-opacity=".7"'+tip('Predicted '+fmt(pts[i][0])+'\nResidual '+fmt(pts[i][1]))+'/>';
  s+=xAxis(xs,tx,'Predicted value');return{svg:svg(s,'Residuals against predicted values'),title:'Residuals',note:'An even band around zero means the straight-line model fits. A funnel or curve means it does not.'}}
 return{hist,qq,groups,paired,scatter,stacked,bars,coefs,resid}})();
/* hover tooltips for every chart */
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');const el=$('#tip');if(!el)return;if(!t){el.style.opacity=0;return}el.textContent=t.getAttribute('data-tip');el.style.opacity=1;const x=Math.min(innerWidth-270,e.clientX+14),y=Math.min(innerHeight-90,e.clientY+14);el.style.left=x+'px';el.style.top=y+'px'});
