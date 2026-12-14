/* ================= Distributions (the AP calculator, with pictures and work shown) ================= */
const DISTS=[
 {k:'norm',t:'Normal',s:'normalcdf and invNorm',cont:1,def:{mu:0,sd:1,a:-1,b:1}},
 {k:'t',t:'t',s:'tcdf and invT',cont:1,def:{df:10,a:-2,b:2}},
 {k:'chisq',t:'Chi-square',s:'χ²cdf',cont:1,def:{df:4,a:9.49,b:12,mode:'right'}},
 {k:'binom',t:'Binomial',s:'binompdf and binomcdf',def:{n:10,p:.5,a:3,b:7,mode:'le'}},
 {k:'geom',t:'Geometric',s:'geometpdf and geometcdf',def:{p:.2,a:3,b:5,mode:'eq'}}];
const DS0={k:'norm',mode:'left',a:-1,b:1,mu:0,sd:1,df:10,n:10,p:.5,area:.95,side:'left'};
function DSS(){return S.dist||(S.dist={...DS0})}
function dsd(){return DISTS.find(d=>d.k===DSS().k)}
const gN=v=>String(+(+v).toPrecision(6));const mN=v=>gN(v).replace('-','−');
const fPr=x=>!isFinite(x)?'–':x>=1e-4||x===0?x.toFixed(4):x.toExponential(2).replace('e-','E-');
/* ---- maths ---- */
function dPdf(x){const D=DSS();if(D.k==='norm')return ST.dnorm((x-D.mu)/D.sd)/D.sd;
 if(D.k==='t'){const v=D.df;return Math.exp(ST.lgamma((v+1)/2)-ST.lgamma(v/2)-.5*Math.log(v*Math.PI)-(v+1)/2*Math.log(1+x*x/v))}
 if(x<=0)return 0;const k=D.df/2;return Math.exp((k-1)*Math.log(x)-x/2-k*Math.log(2)-ST.lgamma(k))}
function dLeft(x){const D=DSS();if(x===-Infinity)return 0;if(x===Infinity)return 1;
 if(D.k==='norm')return ST.pnorm((x-D.mu)/D.sd);if(D.k==='t')return ST.pt(x,D.df);return x<=0?0:ST.pchisq(x,D.df)}
function dRight(x){const D=DSS();if(x===-Infinity)return 1;if(x===Infinity)return 0;
 if(D.k==='norm')return ST.pnorm(-(x-D.mu)/D.sd);if(D.k==='t')return ST.pt(-x,D.df);return ST.pchisqUpper(x,D.df)}
function dQuant(p){const D=DSS();if(D.k==='norm')return D.mu+D.sd*ST.qnorm(p);if(D.k==='t')return ST.qt(p,D.df);return ST.qchisq(p,D.df)}
function pmf(k){const D=DSS();if(k!==Math.round(k))return 0;
 if(D.k==='binom'){if(k<0||k>D.n)return 0;return Math.exp(ST.lgamma(D.n+1)-ST.lgamma(k+1)-ST.lgamma(D.n-k+1)+k*Math.log(D.p)+(D.n-k)*Math.log(1-D.p))}
 if(k<1)return 0;return Math.pow(1-D.p,k-1)*D.p}
function cdfD(k){const D=DSS();k=Math.floor(k);if(D.k==='geom')return k<1?0:1-Math.pow(1-D.p,k);if(k<0)return 0;if(k>=D.n)return 1;
 /* exact: P(X<=k) = I_{1-p}(n-k, k+1) */return ST.ibeta(1-D.p,D.n-k,k+1)}
function dMoments(){const D=DSS();if(D.k==='norm')return[D.mu,D.sd];if(D.k==='t')return[0,D.df>2?Math.sqrt(D.df/(D.df-2)):NaN];if(D.k==='chisq')return[D.df,Math.sqrt(2*D.df)];
 if(D.k==='binom')return[D.n*D.p,Math.sqrt(D.n*D.p*(1-D.p))];return[1/D.p,Math.sqrt(1-D.p)/D.p]}
/* discrete event -> inclusive range [lo,hi] */
function dRange(){const D=DSS(),a=D.a,b=D.b;const top=D.k==='binom'?D.n:Infinity;
 return{eq:[a,a],le:[-Infinity,a],lt:[-Infinity,a-1],ge:[a,top],gt:[a+1,top],between:[a,b]}[D.mode]}
