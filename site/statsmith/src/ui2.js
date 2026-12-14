
/* ================= Analyses: spec -> result ================= */
const f2=(x,d=2)=>x==null||!isFinite(x)?'–':(Math.abs(x)>=1e5?x.toExponential(2):x.toFixed(d));
const noLead=s=>s.replace(/^(-?)0\./,'$1.');
const fp=p=>p<.001?'< .001':'= '+noLead(p.toFixed(3));
const fpT=p=>p<.001?'< .001':noLead(p.toFixed(3));
const fr=x=>noLead(f2(x));
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const KIND={describe:'Describe one variable',freq:'Frequencies',one:'One-sample t-test',ind:"Welch's t-test",indS:"Student's t-test",paired:'Paired t-test',anova:'One-way ANOVA',mw:'Mann-Whitney U test',wil:'Wilcoxon signed-rank test',kw:'Kruskal-Wallis test',pearson:'Pearson correlation',spearman:'Spearman correlation',chisq:'Chi-square test of independence',fisher:"Fisher's exact test",gof:'Chi-square goodness of fit',prop1:'One-proportion z-test',prop2:'Two-proportion z-test',ols:'Linear regression',logit:'Logistic regression'};
const sig=(p,a)=>p<a;
const sizeWord={d:x=>{x=Math.abs(x);return x<.2?'negligible':x<.5?'small':x<.8?'medium':'large'},r:x=>{x=Math.abs(x);return x<.1?'negligible':x<.3?'small':x<.5?'medium':'large'},eta:x=>x<.01?'negligible':x<.06?'small':x<.14?'medium':'large',V:(x,df)=>{const s=[.1,.3,.5].map(v=>v/Math.sqrt(Math.max(1,df)));return x<s[0]?'negligible':x<s[1]?'small':x<s[2]?'medium':'large'}};
function pairsNum(D,a,b){const A=colVals(D,a),B=colVals(D,b),x=[],y=[];for(let i=0;i<A.length;i++)if(isNum(A[i])&&isNum(B[i])){x.push(+A[i]);y.push(+B[i])}return[x,y]}
function groupsOf(D,y,g){const Y=colVals(D,y),G=colVals(D,g),m=new Map();for(let i=0;i<Y.length;i++){if(!isNum(Y[i])||G[i]===''||G[i]==null)continue;if(!m.has(G[i]))m.set(G[i],[]);m.get(G[i]).push(+Y[i])}const names=[...m.keys()].sort(ST.natural);return{names,vals:names.map(n=>m.get(n))}}
function catPairs(D,a,b){const A=colVals(D,a),B=colVals(D,b),x=[],y=[];for(let i=0;i<A.length;i++)if(A[i]!==''&&B[i]!==''&&A[i]!=null&&B[i]!=null){x.push(A[i]);y.push(B[i])}return[x,y]}
const normOK=v=>v.length<3?{ok:true,p:null}:(()=>{const s=ST.shapiro(v.slice(0,5000));return{ok:s.p>=.05||v.length>=30,p:s.p,W:s.W,big:v.length>=30}})();
function outliers(v){const q1=ST.quantile(v,.25),q3=ST.quantile(v,.75),i=q3-q1;return v.filter(x=>x<q1-3*i||x>q3+3*i).length}

