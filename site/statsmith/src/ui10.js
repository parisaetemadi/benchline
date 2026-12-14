/* ================= Epi 2×2: cohort, case-control, cross-sectional and diagnostic-test tables ================= */
const EDES=[
 {k:'cohort',t:'Cohort or trial',s:'Follow exposed and unexposed people. Risk ratio, risk difference, NNT.',r:['Exposed','Not exposed'],c:['Outcome','No outcome']},
 {k:'cc',t:'Case-control',s:'Start from cases and controls. Odds ratio.',r:['Exposed','Not exposed'],c:['Cases','Controls']},
 {k:'cs',t:'Cross-sectional',s:'One survey at one time. Prevalence ratio and odds ratio.',r:['Exposed','Not exposed'],c:['Condition','No condition']},
 {k:'dx',t:'Diagnostic test',s:'A test against a reference standard. Sensitivity, PPV, likelihood ratios.',r:['Test positive','Test negative'],c:['Disease','No disease']}];
const EP0={k:'cohort',a:30,b:90,c:15,d:135,conf:.95,ex:'smoking',out:'the outcome',prev:''};
function EPS(){return S.epi||(S.epi={...EP0})}
const eD=()=>EDES.find(x=>x.k===EPS().k);
const pc=(x,d=1)=>isFinite(x)?(x*100).toFixed(d)+'%':'–';
function epiCalc(){const E=EPS();let{a,b,c,d}=E;const z=ST.qnorm(1-(1-E.conf)/2);const o={z,raw:{a,b,c,d}};
 const zero=[a,b,c,d].some(v=>v===0);o.haldane=zero;if(zero&&E.k!=='dx'){a+=.5;b+=.5;c+=.5;d+=.5}
 const lci=(est,se)=>[est*Math.exp(-z*se),est*Math.exp(z*se)];
 if(E.k==='dx'){const r=o.raw;const se=r.a/(r.a+r.c),sp=r.d/(r.b+r.d),ppv=r.a/(r.a+r.b),npv=r.d/(r.c+r.d);
  o.se=[se,...ST.wilson(r.a,r.a+r.c,E.conf)];o.sp=[sp,...ST.wilson(r.d,r.b+r.d,E.conf)];o.ppv=[ppv,...ST.wilson(r.a,r.a+r.b,E.conf)];o.npv=[npv,...ST.wilson(r.d,r.c+r.d,E.conf)];
  o.acc=[(r.a+r.d)/(r.a+r.b+r.c+r.d),...ST.wilson(r.a+r.d,r.a+r.b+r.c+r.d,E.conf)];o.prev=(r.a+r.c)/(r.a+r.b+r.c+r.d);
  const lp=se/(1-sp),ln=(1-se)/sp;const sel=Math.sqrt((1-se)/r.a+sp/r.b),sen=Math.sqrt(se/r.c+(1-sp)/r.d);
  o.lrp=[lp,...(r.a&&r.b?lci(lp,Math.sqrt(1/r.a-1/(r.a+r.c)+1/r.b-1/(r.b+r.d))):[NaN,NaN])];o.lrn=[ln,...(r.c&&r.d?lci(ln,Math.sqrt(1/r.c-1/(r.a+r.c)+1/r.d-1/(r.b+r.d))):[NaN,NaN])];
  o.youden=se+sp-1;return o}
 const n1=a+b,n0=c+d,p1=a/n1,p0=c/n0;o.p1=p1;o.p0=p0;
 const or=(a*d)/(b*c),seor=Math.sqrt(1/a+1/b+1/c+1/d);o.or=[or,...lci(or,seor)];
 if(E.k!=='cc'){const rr=p1/p0,serr=Math.sqrt(1/a-1/n1+1/c-1/n0);o.rr=[rr,...lci(rr,serr)];
  const rd=p1-p0,serd=Math.sqrt(p1*(1-p1)/n1+p0*(1-p0)/n0);o.rd=[rd,rd-z*serd,rd+z*serd];
  if(E.k==='cohort'){o.nnt=1/Math.abs(rd);o.afe=rr>1?(rr-1)/rr:NaN;const pe=n1/(n1+n0);o.paf=rr>1?pe*(rr-1)/(1+pe*(rr-1)):NaN;o.pe=pe}}
 const r=o.raw;const N=r.a+r.b+r.c+r.d,x2=N*(r.a*r.d-r.b*r.c)**2/((r.a+r.b)*(r.c+r.d)*(r.a+r.c)*(r.b+r.d));o.chi={chi2:x2,p:ST.pchisqUpper(x2,1)};o.fisher=ST.fisher22([[r.a,r.b],[r.c,r.d]]).p;
 o.small=[[r.a+r.b,r.a+r.c],[r.a+r.b,r.b+r.d],[r.c+r.d,r.a+r.c],[r.c+r.d,r.b+r.d]].some(([R,C])=>R*C/(r.a+r.b+r.c+r.d)<5);
 return o}
