let PRAND=Math.random;
/* ================= Practice: fresh AP-style probability problems that name the mistake ================= */
const rI=(a,b)=>a+Math.floor(PRAND()*(b-a+1));const pk=a=>a[Math.floor(PRAND()*a.length)];const prRd=(v,d)=>+(+v).toFixed(d);
const pct=p=>gN(+(p*100).toFixed(1))+'%';
function withDist(cfg,fn){const save=S.dist;S.dist={...DS0,...cfg};try{return fn()}finally{S.dist=save}}
const probOf=cfg=>withDist(cfg,()=>distCalc().prob);
const cutOf=cfg=>withDist(cfg,()=>distCalc().cut[0]);
const PTOPICS=[['all','Mixed'],['norm','Normal'],['binom','Binomial'],['geom','Geometric'],['pval','t and chi-square P-values']];
function genNorm(){const C=pk([
 {mu:280,sd:6,d:0,u:'grams',lead:'The weights of bags of chips from one factory',one:'bag',many:'bags',w:['weighs less than','weighs more than','weighs between']},
 {mu:32,sd:7,d:0,u:'minutes',lead:'Commute times for workers in one city',one:'worker',many:'commutes',w:['takes less than','takes more than','takes between']},
 {mu:180,sd:22,d:0,u:'cm',lead:'The heights of sunflowers in a large field',one:'sunflower',many:'sunflowers',w:['is shorter than','is taller than','is between']},
 {mu:9.5,sd:1.2,d:1,u:'hours',lead:'Battery lives of one phone model',one:'phone',many:'phones',w:['lasts less than','lasts more than','lasts between']},
 {mu:500,sd:100,d:0,u:'points',lead:'Scores on a national test',one:'student',many:'scores',w:['scores below','scores above','scores between']}]);
 const mu=C.mu,sd=C.sd;const cutAt=()=>{let k;do{k=(PRAND()*4.4-2.2)}while(Math.abs(k)<.25);return prRd(mu+k*sd,C.d)};
 const lead=C.lead+' are approximately Normal with mean '+gN(mu)+' '+C.u+' and standard deviation '+gN(sd)+' '+C.u+'. ';
 const m=pk(['left','right','between','inv','inv']);const base={k:'norm',mu,sd};
 if(m==='inv'){const top=PRAND()<.6;const q=pk([.01,.025,.05,.1,.15,.2,.25]);const cfg={...base,mode:'inv',side:top?'right':'left',area:q};const ans=cutOf(cfg);
  const zq=(ans-mu)/sd;return{text:lead+'What value separates the '+(top?'highest':'lowest')+' '+pct(q)+' of '+C.many+' from the rest?',cfg,ans,kind:'value',unit:C.u,tol:Math.max(.02*sd,Math.abs(ans)*.002),
   wrongs:[[2*mu-ans,'That value cuts off '+pct(q)+' on the other side. "'+(top?'Highest':'Lowest')+'" means the '+(top?'right':'left')+' tail.'],[zq,'That is the z-score. Turn it back into '+C.u+': x = μ + zσ.'],[-zq,'That is a z-score, and on the wrong side. Turn it back into '+C.u+': x = μ + zσ.'],[mu+sd*ST.qnorm(q)*(top?-1:1)*-1,'Check which tail you used.']]}}
 if(m==='between'){let a=cutAt(),b=cutAt();while(Math.abs(a-b)<sd*.4)b=cutAt();if(a>b)[a,b]=[b,a];const cfg={...base,mode:'between',a,b};const ans=probOf(cfg);
  return{text:lead+'What is the probability that a randomly chosen '+C.one+' '+C.w[2]+' '+gN(a)+' and '+gN(b)+' '+C.u+'?',cfg,ans,kind:'prob',
   wrongs:[[probOf({...base,mode:'left',a:b}),'That is only P(X < '+gN(b)+'). For "between", subtract the area below '+gN(a)+'.'],[probOf({...base,mode:'right',a}),'That is only P(X > '+gN(a)+'). For "between", subtract the area above '+gN(b)+'.'],[1-ans,'That is the area outside the interval. Shade between the two values.'],[probOf({...base,sd:sd*sd,mode:'between',a,b}),'It looks like you used the variance (σ²) instead of the standard deviation.']]}}
 const a=cutAt();const cfg={...base,mode:m,a};const ans=probOf(cfg);const z=(a-mu)/sd;
 return{text:lead+'What is the probability that a randomly chosen '+C.one+' '+C.w[m==='left'?0:1]+' '+gN(a)+' '+C.u+'?',cfg,ans,kind:'prob',
  wrongs:[[1-ans,'You found the area on the other side. "'+C.w[m==='left'?0:1].split(' ').slice(-2).join(' ')+'" means the '+(m==='left'?'left':'right')+' tail.'],[z,'That is the z-score. The question asks for a probability: find the area for z = '+z.toFixed(2)+'.'],[probOf({...cfg,sd:sd*sd}),'It looks like you used the variance (σ²) instead of the standard deviation.'],[ST.dnorm(z)/sd,'That is the height of the curve, not an area. Use normalcdf, not normalpdf.']]}}
