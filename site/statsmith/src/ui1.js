
/* ================= Statsmith UI ================= */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2','#ec4647'];
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)};
const store={get(k,d){try{const v=localStorage.getItem('sm_'+k);return v?JSON.parse(v):d}catch(e){return store.m[k]!==undefined?store.m[k]:d}},set(k,v){store.m[k]=v;try{localStorage.setItem('sm_'+k,JSON.stringify(v))}catch(e){}},m:{}};
async function copy(text,msg){try{await navigator.clipboard.writeText(text);toast(msg||'Copied')}catch(e){const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'Copied')}catch(_){toast('Select the text and copy it')}ta.remove()}}
let DL=null;(async()=>{try{if(window.claude&&claude.use)DL=await claude.use('downloads')}catch(e){}})();
async function save(filename,data,mime){try{if(DL){await DL.save({filename,data});toast('Saved '+filename);return}}catch(e){}
  const b=new Blob([data],{type:mime||'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('Saved '+filename)}
/* seeded random */
function rng(seed){let s=typeof seed==='number'?seed>>>0:hashStr(String(seed));return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const rd=(x,d=1)=>Math.round(x*10**d)/10**d;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- sample datasets (generated, so they cost nothing to share) ---------- */
const SAMPLES={
 sleep:{name:'Sleep and exam scores',blurb:'140 students: sleep, study time, coffee and a final exam.',gen(seed){const r=rng(seed),rows=[];const yrs=['First','Second','Third'];
  for(let i=0;i<140;i++){const yr=yrs[Math.floor(r()*3)];const sleep=rd(clamp(7+gauss(r)*1.1,4,10),1);const study=rd(clamp(6+gauss(r)*2.6+(yr==='Third'?1.2:0),0,16),1);const caf=Math.min(5,Math.floor(Math.abs(gauss(r))*1.6+(sleep<6.5?1:0)));const phone=r()<.42?'Yes':'No';
   const score=rd(clamp(28+4.2*sleep+2.1*study-1.3*caf-(phone==='Yes'?4.5:0)+gauss(r)*7,10,100),0);rows.push([sleep,study,caf,yr,phone,score,score>=65?'Pass':'Fail'])}
  return{cols:['sleep_hours','study_hours','coffee_cups','year','phone_on_desk','exam_score','result'],types:['num','num','num','cat','cat','num','cat'],rows}}},
 plants:{name:'Fertilizer trial',blurb:'60 bean plants, three fertilizers, height after 4 weeks.',gen(seed){const r=rng(seed),rows=[];const g=[['None',21.5,3.2],['Organic',24.1,3.4],['Synthetic',26.0,4.6]];
  for(const[k,m,s]of g)for(let i=0;i<20;i++)rows.push([k,rd(m+gauss(r)*s,1),r()<.5?'Window':'Shelf']);return{cols:['fertilizer','height_cm','position'],types:['cat','num','cat'],rows}}},
 coffee:{name:'Coffee and reaction time',blurb:'24 people timed before and after one coffee.',gen(seed){const r=rng(seed),rows=[];for(let i=0;i<24;i++){const base=clamp(312+gauss(r)*38,230,420);const after=base-14+gauss(r)*17;rows.push(['P'+String(i+1).padStart(2,'0'),Math.round(base),Math.round(after),r()<.5?'Regular':'Rarely'])}return{cols:['person','rt_before_ms','rt_after_ms','coffee_habit'],types:['cat','num','num','cat'],rows}}},
 screen:{name:'Screen time survey',blurb:'200 high schoolers: screen time, sleep and exercise.',gen(seed){const r=rng(seed),rows=[];const gr=['9','10','11','12'];
  for(let i=0;i<200;i++){const g=gr[Math.floor(r()*4)];const u=r()+gr.indexOf(g)*.07;const st=u<.33?'Under 2h':u<.72?'2 to 4h':'Over 4h';const pe=st==='Under 2h'?.68:st==='2 to 4h'?.52:.34;const ex=Math.max(0,Math.min(7,Math.round(3.4-(st==='Over 4h'?1.1:st==='2 to 4h'?.4:0)+gauss(r)*1.6)));rows.push([g,st,r()<pe?'Yes':'No',ex])}
  return{cols:['grade','screen_time','sleeps_8h','exercise_days'],types:['cat','cat','cat','num'],rows}}}
};
function fromSample(id,seed){const s=SAMPLES[id],g=s.gen(seed==null?7:seed);return mkData(s.name,g.cols,g.rows.map(r=>r.map(String)),g.types,{sample:id,seed:seed==null?7:seed})}
function mkData(name,cols,rows,types,src){const D={name,src:src||null,cols:cols.map((c,j)=>({name:c,type:types?types[j]:guessType(rows.map(r=>r[j]))})),rows};return D}
function guessType(v){const f=v.filter(x=>x!==''&&x!=null);if(!f.length)return'num';const nums=f.filter(x=>isFinite(String(x).trim())&&String(x).trim()!=='');const uniq=new Set(f).size;if(nums.length/f.length>.95&&!(uniq<=2&&f.length>10&&f.every(x=>x==='0'||x==='1')))return'num';return'cat'}
function colVals(D,name){const j=D.cols.findIndex(c=>c.name===name);return D.rows.map(r=>r[j])}
const isNum=v=>v!==''&&v!=null&&isFinite(String(v).trim());
/* parse CSV/TSV/pasted */
function parseText(t){t=t.replace(/\r\n?/g,'\n').replace(/^﻿/,'');const first=t.split('\n')[0]||'';const d=(first.match(/\t/g)||[]).length>0?'\t':(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':',';
 const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===d){row.push(f);f=''}else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}else f+=c}
 if(f!==''||row.length){row.push(f);rows.push(row)}const R=rows.filter(r=>r.some(x=>x.trim()!==''));if(!R.length)return null;
 let head=R[0].map(s=>s.trim());const hasHead=head.some(h=>h&&!isNum(h));const body=(hasHead?R.slice(1):R);const w=Math.max(head.length,...body.map(r=>r.length));
 if(!hasHead)head=[];const cols=[];const seen={};for(let j=0;j<w;j++){let nm=(head[j]||'').replace(/\s+/g,'_')||('var'+(j+1));if(seen[nm])nm+='_'+(++seen[nm]);else seen[nm]=1;cols.push(nm)}
 const rows2=body.map(r=>{const o=[];for(let j=0;j<w;j++){const v=(r[j]||'').trim();o.push(/^(na|n\/a|null|nan|\.|-)$/i.test(v)?'':v)}return o});return{cols,rows:rows2}}

/* ---------- compact codes for links: S1 = deflate, S0 = plain ---------- */
const b64u={enc(bytes){let s='';for(let i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},dec(str){str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';const s=atob(str),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b}};
async function packCode(obj,prefix){const json=new TextEncoder().encode(JSON.stringify(obj));if(typeof CompressionStream!=='undefined'){try{const cs=new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));const buf=new Uint8Array(await new Response(cs).arrayBuffer());return prefix+'1.'+b64u.enc(buf)}catch(e){}}return prefix+'0.'+b64u.enc(json)}
async function unpackCode(code){code=String(code).trim().replace(/\s+/g,'');const m=code.match(/#?([A-Z]{1,3})([01])\.([A-Za-z0-9_-]+)/);if(!m)throw new Error('That code does not look right.');let bytes=b64u.dec(m[3]);
 if(m[2]==='1'){if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot open compressed codes.');const ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));bytes=new Uint8Array(await new Response(ds).arrayBuffer())}
 return{kind:m[1],obj:JSON.parse(new TextDecoder().decode(bytes))}}
/* bootstrap a dataset for one student so each student gets their own numbers */
function resample(D,seed){const r=rng(seed);const rows=D.rows.map(()=>D.rows[Math.floor(r()*D.rows.length)].slice());return{...D,rows,src:{...(D.src||{}),variant:seed}}}
function dataForCode(D){return D.src&&D.src.sample&&!D.edited?{sample:D.src.sample,seed:D.src.seed,name:D.name}:{name:D.name,cols:D.cols.map(c=>c.name),types:D.cols.map(c=>c.type),rows:D.rows}}
function dataFromCode(o){if(o.sample&&SAMPLES[o.sample])return fromSample(o.sample,o.seed);return mkData(o.name||'Shared data',o.cols,o.rows,o.types)}