const pt1=v=>(v*100).toFixed(1).replace('-','\u2212');
const f2c=(v)=>isFinite(v)?(Math.abs(v)>=100?v.toFixed(0):Math.abs(v)>=10?v.toFixed(1):v.toFixed(2)):'–';
const ciT=(x,f=f2c)=>f(x[1])+' to '+f(x[2]);
function nntText(o){const rd=o.rd;const harm=rd[0]>0;const lab=harm?'number needed to harm':'number needed to treat';
 if(rd[1]<0&&rd[2]>0){const lo=1/Math.abs(rd[1]),hi=1/Math.abs(rd[2]);return lab+' '+Math.ceil(o.nnt)+' (the interval runs from NNT '+Math.ceil(harm?lo:hi)+' through infinity to NNH '+Math.ceil(harm?hi:lo)+', because the risk difference interval includes 0)'}
 const lo=1/Math.max(Math.abs(rd[1]),Math.abs(rd[2])),hi=1/Math.min(Math.abs(rd[1]),Math.abs(rd[2]));return lab+' '+Math.ceil(o.nnt)+' ('+Math.round(EPS().conf*100)+'% CI '+Math.ceil(lo)+' to '+Math.ceil(hi)+')'}
function pTxt(p){return p<.001?'p < .001':'p = '+noLead(p.toFixed(3))}
function epiRows(){const E=EPS(),o=epiCalc(),cl=Math.round(E.conf*100)+'% CI';const R=[];
 if(E.k==='dx'){R.push(['Sensitivity',pc(o.se[0]),pc(o.se[1])+' to '+pc(o.se[2]),'Share of people with the disease who test positive.']);
  R.push(['Specificity',pc(o.sp[0]),pc(o.sp[1])+' to '+pc(o.sp[2]),'Share of people without the disease who test negative.']);
  R.push(['Positive predictive value',pc(o.ppv[0]),pc(o.ppv[1])+' to '+pc(o.ppv[2]),'Chance that a positive result is right, at this sample\'s prevalence of '+pc(o.prev)+'.']);
  R.push(['Negative predictive value',pc(o.npv[0]),pc(o.npv[1])+' to '+pc(o.npv[2]),'Chance that a negative result is right, at the same prevalence.']);
  R.push(['Positive likelihood ratio',f2c(o.lrp[0]),ciT(o.lrp),'A positive result multiplies the odds of disease by this.']);
  R.push(['Negative likelihood ratio',f2c(o.lrn[0]),ciT(o.lrn),'A negative result multiplies the odds of disease by this.']);
  R.push(['Accuracy',pc(o.acc[0]),pc(o.acc[1])+' to '+pc(o.acc[2]),'Share of all results that are right. Depends on prevalence too.']);return{R,cl}}
 if(o.rr)R.push([E.k==='cs'?'Prevalence ratio':'Risk ratio',f2c(o.rr[0]),ciT(o.rr),(E.k==='cs'?'Prevalence':'Risk')+' in the exposed is '+f2c(o.rr[0])+' times the '+(E.k==='cs'?'prevalence':'risk')+' in the unexposed.']);
 if(o.rd)R.push([E.k==='cs'?'Prevalence difference':'Risk difference',pt1(o.rd[0])+' points',pt1(o.rd[1])+' to '+pt1(o.rd[2]),'Percentage points more (or fewer) per 100 people with the exposure.']);
 if(E.k==='cohort'){R.push([o.rd[0]>0?'Number needed to harm':'Number needed to treat',String(Math.ceil(o.nnt)),o.rd[1]<0&&o.rd[2]>0?'includes no effect':Math.ceil(1/Math.max(Math.abs(o.rd[1]),Math.abs(o.rd[2])))+' to '+Math.ceil(1/Math.min(Math.abs(o.rd[1]),Math.abs(o.rd[2]))),o.rd[0]>0?'Exposing this many people causes one extra case, on average.':'Treating this many people prevents one case, on average.']);
  if(isFinite(o.afe))R.push(['Attributable fraction (exposed)',pc(o.afe),'','Share of cases among the exposed that are due to the exposure, if the link is causal.']);
  if(isFinite(o.paf))R.push(['Population attributable fraction',pc(o.paf),'','Share of all cases that are due to the exposure, using the sample\'s '+pc(o.pe,0)+' exposed.'])}
 R.push(['Odds ratio',f2c(o.or[0]),ciT(o.or),E.k==='cc'?'The odds of exposure among cases are '+f2c(o.or[0])+' times the odds among controls.':'Odds of the outcome in the exposed compared with the unexposed.']);
 R.push(['Chi-square test','χ²(1) = '+o.chi.chi2.toFixed(2),pTxt(o.chi.p),'Pearson test without continuity correction.']);
 R.push(['Fisher\'s exact test','',pTxt(o.fisher),'Two-sided. Use this when any expected count is under 5.']);return{R,cl}}