const DPH={eq:k=>'exactly '+k,le:k=>'at most '+k,lt:k=>'fewer than '+k,ge:k=>'at least '+k,gt:k=>'more than '+k};
function countWrongs(base,mode,k,name){const w=[];const P=(mo,kk)=>probOf({...base,mode:mo,a:kk});const ans=P(mode,k);const cdf=name==='binom'?'binomcdf':'geometcdf',pdf=name==='binom'?'binompdf':'geometpdf';
 if(mode==='lt')w.push([P('le',k),'"Fewer than '+k+'" does not include '+k+'. Use P(X ≤ '+(k-1)+').']);
 if(mode==='gt')w.push([P('ge',k),'"More than '+k+'" does not include '+k+'. Use P(X ≥ '+(k+1)+') = 1 − P(X ≤ '+k+').']);
 if(mode==='le')w.push([P('lt',k),'"At most '+k+'" includes '+k+'. Use P(X ≤ '+k+').']);
 if(mode==='ge')w.push([P('gt',k),'"At least '+k+'" includes '+k+'. Use 1 − P(X ≤ '+(k-1)+').']);
 if(mode!=='eq')w.push([P('eq',k),'That is the probability of exactly '+k+'. The question covers a range of counts, so use '+cdf+'.']);
 else w.push([P('le',k),'That is P(X ≤ '+k+'). For exactly '+k+', use '+pdf+'.']);
 if(mode==='ge')w.push([P('lt',k),'You found the probability of the opposite event, P(X ≤ '+(k-1)+'). Subtract it from 1.']);
 if(mode==='gt')w.push([P('le',k),'You found the probability of the opposite event, P(X ≤ '+k+'). Subtract it from 1.']);
 if(mode==='le'||mode==='lt')w.push([1-ans,'You found the probability of the opposite event. "'+DPH[mode](k)+'" counts from the bottom, so no need to subtract from 1.']);
 return w}
function genBinom(){const C=pk([
 {s:p=>'A basketball player makes '+pct(p)+' of free throws, and the shots are independent. They take ',x:'shots made',ps:[.6,.7,.75,.8],ns:[8,15],tail:' shots.'},
 {s:p=>pct(p)+' of seeds of a plant sprout. A gardener plants ',x:'seeds that sprout',ps:[.8,.85,.9],ns:[10,20],tail:' seeds.'},
 {s:p=>'In a large town, '+pct(p)+' of adults read a book last month. A survey picks ',x:'adults who read a book',ps:[.25,.3,.4,.45],ns:[10,25],tail:' adults at random.'},
 {s:p=>'A machine makes a defective part '+pct(p)+' of the time. An inspector checks ',x:'defective parts',ps:[.04,.05,.08,.1],ns:[15,40],tail:' parts at random.'}]);
 const p=pk(C.ps),n=rI(C.ns[0],C.ns[1]);const mean=n*p,sdv=Math.sqrt(n*p*(1-p));let k=Math.round(mean+(PRAND()*2.4-1.2)*sdv);k=Math.max(1,Math.min(n-1,k));
 const mode=pk(['eq','le','lt','ge','gt']);const base={k:'binom',n,p};const cfg={...base,mode,a:k};
 return{text:C.s(p)+n+C.tail+' What is the probability that the number of '+C.x+' is '+DPH[mode](k)+'?',cfg,ans:probOf(cfg),kind:'prob',
  wrongs:countWrongs(base,mode,k,'binom').concat([[probOf({...cfg,p:1-p}),'It looks like you used the chance of failure, 1 − p, as p.']])}}
