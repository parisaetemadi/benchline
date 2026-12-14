const ENG=(()=>{
const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const REF_YEAR=new Date().getFullYear();

function sniff(text){const line=text.split(/\r?\n/)[0]||'';const c={',':0,'\t':0,';':0};let q=false;for(const ch of line){if(ch==='"')q=!q;else if(!q&&ch in c)c[ch]++}return Object.entries(c).sort((a,b)=>b[1]-a[1])[0][1]?Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]:','}
function parseCSV(text){text=text.replace(/^﻿/,'');const d=sniff(text);const rows=[];let row=[],f='',q=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"'&&f==='')q=true;else if(c===d){row.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';rows.push(row);row=[]}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}
 const rs=rows.filter(r=>r.some(v=>v.trim()!==''));if(!rs.length)return{cols:[],rows:[]};
 const seen={};const cols=rs[0].map((h,i)=>{let n=h.trim()||'column_'+(i+1);if(seen[n])n+='_'+(++seen[n]);else seen[n]=1;return n});
 return{cols,rows:rs.slice(1).map(r=>cols.map((_,i)=>(r[i]??'').trim()))}}
function toCSV(cols,rows){const q=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s)&&!/^-?\d/.test(s))s="'"+s;return/[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};return[cols,...rows].map(r=>r.map(q).join(',')).join('\r\n')+'\r\n'}

