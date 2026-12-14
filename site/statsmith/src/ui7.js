/* ================= Plan a study (power analysis) ================= */
const DESIGNS=[
 {k:'ind',t:'Two separate groups',s:'Compare a number between two groups, like a t-test.',es:'d',lab:"Cohen's d",pre:[.2,.5,.8],unit:'per group',tails:1},
 {k:'paired',t:'Before and after',s:'The same people measured twice, a paired t-test.',es:'d',lab:"Cohen's dz",pre:[.2,.5,.8],unit:'people',tails:1},
 {k:'one',t:'One group against a value',s:'Is the average different from a set number?',es:'d',lab:"Cohen's d",pre:[.2,.5,.8],unit:'people',tails:1},
 {k:'anova',t:'Three or more groups',s:'One-way ANOVA across several groups.',es:'f',lab:"Cohen's f",pre:[.1,.25,.4],unit:'per group'},
 {k:'corr',t:'Two numbers together',s:'Correlation between two measures.',es:'r',lab:'Correlation r',pre:[.1,.3,.5],unit:'people',tails:1},
 {k:'reg',t:'Predict with several factors',s:'Multiple regression, the whole model.',es:'f2',lab:'Cohen\'s f²',pre:[.02,.15,.35],unit:'people'},
 {k:'chisq',t:'Two categories linked',s:'Chi-square test of a table of counts.',es:'w',lab:"Cohen's w",pre:[.1,.3,.5],unit:'people'},
 {k:'prop2',t:'Two percentages',s:'Compare a yes/no rate between two groups.',es:'h',lab:"Cohen's h",pre:[.2,.5,.8],unit:'per group',tails:1}];
const P0={k:'ind',solve:'n',es:.5,alpha:.05,pw:.8,tails:2,k3:3,p:3,rows:2,cols:2,ratio:1,n:50,src:null};
function PS(){return S.plan||(S.plan={...P0})}
function dz(){return DESIGNS.find(d=>d.k===PS().k)}
function pOpts(){const P=PS();return{kind:P.k,alpha:P.alpha,tails:dz().tails?P.tails:2,k:P.k3,p:P.p,df:(P.rows-1)*(P.cols-1),ratio:P.ratio,es:P.es}}
function totalOf(n){const P=PS();return P.k==='ind'||P.k==='prop2'?n+Math.ceil(n*P.ratio):P.k==='anova'?n*P.k3:n}
function planCalc(){const P=PS(),o=pOpts();const out={};
 if(P.solve==='n'){out.n=ST.sampleSize(o,P.pw);out.power=isFinite(out.n)?ST.power({...o,n:out.n}):NaN}
 else if(P.solve==='power'){out.n=P.n;out.power=ST.power({...o,n:P.n})}
 else{out.n=P.n;out.es=ST.minEffect({...o,n:P.n},P.pw);out.power=P.pw}
 out.total=isFinite(out.n)?totalOf(out.n):Infinity;return out}
function sizeName(d,v){const p=d.pre;return v<p[0]*0.75?'very small':v<(p[0]+p[1])/2?'small':v<(p[1]+p[2])/2?'medium':'large'}
function planSentence(c){const P=PS(),d=dz();const es=P.solve==='es'?c.es:P.es;const t=d.tails?(P.tails===1?'one-sided':'two-sided'):'';
 const test={ind:'an independent-samples t-test',paired:'a paired t-test',one:'a one-sample t-test',anova:'a one-way ANOVA with '+P.k3+' groups',corr:'a test of a correlation',reg:'a multiple regression with '+P.p+' predictors',chisq:'a chi-square test with '+((P.rows-1)*(P.cols-1))+' degrees of freedom',prop2:'a test of two proportions'}[P.k];
 const esT=d.lab.replace("Cohen's ",'')+' = '+f2(es,es<.1?3:2);const a='α = '+noLead(String(P.alpha));
 const nT=d.unit==='per group'?c.n+' participants per group ('+c.total+' in total)':c.n+' participants';
 if(P.solve==='power')return'A sensitivity analysis showed that with '+nT+', '+test+' ('+[a,t].filter(Boolean).join(', ')+') has '+Math.round(c.power*100)+'% power to detect an effect of '+esT+'.';
 if(P.solve==='es')return'A sensitivity analysis showed that with '+nT+', '+test+' ('+[a,t].filter(Boolean).join(', ')+') has '+Math.round(P.pw*100)+'% power to detect effects of '+esT+' or larger.';
 return'An a priori power analysis for '+test+' ('+[a,t].filter(Boolean).join(', ')+') showed that '+nT+' are needed to detect an effect of '+esT+' with '+Math.round(P.pw*100)+'% power.'+(P.src?' The effect size was taken from '+P.src+'.':'')}