function genGeom(){const C=pk([
 {lead:p=>pct(p)+' of cereal boxes have a prize inside. You open boxes one at a time.',eq:k=>'the first prize is in box '+k,le:k=>'you find the first prize within the first '+k+' boxes',gt:k=>'you open more than '+k+' boxes before finding the first prize',ge:k=>'the first prize is in box '+k+' or later',ps:[.1,.15,.2,.25]},
 {lead:p=>'A salesperson makes a sale on '+pct(p)+' of calls, and the calls are independent.',eq:k=>'the first sale is on call '+k,le:k=>'the first sale comes within the first '+k+' calls',gt:k=>'it takes more than '+k+' calls to make the first sale',ge:k=>'the first sale is on call '+k+' or later',ps:[.1,.2,.3]}]);
 const p=pk(C.ps);const k=rI(2,Math.max(3,Math.round(1.6/p)));const mode=pk(['eq','eq','le','gt','ge']);const base={k:'geom',p};const cfg={...base,mode,a:k};
 const w=countWrongs(base,mode,k,'geom');if(mode==='eq')w.unshift([Math.pow(1-p,k)*p,'The first success on trial '+k+' needs '+(k-1)+' failures first: (1 − p)^'+(k-1)+' × p.']);
 if(mode==='gt')w.push([probOf({...base,mode:'ge',a:k}),'"More than '+k+'" means the first '+k+' all fail, so P = (1 − p)^'+k+'.']);
 return{text:C.lead(p)+' What is the probability that '+C[mode](k)+'?',cfg,ans:probOf(cfg),kind:'prob',wrongs:w}}
function genPval(){if(PRAND()<.5){const n=rI(8,30),df=n-1;const two=PRAND()<.5;const tail=pk([.008,.015,.02,.03,.04,.06,.08,.12]);let t=prRd(ST.qt(1-tail,df),2);const neg=two&&PRAND()<.4;if(neg)t=-t;
  const cfg={k:'t',df,mode:'right',a:Math.abs(t)};const one=probOf(cfg);const ans=two?2*one:one;const wdf=probOf({...cfg,df:n});
  return{text:'A one-sample t-test on '+n+' people gives t = '+mN(t)+'. Find the P-value for the alternative Hₐ: μ '+(two?'≠':'>')+' μ₀.',cfg,ans,kind:'prob',extra:two?'This test is two-sided, so double the tail area: 2 × '+fPr(one)+' = '+fPr(ans)+'.':'Degrees of freedom are n − 1 = '+df+'.',
   wrongs:[[two?one:2*one,two?'The alternative is ≠, so the test is two-sided. Double the tail area.':'The alternative is >, so the test is one-sided. Do not double the tail area.'],[two?2*wdf:wdf,'Check the degrees of freedom: for a one-sample t-test, df = n − 1 = '+df+'.'],[1-one,'That is the area to the left. Use the area beyond '+mN(Math.abs(t))+'.'],[two?2*probOf({k:'norm',mu:0,sd:1,mode:'right',a:Math.abs(t)}):probOf({k:'norm',mu:0,sd:1,mode:'right',a:Math.abs(t)}),'That uses the Normal curve. With σ unknown, use the t distribution with df = '+df+'.']]}}
 const gof=PRAND()<.5;let df,txt,wdf,why;if(gof){const c=rI(3,7);df=c-1;wdf=c;txt='A chi-square goodness-of-fit test with '+c+' categories gives χ² = ';why='df = number of categories − 1 = '+df+'.'}
 else{const r=rI(2,4),c=rI(2,4);df=(r-1)*(c-1);wdf=r*c-1;txt='A chi-square test of independence on a '+r+' × '+c+' table gives χ² = ';why='df = (rows − 1)(columns − 1) = '+df+'.'}
 const x=prRd(ST.qchisq(1-pk([.006,.012,.02,.035,.05,.08,.15,.25]),df),2);const cfg={k:'chisq',df,mode:'right',a:x};const ans=probOf(cfg);
 return{text:txt+gN(x)+'. Find the P-value.',cfg,ans,kind:'prob',extra:why,wrongs:[[1-ans,'That is the area to the left. The P-value of a chi-square test is the area to the right of χ².'],[probOf({...cfg,df:wdf}),'Check the degrees of freedom: '+why]]}}