/* ---------- sample study ---------- */
function sample(n=1000,seed=20261214){const R=rng(seed),pick=a=>a[Math.floor(R()*a.length)],w=(a)=>{let t=R()*a.reduce((s,x)=>s+x[1],0);for(const x of a){t-=x[1];if(t<=0)return x[0]}return a[0][0]};
 const norm=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
 const F=['Ava','Liam','Olivia','Noah','Emma','Ethan','Sophia','Lucas','Mia','Mason','Amelia','Arjun','Priya','Wei','Mei','Omar','Layla','Diego','Sofia','Kenji','Aiko','Hamza','Zara','Ravi','Nadia','Owen','Chloe','Jack','Leah','Mateo','Isla','Yusuf','Hana','Felix','Grace','Tariq','Ingrid','Malik','Rosa','Theo'];
 const L=['Nguyen','Smith','Patel','Brown','Wilson','Chen','Singh','Martin','Lee','Taylor','Wong','Anderson','Ali','Thomas','Garcia','Kim','Roy','Gagnon','Tremblay','Campbell','Khan','Fraser','Lopez','Ibrahim','Hughes','Novak','Sato','Okafor','Moreau','Larsen'];
 const PC=[['T2P','Calgary',8],['T2R','Calgary',7],['T2S','Calgary',6],['T2T','Calgary',6],['T2N','Calgary',7],['T2E','Calgary',6],['T3A','Calgary',6],['T3E','Calgary',5],['T2W','Calgary',5],['T5K','Edmonton',6],['T5J','Edmonton',5],['T6E','Edmonton',5],['T6G','Edmonton',4],['T4N','Red Deer',3],['T1J','Lethbridge',3],['T1L','Banff',1],['T0L','Okotoks',1.4],['T0M','Didsbury',1],['T0K','Cardston',0.6],['T0C','Wetaskiwin',0.5]];
 const LET='ABCEGHJKLMNPRSTVWXYZ',DG='0123456789';
 const cols=['participant_id','full_name','email','phone','health_card','date_of_birth','sex','postal_code','city','education','employment','household_income','consent_date','visit_date','height_cm','weight_kg','diagnosis','phq9','sleep_hours','notes'];
 const rows=[];const iso=d=>d.toISOString().slice(0,10);
 for(let i=0;i<n;i++){const fn=pick(F),ln=pick(L);
  const age=Math.min(96,Math.max(18,Math.round(w([[24,3],[34,3],[46,3],[58,3],[70,2],[82,0.8],[91,0.25]])+norm()*5)));
  const consent=new Date(Date.UTC(2025,8,1)+Math.floor(R()*420)*864e5);
  const dob=new Date(consent.getTime()-(age*365.25+R()*360)*864e5);
  const visit=new Date(consent.getTime()+(7+Math.floor(R()*34))*864e5);
  const sex=w([['F',56],['M',43],['Intersex',0.6],['Prefer not to say',0.8]]);
  const pc=w(PC.map(p=>[p,p[2]]));const ldu=pick(DG)+pick(LET)+pick(DG);
  const ed=w([['High school',22],['College or trade',27],["Bachelor's",33],['Graduate degree',18]]);
  const emp=age>66?w([['Retired',80],['Employed',15],['On leave',5]]):age<24?w([['Student',60],['Employed',35],['Unemployed',5]]):w([['Employed',78],['Unemployed',8],['On leave',6],['Student',8]]);
  const inc=w([['Under $40k',16],['$40k to $79k',27],['$80k to $119k',26],['$120k or more',22],['Prefer not to say',9]]);
  const diag=w([['None',58],['Insomnia',24],['Sleep apnea',13],['Restless legs',4],['Narcolepsy',1]]);
  let phq=Math.round(Math.max(0,Math.min(27,6+norm()*4.5+(diag==='Insomnia'?3:0)+(inc==='Under $40k'?1.5:0))));
  const sleep=Math.max(3.5,Math.min(10.5,7.6-0.13*phq+(diag==='Sleep apnea'?-0.3:0)+norm()*0.8)).toFixed(1);
  const h=Math.round(sex==='M'?176+norm()*7:163+norm()*6.5),wt=Math.round((h/100)**2*(24.5+norm()*4.2+(diag==='Sleep apnea'?4:0)));
  const ph=pick(['403','587','780','825'])+'-555-01'+String(Math.floor(R()*100)).padStart(2,'0');
  const email=(fn+'.'+ln).toLowerCase()+(R()<0.4?Math.floor(R()*90+10):'')+'@example.com';
  const notes=R()<0.34?pick([
   `Called ${fn} at ${ph} to confirm the visit.`,`Prefers email, ${email}.`,`Rescheduled from ${iso(new Date(visit.getTime()-7*864e5))}.`,
   `${fn}'s partner attended the first session.`,`Lives near ${pc[0]} ${ldu}, gave directions.`,`Dr. ${pick(L)} referred ${fn} to the study.`,
   'Completed all questionnaires.','Left early, will finish the survey online.','Asked for a copy of the consent form.','Device returned on time.']):'';
  rows.push(['SLP-'+String(1001+i),fn+' '+ln,email,ph,String(Math.floor(1e8+R()*9e8)),iso(dob),sex,pc[0]+' '+ldu,pc[1],ed,emp,inc,iso(consent),iso(visit),String(h),String(wt),diag,String(phq),sleep,notes])}
 return{name:'Sleep and mood study (sample)',cols,rows}}

/* ---------- detection ---------- */
const RX={email:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,phone:/^\+?1?[\s.-]?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/,pca:/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i,fsa:/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]$/i,zip:/^\d{5}(-\d{4})?$/,
 date:/^(\d{4})-(\d{1,2})-(\d{1,2})$|^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,num:/^-?\d+(\.\d+)?$/,ip:/^\d{1,3}(\.\d{1,3}){3}$/,url:/^https?:\/\//i};