function distCalc(){const D=DSS(),d=dsd();const out={};
 if(d.cont){if(D.mode==='inv'){const A=D.area;
   if(D.side==='left')out.cut=[dQuant(A)];else if(D.side==='right')out.cut=[dQuant(1-A)];else out.cut=[dQuant((1-A)/2),dQuant((1+A)/2)];
   if(D.k==='chisq'&&D.side==='middle')out.cut=[dQuant((1-A)/2),dQuant((1+A)/2)];
   out.prob=A;out.shade=D.side==='left'?[[-Infinity,out.cut[0]]]:D.side==='right'?[[out.cut[0],Infinity]]:[[out.cut[0],out.cut[1]]];return out}
  if(D.mode==='left'){out.prob=dLeft(D.a);out.shade=[[-Infinity,D.a]]}
  else if(D.mode==='right'){out.prob=dRight(D.a);out.shade=[[D.a,Infinity]]}
  else{const lo=Math.min(D.a,D.b),hi=Math.max(D.a,D.b);out.prob=Math.max(0,dRight(lo)-dRight(hi));if(dLeft(hi)<.5)out.prob=Math.max(0,dLeft(hi)-dLeft(lo));out.shade=[[lo,hi]]}
  return out}
 const[lo,hi]=dRange();out.lo=lo;out.hi=hi;
 if(hi<lo){out.prob=0;return out}
 if(D.mode==='eq')out.prob=pmf(lo);
 else if(hi===Infinity||(D.k==='binom'&&hi>=D.n))out.prob=1-cdfD(lo-1);
 else out.prob=Math.max(0,cdfD(hi)-cdfD(lo-1));
 return out}
/* ---- words: the calculator command and the work an AP grader wants ---- */
function evText(){const D=DSS(),c=distCalc(),a=gN(D.a),b=gN(D.b);
 if(dsd().cont){if(D.mode==='inv')return'';return D.mode==='left'?'P(X < '+a+')':D.mode==='right'?'P(X > '+a+')':'P('+gN(Math.min(D.a,D.b))+' < X < '+gN(Math.max(D.a,D.b))+')'}
 return{eq:'P(X = '+a+')',le:'P(X ≤ '+a+')',lt:'P(X < '+a+')',ge:'P(X ≥ '+a+')',gt:'P(X > '+a+')',between:'P('+a+' ≤ X ≤ '+b+')'}[D.mode]}
function tiCmd(){const D=DSS(),c=distCalc();const L='-1E99',H='1E99';
 if(dsd().cont){const tail=D.k==='norm'?', '+gN(D.mu)+', '+gN(D.sd):', '+gN(D.df);const f={norm:'normalcdf',t:'tcdf',chisq:'χ²cdf'}[D.k];
  if(D.mode==='inv'){if(D.k==='chisq')return null;const g=D.k==='norm'?'invNorm':'invT';
   if(D.side==='left')return g+'('+gN(D.area)+tail+')';if(D.side==='right')return g+'('+gN(1-D.area)+tail+')';return g+'('+gN((1-D.area)/2)+tail+') and '+g+'('+gN((1+D.area)/2)+tail+')'}
  const lo=D.k==='chisq'?'0':L;
  if(D.mode==='left')return f+'('+lo+', '+gN(D.a)+tail+')';if(D.mode==='right')return f+'('+gN(D.a)+', '+H+tail+')';
  return f+'('+gN(Math.min(D.a,D.b))+', '+gN(Math.max(D.a,D.b))+tail+')'}
 const pre=D.k==='binom'?'binom':'geomet',par=D.k==='binom'?gN(D.n)+', '+gN(D.p):gN(D.p);const pdf=k=>pre+'pdf('+par+', '+k+')',cdf=k=>pre+'cdf('+par+', '+k+')';
 const lo=c.lo,hi=c.hi;if(hi<lo)return null;
 if(D.mode==='eq')return pdf(lo);
 const top=D.k==='binom'&&hi>=D.n||hi===Infinity;const bottom=lo<=(D.k==='binom'?0:1);
 if(top&&bottom)return'1';if(top)return'1 − '+cdf(lo-1);if(bottom)return cdf(hi);return cdf(hi)+' − '+cdf(lo-1)}
