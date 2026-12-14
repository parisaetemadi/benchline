(()=>{
const{parseCSV,toCSV,sample,detect,parseDate,textScanner,makeModel,zip,randCode,PROV}=ENG;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=n=>Number(n).toLocaleString('en-US');
const pc=(x,d=0)=>{const v=x*100;return(v>0&&v<1&&d===0?v.toFixed(1):v.toFixed(d))+'%'};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)};
const OK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
const NO='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 4v5M8 12v.01"/></svg>';
const SHIELD='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.5l5 2v4c0 3.3-2.2 5.6-5 7-2.8-1.4-5-3.7-5-7v-4z"/><path d="M5.5 8l1.8 1.8L10.7 6" stroke-linecap="round"/></svg>';
const RKEY='clearset.rules.v1';

const PRESETS={
 hc:{k:11,name:'Open public deposit',desc:'Every combination of traits is shared by at least 11 people. This is Health Canada’s 9% risk threshold for public release of clinical information.'},
 ca:{k:5,name:'Controlled access',desc:'At least 5 people share each combination, a 20% risk. Common when a repository releases data only under a data use agreement.'},
 hipaa:{k:5,name:'HIPAA Safe Harbor',desc:'Removes the 18 identifiers, cuts dates to the year, groups ages over 89 and keeps only 3-digit ZIP codes. Clearset also asks for groups of at least 5.'},
 custom:{k:8,name:'Your own threshold',desc:'Pick the smallest group size your ethics board or data steward asked for.'}};
const ROLES=[['direct','Direct identifier'],['quasi','Trait others may know'],['sensitive','Sensitive (health, outcome)'],['other','Keep as is'],['text','Free text'],['remove','Remove']];
const SH=['','Names','Places smaller than a state or province','Dates (except year) and ages over 89','Phone numbers','Fax numbers','Email addresses','Social security or insurance numbers','Medical record numbers','Health plan numbers','Account numbers','Certificate or licence numbers','Vehicle identifiers','Device identifiers and serial numbers','Web addresses','IP addresses','Biometric identifiers','Full-face photos','Any other unique number, code or trait'];

const ST={D:null,C:[],step:1,opt:{preset:'hc',k:11,supp:5,useL:true,suppMode:'blank'},M:null,res:null,before:null,searching:false,codes:{},outcome:null,group:null,annual:false,stmt:null,saved:null};
const saveRules=()=>{if(!ST.D)return;try{const all=JSON.parse(localStorage.getItem(RKEY)||'{}');all[ST.D.cols.join('|')]={at:Date.now(),C:ST.C.map(c=>({role:c.role,act:c.act,mode:c.mode,ref:c.ref,prio:c.prio,level:c.level})),opt:ST.opt};localStorage.setItem(RKEY,JSON.stringify(all))}catch(e){}};
const findRules=cols=>{try{return JSON.parse(localStorage.getItem(RKEY)||'{}')[cols.join('|')]||null}catch(e){return null}};

/* ---------- data prep ---------- */
function load(name,cols,rows){if(!cols.length||!rows.length){toast('That file has no rows Clearset can read');return}
 ST.D={name,cols,rows};ST.codes={};ST.res=null;ST.before=null;ST.stmt=null;ST.outcome=null;ST.group=null;
 ST.C=cols.map((n,i)=>{const d=detect(n,rows.map(r=>r[i]));return{name:n,...d,act:d.role==='direct'?'remove':d.role==='text'?'redact':'keep',mode:'gen',ref:null,level:0}});
 const dates=ST.C.map((c,i)=>i).filter(i=>ST.C[i].type==='date');
 const birth=dates.find(i=>/birth|dob|born/i.test(ST.C[i].name)),other=dates.filter(i=>i!==birth);
 if(birth!=null&&other.length){ST.C[birth].mode='age';ST.C[birth].ref=other[0];ST.C[birth].prio=8}
 if(other.length>1)other.slice(1).forEach(i=>{ST.C[i].mode='relative';ST.C[i].ref=other[0];ST.C[i].role='other'});
 const ids=ST.C.filter(c=>c.role==='direct'&&c.sh===18);if(ids[0])ids[0].act='code';
 ST.saved=findRules(cols);ST.M=null;saveRules();ST.step=2;location.hash='app';render()}
function applySaved(){const s=ST.saved;if(!s)return;s.C.forEach((x,i)=>Object.assign(ST.C[i],x));ST.opt={...ST.opt,...s.opt};ST.M=null;ST.res=null;ST.saved=null;render();toast('Your saved rules are back in place')}
function work(){const D=ST.D;const rows=D.rows.map(r=>r.slice());
 ST.C.forEach((c,i)=>{if(c.type!=='date'||c.ref==null||(c.mode!=='age'&&c.mode!=='relative'))return;
  for(const r of rows){const a=parseDate(r[i]),b=parseDate(r[c.ref]);if(!a||!b){r[i]='';continue}
   if(c.mode==='age'){let g=b.y-a.y;if(b.m<a.m||(b.m===a.m&&b.d<a.d))g--;r[i]=String(g)}else r[i]=String(Math.round((Date.UTC(a.y,a.m-1,a.d)-Date.UTC(b.y,b.m-1,b.d))/864e5))}});
 const C=ST.C.map(c=>{const e={...c};if(c.type==='date'&&c.ref!=null&&c.mode==='age')e.type='age';if(c.type==='date'&&c.ref!=null&&c.mode==='relative'){e.type='number';if(e.role==='quasi')e.role='other'}return e});
 return{rows,C}}
const floorOf=(c,h)=>{if(ST.opt.preset!=='hipaa')return 0;if(c.type==='date')return 2;if(c.type==='pca')return 3;if(c.type==='zip')return 1;if(c.sh===2)return h.names.length-1;return 0};
function model(){if(ST.M)return ST.M;const W=work();ST.W=W;ST.M=makeModel({rows:W.rows},W.C,{k:ST.opt.k,supp:ST.opt.supp/100,l:ST.opt.useL?2:1,floorOf});ST.before=ST.M.evaluate(ST.M.Q.map(()=>0));ST.drv=null;return ST.M}
const dirty=()=>{ST.M=null;ST.res=null;saveRules()};
function current(){const M=model();const lv=M.Q.map((i,j)=>Math.max(M.floor[j],Math.min(M.max[j],ST.C[i].level||0)));ST.res=M.evaluate(lv);return ST.res}
function runSearch(then){const M=model();ST.searching=true;render();setTimeout(()=>{const t=performance.now();const r=M.optimize();r.ms=Math.round(performance.now()-t);M.Q.forEach((i,j)=>ST.C[i].level=r.lv[j]);ST.search=r;ST.searching=false;ST.res=null;saveRules();then&&then();render();
  toast(r.valid?`Found settings that meet the rule after checking ${nf(r.evals)} combinations`:'No setting meets the rule. Try a higher removal limit or fewer traits.')},30)}
const scanner=()=>{const names=ST.C.map((c,i)=>i).filter(i=>ST.C[i].type==='name');return textScanner(names.flatMap(i=>ST.D.rows.map(r=>r[i])).flatMap(v=>v.split(/[\s,]+/)))};
function textHits(){const T=scanner();const out={};ST.C.forEach((c,i)=>{if(c.type!=='text')return;let rows=0;const kinds={};for(const r of ST.D.rows){const h=T.find(r[i]);const k=Object.keys(h);if(k.length){rows++;k.forEach(x=>kinds[x]=(kinds[x]||0)+h[x])}}out[i]={rows,kinds}});return out}

/* ---------- release ---------- */
function colOut(i){const c=ST.C[i];if(ST.D&&c.role==='quasi'){const M=model(),j=M.Q.indexOf(i);if(j>=0){const e=ST.res||current();if(e.lv[j]===M.max[j])return null}}if(c.role==='remove'||(c.role==='direct'&&c.act!=='code')||(c.role==='text'&&c.act==='remove'))return null;
 if(c.role==='direct')return c.name+'_code';if(c.type==='date'&&c.ref!=null&&c.mode==='age')return'age_at_'+ST.C[c.ref].name;if(c.type==='date'&&c.ref!=null&&c.mode==='relative')return c.name+'_days_from_'+ST.C[c.ref].name;return c.name}