/* choose the test for a goal + variables */
function recommend(D,goal,o){
 if(goal==='describe'){const t=D.cols.find(c=>c.name===o.y).type;if(t==='cat'){const p0=+o.p0;if(o.p0!==''&&o.p0!=null&&p0>0&&p0<1&&o.lev)return{kind:'prop1',y:o.y,lev:o.lev,p0,why:['⟨b⟩'+(o.y)+'⟨/b⟩ is a category and you gave a share to test against ('+p0+'), so this is a one-proportion z-test, the AP Statistics 1-PropZTest.'],alt:{kind:'freq',y:o.y}};
   const lv=o.expLv||[];const ex=(o.exp||[]).slice(0,lv.length);if(lv.length>1&&ex.length===lv.length&&ex.every(v=>v!==''&&v!=null&&+v>=0)&&ex.reduce((a,b)=>a+ +b,0)>0&&ex.every(v=>+v>0)){const sm=ex.reduce((a,b)=>a+ +b,0);
    return{kind:'gof',y:o.y,exp:ex.map(v=>+v/sm),why:['⟨b⟩'+(o.y)+'⟨/b⟩ is a category and you gave an expected share for each one, so this is a chi-square goodness-of-fit test.'],alt:{kind:'freq',y:o.y}}}
   return{kind:'freq',y:o.y,why:['⟨b⟩'+(o.y)+'⟨/b⟩ is a category, so the summary is counts and percentages, with a test of whether the categories are equally common.','To test one share against a value, type it in "Test the share against". To test your own expected shares, open "Test against expected shares".']}}
  return o.mu!==''&&o.mu!=null&&isFinite(o.mu)?{kind:'one',y:o.y,mu:+o.mu,why:['You gave a value to compare against ('+o.mu+'), so this is a one-sample t-test.']}:{kind:'describe',y:o.y,why:['A full summary with a normality check.']}}
 if(goal==='compare'){if(o.paired){const[a,b]=pairsNum(D,o.a,o.b);const d=a.map((x,i)=>x-b[i]);const n=normOK(d);
   return n.ok?{kind:'paired',a:o.a,b:o.b,why:['The same people were measured twice, so the scores are paired.','The differences look close enough to normal'+(n.big?' (and with 30+ pairs the test is robust anyway)':'')+'.'],alt:{kind:'wil',a:o.a,b:o.b}}
     :{kind:'wil',a:o.a,b:o.b,why:['The same people were measured twice, so the scores are paired.','The differences are not normal (Shapiro-Wilk p '+fp(n.p)+') with fewer than 30 pairs, so a rank test is safer.'],alt:{kind:'paired',a:o.a,b:o.b}}}
  const G=groupsOf(D,o.y,o.g);const k=G.names.length;const ns=G.vals.map(normOK);const allok=ns.every(x=>x.ok);const small=G.vals.some(v=>v.length<30);
  if(k<2)return{error:'"'+o.g+'" has only one group with data.'};
  if(k>12)return{error:'"'+o.g+'" has '+k+' groups. Pick a grouping variable with fewer levels.'};
  if(k===2)return allok?{kind:'ind',y:o.y,g:o.g,why:['⟨b⟩'+(o.g)+'⟨/b⟩ splits the data into two independent groups.',"Welch's t-test is the default because it does not assume equal spreads, and it loses almost nothing when they are equal."],alt:{kind:'mw',y:o.y,g:o.g}}
   :{kind:'mw',y:o.y,g:o.g,why:['⟨b⟩'+(o.g)+'⟨/b⟩ splits the data into two independent groups.','At least one group is not normal and has fewer than 30 values, so the Mann-Whitney rank test is safer.'],alt:{kind:'ind',y:o.y,g:o.g}};
  return allok?{kind:'anova',y:o.y,g:o.g,why:['⟨b⟩'+(o.g)+'⟨/b⟩ has '+k+' groups, so comparing them pair by pair would inflate false alarms. ANOVA tests them all at once, then Tukey shows which pairs differ.'],alt:{kind:'kw',y:o.y,g:o.g}}
   :{kind:'kw',y:o.y,g:o.g,why:['⟨b⟩'+(o.g)+'⟨/b⟩ has '+k+' groups.','At least one small group is not normal, so the Kruskal-Wallis rank test is safer than ANOVA.'],alt:{kind:'anova',y:o.y,g:o.g}}}
 if(goal==='relate'){const[x,y]=pairsNum(D,o.x,o.y);if(x.length<4)return{error:'Need at least 4 rows with both values.'};const nx=normOK(x),ny=normOK(y),out=outliers(x)+outliers(y);
  return nx.ok&&ny.ok&&!out?{kind:'pearson',x:o.x,y:o.y,why:['Both variables are numbers, so the question is how closely they move together.','No extreme outliers and no strong non-normality, so Pearson\'s r fits.'],alt:{kind:'spearman',x:o.x,y:o.y}}
   :{kind:'spearman',x:o.x,y:o.y,why:['Both variables are numbers.',out?'There are extreme outliers, which can drag Pearson\'s r, so the rank-based Spearman correlation is safer.':'At least one variable is clearly not normal in a small sample, so Spearman is safer.'],alt:{kind:'pearson',x:o.x,y:o.y}}}
 if(goal==='assoc'){const[a,b]=catPairs(D,o.a,o.b);const t=ST.chisqIndep(a,b);if(t.R.length<2||t.C.length<2)return{error:'Each variable needs at least two categories.'};
  if(t.R.length*t.C.length>80)return{error:'Too many categories for a readable table. Pick variables with fewer levels.'};
  const low=t.lowCells/t.cells;return t.R.length===2&&t.C.length===2&&t.lowCells>0?{kind:'fisher',a:o.a,b:o.b,why:['Both variables are categories.','It is a 2 × 2 table with an expected count below 5, so Fisher\'s exact test replaces chi-square.'],alt:{kind:'chisq',a:o.a,b:o.b}}
   :{kind:'chisq',a:o.a,b:o.b,...(t.R.length===2&&t.C.length===2?{alt:{kind:'prop2',a:o.a,b:o.b}}:{}),why:['Both variables are categories, so the question is whether they are linked.',low>.2?'Note: '+Math.round(low*100)+'% of cells expect fewer than 5, so treat the p-value with care or merge categories.':'Every cell has enough expected counts.']}}
 if(goal==='predict'){const yt=D.cols.find(c=>c.name===o.y).type;const lv=new Set(colVals(D,o.y).filter(v=>v!=='')).size;if(!o.xs||!o.xs.length)return{error:'Pick at least one predictor.'};
  if(yt==='cat'){if(lv!==2)return{error:'"'+o.y+'" has '+lv+' categories. Logistic regression here needs exactly two.'};return{kind:'logit',y:o.y,xs:o.xs,why:['⟨b⟩'+(o.y)+'⟨/b⟩ has two outcomes, so logistic regression models the odds of one of them.']}}
  return{kind:'ols',y:o.y,xs:o.xs,why:['⟨b⟩'+(o.y)+'⟨/b⟩ is a number, so linear regression estimates how much it changes with each predictor, holding the others fixed.']}}
 return{error:'Pick a goal.'}}