function newProblem(){const P=S.prac;const t=P.topic==='all'?pk(['norm','norm','binom','binom','geom','pval']):P.topic;P.q=({norm:genNorm,binom:genBinom,geom:genGeom,pval:genPval})[t]();P.q.topic=t;P.tries=0;P.state='open';P.msg=null}
function PRS(){if(!S.prac){S.prac={topic:'all',right:0,done:0,streak:0};newProblem()}return S.prac}
function tolOf(q){if(q.kind==='value')return q.tol;return q.ans<.02?Math.max(.0004,q.ans*.04):.0015}
function judge(q,raw){const s=String(raw).trim().replace(/,/g,'').replace(/^\./,'0.');if(!s)return{st:'empty'};let v=parseFloat(s.replace('%',''));if(!isFinite(v))return{st:'nan'};
 const isPct=/%$/.test(s);const tol=tolOf(q);const near=(x,y)=>Math.abs(x-y)<=tol;
 if(q.kind==='prob'){if(isPct||v>1){if(near(v/100,q.ans))return{st:'pct'};if(v>1)return{st:'range'};v=v/100}if(v<0)return{st:'range'}}
 if(near(v,q.ans))return{st:'ok'};
 const w=q.wrongs.find(x=>isFinite(x[0])&&near(v,x[0])&&!near(x[0],q.ans));if(w)return{st:'named',msg:w[1],key:misKey(w[1])};
 return{st:'no'}}
function solHTML(q){return withDist(q.cfg,()=>{const d=dsd();const cmd=tiCmd();
 return'<div class="chart" style="margin-top:12px">'+(d.cont?contChart():discChart())+'</div>'+(cmd&&cmd!=='1'?'<h4 style="margin-top:12px">On a TI-84</h4><div class="apa" style="font-family:\'Geist Mono\',monospace;font-size:14px">'+esc(cmd)+'</div>':'')+
 '<h4 style="margin-top:12px">Work</h4><div class="apa">'+distWork().map(esc).join('<br>')+(q.extra?'<br>'+esc(q.extra):'')+'</div>'})}