function epiSentence(){const E=EPS(),o=epiCalc(),r=o.raw,cl=Math.round(E.conf*100)+'% CI';const ex=E.ex||'the exposure',out=E.out||'the outcome';
 if(E.k==='dx')return'Against the reference standard, the test had a sensitivity of '+pc(o.se[0])+' ('+cl+' '+pc(o.se[1])+' to '+pc(o.se[2])+') and a specificity of '+pc(o.sp[0])+' ('+cl+' '+pc(o.sp[1])+' to '+pc(o.sp[2])+'). At a prevalence of '+pc(o.prev)+', the positive predictive value was '+pc(o.ppv[0])+' and the negative predictive value was '+pc(o.npv[0])+'. The positive likelihood ratio was '+f2c(o.lrp[0])+' and the negative likelihood ratio was '+f2c(o.lrn[0])+'.';
 if(E.k==='cc')return'Among '+(r.a+r.c)+' cases, '+r.a+' ('+pc(r.a/(r.a+r.c))+') had '+ex+', compared with '+r.b+' of '+(r.b+r.d)+' controls ('+pc(r.b/(r.b+r.d))+'); odds ratio '+f2c(o.or[0])+' ('+cl+' '+ciT(o.or)+'), '+pTxt(o.small?o.fisher:o.chi.p)+(o.small?' by Fisher\'s exact test':'')+'.';
 const w=E.k==='cs'?'prevalence':'risk';
 return'Among '+(r.a+r.b)+' people with '+ex+', '+r.a+' ('+pc(o.p1)+') had '+out+', compared with '+r.c+' of '+(r.c+r.d)+' without it ('+pc(o.p0)+'); '+w+' ratio '+f2c(o.rr[0])+' ('+cl+' '+ciT(o.rr)+'), '+w+' difference '+pt1(o.rd[0])+' percentage points ('+cl+' '+pt1(o.rd[1])+' to '+pt1(o.rd[2])+')'+(E.k==='cohort'?', '+nntText(o):'')+'.'}