/* run a spec; returns everything the card, the report and class mode need */
function run(D,spec,alpha){alpha=alpha||.05;const k=spec.kind;const R={spec,kind:k,title:KIND[k],tables:[],charts:[],checks:[],stats:{},plain:[],apa:''};
 const yes=p=>sig(p,alpha);
 if(k==='describe'){const v=ST.num(colVals(D,spec.y));const d=ST.describe(v);const sw=v.length>=3?ST.shapiro(v.slice(0,5000)):null;R.stats={mean:d.mean,sd:d.sd,median:d.median,n:d.n};
  R.tables.push({cap:'Descriptive statistics for '+spec.y,head:['Statistic','Value'],rows:[['N',d.n],['Missing',d.missing],['Mean',f2(d.mean)],['SD',f2(d.sd)],['SE',f2(d.se)],['95% CI of mean',f2(d.ciLo)+' to '+f2(d.ciHi)],['Median',f2(d.median)],['Q1, Q3',f2(d.q1)+', '+f2(d.q3)],['Min, Max',f2(d.min)+', '+f2(d.max)],['Skewness',f2(d.skew)],['Kurtosis (excess)',f2(d.kurt)]]});
  R.apa=spec.y+' had a mean of '+f2(d.mean)+' (SD = '+f2(d.sd)+', N = '+d.n+').';
  R.plain.push('The typical value of '+spec.y+' is about '+f2(d.median)+' (the median), and half of the values fall between '+f2(d.q1)+' and '+f2(d.q3)+'.');
  if(Math.abs(d.skew)>1)R.plain.push('The values are clearly '+(d.skew>0?'right':'left')+'-skewed, so the median describes the middle better than the mean.');
  if(sw)R.checks.push({s:sw.p>=.05?'ok':'warn',t:'Shapiro-Wilk W = '+f2(sw.W,3)+', p '+fp(sw.p)+(sw.p>=.05?': no evidence against normality.':': the values are not normal'+(v.length>=30?', which matters little for means with 30+ values.':'.'))});
  R.charts.push(CH.hist(v,spec.y),CH.qq(v,spec.y));return R}
 if(k==='freq'||k==='gof'){const v=colVals(D,spec.y).filter(x=>x!==''&&x!=null);const ex=k==='gof'&&spec.exp?spec.exp:null;const g=ST.chisqGOF(v,ex);R.kind=ex?'gof':'freq';R.title=ex?KIND.gof:KIND.freq;const tot=v.length;
  R.tables.push(ex?{cap:'Observed and expected counts of '+spec.y,head:['Category','Observed','Expected share','Expected count','Contribution to χ²'],rows:g.cats.map((c,i)=>[c,g.O[i],(ex[i]*100).toFixed(1)+'%',f2(g.E[i],1),f2((g.O[i]-g.E[i])**2/g.E[i])]).concat([['Total',tot,'100%',f2(tot,1),f2(g.x2)]])}:{cap:'Frequencies of '+spec.y,head:['Category','Count','Percent'],rows:g.cats.map((c,i)=>[c,g.O[i],(g.O[i]/tot*100).toFixed(1)+'%']).concat([['Total',tot,'100%']])});
  R.stats={x2:g.x2,p:g.p,df:g.df,n:g.n};
  R.apa='A chi-square goodness-of-fit test '+(yes(g.p)?'showed':'did not show')+' that the categories of '+spec.y+' differ from '+(ex?'the expected shares':'equal shares')+', χ²('+g.df+', N = '+g.n+') = '+f2(g.x2)+', p '+fp(g.p)+'.';
  const top=g.cats[g.O.indexOf(Math.max(...g.O))];R.plain.push('The most common category is '+top+' ('+(Math.max(...g.O)/tot*100).toFixed(0)+'% of '+tot+').');
  if(ex){let bi=0;g.O.forEach((o,i)=>{if((o-g.E[i])**2/g.E[i]>(g.O[bi]-g.E[bi])**2/g.E[bi])bi=i});R.plain.push(yes(g.p)?'The counts do not match the shares you expected. The biggest gap: '+g.cats[bi]+' has '+g.O[bi]+' against '+f2(g.E[bi],1)+' expected.':'The counts are close enough to the expected shares that the gaps could be chance.')}
  else R.plain.push(yes(g.p)?'The categories are not equally common.':'The counts are close enough to equal that the difference could be chance.');
  R.checks.push({s:Math.min(...g.E)>=5?'ok':'warn',t:(ex?'Smallest expected count is '+f2(Math.min(...g.E),1):'Expected count per category is '+f2(g.E[0],1))+(Math.min(...g.E)>=5?', at least 5.':', below 5, so the test is rough.')});
  R.charts.push(CH.bars(g.cats,g.O,spec.y));return R}
 if(k==='prop1'){const v=colVals(D,spec.y).filter(x=>x!==''&&x!=null);const x=v.filter(z=>z===spec.lev).length,n=v.length;const t=ST.propZ1(x,n,spec.p0);
  R.stats={z:t.z,p:t.p,ph:t.ph,h:t.h};
  R.tables.push({cap:'One-proportion z-test: share of "'+spec.lev+'" in '+spec.y,head:['Count','N','p̂','p₀','z','p','95% CI (Wald)','95% CI (Wilson)'],rows:[[x,n,fr(t.ph),fr(spec.p0),f2(t.z),fpT(t.p),fr(t.ciLo)+', '+fr(t.ciHi),fr(t.wLo)+', '+fr(t.wHi)]]});
  R.apa='A one-proportion z-test '+(yes(t.p)?'showed':'did not show')+' that the share of '+spec.y+' = '+spec.lev+' (p̂ = '+fr(t.ph)+', n = '+n+') differs from '+fr(spec.p0)+', z = '+f2(t.z)+', p '+fp(t.p)+', 95% CI ['+fr(t.ciLo)+', '+fr(t.ciHi)+'].';
  R.plain.push(Math.round(t.ph*100)+'% are "'+spec.lev+'" ('+x+' of '+n+'), against the '+Math.round(spec.p0*100)+'% you tested. '+(yes(t.p)?'That gap is bigger than chance would explain.':'Chance could explain a gap this size.'));
  R.plain.push('The 95% confidence interval runs from '+Math.round(t.ciLo*100)+'% to '+Math.round(t.ciHi*100)+'%.');
  R.checks.push({s:t.large?'ok':'warn',t:'Large counts: n × p₀ = '+f2(n*spec.p0,1)+' and n × (1 − p₀) = '+f2(n*(1-spec.p0),1)+(t.large?', both at least 10.':'. One is below 10, so the normal approximation is rough.')});
  R.checks.push({s:'info',t:'Random sample, and under 10% of the population if sampled without replacement: check these from how the data were collected.'});
  R.charts.push(CH.bars([spec.lev,'Other'],[x,n-x],spec.y));return R}
 if(k==='prop2'){const[a,b]=catPairs(D,spec.a,spec.b);const T=ST.chisqIndep(a,b);if(T.R.length!==2||T.C.length!==2){R.apa='This test needs two groups and two outcomes.';return R}
  const lev=T.C[0];const x1=T.O[0][0],n1=T.rs[0],x2=T.O[1][0],n2=T.rs[1];const t=ST.propZ2(x1,n1,x2,n2);
  R.stats={z:t.z,p:t.p,diff:t.diff,h:t.h};
  R.tables.push({cap:'Share of '+spec.b+' = "'+lev+'" in each group of '+spec.a,head:['Group','Count','N','Share'],rows:[[T.R[0],x1,n1,fr(t.p1)],[T.R[1],x2,n2,fr(t.p2)]]});
  R.tables.push({cap:'Two-proportion z-test (pooled)',head:['Difference','z','p','95% CI of difference','Pooled p̂'],rows:[[fr(t.diff),f2(t.z),fpT(t.p),fr(t.ciLo)+', '+fr(t.ciHi),fr(t.pp)]]});
  R.apa='A two-proportion z-test '+(yes(t.p)?'showed':'did not show')+' a difference in the share of '+spec.b+' = '+lev+' between '+spec.a+' = '+T.R[0]+' ('+fr(t.p1)+', n = '+n1+') and '+T.R[1]+' ('+fr(t.p2)+', n = '+n2+'), z = '+f2(t.z)+', p '+fp(t.p)+', 95% CI of the difference ['+fr(t.ciLo)+', '+fr(t.ciHi)+'].';
  R.plain.push(Math.round(t.p1*100)+'% of '+T.R[0]+' and '+Math.round(t.p2*100)+'% of '+T.R[1]+' are "'+lev+'", a gap of '+Math.round(Math.abs(t.diff)*100)+' points. '+(yes(t.p)?'That is more than chance would explain.':'Chance could explain a gap this size.'));
  R.plain.push('This gives the same p-value as the chi-square test on the same table, because z² = χ² ('+f2(t.z*t.z)+').');
  R.checks.push({s:t.large?'ok':'warn',t:t.large?'Large counts: every success and failure count is at least 10.':'Some success or failure counts are below 10, so the normal approximation is rough. Fisher\'s exact test is safer.'});
  R.checks.push({s:'info',t:'The two groups should be independent random samples or randomly assigned groups.'});
  R.charts.push(CH.bars([String(T.R[0]),String(T.R[1])],[+(t.p1*100).toFixed(1),+(t.p2*100).toFixed(1)],'% "'+lev+'"'));return R}
 if(k==='one'){const v=ST.num(colVals(D,spec.y));const t=ST.ttestOne(v,spec.mu);R.stats={t:t.t,df:t.df,p:t.p,d:t.d,mean:t.mean};
  R.tables.push({cap:'One-sample t-test, '+spec.y+' against '+spec.mu,head:['N','M','SD','t','df','p','Mean diff.','95% CI','d'],rows:[[t.n,f2(t.mean),f2(t.sd),f2(t.t),t.df,fpT(t.p),f2(t.diff),f2(t.ciLo)+', '+f2(t.ciHi),f2(t.d)]]});
  R.apa='The mean of '+spec.y+' (M = '+f2(t.mean)+', SD = '+f2(t.sd)+') was '+(yes(t.p)?'significantly '+(t.diff>0?'higher':'lower')+' than':'not significantly different from')+' '+spec.mu+', t('+t.df+') = '+f2(t.t)+', p '+fp(t.p)+', d = '+f2(t.d)+'.';
  R.plain.push(yes(t.p)?'The average is '+f2(Math.abs(t.diff))+' '+(t.diff>0?'above':'below')+' '+spec.mu+', more than chance would explain. The effect is '+sizeWord.d(t.d)+'.':'The average is '+f2(Math.abs(t.diff))+' away from '+spec.mu+', which chance could easily explain.');
  const n=normOK(v);R.checks.push({s:n.ok?'ok':'warn',t:n.p==null?'Too few values to check normality.':'Normality: Shapiro-Wilk p '+fp(n.p)+(n.ok?(n.big&&n.p<.05?', not normal, but with 30+ values the t-test still works.':', fine.'):', not normal with a small sample. Consider the Wilcoxon test.')});
  R.charts.push(CH.hist(v,spec.y,spec.mu));return R}
 if(k==='ind'||k==='indS'||k==='mw'){const G=groupsOf(D,spec.y,spec.g);if(G.names.length!==2)return{error:'Two groups are needed; "'+spec.g+'" has '+G.names.length+'.'};
  const[a,b]=G.vals,[na,nb]=G.names;const da=ST.describe(a),db=ST.describe(b);const lev=ST.levene([a,b]);
  R.tables.push({cap:'Group summary',head:['Group','N','Mean','SD','Median'],rows:[[na,da.n,f2(da.mean),f2(da.sd),f2(da.median)],[nb,db.n,f2(db.mean),f2(db.sd),f2(db.median)]]});
  if(k==='mw'){const m=ST.mannWhitney(a,b);R.stats={U:m.U,p:m.p,z:m.z,r:m.rbc};
   R.tables.push({cap:'Mann-Whitney U test',head:['U','z','p','Exact','Rank-biserial r'],rows:[[f2(m.U,1),f2(m.z),fpT(m.p),m.exact?'Yes':'No',f2(m.rbc)]]});
   R.apa='A Mann-Whitney U test '+(yes(m.p)?'showed':'did not show')+' a difference in '+spec.y+' between '+na+' (Mdn = '+f2(m.md1)+') and '+nb+' (Mdn = '+f2(m.md2)+'), U = '+f2(m.U,1)+', '+(m.exact?'':'z = '+f2(m.z)+', ')+'p '+fp(m.p)+', r = '+f2(m.rbc)+'.';
   R.plain.push(yes(m.p)?'Values of '+spec.y+' tend to be higher in '+(m.md1>m.md2?na:nb)+'. The effect is '+sizeWord.r(m.rbc)+'.':'Neither group tends to have higher '+spec.y+' beyond what chance would produce.');
  }else{const eq=k==='indS';const t=ST.ttestInd(a,b,eq);R.stats={t:t.t,df:t.df,p:t.p,d:t.d,diff:t.diff};const df=eq?String(t.df):f2(t.df);
   R.tables.push({cap:(eq?"Student's":"Welch's")+' t-test',head:['t','df','p','Mean diff.','95% CI','Cohen\'s d','95% CI of d'],rows:[[f2(t.t),df,fpT(t.p),f2(t.diff),f2(t.ciLo)+', '+f2(t.ciHi),f2(t.d),f2(t.dCI[0])+', '+f2(t.dCI[1])]]});
   R.apa=(eq?"A Student's":"A Welch's")+' t-test '+(yes(t.p)?'showed':'did not show')+' a difference in '+spec.y+' between '+na+' (M = '+f2(da.mean)+', SD = '+f2(da.sd)+') and '+nb+' (M = '+f2(db.mean)+', SD = '+f2(db.sd)+'), t('+df+') = '+f2(t.t)+', p '+fp(t.p)+', d = '+f2(t.d)+', 95% CI ['+f2(t.dCI[0])+', '+f2(t.dCI[1])+'].';
   R.plain.push(yes(t.p)?na+' averages '+f2(Math.abs(t.diff))+' '+(t.diff>0?'higher':'lower')+' than '+nb+' on '+spec.y+'. That gap is too big to be chance, and its size is '+sizeWord.d(t.d)+'.':'The groups differ by '+f2(Math.abs(t.diff))+' on average, which chance could easily produce.');
   R.plain.push('The true difference is likely between '+f2(t.ciLo)+' and '+f2(t.ciHi)+' (95% confidence interval).');
   R.checks.push({s:lev.p>=.05?'ok':'warn',t:'Equal spreads: Levene p '+fp(lev.p)+(lev.p>=.05?'.':'. The spreads differ'+(eq?", so Welch's t-test is the better choice.":", which Welch's t-test already handles."))})}
  [[na,a],[nb,b]].forEach(([nm,v])=>{const n=normOK(v);R.checks.push({s:n.ok?'ok':'warn',t:'Normality in '+nm+': '+(n.p==null?'too few values to check.':'Shapiro-Wilk p '+fp(n.p)+(n.ok?(n.big&&n.p<.05?' (not normal, but n ≥ 30).':'.'):', not normal with n < 30.'))})});
  R.charts.push(CH.groups(G.names,G.vals,spec.y,spec.g));return R}
 if(k==='anova'||k==='kw'){const G=groupsOf(D,spec.y,spec.g);if(G.names.length<2)return{error:'Need at least two groups.'};
  R.tables.push({cap:'Group summary',head:['Group','N','Mean','SD','Median'],rows:G.vals.map((v,i)=>{const d=ST.describe(v);return[G.names[i],d.n,f2(d.mean),f2(d.sd),f2(d.median)]})});
  if(k==='kw'){const h=ST.kruskal(G.vals,G.names);R.stats={H:h.H,df:h.df,p:h.p,eps2:h.eps2};
   R.tables.push({cap:'Kruskal-Wallis test',head:['H','df','p','ε²'],rows:[[f2(h.H),h.df,fpT(h.p),f2(h.eps2,3)]]});
   R.tables.push({cap:'Mean ranks',head:['Group','N','Median','Mean rank'],rows:h.meanRanks.map(m=>[m.name,m.n,f2(m.median),f2(m.rank)])});
   R.apa='A Kruskal-Wallis test '+(yes(h.p)?'showed':'did not show')+' a difference in '+spec.y+' across '+spec.g+', H('+h.df+') = '+f2(h.H)+', p '+fp(h.p)+', ε² = '+fr(h.eps2)+'.';
   R.plain.push(yes(h.p)?'At least one '+spec.g+' group tends to have different '+spec.y+'. Compare the medians in the table to see which.':'The groups do not differ beyond what chance would produce.');
  }else{const A=ST.anova1(G.vals,G.names);const useW=A.levene.p<.05;R.stats={F:A.F,df1:A.dfB,df2:A.dfW,p:A.p,eta2:A.eta2,welchF:A.welch.F,welchP:A.welch.p};
   R.tables.push({cap:'One-way ANOVA',head:['Source','SS','df','MS','F','p','η²'],rows:[[spec.g,f2(A.ssb),A.dfB,f2(A.msb),f2(A.F),fpT(A.p),fr(A.eta2)],['Residual',f2(A.ssw),A.dfW,f2(A.msw),'','',''],['Total',f2(A.sst),A.N-1,'','','','']]});
   R.tables.push({cap:'Welch ANOVA (does not assume equal spreads)',head:['F','df1','df2','p'],rows:[[f2(A.welch.F),A.welch.df1,f2(A.welch.df2),fpT(A.welch.p)]]});
   R.tables.push({cap:'Tukey HSD comparisons',head:['Pair','Mean diff.','95% CI','p adj.'],rows:A.tukey.map(t=>[t.a+' − '+t.b,f2(t.diff),f2(t.lo)+', '+f2(t.hi),fpT(t.p)])});
   const pp=useW?A.welch.p:A.p;
   R.apa=(useW?'A Welch ANOVA':'A one-way ANOVA')+' '+(yes(pp)?'showed':'did not show')+' an effect of '+spec.g+' on '+spec.y+', '+(useW?'F('+A.welch.df1+', '+f2(A.welch.df2)+') = '+f2(A.welch.F):'F('+A.dfB+', '+A.dfW+') = '+f2(A.F))+', p '+fp(pp)+', η² = '+fr(A.eta2)+'.';
   const sp=A.tukey.filter(t=>t.p<alpha);if(yes(pp))R.apa+=' Tukey comparisons '+(sp.length?'showed differences between '+sp.map(t=>t.a+' and '+t.b).join('; ')+'.':'found no single pair that differed.');
   R.plain.push(yes(pp)?spec.g+' explains about '+Math.round(A.eta2*100)+'% of the variation in '+spec.y+' ('+sizeWord.eta(A.eta2)+' effect).'+(sp.length?' The clear differences are: '+sp.map(t=>t.a+' vs '+t.b).join(', ')+'.':''):'The group means differ by no more than chance would produce.');
   R.checks.push({s:useW?'warn':'ok',t:'Equal spreads: Levene p '+fp(A.levene.p)+(useW?". The spreads differ, so the Welch ANOVA is the one reported.":'.')})}
  G.vals.forEach((v,i)=>{const n=normOK(v);R.checks.push({s:n.ok?'ok':'warn',t:'Normality in '+G.names[i]+': '+(n.p==null?'too few values.':'Shapiro-Wilk p '+fp(n.p)+(n.ok?'.':', not normal with n < 30.'))})});
  R.charts.push(CH.groups(G.names,G.vals,spec.y,spec.g));return R}
 if(k==='paired'||k==='wil'){const[a,b]=pairsNum(D,spec.a,spec.b);if(a.length<3)return{error:'Need at least 3 complete pairs.'};const da=ST.describe(a),db=ST.describe(b);
  R.tables.push({cap:'Summary',head:['Measure','N','Mean','SD','Median'],rows:[[spec.a,da.n,f2(da.mean),f2(da.sd),f2(da.median)],[spec.b,db.n,f2(db.mean),f2(db.sd),f2(db.median)]]});
  if(k==='wil'){const w=ST.wilcoxonSigned(a,b);R.stats={V:w.V,p:w.p,r:w.rbc};
   R.tables.push({cap:'Wilcoxon signed-rank test',head:['V','N (non-zero)','z','p','Rank-biserial r'],rows:[[f2(w.V,1),w.n,w.exact?'–':f2(w.z),fpT(w.p),f2(w.rbc)]]});
   R.apa='A Wilcoxon signed-rank test '+(yes(w.p)?'showed':'did not show')+' a difference between '+spec.a+' (Mdn = '+f2(da.median)+') and '+spec.b+' (Mdn = '+f2(db.median)+'), V = '+f2(w.V,1)+', p '+fp(w.p)+', r = '+f2(w.rbc)+'.';
   R.plain.push(yes(w.p)?'Scores tend to be '+(da.median>db.median?'higher':'lower')+' for '+spec.a+' than '+spec.b+' in the same people.':'There is no consistent change from '+spec.a+' to '+spec.b+'.');
  }else{const t=ST.ttestPaired(a,b);R.stats={t:t.t,df:t.df,p:t.p,d:t.dz,diff:t.diff};
   R.tables.push({cap:'Paired t-test ('+spec.a+' − '+spec.b+')',head:['Mean diff.','SD diff.','t','df','p','95% CI','d⟨sub⟩z⟨/sub⟩'],rows:[[f2(t.diff),f2(t.sd),f2(t.t),t.df,fpT(t.p),f2(t.ciLo)+', '+f2(t.ciHi),f2(t.dz)]]});
   R.apa='A paired t-test '+(yes(t.p)?'showed':'did not show')+' a difference between '+spec.a+' (M = '+f2(da.mean)+', SD = '+f2(da.sd)+') and '+spec.b+' (M = '+f2(db.mean)+', SD = '+f2(db.sd)+'), t('+t.df+') = '+f2(t.t)+', p '+fp(t.p)+', d⟨sub⟩z⟨/sub⟩ = '+f2(t.dz)+'.';
   R.plain.push(yes(t.p)?'On average '+spec.a+' is '+f2(Math.abs(t.diff))+' '+(t.diff>0?'higher':'lower')+' than '+spec.b+' for the same person, a '+sizeWord.d(t.dz)+' effect.':'The average change of '+f2(Math.abs(t.diff))+' could easily be chance.');
   const n=normOK(t.diffs);R.checks.push({s:n.ok?'ok':'warn',t:'Normality of the differences: '+(n.p==null?'too few pairs.':'Shapiro-Wilk p '+fp(n.p)+(n.ok?'.':', not normal with fewer than 30 pairs. The Wilcoxon test is safer.'))})}
  R.charts.push(CH.paired(a,b,spec.a,spec.b));return R}
 if(k==='pearson'||k==='spearman'){const[x,y]=pairsNum(D,spec.x,spec.y);if(x.length<4)return{error:'Need at least 4 complete rows.'};
  if(k==='pearson'){const c=ST.pearson(x,y);R.stats={r:c.r,df:c.df,p:c.p};
   R.tables.push({cap:'Pearson correlation',head:['r','95% CI','df','t','p','N'],rows:[[fr(c.r),fr(c.ciLo)+', '+fr(c.ciHi),c.df,f2(c.t),fpT(c.p),c.n]]});
   R.apa='There was '+(yes(c.p)?'a significant':'no significant')+' '+(yes(c.p)?(c.r>0?'positive':'negative')+' ':'')+'correlation between '+spec.x+' and '+spec.y+', r('+c.df+') = '+fr(c.r)+', 95% CI ['+fr(c.ciLo)+', '+fr(c.ciHi)+'], p '+fp(c.p)+'.';
   R.plain.push(yes(c.p)?'When '+spec.x+' goes up, '+spec.y+' tends to go '+(c.r>0?'up':'down')+'. The link is '+sizeWord.r(c.r)+', and '+spec.x+' accounts for about '+Math.round(c.r*c.r*100)+'% of the variation in '+spec.y+'.':'There is no clear straight-line link between '+spec.x+' and '+spec.y+'.');
   R.plain.push('A correlation does not show that one causes the other.');
   R.charts.push(CH.scatter(c.pts,spec.x,spec.y,[c.slope,c.intercept]));
  }else{const c=ST.spearman(x,y);R.stats={rho:c.rho,df:c.df,p:c.p};
   R.tables.push({cap:'Spearman correlation',head:['ρ','df','p','N'],rows:[[fr(c.rho),c.df,fpT(c.p),c.n]]});
   R.apa='There was '+(yes(c.p)?'a significant':'no significant')+' '+(yes(c.p)?(c.rho>0?'positive':'negative')+' ':'')+'monotonic relationship between '+spec.x+' and '+spec.y+', r⟨sub⟩s⟨/sub⟩('+c.df+') = '+fr(c.rho)+', p '+fp(c.p)+'.';
   R.plain.push(yes(c.p)?'Higher '+spec.x+' tends to go with '+(c.rho>0?'higher':'lower')+' '+spec.y+' (a '+sizeWord.r(c.rho)+' link), even if not in a straight line.':'There is no consistent rise or fall of '+spec.y+' with '+spec.x+'.');
   R.charts.push(CH.scatter(c.pts,spec.x,spec.y))}
  const ox=outliers(x),oy=outliers(y);R.checks.push({s:ox+oy?'warn':'ok',t:ox+oy?(ox+oy)+' extreme outlier'+(ox+oy>1?'s':'')+' found. Look at the scatter plot before trusting r.':'No extreme outliers.'});return R}
 if(k==='chisq'||k==='fisher'){const[a,b]=catPairs(D,spec.a,spec.b);const t=ST.chisqIndep(a,b);
  R.tables.push({cap:'Counts: '+spec.a+' by '+spec.b,head:[spec.a+' \\ '+spec.b].concat(t.C,['Total']),rows:t.R.map((r,i)=>[r].concat(t.O[i].map((o,j)=>o+' ⟨n⟩('+(o/t.rs[i]*100).toFixed(0)+'%)⟨/n⟩'),[t.rs[i]])).concat([['Total'].concat(t.cs,[t.n])])});
  if(k==='fisher'&&t.fisher){R.stats={p:t.fisher.p,or:t.fisher.or};R.tables.push({cap:"Fisher's exact test",head:['Odds ratio','p (two-sided)','N'],rows:[[f2(t.fisher.or),fpT(t.fisher.p),t.n]]});
   R.apa="Fisher's exact test "+(yes(t.fisher.p)?'showed':'did not show')+' an association between '+spec.a+' and '+spec.b+', OR = '+f2(t.fisher.or)+', p '+fp(t.fisher.p)+', N = '+t.n+'.'}
  else{R.stats={x2:t.x2,df:t.df,p:t.p,V:t.V};R.tables.push({cap:'Chi-square test of independence',head:['χ²','df','p','Cramér\'s V','N'],rows:[[f2(t.x2),t.df,fpT(t.p),fr(t.V),t.n]]});
   R.apa='A chi-square test of independence '+(yes(t.p)?'showed':'did not show')+' an association between '+spec.a+' and '+spec.b+', χ²('+t.df+', N = '+t.n+') = '+f2(t.x2)+', p '+fp(t.p)+', V = '+fr(t.V)+'.'}
  const pp=R.stats.p;let big=null;if(yes(pp)){let m=0;t.resid.forEach((row,i)=>row.forEach((z,j)=>{if(Math.abs(z)>Math.abs(m)){m=z;big=[t.R[i],t.C[j],z]}}))}
  R.plain.push(yes(pp)?'The two are linked: the mix of '+spec.b+' is not the same across '+spec.a+'.'+(big?' The biggest gap: '+spec.a+' = '+big[0]+' has '+(big[2]>0?'more':'fewer')+' "'+big[1]+'" than expected.':''):'The mix of '+spec.b+' is about the same in every '+spec.a+' group.');
  R.checks.push({s:t.lowCells?'warn':'ok',t:t.lowCells?t.lowCells+' of '+t.cells+' cells expect fewer than 5 counts.'+(t.R.length===2&&t.C.length===2?" Fisher's exact test avoids this.":' Consider merging small categories.'):'All expected counts are at least 5.'});
  R.charts.push(CH.stacked(t,spec.a,spec.b));return R}
 if(k==='ols'||k==='logit'){const yv=colVals(D,spec.y);const cols=spec.xs.map(n=>({name:n,type:D.cols.find(c=>c.name===n).type,values:colVals(D,n)}));
  const keep=yv.map((v,i)=>(k==='ols'?isNum(v):v!==''&&v!=null)&&cols.every(c=>c.type==='num'?isNum(c.values[i]):c.values[i]!==''&&c.values[i]!=null));
  const Y=yv.filter((_,i)=>keep[i]);const X=cols.map(c=>({name:c.name,type:c.type,values:c.values.filter((_,i)=>keep[i]).map(v=>c.type==='num'?+v:v)}));
  if(Y.length<spec.xs.length+3)return{error:'Too few complete rows for this many predictors.'};
  if(k==='ols'){const m=ST.ols(Y.map(Number),X);if(m.error)return{error:m.error};R.stats={r2:m.r2,F:m.F,p:m.pF};m.coef.forEach(c=>R.stats['b:'+c.name]=c.b);
   R.tables.push({cap:'Model fit',head:['R²','Adj. R²','F','df','p','N'],rows:[[fr(m.r2),fr(m.adj),f2(m.F),m.dfm+', '+m.df,fpT(m.pF),m.n]]});
   R.tables.push({cap:'Coefficients (outcome: '+spec.y+')',head:['Term','b','SE','95% CI','β','t','p'],rows:m.coef.map(c=>[c.name,f2(c.b,3),f2(c.se,3),f2(c.lo,3)+', '+f2(c.hi,3),c.beta==null?'':fr(c.beta),f2(c.t),fpT(c.p)])});
   R.apa='A linear regression with '+spec.xs.join(', ')+' '+(yes(m.pF)?'explained a significant':'did not explain a significant')+' share of the variance in '+spec.y+', R² = '+fr(m.r2)+', F('+m.dfm+', '+m.df+') = '+f2(m.F)+', p '+fp(m.pF)+'.';
   const sp=m.coef.slice(1).filter(c=>c.p<alpha);if(sp.length)R.apa+=' '+sp.map(c=>c.name+' (b = '+f2(c.b)+', p '+fp(c.p)+')').join(' and ')+' '+(sp.length>1?'were':'was')+' a significant predictor'+(sp.length>1?'s':'')+'.';
   R.plain.push('Together the predictors account for '+Math.round(m.r2*100)+'% of the variation in '+spec.y+'.');
   sp.forEach(c=>R.plain.push(c.name.includes(': ')?'Being '+c.name.split(': ')[1]+' (rather than the reference group) goes with '+f2(Math.abs(c.b))+' '+(c.b>0?'more':'less')+' '+spec.y+', holding the rest fixed.':'Each extra unit of '+c.name+' goes with '+f2(Math.abs(c.b))+' '+(c.b>0?'more':'less')+' '+spec.y+', holding the rest fixed.'));
   const vh=m.vif.filter(v=>v!=null&&v>5);R.checks.push({s:vh.length?'warn':'ok',t:vh.length?'Some predictors overlap strongly (VIF above 5), so their separate effects are unstable.':'Predictors do not overlap too much (all VIF ≤ 5).'});
   if(m.shapiroRes)R.checks.push({s:m.shapiroRes.p>=.05||m.n>=30?'ok':'warn',t:'Residual normality: Shapiro-Wilk p '+fp(m.shapiroRes.p)+(m.shapiroRes.p<.05&&m.n>=30?' (fine with this many rows).':'.')});
   R.charts.push(CH.coefs(m.coef.slice(1),'b'),CH.resid(m.fit,m.res))}
  else{const m=ST.logistic(Y,X,spec.pos||null);if(m.error)return{error:m.error};R.stats={lr:m.lr,p:m.pLR,r2:m.nagelkerke};m.coef.forEach(c=>R.stats['or:'+c.name]=c.or);
   R.tables.push({cap:'Model fit (predicting '+spec.y+' = '+m.pos+')',head:['χ² (LR)','df','p','McFadden R²','Nagelkerke R²','AIC','N'],rows:[[f2(m.lr),m.df,fpT(m.pLR),fr(m.mcfadden),fr(m.nagelkerke),f2(m.aic,1),m.n]]});
   R.tables.push({cap:'Coefficients',head:['Term','b','SE','z','p','Odds ratio','95% CI of OR'],rows:m.coef.map(c=>[c.name,f2(c.b,3),f2(c.se,3),f2(c.z),fpT(c.p),f2(c.or),f2(c.lo)+', '+f2(c.hi)])});
   R.tables.push({cap:'Classification (cut-off 0.5)',head:['','Predicted '+m.neg,'Predicted '+m.pos],rows:[['Actual '+m.neg,m.table.tn,m.table.fp],['Actual '+m.pos,m.table.fn,m.table.tp]]});
   R.apa='A logistic regression predicting '+spec.y+' = '+m.pos+' from '+spec.xs.join(', ')+' '+(yes(m.pLR)?'was':'was not')+' significant, χ²('+m.df+') = '+f2(m.lr)+', p '+fp(m.pLR)+', Nagelkerke R² = '+fr(m.nagelkerke)+'.';
   const sp=m.coef.slice(1).filter(c=>c.p<alpha);if(sp.length)R.apa+=' '+sp.map(c=>c.name+' (OR = '+f2(c.or)+', p '+fp(c.p)+')').join(' and ')+' '+(sp.length>1?'were':'was')+' significant.';
   sp.forEach(c=>R.plain.push((c.name.includes(': ')?'Being '+c.name.split(': ')[1]:'Each extra unit of '+c.name)+' multiplies the odds of '+m.pos+' by '+f2(c.or)+' ('+(c.or>1?Math.round((c.or-1)*100)+'% higher':Math.round((1-c.or)*100)+'% lower')+' odds).'));
   R.plain.push('The model classifies '+Math.round(m.table.acc*100)+'% of rows correctly at a 0.5 cut-off.');
   R.checks.push({s:m.sep?'bad':m.conv?'ok':'warn',t:m.sep?'Perfect separation: a predictor splits the outcome exactly, so the estimates are not reliable.':m.conv?'The model converged.':'The model did not fully converge.'});
   const ev=Math.min(m.table.tp+m.table.fn,m.table.tn+m.table.fp);R.checks.push({s:ev/(m.coef.length-1)>=10?'ok':'warn',t:'Events per predictor: '+f2(ev/(m.coef.length-1),1)+(ev/(m.coef.length-1)>=10?'.':'. Below 10, so estimates may be biased.')});
   R.charts.push(CH.coefs(m.coef.slice(1),'or'))}
  return R}
 return{error:'Unknown analysis.'}}