function pracHTML(){const P=PRS(),q=P.q;
 return`<div class="wrap"><div style="padding:26px 0 4px"><div class="eyebrow">Distributions</div><h2 style="font:40px/1.1 'Instrument Serif',serif;margin:6px 0">Practice problems that tell you what went wrong</h2><p class="note" style="max-width:660px">A new AP-style problem every time. Type your answer and Statsmith checks it, names the mistake if there is one, and shows the picture and the work.</p>${dsTabs()}</div>
<div class="lab"><section class="pane" aria-label="Problem"><div class="hd"><h3>Problem</h3><span class="note" id="prScore">${P.done?P.right+' of '+P.done+' right'+(P.streak>1?', '+P.streak+' in a row':''):''}</span></div><div class="bd">
 <div class="pl-seg" role="group" aria-label="Topic">${PTOPICS.map(t=>'<button data-ptopic="'+t[0]+'" aria-pressed="'+(P.topic===t[0])+'">'+t[1]+'</button>').join('')}</div>
 <p style="font-size:17px;line-height:1.55;margin:18px 0 6px" id="prText">${esc(q.text)}</p>
 <label class="pl-f"><span>${q.kind==='value'?'Your answer ('+esc(q.unit)+')':'Your answer (a probability, like 0.1234)'}</span><input id="prAns" inputmode="decimal" autocomplete="off" ${P.state!=='open'?'disabled':''}></label>
 <div class="copyrow" style="margin-top:12px">${P.state==='open'?'<button class="btn xs" id="prCheck">Check</button>'+(P.tries>=1?'<button class="btn xs line" id="prShow">Show the solution</button>':''):'<button class="btn xs" id="prNext">Next problem</button><button class="btn xs line" id="prCalc">Open in calculator</button>'}</div>
 <div id="prMsg" aria-live="polite" style="margin-top:12px">${P.msg||''}</div>
</div></section>
<section class="pane" aria-label="Solution"><div class="hd"><h3>Solution</h3></div><div class="bd" id="prSol">${P.state==='open'?'<p class="note">The picture, the calculator command and the work show up here once you get it right or ask for the solution.</p>':'<div class="pl-big"><div><b>'+esc(q.kind==='value'?gN(+q.ans.toFixed(2)):fPr(q.ans))+'</b><span>'+(q.kind==='value'?esc(q.unit):'probability')+'</span></div></div>'+solHTML(q)}</div></section></div></div>`}
function pracAfter(){const P=S.prac;
 $$('[data-dstab]').forEach(b=>b.onclick=()=>{S.dsTab=b.dataset.dstab;render()});
 $$('[data-ptopic]').forEach(b=>b.onclick=()=>{P.topic=b.dataset.ptopic;newProblem();render()});
 const ck=(m,s)=>'<div class="checks"><div class="ck '+s+'"><i>'+(s==='ok'?'✓':'!')+'</i><span>'+m+'</span></div></div>';
 const check=()=>{const q=P.q,r=judge(q,$('#prAns').value);
  if(r.st==='empty'||r.st==='nan'){$('#prMsg').innerHTML=ck('Type a number first.','warn');return}
  if(r.st==='pct'){$('#prMsg').innerHTML=ck('Right value, but give it as a proportion between 0 and 1, not a percent.','warn');return}
  if(r.st==='range'){$('#prMsg').innerHTML=ck('A probability is between 0 and 1. Check your answer.','warn');return}
  P.tries++;
  if(r.st==='ok'){P.done++;if(P.tries===1){P.right++;P.streak++}else P.streak=0;P.state='done';P.msg=ck(P.tries===1?'Correct.':'Correct on try '+P.tries+'.','ok');render();return}
  P.streak=0;P.msg=ck(r.st==='named'?esc(r.msg):(['binom','geom'].includes(P.q.topic)?'Not quite. Write the event with ≤ or ≥ first, then decide between pdf, cdf and 1 − cdf.':'Not quite. Sketch the curve, shade the area the question asks for, and try again.'),'bad');render();setTimeout(()=>{const i=$('#prAns');if(i)i.focus()},0)};
 const b=$('#prCheck');if(b)b.onclick=check;const inp=$('#prAns');if(inp)inp.onkeydown=e=>{if(e.key==='Enter')check()};
 const sh=$('#prShow');if(sh)sh.onclick=()=>{P.done++;P.state='shown';P.msg=null;render()};
 const nx=$('#prNext');if(nx)nx.onclick=()=>{newProblem();render();setTimeout(()=>{const i=$('#prAns');if(i)i.focus()},0)};
 const cl=$('#prCalc');if(cl)cl.onclick=()=>{S.dist={...DS0,...P.q.cfg};S.dsTab='calc';render()}}
function dsTabs(){const t=S.dsTab||'calc';return'<div class="pl-seg" role="tablist" aria-label="Mode" style="margin-top:14px">'+[['calc','Calculator'],['prac','Practice']].map(x=>'<button role="tab" data-dstab="'+x[0]+'" aria-selected="'+(t===x[0])+'" aria-pressed="'+(t===x[0])+'">'+x[1]+'</button>').join('')+'</div>'}