function parseDate(v){const m=RX.date.exec(v);if(!m)return null;const y=+(m[1]||m[6]),mo=+(m[2]||m[4]),d=+(m[3]||m[5]);if(mo<1||mo>12||d<1||d>31)return null;return{y,m:mo,d}}
const share=(vals,f)=>vals.length?vals.filter(f).length/vals.length:0;
function detect(name,values){const h=name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const v=values.filter(x=>x!=='');const n=v.length;const s=v.slice(0,400);
 const uniq=new Set(v).size/Math.max(1,n),avgLen=s.reduce((a,x)=>a+x.length,0)/Math.max(1,s.length);
 const has=re=>re.test(h);let type='category',role='other',why='',sh=null;
 const pct=f=>Math.round(share(s,f)*100);
 if(!n){return{type:'empty',role:'remove',why:'Column is empty',sh:null}}
 if(pct(x=>RX.email.test(x))>=80){type='email';role='direct';why=`${pct(x=>RX.email.test(x))}% look like email addresses`;sh=6}
 else if(has(/\b(ip|ip address)\b/)||pct(x=>RX.ip.test(x))>=80){type='ip';role='direct';why='Looks like IP addresses';sh=15}
 else if(pct(x=>RX.url.test(x))>=80){type='url';role='direct';why='Looks like web addresses';sh=14}
 else if(has(/phone|mobile|cell|tel|fax/)||pct(x=>RX.phone.test(x))>=80){type='phone';role='direct';why=has(/fax/)?'Fax numbers':'Looks like phone numbers';sh=has(/fax/)?5:4}
 else if(has(/\b(ssn|sin|social insurance|social security)\b/)){type='idnum';role='direct';why='Social insurance or security numbers';sh=7}
 else if(has(/\b(phn|hcn|health card|health number|health plan|insurance|ohip|medicare|beneficiary)\b/)){type='idnum';role='direct';why='Health card or plan numbers';sh=9}
 else if(has(/\b(mrn|medical record|chart|hospital id)\b/)){type='idnum';role='direct';why='Medical record numbers';sh=8}
 else if(has(/\b(account|acct|iban|card number)\b/)){type='idnum';role='direct';why='Account numbers';sh=10}
 else if(has(/licen[cs]e|certificate|passport/)){type='idnum';role='direct';why='Licence or certificate numbers';sh=11}
 else if(has(/\b(vin|plate|vehicle)\b/)){type='idnum';role='direct';why='Vehicle identifiers';sh=12}
 else if(has(/device|serial|imei|mac address/)){type='idnum';role='direct';why='Device identifiers';sh=13}
 else if(has(/photo|image|face|fingerprint|voice|biometric/)){type='idnum';role='direct';why='Photos or biometric data';sh=has(/photo|image|face/)?17:16}
 else if(has(/(^| )(first|last|full|given|family|sur|middle|maiden)? ?name$|^name |patient name|participant name|surname/)&&!has(/file|study|site|drug|test|user/)){type='name';role='direct';why='Column name says it holds names';sh=1}
 else if(pct(x=>RX.pca.test(x))>=80){type='pca';role='quasi';why='Canadian postal codes';sh=2}
 else if(pct(x=>RX.fsa.test(x))>=80&&has(/postal|fsa|post/)){type='pca';role='quasi';why='First 3 characters of Canadian postal codes';sh=2}
 else if(pct(x=>RX.zip.test(x))>=80&&has(/zip|postal/)){type='zip';role='quasi';why='US ZIP codes';sh=2}
 else if(pct(x=>!!parseDate(x))>=80){type='date';role='quasi';const birth=has(/birth|dob|born/);why=birth?'Birth dates':'Dates linked to a person';sh=3}
 else if(pct(x=>RX.num.test(x))>=95){const nums=s.map(Number);const mx=Math.max(...nums),mn=Math.min(...nums),int=nums.every(Number.isInteger);
  if(has(/(^| )age( |$)|age years|age at/)&&mn>=0&&mx<=125){type='age';role='quasi';why='Ages';sh=3}
  else if(uniq>0.97&&int&&(n>20||has(/(^| )id$/))&&(has(/(^| )id$|(^| )id |record|subject|participant|patient|study id|code/)||String(mx).length>=8)){type='idnum';role='direct';why='Unique number for each row';sh=18}
  else if(has(/zip/)){type='zip';role='quasi';why='ZIP codes';sh=2}
  else{type='number';role=has(/income|salary|year/)?'quasi':'other';why=role==='quasi'?'Number that others may know about a person':has(/weight|height|bmi/)?'Body measurement. Mark it as a trait if others could know it':'Measured value'}}
 else if(uniq>0.97&&n>20&&avgLen<20&&has(/(^| )id$|(^| )id |identifier|record|subject|participant|patient|study id|code|key/)){type='idnum';role='direct';why='Unique code for each row';sh=18}
 else if(avgLen>28&&uniq>0.4){type='text';role='text';why='Free text that may mention people';sh=18}
 else{type='category';const q=has(/sex|gender|city|town|region|province|state|county|country|ethnic|race|education|occupation|job|employ|marital|income|language|religion|birth ?place|site/);
  const sens=has(/diag|condition|disease|disorder|medic|drug|hiv|cancer|pregnan|result|outcome|treat|symptom/);
  role=q?'quasi':sens?'sensitive':'other';why=q?(has(/city|town|region|county/)?'Place a person lives':'Trait others may know about a person'):sens?'Health information about a person':`${new Set(v).size} different values`;
  if(q&&has(/city|town|county/))sh=2}
 if(role==='other'&&has(/diag|phq|gad|score|result|outcome|sleep|mood|scale|symptom/))role='sensitive';
 const prio=role!=='quasi'?2:(type==='age'||(type==='date'&&/birth|dob|born/i.test(name))||/sex|gender/.test(h))?8:type==='date'?1:2;
 return{type,role,why,sh,prio}}