function release(){const M=model(),e=ST.res||current(),W=ST.W;const T=scanner();const keep=ST.C.map((c,i)=>i).filter(i=>colOut(i));const key=[];
 keep.forEach(i=>{if(ST.C[i].role==='direct'&&!ST.codes[i]){const m=new Map(),used=new Set();for(const r of ST.D.rows){const v=r[i];if(m.has(v))continue;let c;do{c='P-'+randCode(6)}while(used.has(c));used.add(c);m.set(v,c)}ST.codes[i]=m}});
 const rows=[];let red=0;
 W.rows.forEach((r,ri)=>{if(e.supp[ri]&&ST.opt.suppMode==='remove')return;rows.push(keep.map(i=>{const c=ST.C[i];const j=M.Q.indexOf(i);
  if(j>=0)return e.supp[ri]?'*':M.H[i].f(r[i],e.lv[j]);if(c.role==='direct')return ST.codes[i].get(ST.D.rows[ri][i]);
  if(c.role==='text'&&c.act==='redact'){const o=T.redact(r[i]);if(o!==r[i])red++;return o}return r[i]}))});
 keep.forEach(i=>{if(ST.C[i].role==='direct')for(const[v,c]of ST.codes[i])key.push([ST.C[i].name,v,c])});
 return{cols:keep.map(colOut),idx:keep,rows,key,red,supp:e.bad*(e.valid?1:0),e}}
function describe(i){const c=ST.C[i],M=model(),e=ST.res||current();const j=M.Q.indexOf(i);
 if(c.role==='remove')return'Removed';if(c.role==='direct')return c.act==='code'?'Replaced with a random code. The key is a separate file, not part of this package.':'Removed';
 if(c.role==='text')return c.act==='remove'?'Removed':c.act==='redact'?'Names, phone numbers, emails, dates, postal codes, web addresses and long ID numbers replaced with tags such as [NAME]':'Kept as written';
 let pre='';if(c.type==='date'&&c.ref!=null&&c.mode==='age')pre=`Age in whole years at ${ST.C[c.ref].name}. `;if(c.type==='date'&&c.ref!=null&&c.mode==='relative')return`Days from ${ST.C[c.ref].name}`;
 if(j>=0){const nm=M.H[i].names[e.lv[j]];return pre+(e.lv[j]===M.max[j]?'Removed (all values set to *)':nm)+(e.bad&&e.valid?`. Set to * in ${nf(e.bad)} rows to meet the rule`:'')}
 return pre+'Unchanged'}

/* ---------- charts ---------- */
const hb=(x,y,w,h,r=4)=>{r=Math.min(r,w/2,h/2);return`M${x},${y}h${Math.max(0,w-r)}a${r},${r} 0 0 1 ${r},${r}v${h-2*r}a${r},${r} 0 0 1 -${r},${r}h-${Math.max(0,w-r)}z`};
const vb=(x,y,w,h,r=4)=>{r=Math.min(r,w/2,h);if(h<=0)return'';return`M${x},${y+h}v-${h-r}a${r},${r} 0 0 1 ${r},-${r}h${w-2*r}a${r},${r} 0 0 1 ${r},${r}v${h-r}z`};
function hbars(items,{max=1,fmt=v=>pc(v),label='Chart',lw=170,color='#3d6fb6'}){const W=620,rh=32,h=items.length*rh+6;
 return`<div class="chart"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">`+items.map((it,i)=>{const y=i*rh+3,bw=Math.max(2,(W-lw-70)*it.value/(max||1));
  return`<text x="${lw-10}" y="${y+19}" text-anchor="end">${esc(it.label)}</text><rect x="${lw}" y="${y}" width="${W-lw}" height="${rh}" fill="transparent" data-tip="${esc(it.tip||it.label+': '+fmt(it.value))}"/><path d="${hb(lw,y+7,bw,18)}" fill="${color}" pointer-events="none"/><text class="val" x="${lw+bw+8}" y="${y+20}">${esc(fmt(it.value))}</text>`}).join('')+`</svg></div>`+tableView(['',''],items.map(it=>[it.label,fmt(it.value)]))}
function cols2(groups,{fmt=v=>v.toFixed(2),label='Chart',names=['Before','After'],colors=['#3d6fb6','#e0662a']}){const W=640,H=230,pl=44,pb=46,pt=14;const vals=groups.flatMap(g=>g.v.filter(x=>x!=null));const mx=Math.max(...vals,0)*1.12||1;
 const gw=(W-pl-8)/groups.length,bw=Math.min(24,(gw-14)/2);const y=v=>pt+(H-pt-pb)*(1-v/mx);const ticks=[0,mx/2/1.12,mx/1.12].map(v=>+v.toPrecision(2));
 let s=`<div class="legend">${names.map((n,i)=>`<span><i style="background:${colors[i]}"></i>${esc(n)}</span>`).join('')}</div><div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
 ticks.forEach(t=>{s+=`<line class="grid" x1="${pl}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text x="${pl-8}" y="${y(t)+4}" text-anchor="end">${esc(fmt(t))}</text>`});
 groups.forEach((g,gi)=>{const cx=pl+gi*gw+gw/2;g.v.forEach((v,k)=>{if(v==null)return;const x=cx-bw-1+k*(bw+2);s+=`<path d="${vb(x,y(v),bw,y(0)-y(v))}" fill="${colors[k]}" pointer-events="none"/>`});
  s+=`<rect x="${cx-gw/2}" y="${pt}" width="${gw}" height="${H-pt-pb}" fill="transparent" data-tip="${esc(g.label+' · '+names.map((n,k)=>n+' '+(g.v[k]==null?'none':fmt(g.v[k]))).join(' · '))}"/>`;
  const lab=g.label.length>14?g.label.slice(0,13)+'…':g.label;s+=`<text x="${cx}" y="${H-pb+18}" text-anchor="middle">${esc(lab)}</text><text x="${cx}" y="${H-pb+34}" text-anchor="middle" style="fill:var(--ink3)">n ${nf(g.n)}</text>`});
 return s+`</svg></div>`+tableView(['Group',...names,'People'],groups.map(g=>[g.label,...g.v.map(v=>v==null?'none':fmt(v)),nf(g.n)]))}
const tableView=(h,rows)=>`<details style="margin-top:6px"><summary class="note" style="cursor:pointer">Show as a table</summary><div class="tbl" style="margin-top:8px;max-height:260px"><table class="data">${h.some(x=>x)?`<tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>`:''}${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div></details>`;