function distWork(){const D=DSS(),d=dsd(),c=distCalc();const ev=evText();const out=[];
 const name={norm:'X is Normal with mean '+gN(D.mu)+' and standard deviation '+gN(D.sd)+'.',t:'T has a t distribution with '+gN(D.df)+' degrees of freedom.',chisq:'χ² has a chi-square distribution with '+gN(D.df)+' degrees of freedom.',
  binom:'X is binomial with n = '+gN(D.n)+' trials and p = '+gN(D.p)+'.',geom:'X is geometric with p = '+gN(D.p)+', counting trials up to and including the first success.'}[D.k];out.push(name);
 const z=x=>(x-D.mu)/D.sd;const zf=x=>z(x).toFixed(2).replace('-','−');const zt=x=>'z = ('+gN(x)+' − '+gN(D.mu)+') / '+gN(D.sd)+' = '+zf(x);
 if(d.cont){const sym=D.k==='t'?'T':D.k==='chisq'?'χ²':'X';
  if(D.mode==='inv'){const pc=Math.round(D.area*1e4)/1e2+'%';const cs=c.cut.map(v=>gN(+v.toFixed(4)));
   if(D.side==='left')out.push('The value with '+pc+' of the area to its left is '+cs[0]+'.');else if(D.side==='right')out.push('The value with '+pc+' of the area to its right is '+cs[0]+'.');
   else out.push('The middle '+pc+' lies between '+cs[0]+' and '+cs[1]+'.');
   if(D.k==='norm')out.push(c.cut.map(v=>'z = '+zf(v)).join(' and ')+', so the value'+(c.cut.length>1?'s are':' is')+' '+c.cut.map(v=>gN(D.mu)+' + ('+z(v).toFixed(2)+')('+gN(D.sd)+') = '+v.toFixed(2)).join(' and ')+'.')}
  else{const evs=ev.replace(/X/g,sym);
   if(D.k==='norm'){if(D.mode==='between'){const lo=Math.min(D.a,D.b),hi=Math.max(D.a,D.b);out.push(zt(lo)+' and '+zt(hi)+'.');out.push(evs+' = P('+z(lo).toFixed(2)+' < Z < '+z(hi).toFixed(2)+') = '+fPr(c.prob)+'.')}
    else{out.push(zt(D.a)+'.');out.push(evs+' = P(Z '+(D.mode==='left'?'<':'>')+' '+zf(D.a)+') = '+fPr(c.prob)+'.')}}
   else out.push(evs+' = '+fPr(c.prob)+'.')}}
 else{const[lo,hi]=[c.lo,c.hi];let eq=ev;
  if(D.mode==='lt')eq+=' = P(X ≤ '+gN(D.a-1)+')';if(D.mode==='gt')eq+=' = P(X ≥ '+gN(D.a+1)+')';
  const cmd=tiCmd();out.push(eq+(cmd&&cmd!=='1'?' = '+cmd:'')+' = '+fPr(c.prob)+'.');
  const m=dMoments();out.push('Mean '+(D.k==='binom'?'np':'1/p')+' = '+gN(+m[0].toFixed(3))+', standard deviation = '+m[1].toFixed(2)+'.')}
 return out}
function distTips(){const D=DSS(),c=distCalc(),t=[];
 if(D.k==='binom'||D.k==='geom'){if(D.mode==='lt'||D.mode==='gt')t.push(['Watch the boundary',(D.mode==='lt'?'"Fewer than '+gN(D.a)+'" leaves '+gN(D.a)+' out, so it is X ≤ '+gN(D.a-1):'"More than '+gN(D.a)+'" leaves '+gN(D.a)+' out, so it is X ≥ '+gN(D.a+1))+'. This is the most common mistake on the exam.']);
  if(D.mode==='ge'&&D.a>(D.k==='binom'?0:1))t.push(['Use the complement','P(X ≥ '+gN(D.a)+') = 1 − P(X ≤ '+gN(D.a-1)+'), because the calculator only adds up from the bottom.']);
  if(D.k==='binom'){const np=D.n*D.p,nq=D.n*(1-D.p);t.push(np>=10&&nq>=10?['Normal approximation OK','np = '+gN(+np.toFixed(2))+' and n(1 − p) = '+gN(+nq.toFixed(2))+' are both at least 10, so a Normal model would also work here.']:['Normal approximation not OK','np = '+gN(+np.toFixed(2))+' and n(1 − p) = '+gN(+nq.toFixed(2))+'. Both need to be at least 10 for a Normal model, so use the binomial.'])}}
 if(D.k==='t'&&D.df>=30)t.push(['Close to Normal','With '+gN(D.df)+' degrees of freedom the t curve is close to the standard Normal, but still use t for means with unknown σ.']);
 if(D.k==='chisq'&&D.mode!=='right'&&D.mode!=='inv')t.push(['Chi-square tests use the right tail','The P-value of a chi-square test is the area to the right of the statistic.']);
 if(D.k==='chisq'&&D.mode==='inv')t.push(['No inverse key','The TI-84 has no inverse chi-square command. Use this value or the chi-square table in your formula sheet.']);
 return t}