function planCurve(c){const P=PS(),o=pOpts();const W=560,H=280,M={l:52,r:18,t:14,b:46},IW=W-M.l-M.r,IH=H-M.t-M.b;
 const es=P.solve==='es'?c.es:P.es;const nMark=isFinite(c.n)?c.n:200;const lo={ind:2,paired:2,one:2,anova:2,reg:P.p+2,chisq:1,prop2:1,corr:4}[P.k];
 let hi=Math.max(lo+8,Math.ceil(nMark*2.2));const pts=[];const step=Math.max(1,Math.ceil((hi-lo)/80));for(let n=lo;n<=hi;n+=step)pts.push([n,ST.power({...o,es,n})]);
 const xs=v=>M.l+(v-lo)/(hi-lo)*IW,ys=v=>M.t+IH-v*IH;let s='';
 [0,.2,.4,.6,.8,1].forEach(v=>{s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+ys(v)+'" y2="'+ys(v)+'" stroke="#e7e7e7"/><text x="'+(M.l-8)+'" y="'+(ys(v)+4)+'" text-anchor="end" font-size="11.5" fill="#666">'+Math.round(v*100)+'%</text>'});
 s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="#c2c2c2"/>';
 const sp=(hi-lo)/5,mag=Math.pow(10,Math.floor(Math.log10(sp))),st=[1,2,5,10].map(m=>m*mag).find(m=>m>=sp)||sp;for(let v=Math.ceil(lo/st)*st;v<=hi;v+=st)s+='<text x="'+xs(v)+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="11.5" fill="#666">'+v+'</text>';
 s+='<text x="'+(M.l+IW/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="12" fill="#666">Sample size ('+dz().unit+')</text>';
 const tgt=P.solve==='power'?c.power:P.pw;s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+ys(tgt)+'" y2="'+ys(tgt)+'" stroke="#f47230" stroke-dasharray="5 4" stroke-width="1.5"/><text x="'+(W-M.r)+'" y="'+(ys(tgt)-6)+'" text-anchor="end" font-size="11.5" fill="#191919">'+(P.solve==='power'?'Your power':'Target')+' '+Math.round(tgt*100)+'%</text>';
 s+='<path d="'+pts.map((p,i)=>(i?'L':'M')+xs(p[0]).toFixed(1)+' '+ys(p[1]).toFixed(1)).join('')+'" fill="none" stroke="#0e7c6b" stroke-width="2.2" stroke-linejoin="round"/>';
 s+=pts.filter((p,i)=>i%2===0).map(p=>'<circle cx="'+xs(p[0])+'" cy="'+ys(p[1])+'" r="7" fill="transparent" data-tip="n = '+p[0]+' '+dz().unit+': power '+Math.round(p[1]*100)+'%"/>').join('');
 if(isFinite(c.n)&&c.n<=hi){const x=xs(c.n),y=ys(c.power);s+='<line x1="'+x+'" x2="'+x+'" y1="'+y+'" y2="'+(M.t+IH)+'" stroke="#0e7c6b" stroke-opacity=".45"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#0e7c6b" stroke="#fff" stroke-width="2" data-tip="n = '+c.n+' '+dz().unit+': power '+Math.round(c.power*100)+'%"/><text x="'+(x+9)+'" y="'+(y+16)+'" font-size="12.5" font-weight="600" fill="#191919">n = '+c.n+'</text>'}
 return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Power by sample size" font-family="Geist,system-ui,sans-serif">'+s+'</svg>'}
function effCurve(){/* sample size needed across effect sizes */const P=PS(),d=dz(),o=pOpts();const W=560,H=230,M={l:52,r:18,t:14,b:46},IW=W-M.l-M.r,IH=H-M.t-M.b;
 const lo=d.pre[0]*.75,hi=d.pre[2]*1.25;const pts=[];for(let i=0;i<=24;i++){const e=lo+(hi-lo)*i/24;const n=ST.sampleSize({...o,es:e},P.pw);pts.push([e,totalOf(n)])}
 const mx=Math.max(...pts.map(p=>p[1]).filter(isFinite));const top=Math.pow(10,Math.ceil(Math.log10(mx)));const L=v=>Math.log10(Math.max(v,1));
 const xs=v=>M.l+(v-lo)/(hi-lo)*IW,ys=v=>M.t+IH-L(v)/L(top)*IH;let s='';
 for(let v=1;v<=top;v*=10)s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+ys(v)+'" y2="'+ys(v)+'" stroke="#e7e7e7"/><text x="'+(M.l-8)+'" y="'+(ys(v)+4)+'" text-anchor="end" font-size="11.5" fill="#666">'+v.toLocaleString()+'</text>';
 s+='<line x1="'+M.l+'" x2="'+(W-M.r)+'" y1="'+(M.t+IH)+'" y2="'+(M.t+IH)+'" stroke="#c2c2c2"/>';
 d.pre.forEach((v,i)=>{s+='<line x1="'+xs(v)+'" x2="'+xs(v)+'" y1="'+M.t+'" y2="'+(M.t+IH)+'" stroke="#c2c2c2" stroke-dasharray="3 4"/><text x="'+xs(v)+'" y="'+(M.t+IH+17)+'" text-anchor="middle" font-size="11.5" fill="#666">'+['Small','Medium','Large'][i]+' '+v+'</text>'});
 s+='<text x="'+(M.l+IW/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="12" fill="#666">'+esc(d.lab)+' (people needed in total, log scale)</text>';
 s+='<path d="'+pts.map((p,i)=>(i?'L':'M')+xs(p[0]).toFixed(1)+' '+ys(p[1]).toFixed(1)).join('')+'" fill="none" stroke="#257de0" stroke-width="2.2"/>';
 s+=pts.map(p=>'<circle cx="'+xs(p[0])+'" cy="'+ys(p[1])+'" r="7" fill="transparent" data-tip="'+esc(d.lab)+' '+f2(p[0],p[0]<.1?3:2)+': '+p[1].toLocaleString()+' people in total"/>').join('');
 return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="People needed by effect size" font-family="Geist,system-ui,sans-serif">'+s+'</svg>'}
function planHTML(){const P=PS(),d=dz();const num=(id,v,lab,step,min,max,help)=>'<label class="pl-f"><span>'+lab+'</span><input type="number" id="'+id+'" value="'+v+'" step="'+step+'" min="'+min+'"'+(max!=null?' max="'+max+'"':'')+'>'+(help?'<small>'+help+'</small>':'')+'</label>';
 return`<style>.pl-f{display:block;margin-top:12px}.pl-f span{font-size:13.5px;font-weight:600}.pl-f small{display:block;color:var(--mute,#666);font-size:12.5px;margin-top:3px}.pl-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pl-seg{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.pl-seg button{border:1px solid var(--line2);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13.5px;cursor:pointer}.pl-seg button[aria-pressed=true]{border-color:var(--acc);background:var(--accbg);box-shadow:inset 0 0 0 1px var(--acc)}.pl-big{display:flex;gap:28px;flex-wrap:wrap;align-items:baseline}.pl-big b{font:48px/1 'Instrument Serif',serif;color:var(--ink)}.pl-big span{display:block;font-size:13.5px;color:#666}.pl-helper{background:var(--accbg);border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px}.pl-helper .pl-two{grid-template-columns:1fr 1fr 1fr}@media(max-width:700px){.pl-two{grid-template-columns:1fr}}</style>
<div class="wrap"><div style="padding:26px 0 4px"><div class="eyebrow">Plan a study</div><h2 style="font:40px/1.1 'Instrument Serif',serif;margin:6px 0">How many people do you need?</h2><p class="note" style="max-width:640px">Pick your design and the smallest effect worth finding. Statsmith works out the sample size, draws the power curve and writes the sentence for your methods section. Results match statsmodels and SciPy.</p></div>
<div class="lab"><section class="pane" aria-label="Design"><div class="hd"><h3>1. Your design</h3></div><div class="bd">
 <div class="goals" role="group" aria-label="Design">${DESIGNS.map(x=>'<button class="goal" data-des="'+x.k+'" aria-pressed="'+(P.k===x.k)+'"><div><b>'+x.t+'</b><span>'+x.s+'</span></div></button>').join('')}</div>
 <h3 style="margin-top:22px">2. What do you want to find?</h3>
 <div class="pl-seg" role="group" aria-label="Solve for">${[['n','People needed'],['power','Power I have'],['es','Smallest effect I can find']].map(x=>'<button data-solve="'+x[0]+'" aria-pressed="'+(P.solve===x[0])+'">'+x[1]+'</button>').join('')}</div>
 ${P.solve!=='es'?`<label class="pl-f"><span>Effect size: ${esc(d.lab)}</span><input type="number" id="pEs" value="${P.es}" step="0.01" min="0.001"${d.es==='r'?' max="0.99"':''}><small>${esc(sizeName(d,P.es))} by Cohen's guide${P.src?'. From '+esc(P.src):''}</small></label>
 <div class="pl-seg" aria-label="Cohen's sizes">${d.pre.map((v,i)=>'<button data-pre="'+v+'" aria-pressed="'+(Math.abs(P.es-v)<1e-9)+'">'+['Small','Medium','Large'][i]+' '+v+'</button>').join('')}</div>
 ${d.es==='d'?`<details class="pl-helper"><summary>Work out d from means and SD</summary><div class="pl-two">${num('hM1','',d.k==='one'?'Mean':'Mean 1','any','')}${num('hM2','',d.k==='one'?'Test value':'Mean 2','any','')}${num('hSD','',d.k==='paired'?'SD of the differences':'Standard deviation','any','0')}</div><button class="btn xs line" id="hUse" style="margin-top:8px">Use this d</button></details>`:''}
 ${d.es==='h'?`<details class="pl-helper"><summary>Work out h from two percentages</summary><div class="pl-two">${num('hP1','','Group 1 %','any','0','100')}${num('hP2','','Group 2 %','any','0','100')}<span></span></div><button class="btn xs line" id="hUseH" style="margin-top:8px">Use this h</button></details>`:''}
 ${d.es==='f'?`<details class="pl-helper"><summary>Work out f from eta squared</summary><div class="pl-two">${num('hE','','Eta squared (η²)','any','0','0.99')}<span></span><span></span></div><button class="btn xs line" id="hUseF" style="margin-top:8px">Use this f</button></details>`:''}
 ${d.es==='f2'?`<details class="pl-helper"><summary>Work out f² from R²</summary><div class="pl-two">${num('hR2','','Expected R²','any','0','0.99')}<span></span><span></span></div><button class="btn xs line" id="hUseR" style="margin-top:8px">Use this f²</button></details>`:''}`:''}
 ${P.solve!=='n'?num('pN',P.n,'Sample size ('+d.unit+')','1','2'):''}
 <div class="pl-two">${num('pA',P.alpha,'Significance level (α)','0.01','0.001','0.5')}${P.solve!=='power'?num('pPw',P.pw,'Power wanted','0.05','0.5','0.99','0.80 is the usual minimum'):'<span></span>'}</div>
 ${d.tails?`<div class="pl-seg" role="group" aria-label="Tails">${[[2,'Two-sided'],[1,'One-sided']].map(x=>'<button data-tails="'+x[0]+'" aria-pressed="'+(P.tails===x[0])+'">'+x[1]+'</button>').join('')}</div>`:''}
 ${P.k==='anova'?num('pK',P.k3,'Number of groups','1','3'):''}${P.k==='reg'?num('pP',P.p,'Number of predictors','1','1'):''}
 ${P.k==='chisq'?'<div class="pl-two">'+num('pR',P.rows,'Rows in the table','1','2')+num('pC',P.cols,'Columns in the table','1','2')+'</div>':''}
 ${P.k==='ind'||P.k==='prop2'?num('pRat',P.ratio,'Size of group 2 compared with group 1','0.1','0.1','10','1 means equal groups'):''}
</div></section>
<section class="pane" aria-label="Result"><div class="hd"><h3>Result</h3></div><div class="bd" id="plOut"></div></section></div></div>`}
function planOut(){const P=PS(),d=dz(),c=planCalc();const el=$('#plOut');if(!el)return;
 if(!isFinite(c.n)&&P.solve==='n'){el.innerHTML='<p>The effect is too small to find with any practical sample. Try a larger effect size or a higher α.</p>';return}
 const big=P.solve==='n'?[[c.n.toLocaleString(),d.unit==='per group'?'people per group':'people'],...(d.unit==='per group'?[[c.total.toLocaleString(),'people in total']]:[]),[Math.round(c.power*100)+'%','actual power']]
  :P.solve==='power'?[[Math.round(c.power*100)+'%','power'],[c.total.toLocaleString(),'people in total']]
  :[[f2(c.es,c.es<.1?3:2),'smallest '+d.lab+' you can find'],[sizeName(d,c.es),'by Cohen\'s guide']];
 const low=P.solve==='power'&&c.power<.8;
 el.innerHTML='<div class="pl-big">'+big.map(b=>'<div><b>'+esc(String(b[0]))+'</b><span>'+esc(b[1])+'</span></div>').join('')+'</div>'+
 (low?'<p class="warn" style="margin-top:12px">This study has a '+Math.round((1-c.power)*100)+'% chance of missing a real effect of this size. You need '+ST.sampleSize(pOpts(),.8).toLocaleString()+' '+d.unit+' for 80% power.</p>':'')+
 '<h4 style="margin-top:20px">Power by sample size</h4><div class="chart">'+planCurve(c)+'</div>'+
 (P.solve!=='es'?'<h4 style="margin-top:14px">People needed for other effect sizes</h4><div class="chart">'+effCurve()+'</div>':'')+
 '<h4 style="margin-top:14px">For your methods section</h4><div class="apa" id="plSent">'+esc(planSentence(c))+'</div><div class="copyrow"><button class="btn xs line" id="plCopy">Copy sentence</button><button class="btn xs line" id="plShare">Copy link to this plan</button></div>'+
 '<p class="note" style="margin-top:12px">'+({ind:'Uses the noncentral t distribution, like G*Power.',paired:'Uses the noncentral t distribution, like G*Power.',one:'Uses the noncentral t distribution, like G*Power.',anova:'Uses the noncentral F distribution with λ = f² × N, like G*Power.',reg:'Uses the noncentral F distribution with λ = f² × N, like G*Power.',chisq:'Uses the noncentral chi-square distribution with λ = w² × N.',prop2:'Uses the normal approximation with Cohen\'s h, like R\'s pwr package.',corr:'Uses the Fisher z approximation, so it can be off by one or two people for very small samples.'})[P.k]+' Plan for dropouts too: add the share you expect to lose.</p>'}
function planAfter(){const P=PS(),d=dz();
 $$('[data-des]').forEach(b=>b.onclick=()=>{const k=b.dataset.des;if(k===P.k)return;P.k=k;P.es=dz().pre[1];P.src=null;render()});
 $$('[data-solve]').forEach(b=>b.onclick=()=>{P.solve=b.dataset.solve;render()});
 $$('[data-pre]').forEach(b=>b.onclick=()=>{P.es=+b.dataset.pre;P.src=null;render()});
 $$('[data-tails]').forEach(b=>b.onclick=()=>{P.tails=+b.dataset.tails;render()});
 const bind=(id,key,ok)=>{const el=$('#'+id);if(!el)return;el.oninput=()=>{const v=+el.value;if(el.value===''||!isFinite(v)||!ok(v)){el.classList.add('bad');return}el.classList.remove('bad');P[key]=v;if(key==='es')P.src=null;planOut()}};
 bind('pEs','es',v=>v>0&&(d.es!=='r'||v<1));bind('pN','n',v=>v>=2&&v===Math.round(v));bind('pA','alpha',v=>v>0&&v<.5);bind('pPw','pw',v=>v>=.5&&v<1);
 bind('pK','k3',v=>v>=2&&v===Math.round(v));bind('pP','p',v=>v>=1&&v===Math.round(v));bind('pR','rows',v=>v>=2&&v===Math.round(v));bind('pC','cols',v=>v>=2&&v===Math.round(v));bind('pRat','ratio',v=>v>=.1&&v<=10);
 const use=(id,fn)=>{const b=$('#'+id);if(b)b.onclick=()=>{const v=fn();if(!isFinite(v)||v<=0){toast('Fill in all the boxes first');return}P.es=+v.toFixed(3);P.src=null;render()}};
 use('hUse',()=>Math.abs(+$('#hM1').value-+$('#hM2').value)/+$('#hSD').value);
 use('hUseH',()=>{const a=+$('#hP1').value/100,b=+$('#hP2').value/100;return Math.abs(2*Math.asin(Math.sqrt(a))-2*Math.asin(Math.sqrt(b)))});
 use('hUseF',()=>{const e=+$('#hE').value;return Math.sqrt(e/(1-e))});use('hUseR',()=>{const r=+$('#hR2').value;return r/(1-r)});
 planOut();
 $('#plOut').addEventListener('click',e=>{if(e.target.id==='plCopy')copy($('#plSent').textContent,'Sentence copied');
  if(e.target.id==='plShare'){const q=Object.entries(P).filter(([k,v])=>v!=null&&k!=='src').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');copy(location.href.split('#')[0]+'#PL'+q,'Link copied')}})}
/* open a plan from the lab's result */
function planFromResult(R){const st=R.stats||{},k=R.kind;const P={...P0,src:'an earlier analysis ('+(R.title||'Statsmith')+')'};
 if((k==='ind'||k==='indS')&&st.d)Object.assign(P,{k:'ind',es:Math.abs(st.d)});
 else if(k==='paired'&&st.d)Object.assign(P,{k:'paired',es:Math.abs(st.d)});
 else if(k==='one'&&st.d)Object.assign(P,{k:'one',es:Math.abs(st.d)});
 else if(k==='anova'&&st.eta2!=null)Object.assign(P,{k:'anova',es:Math.sqrt(st.eta2/(1-st.eta2)),k3:st.df1+1});
 else if(k==='prop2'&&st.h!=null)Object.assign(P,{k:'prop2',es:Math.abs(st.h)});
 else if(k==='pearson'&&st.r!=null)Object.assign(P,{k:'corr',es:Math.min(.99,Math.abs(st.r))});
 else if(k==='ols'&&st.r2!=null)Object.assign(P,{k:'reg',es:st.r2/(1-st.r2),p:Math.max(1,(R.spec&&R.spec.xs||[]).length)});
 else if(k==='chisq'&&st.V!=null){const df=st.df||1;Object.assign(P,{k:'chisq',es:st.V*Math.sqrt(Math.min(2,df+1)-1||1),rows:2,cols:df+1})}
 else return null;
 P.es=+Math.max(.001,P.es).toFixed(3);return P}
function planHash(h){const P={...P0};h.slice(3).split('&').forEach(kv=>{const[k,v]=kv.split('=');if(!(k in P0))return;const s=decodeURIComponent(v||'');P[k]=typeof P0[k]==='number'?+s:s});if(!DESIGNS.find(d=>d.k===P.k))return;
 ['es','alpha','pw','n','tails','k3','p','rows','cols','ratio'].forEach(k=>{if(!isFinite(P[k]))P[k]=P0[k]});if(!['n','power','es'].includes(P.solve))P.solve='n';S.plan=P;go('plan')}