/* ---------- pages ---------- */
function home(){return`<section class="hero"><div class="wrap grid"><div>
 <div class="eyebrow">For human-participant research data</div>
 <h1 style="margin-top:14px">Share your study data. <em>Not your participants.</em></h1>
 <p class="lede" style="margin-top:22px">Clearset finds the columns that can identify people, measures the risk, and finds the settings that keep the most detail while meeting your rule. Then it builds the package your repository and ethics board ask for.</p>
 <div class="cta"><button class="btn acc" data-act="sample">Try it with a sample study</button><a class="btn line" href="#app">Open my own file</a></div>
 <div class="trust">${SHIELD}Runs in this browser tab. Your file is never uploaded.</div></div>
 <div class="demo" aria-label="Example of one participant row before and after">
  <div class="lbl"><span>Row 1 as collected</span><span>1 of 1,000</span></div>
  <div class="rowcard"><span class="id">Sofia Khan</span><span class="id">780-555-0100</span><span>1969-10-17</span><span>T3E 0M1</span><span>PHQ-9: 10</span></div>
  <div class="arrow">Clearset</div>
  <div class="lbl"><span>Row 1 as released</span><span>Open deposit rule, sample study</span></div>
  <div class="rowcard"><span class="ok">P-7KQ2MX</span><span class="id">removed</span><span class="gen">age 50 to 59</span><span class="id">removed</span><span>PHQ-9: 10</span></div>
  <div class="meter"><div><b>100%</b><span>of people unique on their traits</span></div><div class="after"><b>≥ 11</b><span>people share every combination after</span></div></div>
 </div></div></section>
 <section class="band tight" style="background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="wrap">
 <div class="eyebrow">Why now</div><h2 style="margin-top:10px;max-width:760px">Funders now expect the data behind your paper.</h2>
 <div class="deadline">
  <div class="dcard"><div class="note">United States</div><b>January 25, 2023</b><p>The NIH Data Management and Sharing Policy took effect. Funded projects plan to share scientific data, with privacy protected.</p></div>
  <div class="dcard"><div class="note">Canada, proposed</div><b>January 1, 2027</b><p>CIHR, NSERC and SSHRC propose that data supporting a paper be deposited by publication, for grants received from this date. The agencies still mark the date as to be confirmed.</p></div>
  <div class="dcard"><div class="note">Journals</div><b>Data availability</b><p>Papers need a statement saying where the data are and how to get them. Clearset writes yours with the package.</p></div>
 </div><p class="note" style="margin-top:14px">Sources: NIH Grants Policy notice NOT-OD-21-013; science.gc.ca, proposed clarifications to the Tri-Agency RDM Policy data deposit requirement (May 2026).</p></div></section>
 <section class="band" id="how"><div class="wrap"><div class="eyebrow">How it works</div><h2 style="margin-top:10px">From raw export to deposit in one sitting.</h2>
 <div class="steps4"><div><h3>Load</h3><p>Drop in a CSV from REDCap, Qualtrics or a spreadsheet. It stays in this tab.</p></div><div><h3>Sort the columns</h3><p>Clearset spots names, emails, health card numbers, dates and postal codes, and tells you why.</p></div><div><h3>Meet the rule</h3><p>Pick open deposit, controlled access or Safe Harbor. Clearset searches thousands of settings for the one that keeps most detail.</p></div><div><h3>Deposit</h3><p>Download the data, codebook, de-identification report and data statement as one package.</p></div></div></div></section>
 <section class="band tight"><div class="wrap"><div class="eyebrow">What it checks</div><h2 style="margin-top:10px;max-width:780px">The hard parts of de-identification, done properly.</h2>
 <div class="feat">
  <div><div class="tag">Identifiers</div><h3>All 18 Safe Harbor identifiers</h3><p>Names, contact details, ID numbers, dates and places are found by what the values look like, not just the column name.</p></div>
  <div><div class="tag">Risk</div><h3>Re-identification risk you can read</h3><p>How many people are unique, the highest and average risk, and which traits make people stand out.</p></div>
  <div><div class="tag">Search</div><h3>The best settings, found for you</h3><p>Clearset tests combinations of age bands, place and grouping and keeps detail where you say it matters most.</p></div>
  <div><div class="tag">Free text</div><h3>Notes cleaned, not just dropped</h3><p>Names, phone numbers, emails, dates and postal codes inside notes are replaced with tags like [NAME].</p></div>
  <div><div class="tag">Dates</div><h3>Age at visit and days from baseline</h3><p>Birth dates become age at enrolment. Visit dates become days from consent, so timing still works.</p></div>
  <div><div class="tag">Analysis</div><h3>Does your result survive?</h3><p>Compare group means and effects before and after, so you know what the release changed.</p></div>
 </div></div></section>
 ${compare()}${pricing()}
 <section class="band tight"><div class="wrap" style="max-width:880px"><h2>Questions</h2><div style="margin-top:18px">
 ${[['Is my data uploaded anywhere?','No. Clearset reads your file inside this browser tab. Nothing is sent to a server, and the data is gone when you close the tab. Only your column rules are saved on this device, so the next wave of data can reuse them.'],
  ['Does this make my data anonymous?','It measures re-identification risk and lowers it to the level you choose, and documents every step. Whether a release is acceptable is decided by your ethics board, privacy office or data steward. The report is written for them.'],
  ['Which rules does it use?','Open deposit uses Health Canada’s 9% risk threshold, which equals groups of at least 11 people. Controlled access uses groups of 5. HIPAA Safe Harbor applies the 18-identifier rule, including 90+ age grouping and the list of 3-digit ZIP codes with 20,000 people or fewer. You can also set your own group size.'],
  ['Why random codes instead of hashing IDs?','HIPAA says a re-identification code must not be derived from information about the person. Clearset makes new random codes and gives you the linking key as a separate file that should never go in the repository.'],
  ['What file types work?','CSV, TSV and semicolon-separated files with a header row, such as exports from REDCap, Qualtrics, SPSS or Excel.']].map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}
 </div></div></section>`}