/* ---- class mode: probability questions, seeded so each student gets their own numbers ---- */
function misKey(m){const R=[[/Normal curve/,'normal'],[/Do not double/,'nodouble'],[/Double the tail/,'double'],[/degrees of freedom/,'df'],[/variance/,'variance'],[/z-score/,'z'],[/height of the curve/,'height'],[/only P\(|outside the interval/,'part'],[/opposite event/,'complement'],[/does not include|includes/,'boundary'],[/pdf|cdf/,'pdfcdf'],[/1 − p, as p/,'failp'],[/failures first|all fail/,'geomexp'],[/other side|area to the left|tail/,'tail']];const f=R.find(r=>r[0].test(m));return f?f[1]:'other'}
const PMIS={tail:'used the wrong tail',variance:'used the variance instead of the standard deviation',z:'gave a z-score instead of the answer',height:'used normalpdf instead of normalcdf',part:'found only part of the area',boundary:'got the boundary wrong (< versus ≤)',pdfcdf:'mixed up pdf and cdf',complement:'mixed up an event and its complement',failp:'used 1 − p as p',geomexp:'used the wrong power in the geometric formula',double:'did not double a two-sided P-value',nodouble:'doubled a one-sided P-value',df:'used the wrong degrees of freedom',normal:'used the Normal curve instead of t'};
function genSeeded(topic,seed){const save=PRAND;PRAND=rng(seed);try{const t=topic==='all'?pk(['norm','norm','binom','binom','geom','pval']):topic;const q=({norm:genNorm,binom:genBinom,geom:genGeom,pval:genPval})[t]();q.topic=t;return q}finally{PRAND=save}}
function stuProb(st,q){return genSeeded(q.spec.topic,hashStr((st.seed||0)+':'+q.id))}
function pracCheck(st,q,raw){const P=stuProb(st,q),r=judge(P,raw);
 if(r.st==='ok')return{ok:true,msg:'Correct.'};if(r.st==='empty'||r.st==='nan')return{ok:false,msg:'Type a number.'};
 if(r.st==='pct')return{ok:false,msg:'Right value, but give it as a proportion between 0 and 1.'};if(r.st==='range')return{ok:false,msg:'A probability is between 0 and 1.'};
 if(r.st==='named')return{ok:false,msg:r.msg,mis:r.key};return{ok:false,msg:['binom','geom'].includes(P.topic)?'Not quite. Write the event with ≤ or ≥ first, then decide between pdf, cdf and 1 − cdf.':'Not quite. Sketch the curve, shade the area the question asks for, and try again.',mis:'other'}}
function addProbModal(){let topic='all';modal('<h3>Add probability questions</h3><p class="note" style="margin:6px 0 10px">Each student gets their own numbers, and Statsmith names the mistake when an answer is wrong. The class view shows the most common mistake.</p><div class="pl-seg" role="group" aria-label="Topic">'+PTOPICS.map(t=>'<button data-pt="'+t[0]+'" aria-pressed="'+(t[0]==='all')+'">'+t[1]+'</button>').join('')+'</div><label class="f" for="pcnt" style="margin-top:12px">How many questions</label><input id="pcnt" type="number" min="1" max="10" value="3"><div class="row" style="margin-top:14px"><button class="btn sm acc" id="padd">Add to assignment</button></div>',(m,close)=>{
  $$('[data-pt]',m).forEach(b=>b.onclick=()=>{topic=b.dataset.pt;$$('[data-pt]',m).forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
  $('#padd',m).onclick=()=>{const cnt=Math.max(1,Math.min(10,Math.round(+$('#pcnt',m).value||3)));if(!S.draft)S.draft=newDraft(S.D);const nm=PTOPICS.find(t=>t[0]===topic)[1];
   for(let i=0;i<cnt;i++)S.draft.qs.push({id:'q'+Math.random().toString(36).slice(2,7),prompt:'Probability: '+nm.toLowerCase(),spec:{kind:'prob',topic},goal:null,o:{},parts:['prob']});
   saveDraft();close();render();toast(cnt+' probability '+(cnt===1?'question':'questions')+' added')}})}