function epiChart(){const E=EPS(),o=epiCalc(),r=o.raw;const W=560,H=200,M={l:150,r:60,t:14,b:34},IW=W-M.l-M.r;let s='';
 if(E.k==='dx'){/* PPV and NPV across prevalence */const H2=250,M2={l:46,r:16,t:14,b:42},IW2=W-M2.l-M2.r,IH2=H2-M2.t-M2.b;const se=o.se[0],sp=o.sp[0];
  const X=v=>M2.l+v*IW2,Y=v=>M2.t+IH2-v*IH2;const ppv=p=>se*p/(se*p+(1-sp)*(1-p)),npv=p=>sp*(1-p)/(sp*(1-p)+(1-se)*p);
  [0,.25,.5,.75,1].forEach(v=>{s+='<line x1="'+M2.l+'" x2="'+(W-M2.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#eceee9"/><text x="'+(M2.l-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#666">'+v*100+'%</text><text x="'+X(v)+'" y="'+(M2.t+IH2+16)+'" text-anchor="middle" font-size="11" fill="#666">'+v*100+'%</text>'});
  s+='<text x="'+(M2.l+IW2/2)+'" y="'+(H2-6)+'" text-anchor="middle" font-size="12" fill="#666">Prevalence of the disease</text>';
  const pts=[];for(let i=1;i<200;i++)pts.push(i/200);const path=f=>pts.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(f(p)).toFixed(1)).join('');
  s+='<path d="'+path(ppv)+'" fill="none" stroke="var(--acc)" stroke-width="2.2"/><path d="'+path(npv)+'" fill="none" stroke="var(--blue)" stroke-width="2.2"/>';
  let bp=.5,bg=-1;for(let p=.08;p<=.92;p+=.01){const g=Math.abs(ppv(p)-npv(p));if(g>bg){bg=g;bp=p}}const pUp=ppv(bp)>=npv(bp);
  const ly=(v,up)=>{let y=Y(v)+(up?-9:18);if(y<M2.t+12)y=Y(v)+18;if(y>M2.t+IH2-4)y=Y(v)-9;return y};
  s+='<text x="'+X(bp)+'" y="'+ly(ppv(bp),pUp)+'" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--acc2)">PPV</text><text x="'+X(bp)+'" y="'+ly(npv(bp),!pUp)+'" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--blue)">NPV</text>';
  const mark=(p,lab,ly)=>{if(!(p>0&&p<1))return'';return'<line x1="'+X(p)+'" x2="'+X(p)+'" y1="'+M2.t+'" y2="'+(M2.t+IH2)+'" stroke="#14181f" stroke-dasharray="4 3"/><text x="'+(X(p)+(p>.7?-5:5))+'" y="'+ly+'" text-anchor="'+(p>.7?'end':'start')+'" font-size="11.5" fill="#14181f" stroke="#fff" stroke-width="4" paint-order="stroke">'+lab+'</text><circle cx="'+X(p)+'" cy="'+Y(ppv(p))+'" r="5" fill="var(--acc)" stroke="#fff" stroke-width="2" data-tip="'+lab+': PPV '+pc(ppv(p))+'"/><circle cx="'+X(p)+'" cy="'+Y(npv(p))+'" r="5" fill="var(--blue)" stroke="#fff" stroke-width="2" data-tip="'+lab+': NPV '+pc(npv(p))+'"/>'};
  s+=mark(o.prev,'This sample '+pc(o.prev,0),M2.t+IH2-8);const up=parseFloat(E.prev)/100;if(isFinite(up))s+=mark(up,'Your setting '+gN(up*100)+'%',M2.t+IH2-24);
  s+=pts.filter((_,i)=>i%8===0).map(p=>'<rect x="'+(X(p)-6)+'" y="'+M2.t+'" width="12" height="'+IH2+'" fill="transparent" data-tip="Prevalence '+pc(p,0)+': PPV '+pc(ppv(p))+', NPV '+pc(npv(p))+'"/>').join('');
  return'<svg viewBox="0 0 '+W+' '+H2+'" role="img" aria-label="Predictive values by prevalence" font-family="Geist,system-ui,sans-serif">'+s+'</svg>'}
 /* risk (or exposure share) in each group with its interval */
 const cc=E.k==='cc';const rows=cc?[['Cases',r.a,r.a+r.c],['Controls',r.b,r.b+r.d]]:[[eD().r[0],r.a,r.a+r.b],[eD().r[1],r.c,r.c+r.d]];
 const vals=rows.map(x=>[x[1]/x[2],...ST.wilson(x[1],x[2],E.conf)]);const mx=Math.min(1,Math.max(...vals.map(v=>v[2]))*1.15)||1;const X=v=>M.l+v/mx*IW;const rowH=(H-M.t-M.b)/2;
 const st=niceStep(mx,4);for(let v=0;v<=mx+1e-9;v+=st)s+='<line x1="'+X(v)+'" x2="'+X(v)+'" y1="'+M.t+'" y2="'+(H-M.b)+'" stroke="#eceee9"/><text x="'+X(v)+'" y="'+(H-M.b+16)+'" text-anchor="middle" font-size="11" fill="#666">'+Math.round(v*100)+'%</text>';
 s+='<text x="'+(M.l+IW/2)+'" y="'+(H-4)+'" text-anchor="middle" font-size="12" fill="#666">'+(cc?'Share exposed':E.k==='cs'?'Prevalence':'Risk')+', with '+Math.round(E.conf*100)+'% CI</text>';
 rows.forEach((x,i)=>{const y=M.t+rowH*i+rowH/2,v=vals[i];const bh=Math.min(30,rowH*.55);
  s+='<text x="'+(M.l-10)+'" y="'+(y+4)+'" text-anchor="end" font-size="13" fill="#14181f">'+esc(x[0])+'</text>';
  s+='<path d="M'+M.l+' '+(y-bh/2)+'H'+(X(v[0])-4)+'q4 0 4 4V'+(y+bh/2-4)+'q0 4 -4 4H'+M.l+'Z" fill="'+(i?'#b9c2be':'var(--acc)')+'" data-tip="'+esc(x[0])+': '+x[1]+' of '+x[2]+' = '+pc(v[0])+' ('+pc(v[1])+' to '+pc(v[2])+')"/>';
  s+='<line x1="'+X(v[1])+'" x2="'+X(v[2])+'" y1="'+y+'" y2="'+y+'" stroke="#14181f" stroke-width="1.5"/><line x1="'+X(v[1])+'" x2="'+X(v[1])+'" y1="'+(y-6)+'" y2="'+(y+6)+'" stroke="#14181f" stroke-width="1.5"/><line x1="'+X(v[2])+'" x2="'+X(v[2])+'" y1="'+(y-6)+'" y2="'+(y+6)+'" stroke="#14181f" stroke-width="1.5"/>';
  s+='<text x="'+(Math.max(X(v[2]),X(v[0]))+8)+'" y="'+(y+4)+'" font-size="12.5" font-weight="600" fill="#14181f">'+pc(v[0])+'</text>'});
 s+='<line x1="'+M.l+'" x2="'+M.l+'" y1="'+M.t+'" y2="'+(H-M.b)+'" stroke="#c2c2c2"/>';
 return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Risk by group" font-family="Geist,system-ui,sans-serif">'+s+'</svg>'}
function epiHTML(){const E=EPS(),d=eD();const cell=(k,v)=>'<input type="number" inputmode="numeric" min="0" step="1" id="e'+k+'" value="'+v+'" aria-label="'+k+'" style="text-align:center;font:600 18px Geist,sans-serif">';
 return`<div class="wrap"><div style="padding:26px 0 4px"><div class="eyebrow">Epi 2×2</div><h2 style="font:40px/1.1 'Instrument Serif',serif;margin:6px 0">Risk ratios, odds ratios and test accuracy</h2><p class="note" style="max-width:660px">Pick your study design and type the four counts. Statsmith picks the right measures for the design, gives confidence intervals and writes the results sentence. Results match statsmodels and SciPy.</p></div>
<div class="lab"><section class="pane" aria-label="Table"><div class="hd"><h3>1. Study design</h3></div><div class="bd">
 <div class="goals" role="group" aria-label="Design">${EDES.map(x=>'<button class="goal" data-edes="'+x.k+'" aria-pressed="'+(E.k===x.k)+'"><div><b>'+x.t+'</b><span>'+x.s+'</span></div></button>').join('')}</div>
 <h3 style="margin-top:22px">2. Counts</h3>
 <table class="ep2" style="width:100%;border-collapse:separate;border-spacing:6px;margin-top:6px"><thead><tr><th></th><th style="font-size:13px">${esc(d.c[0])}</th><th style="font-size:13px">${esc(d.c[1])}</th><th style="font-size:12px;color:#666">Total</th></tr></thead>
 <tbody><tr><th style="text-align:left;font-size:13px">${esc(d.r[0])}</th><td>${cell('a',E.a)}</td><td>${cell('b',E.b)}</td><td id="et1" style="text-align:center;color:#666"></td></tr>
 <tr><th style="text-align:left;font-size:13px">${esc(d.r[1])}</th><td>${cell('c',E.c)}</td><td>${cell('d',E.d)}</td><td id="et2" style="text-align:center;color:#666"></td></tr>
 <tr><th style="text-align:left;font-size:12px;color:#666">Total</th><td id="et3" style="text-align:center;color:#666"></td><td id="et4" style="text-align:center;color:#666"></td><td id="et5" style="text-align:center;color:#666"></td></tr></tbody></table>
 ${E.k!=='dx'?`<div class="pl-two"><label class="pl-f"><span>Exposure, in words</span><input id="eEx" value="${esc(E.ex)}" placeholder="smoking"></label><label class="pl-f"><span>Outcome, in words</span><input id="eOut" value="${esc(E.out)}" placeholder="lung disease"></label></div>`:`<label class="pl-f"><span>Prevalence in your setting (%)</span><input id="ePrev" type="number" inputmode="decimal" min="0" max="100" step="any" value="${esc(E.prev)}" placeholder="for example 2"><small>Predictive values change with prevalence. Type yours to see them on the chart.</small></label>`}
 <div class="pl-seg" role="group" aria-label="Confidence level" style="margin-top:12px">${[.9,.95,.99].map(v=>'<button data-econf="'+v+'" aria-pressed="'+(E.conf===v)+'">'+Math.round(v*100)+'% CI</button>').join('')}</div>
 <button class="btn xs line" id="eEx1" style="margin-top:12px">Load an example</button>
</div></section>
<section class="pane" aria-label="Result"><div class="hd"><h3>Result</h3></div><div class="bd" id="epOut"></div></section></div></div>`}
function epiOut(){const E=EPS(),el=$('#epOut');if(!el)return;const r=E;const tot=[r.a+r.b,r.c+r.d,r.a+r.c,r.b+r.d,r.a+r.b+r.c+r.d];['et1','et2','et3','et4','et5'].forEach((id,i)=>{const t=$('#'+id);if(t)t.textContent=tot[i]});
 if([r.a,r.b,r.c,r.d].some(v=>!(v>=0))||tot[0]===0||tot[1]===0||tot[2]===0||tot[3]===0){el.innerHTML='<p>Every row and column needs at least one person.</p>';return}
 const o=epiCalc(),{R,cl}=epiRows();const big=E.k==='dx'?[[pc(o.se[0],0),'sensitivity'],[pc(o.sp[0],0),'specificity'],[f2c(o.lrp[0]),'LR+']]:E.k==='cc'?[[f2c(o.or[0]),'odds ratio'],[ciT(o.or),cl]]:[[f2c(o.rr[0]),E.k==='cs'?'prevalence ratio':'risk ratio'],[ciT(o.rr),cl],...(E.k==='cohort'?[[String(Math.ceil(o.nnt)),o.rd[0]>0?'NNH':'NNT']]:[])];
 const warn=[];if(o.haldane&&E.k!=='dx')warn.push('A cell is 0, so 0.5 was added to every cell for the ratios (the Haldane correction).');if(o.small&&E.k!=='dx')warn.push('An expected count is under 5, so use Fisher\'s exact test rather than the chi-square test.');
 if(E.k==='cc')warn.push('A case-control study cannot estimate the risk ratio, because the researcher chose how many cases and controls to include. The odds ratio is close to the risk ratio when the outcome is rare.');
 el.innerHTML='<div class="pl-big">'+big.map(b=>'<div><b>'+esc(b[0])+'</b><span>'+esc(b[1])+'</span></div>').join('')+'</div>'+
 '<div class="chart" style="margin-top:12px">'+epiChart()+'</div>'+
 '<div class="tablewrap" style="margin-top:12px"><table class="t"><thead><tr><th>Measure</th><th>Estimate</th><th>'+esc(cl)+'</th></tr></thead><tbody>'+R.map(x=>'<tr><td><b>'+esc(x[0])+'</b><div class="note" style="font-size:12.5px">'+esc(x[3])+'</div></td><td>'+esc(x[1])+'</td><td>'+esc(x[2])+'</td></tr>').join('')+'</tbody></table></div>'+
 (warn.length?'<div class="checks" style="margin-top:12px">'+warn.map(w=>'<div class="ck info"><i>i</i><span>'+esc(w)+'</span></div>').join('')+'</div>':'')+
 '<h4 style="margin-top:14px">Results sentence</h4><div class="apa" id="epSent">'+esc(epiSentence())+'</div><div class="copyrow"><button class="btn xs line" id="epCopy">Copy sentence</button><button class="btn xs line" id="epCsv">Copy table</button></div>'}
function epiAfter(){const E=EPS();
 $$('[data-edes]').forEach(b=>b.onclick=()=>{const k=b.dataset.edes;if(k===E.k)return;E.k=k;render()});
 $$('[data-econf]').forEach(b=>b.onclick=()=>{E.conf=+b.dataset.econf;render()});
 ['a','b','c','d'].forEach(k=>{const el=$('#e'+k);el.oninput=()=>{const v=+el.value;if(el.value===''||!(v>=0)||v!==Math.round(v)){el.classList.add('bad');return}el.classList.remove('bad');E[k]=v;epiOut()}});
 const tx=(id,key)=>{const el=$('#'+id);if(el)el.oninput=()=>{E[key]=el.value.trim();epiOut()}};tx('eEx','ex');tx('eOut','out');tx('ePrev','prev');
 $('#eEx1').onclick=()=>{Object.assign(E,{cohort:{a:30,b:90,c:15,d:135,ex:'smoking',out:'the outcome'},cc:{a:60,b:40,c:140,d:160,ex:'night-shift work',out:''},cs:{a:48,b:152,c:36,d:264,ex:'daily screen time over 4 hours',out:'poor sleep'},dx:{a:90,b:30,c:10,d:870,prev:'2'}}[E.k]);render()};
 epiOut();$('#epOut').addEventListener('click',e=>{if(e.target.id==='epCopy')copy($('#epSent').textContent,'Sentence copied');
  if(e.target.id==='epCsv'){const{R}=epiRows();copy(['Measure\tEstimate\tCI',...R.map(x=>x[0]+'\t'+x[1]+'\t'+x[2])].join('\n'),'Table copied, ready to paste into a spreadsheet')}})}