/* ---------- hierarchies ---------- */
const PROV={A:'Newfoundland and Labrador',B:'Nova Scotia',C:'Prince Edward Island',E:'New Brunswick',G:'Quebec',H:'Quebec',J:'Quebec',K:'Ontario',L:'Ontario',M:'Ontario',N:'Ontario',P:'Ontario',R:'Manitoba',S:'Saskatchewan',T:'Alberta',V:'British Columbia',X:'NWT and Nunavut',Y:'Yukon'};
const ZIP3=new Set(['036','059','102','203','205','369','556','692','821','823','878','879','884','893']);
function niceStep(range,target){const raw=range/target;const p=10**Math.floor(Math.log10(raw||1));for(const m of[1,2,2.5,5,10])if(raw<=m*p)return m*p;return 10*p}
function hierarchy(col,values,ctx){const t=col.type;const STAR='*';
 if(t==='date'){const birth=/birth|dob|born/i.test(col.name);const top=REF_YEAR-90;
  const names=['Exact date','Month and year','Year','5-year range','10-year range','Removed'];
  return{names,f:(v,l)=>{if(v==='')return'';if(l>=5)return STAR;const d=parseDate(v);if(!d)return STAR;
   if(birth&&d.y<=top)return`${top} or earlier`;const p2=x=>String(x).padStart(2,'0');
   return l===0?`${d.y}-${p2(d.m)}-${p2(d.d)}`:l===1?`${d.y}-${p2(d.m)}`:l===2?`${d.y}`:l===3?`${Math.floor(d.y/5)*5} to ${Math.floor(d.y/5)*5+4}`:`${Math.floor(d.y/10)*10}s`}}}
 if(t==='age'){const names=['Exact age (90+ grouped)','5-year bands','10-year bands','20-year bands','Removed'];
  return{names,f:(v,l)=>{if(v==='')return'';if(l>=4)return STAR;const a=Math.floor(+v);if(isNaN(a))return STAR;if(a>=90)return'90+';if(l===0)return String(a);const b=[0,5,10,20][l];const lo=Math.floor(a/b)*b;return`${lo} to ${Math.min(89,lo+b-1)}`}}}
 if(t==='pca'){const names=['Full postal code','First 3 characters','Province, urban or rural','Province','Removed'];
  return{names,f:(v,l)=>{if(v==='')return'';if(l>=4)return STAR;const z=v.toUpperCase().replace(/[\s-]/g,'');const P=PROV[z[0]]||'Unknown';
   if(l===0)return z.length>=6?z.slice(0,3)+' '+z.slice(3,6):z;if(l===1)return z.slice(0,3);if(l===2)return P+(z[1]==='0'?', rural':', urban');return P}}}
 if(t==='zip'){const names=['5-digit ZIP','3-digit ZIP (small areas to 000)','Removed'];
  return{names,f:(v,l)=>{if(v==='')return'';if(l>=2)return STAR;const z=v.replace(/\D/g,'').padStart(5,'0');if(l===0)return z.slice(0,5);const p=z.slice(0,3);return ZIP3.has(p)?'000':p}}}
 if(t==='number'||t==='age'){const nums=values.filter(x=>x!==''&&!isNaN(+x)).map(Number);const mn=Math.min(...nums),mx=Math.max(...nums);const st=niceStep(mx-mn,12);
  const dec=st<1?String(st).split('.')[1].length:0;const names=['Exact value',`Ranges of ${st}`,`Ranges of ${+(st*2).toFixed(dec)}`,`Ranges of ${+(st*4).toFixed(dec)}`,'Removed'];
  return{names,f:(v,l)=>{if(v==='')return'';if(l>=4)return STAR;const x=+v;if(isNaN(x))return STAR;if(l===0)return v;const b=st*[0,1,2,4][l];const lo=Math.floor(x/b)*b;return`${+lo.toFixed(dec)} to ${+(lo+b).toFixed(dec)}`}}}
 const counts={};values.forEach(x=>counts[x]=(counts[x]||0)+1);
 const names=['Exact value','Rare values grouped as Other','Removed'];
 return{names,f:(v,l)=>{if(v==='')return'';if(l>=2)return STAR;if(l===1&&counts[v]<ctx.k)return'Other';return v}}}