function compare(){const R=[['Runs in a browser tab, nothing to install','Yes','No, a Java desktop app','No, a download','No, an R package','No, installed in your systems'],
 ['Builds the grouping rules for you','Yes, from what each column holds','You build each hierarchy','Partly, then you edit','You set them in R code','Yes'],
 ['Finds identifiers inside free-text notes','Yes','No','No','No','Yes'],
 ['Searches for the settings that keep most detail','Yes','Yes','Yes','Partly','Yes'],
 ['Deposit package: codebook, report, data statement','Yes','No','Uploads to Zenodo or Dataverse','No','Varies'],
 ['Price','From $0','Free','Free','Free','Quote only']];
 return`<section class="band tight" id="compare"><div class="wrap"><div class="eyebrow">Compare</div><h2 style="margin-top:10px;max-width:820px">Powerful tools exist. They were built for privacy experts.</h2>
 <p class="lede" style="margin-top:14px">A 2025 study found ARX needed about 200 lines of Java and hand-built hierarchies to anonymize one fitness dataset. Clearset gives the same kind of protection to a researcher with an afternoon.</p>
 <div class="cmpwrap"><table class="cmp"><tr><th></th><th class="us">Clearset</th><th>ARX</th><th>Amnesia</th><th>sdcMicro</th><th>Enterprise suites</th></tr>${R.map(r=>`<tr><td>${r[0]}</td><td class="us">${r[1]}</td>${r.slice(2).map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>
 <p class="note" style="margin-top:12px">Sources: Comparison of Three Anonymization Tools for a Health Fitness Study (PMC, 2025); Amnesia documentation (OpenAIRE); Privacy Analytics listing on AWS Marketplace, which runs in the customer’s infrastructure with custom pricing. Checked December 2026.</p></div></section>`}
function pricing(){const y=ST.annual;const P=[['Free','$0','',['Files up to 1,000 rows','Every check and the full report','Saved rules on this device'],'Start free','line'],
 ['Researcher',y?'$190':'$19',y?'/year':'/month',['Unlimited rows','Rules saved for each data wave','Report with your institution’s name','Email support'],'Start a 14-day trial','acc'],
 ['Lab',y?'$590':'$59',y?'/year':'/month',['Up to 8 people','Shared rules library','Reviewer sign-off in the report','Priority support'],'Start a 14-day trial','line'],
 ['Institution','$4,800','/year',['Library or research data office','Unlimited labs','Review queue for data stewards','Single sign-on and audit log'],'Talk to us','line']];
 return`<section class="band tight" id="pricing"><div class="wrap"><div class="eyebrow">Pricing</div><h2 style="margin-top:10px">Cheaper than one hour of a privacy consultant.</h2>
 <div class="toggle" role="group" aria-label="Billing period"><button data-bill="m" aria-pressed="${!y}">Monthly</button><button data-bill="y" aria-pressed="${y}">Yearly, 2 months free</button></div>
 <div class="plans">${P.map((p,i)=>`<div class="plan${i===1?' hi':''}"><div><b style="font-weight:500">${p[0]}</b>${i===1?' <span class="chip">Most labs start here</span>':''}</div><div class="price">${p[1]}<small>${p[2]}</small></div><ul>${p[3].map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn ${p[5]}" data-act="plan">${p[4]}</button></div>`).join('')}</div>
 <p class="note" style="margin-top:14px">Preview prices in US dollars. Every feature is unlocked in this preview.</p></div></section>`}

/* ---------- workspace ---------- */
const STEPS=['Load data','Sort columns','Rule and risk','Settings','Check','Package'];
function ws(){const has=!!ST.D;return`<div class="wrap ws"><aside class="rail" aria-label="Steps">${STEPS.map((s,i)=>`<button data-step="${i+1}" ${ST.step===i+1?'aria-current="step"':''} class="${has&&i+1<ST.step?'done':''}" ${!has&&i>0?'disabled':''}><i>${has&&i+1<ST.step?'✓':i+1}</i>${s}</button>`).join('')}
 <div class="safe">${SHIELD}<span>Your data stays in this tab. Closing it clears the file.</span></div></aside><div>${[s1,s2,s3,s4,s5,s6][ST.step-1]()}</div></div>`}
const nav=(back,next,nextLabel='Continue')=>`<div class="navbtns">${back?`<button class="btn ghost" data-step="${back}">← Back</button>`:'<span></span>'}${next?`<button class="btn" data-step="${next}">${nextLabel} →</button>`:''}</div>`;
function s1(){if(ST.D){const D=ST.D;return`<div class="panel"><div class="phead"><div><h2>${esc(D.name)}</h2><p>${nf(D.rows.length)} rows and ${D.cols.length} columns, read in this tab.${D.rows.length>1000?' On the Free plan, files over 1,000 rows need Researcher. Every feature is unlocked in this preview.':''}</p></div><button class="btn line sm" data-act="unload">Load a different file</button></div>
 <div class="tbl"><table class="data"><tr>${D.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${D.rows.slice(0,8).map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>${nav(0,2)}</div>`}
 return`<div class="panel"><div class="phead"><div><h2>Load your data</h2><p>A CSV with one row per participant and a header row. Exports from REDCap, Qualtrics, SPSS and Excel all work.</p></div></div>
 <div class="drop" id="drop"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 28V8M14 16l8-8 8 8"/><path d="M8 28v6a2 2 0 002 2h24a2 2 0 002-2v-6"/></svg>
 <div><b style="font-weight:500">Drop a file here</b><div class="note">or</div></div><label class="btn">Choose a file<input type="file" id="file" accept=".csv,.tsv,.txt,text/csv" class="sr"></label>
 <div class="chips"><button class="btn ghost" data-act="sample">Use the sample study (1,000 people)</button><button class="btn ghost" data-act="paste">Paste data instead</button></div></div>
 <div id="pastebox" hidden style="margin-top:14px"><textarea id="pasted" placeholder="participant_id,age,sex,..." aria-label="Paste CSV data"></textarea><button class="btn sm" data-act="parsepaste" style="margin-top:8px">Read pasted data</button></div>
 <p class="note" style="margin-top:14px">${SHIELD.replace('aria-hidden','style="width:14px;height:14px;vertical-align:-2px;color:var(--good)" aria-hidden')} Clearset never uploads, stores or sends your file. Only your column rules are kept on this device.</p></div>`}
function s2(){const C=ST.C,D=ST.D;const cnt=r=>C.filter(c=>c.role===r).length;const hits=textHits();const dates=C.map((c,i)=>i).filter(i=>C[i].type==='date');
 const chip=c=>c.role==='direct'?'direct':c.role==='quasi'?'quasi':c.role==='sensitive'?'sens':'';
 return`<div class="panel"><div class="phead"><div><h2>Sort the columns</h2><p>Clearset guessed what each column holds. Check the guesses. Traits others may know, like age, sex and place, are what make people findable.</p></div>${ST.saved?`<button class="btn acc sm" data-act="applysaved">Use my saved rules for these columns</button>`:''}</div>
 <div class="chips" style="margin-bottom:16px"><span class="chip direct">${cnt('direct')} direct identifiers</span><span class="chip quasi">${cnt('quasi')} traits</span><span class="chip sens">${cnt('sensitive')} sensitive</span><span class="chip">${cnt('text')} free text</span><span class="chip">${cnt('other')} kept as is</span></div>
 ${Object.entries(hits).map(([i,h])=>h.rows?`<div class="callout" style="margin-bottom:14px"><b>${esc(C[i].name)}</b>: ${nf(h.rows)} of ${nf(D.rows.length)} rows mention ${Object.entries(h.kinds).map(([k,v])=>`${nf(v)} ${({EMAIL:'email',PHONE:'phone',NAME:'name',DATE:'date',POSTAL:'postal code',URL:'web address',ID:'ID number'})[k]}${v===1?'':'s'}`).join(', ')}. Clearset will replace them with tags unless you remove the column.</div>`:'').join('')}
 <div style="overflow-x:auto"><table class="cols"><tr><th>Column</th><th>Examples</th><th>What it is</th><th>How to handle it</th></tr>
 ${C.map((c,i)=>{const ex=[...new Set(D.rows.map(r=>r[i]).filter(v=>v!==''))].slice(0,3);
  let extra='';if(c.role==='direct')extra=`<select data-c="${i}" data-k="act" aria-label="Action for ${esc(c.name)}"><option value="remove" ${c.act==='remove'?'selected':''}>Remove</option><option value="code" ${c.act==='code'?'selected':''}>Replace with a random code</option></select>`;
  if(c.role==='text')extra=`<select data-c="${i}" data-k="act" aria-label="Action for ${esc(c.name)}"><option value="redact" ${c.act==='redact'?'selected':''}>Replace identifiers with tags</option><option value="remove" ${c.act==='remove'?'selected':''}>Remove</option><option value="keep" ${c.act==='keep'?'selected':''}>Keep as written</option></select>`;
  if(c.type==='date'&&dates.length>1&&c.role!=='remove'){extra+=`<select data-c="${i}" data-k="mode" aria-label="Date use for ${esc(c.name)}"><option value="gen" ${c.mode==='gen'?'selected':''}>Keep as a date</option>${dates.filter(x=>x!==i).map(x=>`<option value="age:${x}" ${c.mode==='age'&&c.ref===x?'selected':''}>Age at ${esc(C[x].name)}</option><option value="relative:${x}" ${c.mode==='relative'&&c.ref===x?'selected':''}>Days from ${esc(C[x].name)}</option>`).join('')}</select>`}
  if(c.role==='quasi'&&!(c.type==='date'&&c.mode==='relative'))extra+=`<select data-c="${i}" data-k="prio" aria-label="Detail to keep for ${esc(c.name)}"><option value="8" ${c.prio===8?'selected':''}>Keep detail: high</option><option value="2" ${c.prio===2?'selected':''}>Keep detail: normal</option><option value="1" ${c.prio===1?'selected':''}>Keep detail: low</option></select>`;
  return`<tr><td><div class="cname">${esc(c.name)}</div>${c.sh?`<span class="chip sh" title="${esc(SH[c.sh])}">Safe Harbor #${c.sh}</span>`:''}</td><td class="ex">${ex.map(v=>`<div>${esc(v)}</div>`).join('')||'<span class="note">empty</span>'}</td>
  <td><span class="chip ${chip(c)}">${esc(ROLES.find(r=>r[0]===c.role)[1])}</span><div class="why">${esc(c.why)}</div></td>
  <td><div style="display:flex;gap:6px;flex-wrap:wrap"><select data-c="${i}" data-k="role" aria-label="Role of ${esc(c.name)}">${ROLES.map(([v,l])=>`<option value="${v}" ${c.role===v?'selected':''}>${l}</option>`).join('')}</select>${extra}</div></td></tr>`}).join('')}</table></div>${nav(1,3)}</div>`}
function s3(){const M=model(),b=ST.before,o=ST.opt;if(!ST.drv&&M.Q.length)ST.drv=M.driver();
 const buckets=[['Unique',1,1],['2 to 4',2,4],['5 to 10',5,10],['11 to 19',11,19],['20 or more',20,1e9]].map(([l,a,z])=>{let n=0;const cnt=new Map();const Wc=M.Q.map(i=>M.codes(i,0).arr);for(let r=0;r<M.N;r++){let k='';for(const a2 of Wc)k+=a2[r]+',';cnt.set(k,(cnt.get(k)||0)+1)}
  for(const v of cnt.values())if(v>=a&&v<=z)n+=v;return{label:l,value:n,tip:`${nf(n)} people in groups of ${l.toLowerCase()}`}});
 return`<div class="panel"><div class="phead"><div><h2>Choose the rule</h2><p>The rule sets how many people must share each combination of traits. Ask your repository or ethics board which one applies.</p></div></div>
 <div class="rules">${Object.entries(PRESETS).map(([k,p])=>`<label class="rule"><input type="radio" name="preset" value="${k}" ${o.preset===k?'checked':''}><div><b>${p.name}${k!=='custom'?` · ${p.k} people`:''}</b><span>${p.desc}</span>${k==='custom'&&o.preset==='custom'?`<div style="margin-top:10px;display:flex;gap:10px;align-items:center"><input type="range" min="2" max="30" value="${o.k}" data-opt="k" aria-label="Smallest group size" style="flex:1;accent-color:var(--ink)"><b class="mono">${o.k}</b></div>`:''}</div></label>`).join('')}</div>
 <details style="margin-top:16px"><summary style="cursor:pointer;font-weight:500">More options</summary><div class="grid2" style="margin-top:14px">
  <label>Most rows Clearset may blank out to meet the rule<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><input type="range" min="0" max="10" value="${o.supp}" data-opt="supp" style="flex:1;accent-color:var(--ink)"><b class="mono">${o.supp}%</b></div></label>
  <label>Rows that don’t fit<select data-opt="suppMode" style="display:block;margin-top:6px"><option value="blank" ${o.suppMode==='blank'?'selected':''}>Keep the row, set its traits to *</option><option value="remove" ${o.suppMode==='remove'?'selected':''}>Remove the row</option></select></label>
  <label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-opt="useL" ${o.useL?'checked':''} style="margin-top:4px;accent-color:var(--ink)"><span>Each group must hold at least 2 different values of every sensitive column, so nobody learns a diagnosis just by finding a group. This is called l-diversity.</span></label>
 </div></details></div>
 <div class="panel"><div class="phead"><div><h2>Risk as the data is now</h2><p>Measured on ${M.Q.length} trait${M.Q.length===1?'':'s'}: ${M.Q.map(i=>esc(ST.C[i].name)).join(', ')||'none chosen yet'}.</p></div></div>
 ${M.Q.length?`<div class="stats"><div class="stat ${b.uniquePct>.05?'bad':''}"><b>${pc(b.uniquePct)}</b><span>of people are unique on their traits</span></div><div class="stat ${b.maxRisk>1/o.k?'bad':''}"><b>${pc(b.maxRisk)}</b><span>highest chance of being found</span></div><div class="stat"><b>${pc(b.avgRisk)}</b><span>average chance of being found</span></div><div class="stat ${b.atRisk?'bad':''}"><b>${nf(b.atRisk)}</b><span>people in groups smaller than ${o.k}</span></div></div>
 <div class="grid2" style="margin-top:22px"><div><p class="sub">People by size of their group</p>${hbars(buckets,{max:Math.max(...buckets.map(x=>x.value)),fmt:v=>nf(v),label:'People by group size',lw:110})}</div>
 <div><p class="sub">What makes people unique</p>${hbars((ST.drv||[]).map(d=>({label:d.name,value:d.cum,tip:`With ${d.name} added: ${pc(d.cum)} unique`})),{max:1,label:'Share of people unique as each trait is added',lw:140})}<p class="note">Each bar adds one more trait. The first few usually do the damage.</p></div></div>`
 :`<div class="callout">Mark at least one column as a trait others may know to measure risk.</div>`}
 <div class="navbtns"><button class="btn ghost" data-step="2">← Back</button><button class="btn acc" data-act="search" ${M.Q.length?'':'disabled'}>Find the best settings →</button></div></div>`}
function sticky(){const e=ST.res||current(),M=model(),o=ST.opt;const kept=1-(e.loss-(e.valid?e.bad/M.N:1));
 return`${e.meets?`<span class="pill ok">${OK}Meets the rule</span>`:`<span class="pill no">${NO}Not yet</span>`}
 <div class="kv"><b>${e.minSize?nf(e.minSize):'none'}</b>smallest group (needs ${o.k})</div><div class="kv"><b>${pc(e.maxRisk,1)}</b>highest risk</div><div class="kv"><b>${e.valid?nf(e.bad):nf(e.atRisk)}</b>${e.valid?'rows blanked':'rows still below the rule'}</div><div class="kv"><b>${pc(Math.max(0,kept))}</b>detail kept</div>
 <button class="btn sm line" data-act="search" style="margin-left:auto">Search again</button>`}
function qdyn(i,j){const M=model(),e=ST.res||current();const l=e.lv[j];const ex=[];const seen=new Set();for(const r of ST.W.rows){const v=r[i];if(v===''||seen.has(v))continue;seen.add(v);ex.push(v);if(ex.length===3)break}
 const k=1-M.lossOf(j,l);return`<div class="lv">${esc(M.H[i].names[l])}</div><div class="ex2">${ex.map(v=>`<div>${esc(v)} <span>→</span> ${esc(M.H[i].f(v,l))}</div>`).join('')}</div><div><div class="note" style="display:flex;justify-content:space-between"><span>${['date','age','number'].includes(ST.W.C[i].type)?'Variation kept':'Information kept'}</span><span>${pc(k)}</span></div><div class="kept"><i style="width:${(k*100).toFixed(1)}%"></i></div></div>`}
function s4(){const M=model();if(ST.searching)return`<div class="panel"><span class="busy">Searching combinations of settings…</span></div>`;const e=ST.res||current();
 const others=ST.C.map((c,i)=>i).filter(i=>!M.Q.includes(i));
 return`<div class="sticky" id="sticky">${sticky()}</div>
 <div class="panel"><div class="phead"><div><h2>Settings for each trait</h2><p>${ST.search?`Clearset checked ${nf(ST.search.evals)} of ${nf(ST.search.total||ST.search.evals)} possible combinations in ${ST.search.ms<1000?ST.search.ms+' ms':(ST.search.ms/1000).toFixed(1)+' s'} and kept the most detail where you asked for it. `:''}Move a slider to see how the risk changes.</p></div></div>
 <div class="qcards">${M.Q.map((i,j)=>`<div class="qc" id="qc-${i}"><div class="top"><span class="cname">${esc(colOut(i)||ST.C[i].name)}</span><select data-c="${i}" data-k="prio" aria-label="Detail to keep for ${esc(ST.C[i].name)}"><option value="8" ${ST.C[i].prio===8?'selected':''}>Keep detail: high</option><option value="2" ${ST.C[i].prio===2?'selected':''}>Normal</option><option value="1" ${ST.C[i].prio===1?'selected':''}>Low</option></select></div>
  <input type="range" min="${M.floor[j]}" max="${M.max[j]}" value="${e.lv[j]}" data-q="${i}" data-j="${j}" aria-label="Detail level for ${esc(ST.C[i].name)}"><div class="ticks"><span>More detail</span><span>${M.floor[j]?'Rule sets the minimum':'Less detail'}</span></div><div class="dyn">${qdyn(i,j)}</div></div>`).join('')}</div></div>
 <div class="panel"><p class="sub">Other columns</p><div class="checks">${others.map(i=>`<div><span class="ic ${colOut(i)?'ok':'na'}">${colOut(i)?'✓':'–'}</span><span><b class="mono" style="font-weight:500">${esc(ST.C[i].name)}</b><small>${esc(describe(i))}</small></span><span></span></div>`).join('')}</div>${nav(3,5,'Check the result')}</div>`}
function shChecks(){const M=model(),e=ST.res||current();const out=[];
 for(let n=1;n<=18;n++){const cs=ST.C.map((c,i)=>i).filter(i=>ST.C[i].sh===n);if(!cs.length){out.push([n,'na','Not found in your columns']);continue}
  const st=cs.map(i=>{const c=ST.C[i];if(!colOut(i))return['ok','Removed'];if(c.role==='direct')return['ok','Random code; key kept apart'];
   if(c.role==='text')return c.act==='redact'?['q','Tags replace identifiers. Read a sample by eye.']:['no','Free text kept as written'];
   const j=M.Q.indexOf(i);if(c.type==='date'){if(c.mode==='age')return['ok','Age in years, 90+ grouped'];if(c.mode==='relative')return['q','Days between dates. Usually accepted; confirm with your privacy office.'];if(j>=0&&e.lv[j]>=2)return['ok',M.H[i].names[e.lv[j]]];return['no','Dates more exact than the year']}
   if(c.type==='age')return['ok','90+ grouped'];if(c.type==='zip')return j>=0&&e.lv[j]>=1?['ok','3-digit ZIP, small areas set to 000']:['no','Full ZIP codes'];
   if(c.type==='pca')return j>=0&&e.lv[j]>=3?['ok','Province only']:['no','Smaller than a province'];
   if(n===2)return j>=0&&e.lv[j]===M.max[j]?['ok','Removed']:['no','Place smaller than a state or province'];return['no','Still in the release']});
  const worst=st.find(s=>s[0]==='no')||st.find(s=>s[0]==='q')||st[0];out.push([n,worst[0],cs.map((i,x)=>ST.C[i].name+': '+st[x][1]).join('; ')])}
 return out}
function analysis(){const M=model(),e=ST.res||current(),W=ST.W;const num=ST.C.map((c,i)=>i).filter(i=>!M.Q.includes(i)&&colOut(i)&&ST.W.C[i].type==='number'&&ST.C[i].role!=='direct');
 const grp=[...M.Q.filter(i=>e.lv[M.Q.indexOf(i)]<M.max[M.Q.indexOf(i)]),...ST.C.map((c,i)=>i).filter(i=>ST.C[i].role==='sensitive'&&ST.W.C[i].type==='category'&&colOut(i))];
 if(!num.length||!grp.length)return null;const o=num.includes(ST.outcome)?ST.outcome:num.find(i=>ST.C[i].role==='sensitive')??num[0];const g=grp.includes(ST.group)?ST.group:grp[0];
 const j=M.Q.indexOf(g);const lab=r=>j>=0?M.H[g].f(W.rows[r][g],e.lv[j]):W.rows[r][g];const map=new Map();
 W.rows.forEach((r,ri)=>{const y=+r[o];if(r[o]===''||isNaN(y))return;const L=lab(ri);if(L===''||L==='*')return;let m=map.get(L);if(!m){m={b:[0,0],a:[0,0]};map.set(L,m)}m.b[0]+=y;m.b[1]++;if(!e.supp[ri]){m.a[0]+=y;m.a[1]++}});
 let groups=[...map.entries()].map(([L,m])=>({label:L,v:[m.b[0]/m.b[1],m.a[1]?m.a[0]/m.a[1]:null],n:m.a[1]})).sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true}));if(groups.length>10)groups=groups.sort((a,b)=>b.n-a.n).slice(0,10).sort((a,b)=>a.label.localeCompare(b.label,undefined,{numeric:true}));
 const all=W.rows.map((r,ri)=>[+r[o],ri]).filter(([y])=>!isNaN(y));const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);const mb=mean(all.map(x=>x[0])),ma=mean(all.filter(x=>!e.supp[x[1]]).map(x=>x[0]));
 let slope=null;if(j>=0&&['age','date','number'].includes(ST.W.C[g].type)){const toX=(v)=>{if(ST.W.C[g].type==='date'){const d=parseDate(v);return d?d.y+(d.m-1)/12:NaN}return +v};
  const mid=L=>{if(L==='90+')return 92;const n=(L.match(/\d+(\.\d+)?/g)||[]).map(Number);if(!n.length)return NaN;if(/s$/.test(L))return n[0]+5;return n.length>1?(n[0]+n[1])/2:n[0]+(/-\d\d$/.test(L)?.5:0)};
  const fit=pts=>{const xm=mean(pts.map(p=>p[0])),ym=mean(pts.map(p=>p[1]));let sxy=0,sxx=0;pts.forEach(([x,y])=>{sxy+=(x-xm)*(y-ym);sxx+=(x-xm)**2});return sxx?sxy/sxx:0};
  const pb=W.rows.map(r=>[toX(r[g]),+r[o]]).filter(p=>!isNaN(p[0])&&!isNaN(p[1])&&W.rows.length);const pa=W.rows.map((r,ri)=>e.supp[ri]?null:[mid(lab(ri)),+r[o]]).filter(p=>p&&!isNaN(p[0])&&!isNaN(p[1]));
  slope={b:fit(pb)*10,a:fit(pa)*10}}
 return{o,g,num,grp,groups,mb,ma,slope}}
function s5(){const M=model(),e=ST.res||current(),o=ST.opt;const A=analysis();const sh=o.preset==='hipaa'?shChecks():null;const R=release();
 const checks=[[e.meets?'ok':'no',`Every combination of traits is shared by at least ${o.k} people`,e.meets?`Smallest group: ${nf(e.minSize)} people, so the highest risk is ${pc(e.maxRisk,1)}.`:'Go back to Settings, or allow more rows to be blanked.'],
  [M.S.length&&o.useL?(e.lMin>=2?'ok':'no'):'na','Each group has at least 2 different values of each sensitive column',M.S.length&&o.useL?(e.lMin>=2?'Nobody’s diagnosis or score can be learned from their group alone.':'Some groups share one value.'):'Turned off or no sensitive columns.'],
  [ST.C.some(c=>c.role==='direct'&&c.act!=='code'&&c.act!=='remove')?'no':'ok','Direct identifiers removed or replaced with random codes',ST.C.filter(c=>c.role==='direct').map(c=>c.name).join(', ')||'None found'],
  [ST.C.some(c=>c.role==='text'&&c.act==='keep')?'no':ST.C.some(c=>c.role==='text'&&c.act==='redact')?'q':'ok','Free text handled',ST.C.some(c=>c.role==='text'&&c.act==='redact')?`${nf(R.red)} notes had identifiers replaced with tags. Read a sample by eye before you deposit.`:'No free text left as written.']];
 return`<div class="sticky" id="sticky">${sticky()}</div><div class="panel"><div class="phead"><div><h2>Check the result</h2><p>${nf(R.rows.length)} rows and ${R.cols.length} columns will be released.</p></div></div>
 <div class="checks">${checks.map(([s,t,d])=>`<div><span class="ic ${s}">${s==='ok'?'✓':s==='no'?'!':s==='q'?'?':'–'}</span><span>${t}<small>${esc(d)}</small></span><span></span></div>`).join('')}</div>
 ${sh?`<p class="sub" style="margin-top:22px">HIPAA Safe Harbor, the 18 identifiers</p><div class="checks">${sh.map(([n,s,d])=>`<div><span class="ic ${s}">${s==='ok'?'✓':s==='no'?'!':s==='q'?'?':'–'}</span><span>${n}. ${SH[n]}<small>${esc(d)}</small></span><span></span></div>`).join('')}<div><span class="ic q">?</span><span>You have no actual knowledge that what remains could identify someone<small>Safe Harbor also needs this. Only you can confirm it.</small></span><span></span></div></div>`:''}</div>
 ${A?`<div class="panel"><div class="phead"><div><h2>Does your result survive?</h2><p>Average of one measure by group, using all rows before and released rows after.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><select data-an="outcome" aria-label="Measure">${A.num.map(i=>`<option value="${i}" ${i===A.o?'selected':''}>${esc(ST.C[i].name)}</option>`).join('')}</select><select data-an="group" aria-label="Group by">${A.grp.map(i=>`<option value="${i}" ${i===A.g?'selected':''}>by ${esc(colOut(i)||ST.C[i].name)}</option>`).join('')}</select></div></div>
 <div class="stats" style="grid-template-columns:repeat(${A.slope?3:2},1fr);margin-bottom:18px"><div class="stat"><b>${A.mb.toFixed(2)} → ${A.ma.toFixed(2)}</b><span>overall average of ${esc(ST.C[A.o].name)}</span></div><div class="stat"><b>${(()=>{const d=A.groups.filter(g=>g.v[1]!=null).map(g=>Math.abs(g.v[1]-g.v[0])/Math.abs(g.v[0]||1));return pc(d.length?Math.max(...d):0,1)})()}</b><span>largest change in any group’s average</span></div>${A.slope?`<div class="stat"><b>${A.slope.b>=0?'+':''}${A.slope.b.toFixed(2)} → ${A.slope.a>=0?'+':''}${A.slope.a.toFixed(2)}</b><span>change per 10 ${['date','age'].includes(ST.W.C[A.g].type)?'years':'units'} of ${esc(colOut(A.g))}</span></div>`:''}</div>
 ${cols2(A.groups,{label:`Average ${ST.C[A.o].name} by group, before and after`,names:['All rows, before','Released rows, after']})}</div>`:''}
 <div class="panel"><p class="sub">Preview of the released file</p><div class="tbl"><table class="data"><tr>${R.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr>${R.rows.slice(0,10).map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>${nav(4,6,'Build the package')}</div>`}

/* ---------- package ---------- */
function codebook(R){const rows=R.cols.map((name,x)=>{const vals=R.rows.map(r=>r[x]);const nonEmpty=vals.filter(v=>v!==''&&v!=='*');const nums=nonEmpty.map(Number);const isNum=nonEmpty.length&&nums.every(n=>!isNaN(n));
 const d=new Map();nonEmpty.forEach(v=>d.set(v,(d.get(v)||0)+1));const values=d.size===nonEmpty.length&&d.size>20?`a different value in every row (${d.size})`:isNum&&d.size>12?`${Math.min(...nums)} to ${Math.max(...nums)}`:[...d.entries()].sort((a,b)=>String(a[0]).localeCompare(String(b[0]),undefined,{numeric:true})).slice(0,15).map(([v,c])=>`${v} (${c})`).join('; ')+(d.size>15?`; and ${d.size-15} more`:'');
 return[name,ST.C[R.idx[x]].name,isNum?'number':'text',ROLES.find(r=>r[0]===ST.C[R.idx[x]].role)[1],describe(R.idx[x]),values,String(vals.filter(v=>v==='').length),String(vals.filter(v=>v==='*').length)]});
 return toCSV(['variable','original_column','type','role','transformation','values_in_release','missing','set_to_star'],rows)}
function statement(){const can=ST.C.some(c=>c.type==='pca')||ST.opt.preset!=='hipaa';const open=ST.opt.preset==='hc';
 return`The de-identified data that support the findings of this study are ${open?'openly available':'available under a data use agreement'} in [repository name${can?', for example Borealis or FRDR':''}] at https://doi.org/[DOI]. Direct identifiers were removed or replaced with random codes, and traits such as age and place of residence were grouped so that every combination is shared by at least ${ST.opt.k} participants${ST.opt.preset==='hipaa'?', following the HIPAA Safe Harbor method':''}. The de-identification report and codebook are deposited with the data.${open?'':' Requests for access can be sent to [data steward contact].'}`}
function reportMD(R){const M=model(),e=ST.res||current(),b=ST.before,o=ST.opt,p=PRESETS[o.preset];const dt=new Date().toISOString().slice(0,10);const A=analysis();const sh=o.preset==='hipaa'?shChecks():null;
 let s=`# De-identification report\n\n**Dataset:** ${ST.D.name}  \n**Prepared:** ${dt} with Clearset  \n**Rule:** ${p.name}, groups of at least ${o.k} people (highest risk ${pc(1/o.k,1)})\n\n## Summary\n\n- ${nf(ST.D.rows.length)} rows and ${ST.D.cols.length} columns came in; ${nf(R.rows.length)} rows and ${R.cols.length} columns are released.\n- ${e.meets?'The release meets the rule.':'The release does NOT meet the rule yet.'} The smallest group has ${nf(e.minSize)} people.\n- ${nf(e.valid?e.bad:0)} rows (${pc((e.valid?e.bad:0)/M.N,1)}) had their traits ${o.suppMode==='remove'?'removed with the row':'set to *'} to meet the rule.\n- Traits used to measure risk: ${M.Q.map(i=>ST.C[i].name).join(', ')||'none'}.\n\n## Risk before and after\n\n| Measure | Before | After |\n|---|---|---|\n| People unique on their traits | ${pc(b.uniquePct,1)} | ${pc(e.sizes.filter(x=>x===1).length/Math.max(1,e.keptN),1)} |\n| Highest risk (1 ÷ smallest group) | ${pc(b.maxRisk,1)} | ${pc(e.maxRisk,1)} |\n| Average risk | ${pc(b.avgRisk,1)} | ${pc(e.avgRisk,1)} |\n| People in groups smaller than ${o.k} | ${nf(b.atRisk)} | 0 |\n${M.S.length&&o.useL?`| Fewest different sensitive values in a group | ${b.lMin??'none'} | ${e.lMin??'none'} |\n`:''}\nRisk is the prosecutor model: the chance an attacker who knows a person is in the data picks their row, taken from the size of the group that shares the person's traits.\n\n## What was done to each column\n\n| Column | Role | Treatment |\n|---|---|---|\n${ST.C.map((c,i)=>`| ${c.name} | ${ROLES.find(r=>r[0]===c.role)[1]} | ${describe(i)} |`).join('\n')}\n`;
 if(sh)s+=`\n## HIPAA Safe Harbor checklist\n\n| # | Identifier | Status | Detail |\n|---|---|---|---|\n${sh.map(([n,st,d])=>`| ${n} | ${SH[n]} | ${({ok:'Handled',no:'Needs action',q:'Check',na:'Not present'})[st]} | ${d} |`).join('\n')}\n| | No actual knowledge that the rest could identify someone | To confirm | Signed below |\n`;
 if(A)s+=`\n## Analysis check\n\nAverage ${ST.C[A.o].name}: ${A.mb.toFixed(2)} with all rows, ${A.ma.toFixed(2)} in the release.${A.slope?` Change per 10 units of ${colOut(A.g)}: ${A.slope.b.toFixed(2)} before, ${A.slope.a.toFixed(2)} after.`:''}\n\n| Group (${colOut(A.g)}) | Before | After | People |\n|---|---|---|---|\n${A.groups.map(g=>`| ${g.label} | ${g.v[0].toFixed(2)} | ${g.v[1]==null?'none':g.v[1].toFixed(2)} | ${g.n} |`).join('\n')}\n`;
 s+=`\n## Limits\n\n- Risk is measured only on the traits listed above. If an attacker could know other columns, mark them as traits and run Clearset again.\n- Free-text tags are found by patterns and the participant names in this file. Read a sample of notes before release.\n- This report supports, and does not replace, the decision of the research ethics board, privacy office or data steward.\n\n## Sign-off\n\nReviewed by: ______________________  Role: ______________________  Date: ____________\n`;return s}
function md2html(md){const lines=md.split('\n');let h='',inT=false,inL=false;const inl=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/ {2}$/,'<br>');
 for(const l of lines){if(l.startsWith('|')){if(/^\|[-| ]+\|$/.test(l))continue;const c=l.slice(1,-1).split('|').map(x=>x.trim());if(!inT){h+='<table>';inT='h'}h+='<tr>'+c.map(x=>inT==='h'?`<th>${inl(x)}</th>`:`<td>${inl(x)}</td>`).join('')+'</tr>';inT='b';continue}if(inT){h+='</table>';inT=false}
  if(l.startsWith('- ')){if(!inL){h+='<ul>';inL=true}h+=`<li>${inl(l.slice(2))}</li>`;continue}if(inL){h+='</ul>';inL=false}
  if(l.startsWith('## '))h+=`<h2>${inl(l.slice(3))}</h2>`;else if(l.startsWith('# '))h+=`<h1>${inl(l.slice(2))}</h1>`;else if(l.trim())h+=`<p>${inl(l)}</p>`}
 return h+(inT?'</table>':'')+(inL?'</ul>':'')}
function files(){const R=release();const slug=ST.D.name.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')||'dataset';
 const stmt=ST.stmt??statement();const recipe=JSON.stringify({tool:'Clearset',version:1,columns:ST.D.cols,rules:ST.C.map(c=>({name:c.name,role:c.role,action:c.act,date_use:c.mode,relative_to:c.ref==null?null:ST.C[c.ref].name,keep_detail:c.prio,level:c.level})),options:ST.opt},null,2);
 const readme=`# ${ST.D.name}\n\nDe-identified with Clearset on ${new Date().toISOString().slice(0,10)}.\n\nFiles\n- ${slug}_deidentified.csv: the released data, ${R.rows.length} rows\n- codebook.csv: each variable, how it was changed and the values it holds\n- deidentification_report.md: risk before and after, and every step taken\n- clearset_rules.json: the rules, to apply the same steps to the next wave of data\n\nData availability statement\n\n${stmt}\n`;
 const F=[{name:`${slug}_deidentified.csv`,data:toCSV(R.cols,R.rows),d:'The released data',t:'CSV'},{name:'codebook.csv',data:codebook(R),d:'Each variable, how it was changed and its values',t:'CSV'},{name:'deidentification_report.md',data:reportMD(R),d:'For your ethics board, privacy office or repository',t:'MD'},{name:'README.md',data:readme,d:'What is in the package, with your data statement',t:'MD'},{name:'clearset_rules.json',data:recipe,d:'Reuse these rules for the next wave of data',t:'JSON'}];
 const key=R.key.length?{name:`${slug}_LINKING_KEY_do_not_deposit.csv`,data:toCSV(['column','original_value','code'],R.key),d:'Links codes to real IDs. Keep it on a secure drive, never in the repository.',t:'KEY'}:null;return{F,key,R,stmt}}
const size=s=>{const n=typeof s==='string'?(typeof TextEncoder!=='undefined'?new TextEncoder().encode(s).length:unescape(encodeURIComponent(s)).length):s.length;return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'};
function s6(){const{F,key,R,stmt}=files();const e=ST.res||current();
 return`<div class="panel"><div class="phead"><div><h2>Your deposit package</h2><p>${e.meets?'Everything your repository and ethics board usually ask for, in one download.':'The release does not meet your rule yet. You can still download, and the report will say so.'}</p></div><button class="btn acc" data-act="zip">Download package (.zip)</button></div>
 <div class="files">${F.map((f,x)=>`<div class="file"><div class="fi">${f.t}</div><div class="meta"><b>${esc(f.name)}</b><p>${esc(f.d)} · ${size(f.data)}</p></div><button class="btn sm line" data-dl="${x}">Download</button></div>`).join('')}
 ${key?`<div class="file key"><div class="fi" style="background:#fde6d8;color:var(--acc2)">KEY</div><div class="meta"><b>${esc(key.name)}</b><p>${esc(key.d)} · ${size(key.data)}</p></div><button class="btn sm" data-dl="key">Download separately</button></div>`:''}</div>
 ${key?'<p class="note" style="margin-top:10px">The linking key is not in the zip on purpose.</p>':''}</div>
 <div class="panel"><p class="sub">Data availability statement</p><textarea id="stmt" aria-label="Data availability statement" style="min-height:120px;font-family:Geist,sans-serif;font-size:15px">${esc(stmt)}</textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn sm line" data-act="copystmt">Copy</button><span class="note" style="align-self:center">Fill in the parts in [brackets]. Your edits go into the README.</span></div></div>
 <div class="panel"><p class="sub">Report preview</p><div class="report">${md2html(F[2].data)}</div>${nav(5,0)}</div>`}

/* ---------- render & events ---------- */
function render(){const h=location.hash.slice(1)||'home';let html;
 if(h==='app'){if(!ST.D)ST.step=1;html=ws()}else{html=home()}
 $('#main').innerHTML=html;document.querySelectorAll('nav.links a').forEach(a=>{const on=(a.dataset.n===h)||(h==='home'&&a.dataset.n==='home');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(h==='pricing'||h==='compare'||h==='how'){const el=document.getElementById(h);el&&el.scrollIntoView()}
 const dz=$('#drop');if(dz){['dragenter','dragover'].forEach(t=>dz.addEventListener(t,ev=>{ev.preventDefault();dz.classList.add('over')}));['dragleave','drop'].forEach(t=>dz.addEventListener(t,ev=>{ev.preventDefault();dz.classList.remove('over')}));dz.addEventListener('drop',ev=>{const f=ev.dataTransfer?.files?.[0];f&&readFile(f)})}}
function readFile(f){if(f.size>50*1048576){toast('That file is over 50 MB. Split it or ask us about the Institution plan.');return}const r=new FileReader();r.onload=()=>{const p=parseCSV(String(r.result));load(f.name.replace(/\.[^.]+$/,''),p.cols,p.rows)};r.onerror=()=>toast('The browser could not read that file');r.readAsText(f)}
async function saveFile(name,data){let d=null;try{if(window.claude&&claude.use)d=await claude.use('downloads')}catch(e){}
 if(d){try{await d.save({filename:name,data});toast('Saved '+name)}catch(e){toast(e&&e.code==='declined'?'Download cancelled':e&&e.code==='rejected_extension'?'This file type cannot be saved here':'Saving is not available in this view')}return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Saved '+name)}catch(e){toast('Saving is not available in this view')}}
const go=n=>{ST.step=n;if(n===4&&!ST.search&&model().Q.length){runSearch();return}render();scrollTo(0,0)};
document.addEventListener('click',e=>{const t=e.target.closest('[data-act],[data-step],[data-bill],[data-dl]');if(!t)return;const a=t.dataset.act;
 if(t.dataset.step){const n=+t.dataset.step;if(n>1&&!ST.D)return;go(n);return}
 if(t.dataset.bill){ST.annual=t.dataset.bill==='y';render();return}
 if(a==='sample'){const s=sample();location.hash='app';load(s.name,s.cols,s.rows);toast('Sample study loaded: 1,000 made-up participants')}
 if(a==='paste'){const b=$('#pastebox');b.hidden=!b.hidden;b.hidden||$('#pasted').focus()}
 if(a==='parsepaste'){const p=parseCSV($('#pasted').value);load('Pasted data',p.cols,p.rows)}
 if(a==='unload'){ST.D=null;ST.C=[];ST.M=null;ST.search=null;ST.step=1;render()}
 if(a==='applysaved')applySaved();
 if(a==='search')runSearch(()=>{ST.step=4});
 if(a==='plan')toast('Plans open soon. Everything is unlocked in this preview.');
 if(a==='copystmt'){const v=$('#stmt').value;try{navigator.clipboard.writeText(v).then(()=>toast('Copied'),()=>toast('Copy was blocked by the browser'))}catch(x){toast('Copy was blocked by the browser')}}
 if(a==='zip'){const{F}=files();saveFile(`${F[0].name.replace('_deidentified.csv','')}_deposit_package.zip`,zip(F.map(f=>({name:f.name,data:f.data}))))}
 if(t.dataset.dl){const{F,key}=files();const f=t.dataset.dl==='key'?key:F[+t.dataset.dl];f&&saveFile(f.name,f.data)}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='file'&&t.files[0]){readFile(t.files[0]);return}
 if(t.dataset.c!=null&&t.dataset.k){const c=ST.C[+t.dataset.c],k=t.dataset.k;
  if(k==='mode'){const[m,r]=t.value.split(':');c.mode=m;c.ref=r==null?null:+r;if(m==='relative'&&c.role==='quasi')c.role='other';if(m!=='relative'&&c.role==='other'&&c.sh===3)c.role='quasi'}
  else if(k==='prio')c.prio=+t.value;else{c[k]=t.value;if(k==='role'){if(t.value==='direct')c.act=c.sh===18?'code':'remove';if(t.value==='text')c.act='redact';if(t.value==='quasi'&&!c.prio)c.prio=2}}
  dirty();if(k==='prio'&&ST.step===4){runSearch();return}ST.search=k==='prio'?ST.search:null;render();return}
 if(t.name==='preset'){ST.opt.preset=t.value;ST.opt.k=PRESETS[t.value].k;ST.search=null;dirty();render();return}
 if(t.dataset.opt){const k=t.dataset.opt;ST.opt[k]=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value;ST.search=null;dirty();render();return}
 if(t.dataset.an){ST[t.dataset.an]=+t.value;render();return}
 if(t.dataset.q){render();const el=document.querySelector(`[data-q="${t.dataset.q}"]`);el&&el.focus()}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.q){const i=+t.dataset.q,j=+t.dataset.j;ST.C[i].level=+t.value;ST.res=null;current();saveRules();const s=$('#sticky');if(s)s.innerHTML=sticky();const d=document.querySelector(`#qc-${i} .dyn`);if(d)d.innerHTML=qdyn(i,j)}
 if(t.id==='stmt')ST.stmt=t.value;
 if(t.dataset.opt&&t.type==='range'){const b=t.parentElement.querySelector('b');if(b)b.textContent=t.value+(t.dataset.opt==='supp'?'%':'')}});
const tip=$('#tip');tip.style.position='fixed';
document.addEventListener('mousemove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){tip.style.opacity=0;return}tip.textContent=t.dataset.tip;tip.style.left=e.clientX+'px';tip.style.top=(e.clientY-8)+'px';tip.style.opacity=1});
addEventListener('hashchange',()=>{render();if(!['pricing','compare','how'].includes(location.hash.slice(1)))scrollTo(0,0)});
render();
window.__clearset=ST;
})();