/* ---- pictures ---- */
function niceStep(span,n){const r=span/n,m=Math.pow(10,Math.floor(Math.log10(r)));return[1,2,2.5,5,10].map(x=>x*m).find(x=>x>=r)||r}
function contChart(){const D=DSS(),c=distCalc();const W=560,H=250,M={l:16,r:16,t:16,b:D.k==='norm'?54:40},IW=W-M.l-M.r,IH=H-M.t-M.b;
 let lo,hi;const pts=c.shade.flat().filter(isFinite).concat(D.mode==='inv'?c.cut:[]);
 if(D.k==='norm'){lo=D.mu-4*D.sd;hi=D.mu+4*D.sd;pts.forEach(v=>{if(v<lo)lo=Math.max(v-.5*D.sd,D.mu-8*D.sd);if(v>hi)hi=Math.min(v+.5*D.sd,D.mu+8*D.sd)})}
 else if(D.k==='t'){const q=Math.max(4,Math.min(10,Math.abs(ST.qt(.995,D.df))));lo=-q;hi=q;pts.forEach(v=>{if(v<lo)lo=Math.max(v-.5,-12);if(v>hi)hi=Math.min(v+.5,12)})}
 else{lo=0;hi=Math.max(ST.qchisq(.998,D.df),...pts.map(v=>v*1.12),1)}
 const N=240,xs=[];for(let i=0;i<=N;i++)xs.push(lo+(hi-lo)*i/N);if(D.k==='chisq'&&D.df<=2)xs[0]=(hi-lo)*.004;
 const ys=xs.map(dPdf);let ymax=Math.max(...ys.slice(D.k==='chisq'&&D.df<=2?3:0));if(D.k==='chisq'&&D.df<2)ymax=Math.max(...ys.slice(6));
 const X=v=>M.l+(v-lo)/(hi-lo)*IW,Y=v=>M.t+IH-Math.min(v,ymax*1.06)/(ymax*1.06)*IH;let s='';
 const curve=xs.map((x,i)=>(i?'L':'M')+X(x).toFixed(1)+' '+Y(ys[i]).toFixed(1)).join('');
 c.shade.forEach(([a,b])=>{const A=Math.max(lo,a),B=Math.min(hi,b);if(!(B>A))return;const seg=[];const n=120;for(let i=0;i<=n;i++){const x=A+(B-A)*i/n;seg.push([x,dPdf(D.k==='chisq'&&x<=0?1e-9:x)])}
  s+='<path d="M'+X(A).toFixed(1)+' '+(M.t+IH)+seg.map(p=>'L'+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')+'L'+X(B).toFixed(1)+' '+(M.t+IH)+'Z" fill="var(--acc)" fill-opacity=".28"/>'});
 s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="#c2c2c2"/>';
 if(D.k==='norm'){for(let k=-4;k<=4;k++){const v=D.mu+k*D.sd;if(v<lo-1e-9||v>hi+1e-9)continue;s+='<line x1="'+X(v)+'" x2="'+X(v)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH+4)+'" stroke="#c2c2c2"/><text x="'+X(v)+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="11.5" fill="#666">'+mN(+v.toFixed(4))+'</text><text x="'+X(v)+'" y="'+(M.t+IH+32)+'" text-anchor="middle" font-size="10.5" fill="#8a8f96">z = '+mN(k)+'</text>'}}
 else{const st=niceStep(hi-lo,7);for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)s+='<text x="'+X(v)+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="11.5" fill="#666">'+mN(+v.toFixed(3))+'</text>'}
 s+='<path d="'+curve+'" fill="none" stroke="var(--acc)" stroke-width="2.2" stroke-linejoin="round"/>';
 const cuts=D.mode==='inv'?c.cut:D.mode==='between'?[D.a,D.b]:[D.a];
 cuts.forEach((v,i)=>{if(v<lo||v>hi)return;const x=X(v);s+='<line x1="'+x+'" x2="'+x+'" y1="'+(M.t+4)+'" y2="'+(M.t+IH)+'" stroke="#14181f" stroke-dasharray="4 3"/><text x="'+(x+(i===0&&cuts.length>1?-6:6))+'" y="'+(M.t+14)+'" text-anchor="'+(i===0&&cuts.length>1?'end':'start')+'" font-size="12.5" font-weight="600" fill="#14181f" stroke="#fff" stroke-width="4" paint-order="stroke">'+mN(+v.toFixed(D.mode==='inv'?3:4))+'</text>'});
 /* label the shaded area */const sh=c.shade[0];const A=Math.max(lo,sh[0]),B=Math.min(hi,sh[1]);
 if(B>A){let mid=(A+B)/2;{const n=60;let tot=0;const cw=[];for(let i=0;i<=n;i++){const x=A+(B-A)*i/n;tot+=dPdf(Math.max(x,1e-9));cw.push([x,tot])}const half=cw.find(q=>q[1]>=tot/2);if(half)mid=half[0]}const lx=Math.min(W-M.r-40,Math.max(M.l+40,X(mid)));const hm=dPdf(Math.max(mid,1e-9));const inside=hm>ymax*.45;
  const ly=inside?(Y(hm)+M.t+IH)/2+5:Math.max(M.t+34,Y(hm)-10);s+='<text x="'+lx+'" y="'+ly+'" text-anchor="middle" font-size="13.5" font-weight="600" fill="var(--acc2)" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">'+fPr(c.prob)+'</text>'}
 s+='<rect x="'+M.l+'" y="'+M.t+'" width="'+IW+'" height="'+IH+'" fill="transparent" data-dtrack="1"/>';
 return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Shaded area '+fPr(c.prob)+'" font-family="Geist,system-ui,sans-serif" id="dsSvg">'+s+'</svg>'}
function discChart(){const D=DSS(),c=distCalc();const W=560,H=250,M={l:44,r:12,t:16,b:40},IW=W-M.l-M.r,IH=H-M.t-M.b;const m=dMoments();
 let lo,hi;if(D.k==='binom'){if(D.n<=40){lo=0;hi=D.n}else{lo=Math.max(0,Math.floor(m[0]-5*m[1]));hi=Math.min(D.n,Math.ceil(m[0]+5*m[1]))}}
 else{lo=1;hi=Math.min(80,Math.max(8,Math.ceil(Math.log(.004)/Math.log(1-D.p)),D.a+2,D.mode==='between'?D.b+2:0))}
 [D.a,D.mode==='between'?D.b:D.a].forEach(v=>{if(v<lo&&v>=(D.k==='binom'?0:1))lo=v;if(v>hi&&(D.k==='geom'||v<=D.n))hi=Math.min(v,lo+120)});
 const ks=[];for(let k=lo;k<=hi;k++)ks.push(k);const ps=ks.map(pmf);const ymax=Math.max(...ps)*1.1||1;
 const bw=IW/ks.length,X=k=>M.l+(k-lo)*bw,Y=v=>M.t+IH-v/ymax*IH;let s='';
 const st=niceStep(ymax,4);for(let v=0;v<=ymax+1e-12;v+=st)s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#eceee9"/><text x="'+(M.l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#666">'+gN(+v.toFixed(4))+'</text>';
 const inR=k=>k>=c.lo&&k<=c.hi;const gap=Math.min(2,bw*.15);
 ks.forEach((k,i)=>{const h=M.t+IH-Y(ps[i]);const x=X(k)+gap/2,w=Math.max(1,bw-gap);const r=Math.min(4,w/2,h);
  s+='<path d="M'+x.toFixed(1)+' '+(M.t+IH)+'V'+(Y(ps[i])+r).toFixed(1)+'q0 '+(-r)+' '+r+' '+(-r)+'H'+(x+w-r).toFixed(1)+'q'+r+' 0 '+r+' '+r+'V'+(M.t+IH)+'Z" fill="'+(inR(k)?'var(--acc)':'#d2d5ce')+'"/>';
  s+='<rect x="'+X(k)+'" y="'+M.t+'" width="'+bw+'" height="'+IH+'" fill="transparent" data-tip="P(X = '+k+') = '+fPr(ps[i])+(inR(k)?' (counted)':'')+'"/>'});
 s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="#c2c2c2"/>';
 const every=Math.max(1,Math.ceil(ks.length/16));ks.forEach(k=>{if((k-lo)%every===0)s+='<text x="'+(X(k)+bw/2)+'" y="'+(M.t+IH+16)+'" text-anchor="middle" font-size="11" fill="#666">'+k+'</text>'});
 s+='<text x="'+(M.l+IW/2)+'" y="'+(H-4)+'" text-anchor="middle" font-size="12" fill="#666">'+(D.k==='binom'?'Number of successes':'Trial of the first success')+(hi<(D.k==='binom'?D.n:Infinity)&&D.k==='binom'?' (values outside are close to 0)':'')+'</text>';
 return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Probability bars" font-family="Geist,system-ui,sans-serif">'+s+'</svg>'}
/* ---- screen ---- */
function distHTML(){if(S.dsTab==='prac')return pracHTML();const D=DSS(),d=dsd();const num=(id,v,lab,step,min,max,help)=>'<label class="pl-f"><span>'+lab+'</span><input type="number" inputmode="decimal" id="'+id+'" value="'+v+'" step="'+step+'"'+(min!=null?' min="'+min+'"':'')+(max!=null?' max="'+max+'"':'')+'>'+(help?'<small>'+help+'</small>':'')+'</label>';
 const modes=d.cont?[['left','Area to the left'],['right','Area to the right'],['between','Area between'],['inv','Find the value']]:[['eq','Exactly'],['le','At most (≤)'],['lt','Fewer than (<)'],['ge','At least (≥)'],['gt','More than (>)'],['between','Between']];
 const step=d.cont?'any':'1';
 return`<div class="wrap"><div style="padding:26px 0 4px"><div class="eyebrow">Distributions</div><h2 style="font:40px/1.1 'Instrument Serif',serif;margin:6px 0">Find any probability, and show your work</h2><p class="note" style="max-width:660px">The five distributions in AP Statistics, with the shaded picture, the exact calculator command and the work an AP grader looks for. Results match SciPy.</p>${dsTabs()}</div>
<div class="lab"><section class="pane" aria-label="Distribution"><div class="hd"><h3>1. Distribution</h3></div><div class="bd">
 <div class="goals" role="group" aria-label="Distribution">${DISTS.map(x=>'<button class="goal" data-dist="'+x.k+'" aria-pressed="'+(D.k===x.k)+'"><div><b>'+x.t+'</b><span>'+x.s+'</span></div></button>').join('')}</div>
 <div class="pl-two">${D.k==='norm'?num('dMu',D.mu,'Mean (μ)','any')+num('dSd',D.sd,'Standard deviation (σ)','any','0'):D.k==='t'||D.k==='chisq'?num('dDf',D.df,'Degrees of freedom','any','0.1')+'<span></span>':D.k==='binom'?num('dN',D.n,'Number of trials (n)','1','1')+num('dP',D.p,'Chance of success (p)','any','0','1'):num('dP',D.p,'Chance of success (p)','any','0','1')+'<span></span>'}</div>
 <h3 style="margin-top:22px">2. What do you want?</h3>
 <div class="pl-seg" role="group" aria-label="Question">${modes.map(x=>'<button data-dmode="'+x[0]+'" aria-pressed="'+(D.mode===x[0])+'">'+x[1]+'</button>').join('')}</div>
 ${D.mode==='inv'?'<div class="pl-seg" role="group" aria-label="Which area">'+[['left','Area to the left'],['right','Area to the right'],['middle','Middle area']].map(x=>'<button data-dside="'+x[0]+'" aria-pressed="'+(D.side===x[0])+'">'+x[1]+'</button>').join('')+'</div>'+num('dArea',D.area,'Area (a proportion between 0 and 1)','any','0','1',D.side==='middle'?'For a 95% confidence level, use 0.95':'')
  :'<div class="pl-two">'+num('dA',D.a,D.mode==='between'?'From':d.cont?'Value':'Count',step)+(D.mode==='between'?num('dB',D.b,'To',step):'<span></span>')+'</div>'}
</div></section>
<section class="pane" aria-label="Result"><div class="hd"><h3>Result</h3></div><div class="bd" id="dsOut"></div></section></div></div>`}
function distOut(){const D=DSS(),d=dsd(),el=$('#dsOut');if(!el)return;const c=distCalc();const cmd=tiCmd();
 const big=D.mode==='inv'?c.cut.map(v=>[gN(+v.toFixed(4)),D.side==='middle'?(v===c.cut[0]?'lower value':'upper value'):'value']):[[fPr(c.prob),evText()]];
 const tips=distTips();
 el.innerHTML='<div class="pl-big">'+big.map(b=>'<div><b>'+esc(b[0])+'</b><span>'+esc(b[1])+'</span></div>').join('')+'</div>'+
 '<div class="chart" style="margin-top:12px">'+(d.cont?contChart():discChart())+'</div>'+
 (cmd&&cmd!=='1'?'<h4 style="margin-top:14px">On a TI-84</h4><div class="apa" style="font-family:\'Geist Mono\',monospace;font-size:14px">'+esc(cmd)+'</div>':'')+
 '<h4 style="margin-top:14px">Show your work</h4><div class="apa" id="dsWork">'+distWork().map(esc).join('<br>')+'</div>'+
 '<div class="copyrow"><button class="btn xs line" id="dsCopy">Copy work</button><button class="btn xs line" id="dsShare">Copy link to this problem</button></div>'+
 (tips.length?'<h4 style="margin-top:14px">Good to know</h4><div class="checks">'+tips.map(t=>'<div class="ck info"><i>i</i><span><b>'+esc(t[0])+'.</b> '+esc(t[1])+'</span></div>').join('')+'</div>':'')}
function distAfter(){if(S.dsTab==='prac'){pracAfter();return}const D=DSS(),d=dsd();$$('[data-dstab]').forEach(b=>b.onclick=()=>{S.dsTab=b.dataset.dstab;render()});
 $$('[data-dist]').forEach(b=>b.onclick=()=>{const k=b.dataset.dist;if(k===D.k)return;const n=DISTS.find(x=>x.k===k);Object.assign(D,{k,mode:n.cont?'left':'le'},n.def);render()});
 $$('[data-dmode]').forEach(b=>b.onclick=()=>{D.mode=b.dataset.dmode;render()});
 $$('[data-dside]').forEach(b=>b.onclick=()=>{D.side=b.dataset.dside;render()});
 const bind=(id,key,ok)=>{const el=$('#'+id);if(!el)return;el.oninput=()=>{const v=+el.value;if(el.value===''||!isFinite(v)||!ok(v)){el.classList.add('bad');return}el.classList.remove('bad');D[key]=v;distOut()}};
 const int=v=>v===Math.round(v);
 bind('dMu','mu',()=>true);bind('dSd','sd',v=>v>0);bind('dDf','df',v=>v>0&&v<=1e6);bind('dN','n',v=>v>=1&&v<=1e5&&int(v));bind('dP','p',v=>v>0&&v<1);bind('dArea','area',v=>v>0&&v<1);
 bind('dA','a',v=>d.cont||int(v));bind('dB','b',v=>d.cont||int(v));
 distOut();
 $('#dsOut').addEventListener('click',e=>{if(e.target.id==='dsCopy')copy(distWork().join('\n'),'Work copied');
  if(e.target.id==='dsShare'){const q=Object.entries(D).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');copy(location.href.split('#')[0]+'#DS'+q,'Link copied')}})}
function distHash(h){const D={...DS0};h.slice(3).split('&').forEach(kv=>{const[k,v]=kv.split('=');if(!(k in DS0))return;const s=decodeURIComponent(v||'');D[k]=typeof DS0[k]==='number'?+s:s});
 if(!DISTS.find(x=>x.k===D.k))return;Object.keys(DS0).forEach(k=>{if(typeof DS0[k]==='number'&&!isFinite(D[k]))D[k]=DS0[k]});
 const okM=DISTS.find(x=>x.k===D.k).cont?['left','right','between','inv']:['eq','le','lt','ge','gt','between'];if(!okM.includes(D.mode))D.mode=okM[0];if(!['left','right','middle'].includes(D.side))D.side='left';
 if(!(D.sd>0))D.sd=1;if(!(D.df>0))D.df=10;if(!(D.p>0&&D.p<1))D.p=.5;if(!(D.n>=1))D.n=10;D.n=Math.round(D.n);if(!(D.area>0&&D.area<1))D.area=.95;
 S.dist=D;S.dsTab='calc';go('dist')}