/* ---------- free text ---------- */
function textScanner(nameTokens){const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const toks=[...new Set(nameTokens.filter(t=>t.length>=3&&/^[A-Z]/.test(t)))].sort((a,b)=>b.length-a.length).map(esc);
 const R=[['EMAIL',/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],['URL',/https?:\/\/\S+/gi],['PHONE',/(\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g],
  ['POSTAL',/\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d\b/gi],['DATE',/\b(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? \d{1,2}(st|nd|rd|th)?,? \d{4})\b/g],
  ['ID',/\b\d{8,}\b/g],['NAME',/\b(Dr|Mr|Mrs|Ms|Mx)\.? [A-Z][a-z]+/g]];
 if(toks.length)R.push(['NAME',new RegExp('\\b('+toks.join('|')+')\\b','g')]);
 return{find:s=>{const hits={};for(const[k,re]of R){re.lastIndex=0;const m=s.match(re);if(m)hits[k]=(hits[k]||0)+m.length}return hits},
  redact:s=>{let o=s;for(const[k,re]of R){re.lastIndex=0;o=o.replace(re,'['+k+']')}return o}}}

/* ---------- risk engine ---------- */
function makeModel(D,C,opt){const N=D.rows.length;const Q=C.map((c,i)=>i).filter(i=>C[i].role==='quasi'&&C[i].mode!=='relative');
 const S=C.map((c,i)=>i).filter(i=>C[i].role==='sensitive');const H={},cache={};
 Q.forEach(i=>{H[i]=hierarchy(C[i],D.rows.map(r=>r[i]),opt)});
 const codes=(i,l)=>{const key=i+':'+l;if(cache[key])return cache[key];const map=new Map(),arr=new Int32Array(N),lab=[];
  for(let r=0;r<N;r++){const g=H[i].f(D.rows[r][i],l);let c=map.get(g);if(c===undefined){c=lab.length;map.set(g,c);lab.push(g)}arr[r]=c}
  return cache[key]={arr,lab,d:lab.length}};
 const max=Q.map(i=>H[i].names.length-1),floor=Q.map(i=>opt.floorOf?opt.floorOf(C[i],H[i]):0);
 const numOf=i=>{const t=C[i].type;return D.rows.map(r=>{const v=r[i];if(v==='')return NaN;if(t==='date'){const d=parseDate(v);return d?Date.UTC(d.y,d.m-1,d.d)/864e5:NaN}return(t==='age'||t==='number')?+v:NaN})};
 const ent=arr=>{const c=new Map();for(const x of arr)c.set(x,(c.get(x)||0)+1);let h=0;for(const v of c.values()){const p=v/arr.length;h-=p*Math.log(p)}return h};
 const lc=new Map();const lossOf=(j,l)=>{const key=j+':'+l;if(lc.has(key))return lc.get(key);const i=Q[j];let loss;
  if(['date','age','number'].includes(C[i].type)){const x=numOf(i),g=codes(i,l).arr;let n=0,m=0;x.forEach(v=>{if(!isNaN(v)){n++;m+=v}});m/=n||1;const sum=new Map(),cnt=new Map();let tot=0;
   x.forEach((v,r)=>{if(isNaN(v))return;tot+=(v-m)**2;sum.set(g[r],(sum.get(g[r])||0)+v);cnt.set(g[r],(cnt.get(g[r])||0)+1)});let btw=0;for(const[k,sv]of sum){const c=cnt.get(k);btw+=c*(sv/c-m)**2}
   loss=tot?1-btw/tot:0}else{const h0=ent(codes(i,0).arr);loss=h0?1-ent(codes(i,l).arr)/h0:0}
  loss=Math.min(1,Math.max(0,loss));if(l===max[j])loss=1;lc.set(key,loss);return loss};
 const wts=Q.map(i=>C[i].prio||2);
 function evaluate(lv){const cs=Q.map((i,j)=>codes(i,lv[j]).arr);const keys=new Array(N),cnt=new Map();
  for(let r=0;r<N;r++){let k='';for(let j=0;j<cs.length;j++)k+=cs[j][r]+',';keys[r]=k;cnt.set(k,(cnt.get(k)||0)+1)}
  let lbad=new Set();if(opt.l>1&&S.length){const div=new Map();for(let r=0;r<N;r++){let m=div.get(keys[r]);if(!m){m=S.map(()=>new Set());div.set(keys[r],m)}S.forEach((si,x)=>m[x].add(D.rows[r][si]))}
   for(const[k,m]of div)if(m.some(s=>s.size<opt.l))lbad.add(k)}
  const supp=new Uint8Array(N);let bad=0,uniques=0,atRisk=0;
  for(let r=0;r<N;r++){const c=cnt.get(keys[r]);if(c===1)uniques++;if(c<opt.k)atRisk++;if(c<opt.k||lbad.has(keys[r])){supp[r]=1;bad++}}
  const valid=bad<=Math.floor(opt.supp*N)&&bad<N;const sizes=[];const kept=new Map();
  for(let r=0;r<N;r++)if(!(valid&&supp[r]))kept.set(keys[r],(kept.get(keys[r])||0)+1);
  for(const v of kept.values())sizes.push(v);const keptN=valid?N-bad:N;
  const minSize=sizes.length?Math.min(...sizes):0;
  const loss=(Q.reduce((a,_,j)=>a+wts[j]*lossOf(j,lv[j]),0)/Math.max(1,wts.reduce((a,b)=>a+b,0)))+(valid?bad/N:1);
  let lMin=null;if(S.length){const div=new Map();for(let r=0;r<N;r++){if(valid&&supp[r])continue;let m=div.get(keys[r]);if(!m){m=S.map(()=>new Set());div.set(keys[r],m)}S.forEach((si,x)=>m[x].add(D.rows[r][si]))}
   lMin=Infinity;for(const m of div.values())for(const s of m)lMin=Math.min(lMin,s.size);if(lMin===Infinity)lMin=null}
  return{lv:lv.slice(),valid,bad,supp:valid?supp:new Uint8Array(N),keptN,classes:sizes.length,minSize,maxRisk:minSize?1/minSize:1,avgRisk:keptN?sizes.length/keptN:1,
   uniques,uniquePct:uniques/N,atRisk,sizes,loss,lMin,lbad:lbad.size,meets:valid&&minSize>=opt.k}}
 function optimize(){const lo=floor.map((f,j)=>Math.min(f,max[j]));const total=max.reduce((a,m,j)=>a*(m-lo[j]+1),1);let evals=0;const memo=new Map();
  const ev=lv=>{const k=lv.join(',');let e=memo.get(k);if(!e){e=evaluate(lv);evals++;memo.set(k,e)}return e};
  const better=(a,b)=>!b||(a.valid&&!b.valid)||(a.valid===b.valid&&(a.loss<b.loss-1e-12||(Math.abs(a.loss-b.loss)<1e-12&&a.bad<b.bad)));
  if(Q.length===0){const e=evaluate([]);e.evals=1;e.method='none';return e}
  if(total<=3000&&total*N<=5e6){let best=null;const lv=lo.slice();for(;;){const e=ev(lv);if(e.valid&&better(e,best))best=e;let j=0;while(j<lv.length&&++lv[j]>max[j]){lv[j]=lo[j];j++}if(j===lv.length)break}
   if(best){best.evals=evals;best.method='every combination';best.total=total;return best}}
  const refine=e=>{let improved=true;while(improved){improved=false;let cand=null;
    for(let j=0;j<Q.length;j++){if(e.lv[j]<=lo[j])continue;const n=e.lv.slice();n[j]--;const f=ev(n);if(f.valid&&better(f,cand||e))cand=f;
     for(let x=0;x<Q.length;x++){if(x===j||n[x]>=max[x])continue;const m=n.slice();m[x]++;const g=ev(m);if(g.valid&&better(g,cand||e))cand=g}}
    if(cand&&better(cand,e)){e=cand;improved=true}}return e};
  let top=ev(max.slice());if(top.valid){let beam=[top];const B=N>3000?2:4;while(beam.length){const next=new Map();for(const e of beam)for(let j=0;j<Q.length;j++){if(e.lv[j]<=lo[j])continue;const n=e.lv.slice();n[j]--;const k=n.join(',');if(next.has(k))continue;const f=ev(n);if(f.valid){next.set(k,f);if(better(f,top))top=f}}
    beam=[...next.values()].sort((a,b)=>a.loss-b.loss).slice(0,B)}}
  let up=ev(lo.slice()),guard=0;while(!up.valid&&guard++<300){let pick=null;for(let j=0;j<Q.length;j++){if(up.lv[j]>=max[j])continue;const n=up.lv.slice();n[j]++;const f=ev(n);const sc=(up.bad-f.bad+1)/(Math.max(0.001,lossOf(j,n[j])-lossOf(j,up.lv[j])));if(!pick||(f.valid&&!pick.f.valid)||(f.valid===pick.f.valid&&sc>pick.sc))pick={f,sc}}if(!pick)break;up=pick.f}
  let best=null;for(const s of[top,up]){const r=s.valid?refine(s):s;if(better(r,best))best=r}
  best.evals=evals;best.method='guided search';best.total=total;return best}
 const driver=()=>{const used=new Set(),out=[];let prev=0;while(used.size<Q.length){let best=null;for(let j=0;j<Q.length;j++){if(used.has(j))continue;const lv=Q.map((_,x)=>used.has(x)||x===j?0:max[x]);const e=evaluate(lv);if(!best||e.uniquePct>best.u)best={j,u:e.uniquePct}}
  used.add(best.j);out.push({i:Q[best.j],name:C[Q[best.j]].name,cum:best.u,add:best.u-prev});prev=best.u}return out};
 return{Q,S,H,max,floor,codes,evaluate,optimize,driver,lossOf,N}}

/* ---------- sha-free random codes, zip ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],central=[];let off=0;const d=new Date();
 const tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
 for(const f of files){const nm=enc.encode(f.name),b=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(b);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),nm,b);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,b.length,true);c.setUint32(24,b.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  central.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+b.length}
 const cs=central.reduce((a,x)=>a+x.length,0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 const all=[...parts,...central,new Uint8Array(e.buffer)];const out=new Uint8Array(all.reduce((a,x)=>a+x.length,0));let p=0;for(const x of all){out.set(x,p);p+=x.length}return out}
function randCode(n){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const b=new Uint8Array(n);(globalThis.crypto&&crypto.getRandomValues)?crypto.getRandomValues(b):b.forEach((_,i)=>b[i]=Math.floor(Math.random()*256));return[...b].map(x=>A[x%32]).join('')}

return{rng,parseCSV,toCSV,sample,detect,parseDate,hierarchy,textScanner,makeModel,zip,crc32,randCode,PROV,ZIP3,REF_YEAR}})();
if(typeof module!=='undefined')module.exports=ENG;
