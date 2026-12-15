/* ================= app ================= */
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2200)}
function modal(html,after){const m=document.createElement('div');m.className='modal';m.innerHTML='<div role="dialog" aria-modal="true">'+html+'</div>';document.body.appendChild(m);const close=()=>m.remove();
 m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]'))close()});document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}});after&&after(m,close);return m}
const STORE='legible.doc.v1';let saveWarned=false;
function save(){try{localStorage.setItem(STORE,JSON.stringify(P.doc))}catch(e){if(!saveWarned){saveWarned=true;toast('Images are too big to keep in this browser. Use Save file to keep your work.')}}}
function load(){try{const s=localStorage.getItem(STORE);if(s){const d=JSON.parse(s);if(d&&d.v===1)return d}}catch(e){}return EX()}
const D=()=>P.doc;
let prevT=null;function changed(){D().example=false;clearTimeout(prevT);prevT=setTimeout(()=>{drawPoster();save()},90)}
function shell(){return'<header class="top"><div class="logo"><b>Legible</b><span class="hide-s">Research posters people can read from the aisle</span></div><div class="sp"></div>'+
 '<button class="btn ghost" id="bNew">New</button><button class="btn ghost hide-s" id="bEx">Example</button><button class="btn ghost" id="bOpen">Open</button><button class="btn ghost" id="bSave">Save file</button>'+
 '<button class="btn" id="bHand">Handout</button><button class="btn pri" id="bPrint">Print or PDF</button><input type="file" id="fOpen" accept=".json,application/json" hidden></header>'+
 '<div class="app"><aside class="side"><div class="tabs" role="tablist">'+[['content','Content'],['figs','Figures'],['style','Style'],['check','Check']].map(t=>'<button role="tab" data-tab="'+t[0]+'" aria-selected="'+(P.tab===t[0])+'">'+t[1]+(t[0]==='check'?'<span class="n" id="nIss"></span>':'')+'</button>').join('')+'</div><div class="pane" id="pane"></div></aside>'+
 '<main class="stage"><div class="bar"><label><input type="checkbox" id="cShow"'+(P.show?' checked':'')+'> Show problems on the poster</label><label for="rWalk">Walk-by view</label><input type="range" id="rWalk" min="0" max="6" step="0.5" value="'+P.walk+'" aria-describedby="wLab"><span id="wLab"></span><span class="sp" style="flex:1"></span><span id="sLab" class="note"></span></div><div class="canvas" id="canvas"><div class="frame" id="frame"></div></div></main></div>'}
function field(k,label,opt={}){const v=D()[k]??'';const tag=opt.area?'textarea':'input';const cnt=opt.max?'<em class="cnt" data-cnt="'+k+'"></em>':(opt.hint?'<em>'+opt.hint+'</em>':'');
 return'<label class="f"><span>'+label+cnt+'</span><'+tag+' data-k="'+k+'" '+(opt.area?'rows="'+(opt.rows||3)+'"':'value="'+esc(v)+'"')+(opt.ph?' placeholder="'+esc(opt.ph)+'"':'')+'>'+(opt.area?esc(v)+'</textarea>':'')+(opt.small?'<small>'+opt.small+'</small>':'')+'</label>'}
function contentPane(){const d=D();return field('title','Title',{max:1,area:1,rows:2,ph:'A short title in plain words'})+
 field('claim','Main finding, as one sentence',{max:1,area:1,rows:3,ph:'A 20-minute nap raised next-day recall by *14 points*',small:'This is what people read from the aisle. Put *stars* around the words to colour them.'})+
 field('authors','Authors',{ph:'Your name¹, Co-author²'})+field('affil','Affiliations',{area:1,rows:2})+field('email','Contact email',{ph:'you@university.edu'})+
 '<h3 class="h">Sections</h3><p class="note" style="margin-top:-4px">Start lines with a dash for bullets. **Two stars** make bold.</p>'+
 d.sections.map((s,i)=>'<div class="sec" data-sid="'+s.id+'"><div class="row"><input data-s="'+s.id+'" data-sf="h" value="'+esc(s.h)+'" aria-label="Section heading" placeholder="Heading">'+
  '<button class="btn xs" data-mv="-1" data-id="'+s.id+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button class="btn xs" data-mv="1" data-id="'+s.id+'" aria-label="Move down"'+(i<d.sections.length-1?'':' disabled')+'>↓</button><button class="btn xs" data-del="'+s.id+'" aria-label="Delete section">✕</button></div>'+
  '<label class="f" style="margin-bottom:8px"><span>Text<em class="cnt" data-scnt="'+s.id+'"></em></span><textarea data-s="'+s.id+'" data-sf="t" rows="5" aria-label="Section text">'+esc(s.t)+'</textarea></label>'+
  (d.figures.length?'<label class="f" style="margin:0"><span>Figure in this section</span><select data-s="'+s.id+'" data-sf="fig"><option value="">None</option>'+d.figures.map((f,j)=>'<option value="'+f.id+'"'+(s.fig===f.id?' selected':'')+'>Figure '+(j+1)+(String(d.keyFig)===String(j)?' (main figure, shown in the centre)':f.cap?': '+esc(f.cap.slice(0,40)):'')+'</option>').join('')+'</select></label>':'')+'</div>').join('')+
 '<button class="btn" id="bAddSec">Add a section</button>'+
 '<h3 class="h" style="margin-top:20px">QR code and the rest</h3>'+field('qr','Link for the QR code',{ph:'https://doi.org/…',small:'Your paper, preprint, slides or data. A DOI never breaks.'})+field('qrLabel','Words next to the QR code')+
 field('refs','References',{area:1,rows:3,small:'Two or three is enough. Full list behind the QR code.'})+field('ack','Funding and thanks',{area:1,rows:2})+
 '<div class="f"><span>Logos<em>PNG or SVG</em></span><div class="logosEd" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+(d.logos||[]).map((l,i)=>'<span style="display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);border-radius:8px;padding:4px"><img src="'+l.src+'" alt="" style="height:28px"><button class="btn xs ghost" data-dellogo="'+i+'" aria-label="Remove logo">✕</button></span>').join('')+
 '<label class="btn xs">Add a logo<input type="file" id="fLogo" accept="image/*" hidden></label></div></div>'}
function figsPane(){const d=D();return'<p class="note">Upload a figure, or type numbers for a bar chart that is drawn at the right size for print.</p>'+
 '<div class="drop" id="drop"><b>Drop images here</b><br><span class="note">PNG, JPG or SVG. Use the largest version you have.</span><br><label class="btn" style="margin-top:8px">Choose images<input type="file" id="fImg" accept="image/*" multiple hidden></label> <button class="btn" id="bChart" style="margin-top:8px">Make a bar chart</button></div>'+
 '<div class="figs" style="margin-top:14px">'+d.figures.map((f,i)=>'<div class="fig" data-fid="'+f.id+'"><div class="th" style="'+(f.src?'background-image:url('+f.src+')':'')+'">'+(f.kind==='chart'?chartSVG(f.chart||{},80,9,themeOf(d)):f.src?'':'Figure')+'</div><div>'+
  '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b>Figure '+(i+1)+(f.kind==='chart'?' · bar chart':f.nw?' · '+f.nw+'×'+f.nh+' px':'')+'</b><span><label class="note" style="font-size:13px"><input type="radio" name="kf" data-kf="'+i+'"'+(String(d.keyFig)===String(i)?' checked':'')+'> Main figure</label> <button class="btn xs ghost" data-delfig="'+f.id+'" aria-label="Delete figure">✕</button></span></div>'+
  '<label class="f" style="margin:6px 0"><span>Caption</span><input data-f="'+f.id+'" data-ff="cap" value="'+esc(f.cap)+'" placeholder="What the figure shows, in one sentence"></label>'+
  (f.kind==='chart'?'<label class="f" style="margin:6px 0"><span>Axis label</span><input data-f="'+f.id+'" data-ff="chart.y" value="'+esc(f.chart.y)+'"></label><label class="f" style="margin:6px 0"><span>Bars<em>label, value, low, high</em></span><textarea data-f="'+f.id+'" data-ff="chart.rows" rows="3">'+esc(f.chart.rows)+'</textarea><small>Low and high are optional, for error bars.</small></label>'
   :'<label class="f" style="margin:6px 0"><span>Description for screen readers</span><input data-f="'+f.id+'" data-ff="alt" value="'+esc(f.alt||'')+'"></label>')+'</div></div>').join('')+'</div>'}
function stylePane(){const d=D();const sz=sizesPt(d);return'<h3 class="h">Layout</h3><div class="figs">'+LAYOUTS.map(l=>'<button class="sw" style="width:auto;text-align:left;padding:10px" data-lay="'+l.k+'" aria-pressed="'+(d.layout===l.k)+'"><b style="font-size:14px">'+l.t+'</b><br><span class="note">'+l.s+'</span></button>').join('')+'</div>'+
 '<h3 class="h" style="margin-top:18px">Size</h3><label class="f"><span>Board size</span><select id="sSize">'+SIZES.map(s=>'<option value="'+s.k+'"'+(d.size===s.k?' selected':'')+'>'+s.t+' ('+s.s+')</option>').join('')+'</select><small>Check the size in your conference instructions.</small></label>'+
 '<div class="seg" role="group" aria-label="Orientation">'+[['land','Landscape'],['port','Portrait']].map(o=>'<button data-or="'+o[0]+'" aria-pressed="'+(d.orient===o[0])+'">'+o[1]+'</button>').join('')+'</div>'+
 '<h3 class="h" style="margin-top:18px">Colours</h3><div class="swatches">'+THEMES.map(t=>'<button class="sw" data-th="'+t.k+'" aria-pressed="'+(d.theme===t.k)+'"><i style="background:linear-gradient(90deg,'+t.bg+' 0 34%,'+t.acc+' 34% 67%,'+t.tx+' 67%);border:1px solid #ddd"></i>'+t.t+'</button>').join('')+'</div>'+
 '<h3 class="h" style="margin-top:18px">Type</h3><label class="f"><span>Typeface</span><select id="sFont">'+FONTS.map(f=>'<option value="'+f.k+'"'+(d.font===f.k?' selected':'')+'>'+f.t+' · '+f.s+'</option>').join('')+'</select></label>'+
 '<label class="f"><span>Text size<em id="scLab">'+d.scale+'%</em></span><input type="range" id="rScale" min="70" max="140" step="5" value="'+d.scale+'" style="width:100%;accent-color:var(--acc)"></label>'+
 '<button class="btn" id="bFit" style="margin-bottom:10px">Fit text to the space</button><p class="note" style="margin:-4px 0 10px">Finds the largest text size where nothing runs over the edge.</p><table class="meas" id="meas">'+measTable()+'</table>'}
function measTable(){return'<thead><tr><th>Text</th><th class="n">Size</th><th class="n">Reads from</th><th></th></tr></thead><tbody>'+measures(D()).map(m=>'<tr><td>'+m.n+'</td><td class="n">'+m.pt.toFixed(0)+' pt</td><td class="n">'+m.m.toFixed(1)+' m</td><td><span class="pill '+m.st+'">'+(m.st==='ok'?'Good':m.st==='warn'?'Small':'Too small')+'</span></td></tr>').join('')+'</tbody>'}
let LAST=null;
function checkPane(){const A=LAST||analyze(D(),$('#frame .pst'));const c=A.score>=85?'var(--good)':A.score>=60?'var(--warn)':'var(--bad)';
 return'<div class="score"><div class="ring" style="--p:'+A.score+';--c:'+c+'"><b>'+A.score+'</b></div><div><b style="font-size:16px">'+(A.err?A.err+' thing'+(A.err>1?'s':'')+' to fix before printing':A.warn?'Ready to print, with '+A.warn+' suggestion'+(A.warn>1?'s':''):'Ready to print')+'</b><div class="note">'+A.total+' words on the poster. Checks size, length, colour, figures and overflow.</div></div></div>'+
 A.I.map((x,i)=>'<div class="iss '+x.lv+'"><b>'+esc(x.t)+'</b><p>'+esc(x.p)+'</p>'+(x.fix&&x.lv!=='ok'?'<button class="btn xs" data-fix="'+i+'">Show me</button>':'')+'</div>').join('')}
function drawPane(){const p=$('#pane');p.innerHTML=P.tab==='content'?contentPane():P.tab==='figs'?figsPane():P.tab==='style'?stylePane():checkPane();paneAfter();counts()}
function counts(){const d=D();$$('[data-cnt]').forEach(e=>{const k=e.dataset.cnt,w=words(d[k]);const lim=k==='title'?15:20;e.textContent=w+' words';e.classList.toggle('over',w>(k==='title'?20:25))});
 $$('[data-scnt]').forEach(e=>{const s=d.sections.find(x=>x.id===e.dataset.scnt);const w=s?words(s.t):0;e.textContent=w+' words';e.classList.toggle('over',w>150)})}
function fit(){const fr=$('#frame'),cv=$('#canvas'),pst=$('#frame .pst');if(!pst)return;const{w,h}=sizeOf(D());const W=w*MM,H=h*MM;let s;
 if(P.walk>0){s=.6/P.walk;$('#wLab').textContent='From about '+P.walk+' m, with this screen at arm\'s length'}else{const cw=Math.max(200,(cv.clientWidth||900)-56),ch=Math.max(200,(cv.clientHeight||700)-56);s=Math.min(cw/W,ch/H);$('#wLab').textContent='Off'}
 pst.style.transform='scale('+s+')';pst.style.transformOrigin='0 0';fr.style.width=(W*s)+'px';fr.style.height=(H*s)+'px';fr.classList.toggle('walk',P.walk>0);$('#sLab').textContent=(SIZES.find(x=>x.k===D().size)||{}).t+' '+(D().orient==='land'?'landscape':'portrait')+' · shown at '+Math.round(s*100)+'%'}
function adjustCharts(root){const d=D();$$('.kf figure[data-figid]',root).forEach(fg=>{const f=d.figures.find(x=>x.id===fg.dataset.figid);if(!f||f.kind!=='chart')return;const kf=fg.parentElement;const cap=fg.querySelector('figcaption');
 const bw=kf.clientWidth,bh=kf.clientHeight-(cap?cap.offsetHeight*1.15:0);if(!(bw>0&&bh>0))return;const wmm=Math.min(bw,bh/.62)/MM*.98;const sv=fg.querySelector('svg');if(sv)sv.outerHTML=chartSVG(f.chart||{},wmm,sizesPt(d).Cap*1.05,themeOf(d))})}
function drawPoster(){const fr=$('#frame');fr.innerHTML=renderPoster(D());fit();adjustCharts(fr);
 const imgs=$$('img',fr).filter(i=>!i.complete);const go=()=>{LAST=analyze(D(),$('#frame .pst'));const n=$('#nIss');if(n){n.textContent=LAST.err||LAST.warn||'✓';n.className='n'+(LAST.err?'':' ok')}
  $$('[data-area]',fr).forEach(a=>a.classList.toggle('hl',P.show&&(a.scrollHeight-a.clientHeight>2||a.scrollWidth-a.clientWidth>2)));if(P.tab==='check')drawPane();if(P.tab==='style'&&$('#meas'))$('#meas').innerHTML=measTable();counts()};
 if(imgs.length)Promise.all(imgs.map(i=>new Promise(r=>{i.onload=i.onerror=r}))).then(go);else go();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if($('#frame .pst'))go()})}
function readImg(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const src=r.result;const im=new Image();im.onload=()=>res({src,nw:im.naturalWidth,nh:im.naturalHeight,vec:/svg/.test(file.type)});im.onerror=()=>res({src,nw:0,nh:0,vec:/svg/.test(file.type)});im.src=src};r.onerror=rej;r.readAsDataURL(file)})}
async function addImages(files){const d=D();let n=0;for(const f of files){if(!/^image\//.test(f.type))continue;const im=await readImg(f);d.figures.push({id:uid(),kind:'img',src:im.src,nw:im.vec?0:im.nw,nh:im.vec?0:im.nh,cap:'',alt:''});n++}
 if(n){if(d.keyFig===''||d.keyFig==null)d.keyFig=d.figures.length-n;changed();drawPane();toast(n+' figure'+(n>1?'s':'')+' added')}}
function paneAfter(){const d=D();
 $$('[data-k]').forEach(el=>el.oninput=()=>{d[el.dataset.k]=el.value;counts();changed()});
 $$('[data-s]').forEach(el=>{const ev=el.tagName==='SELECT'?'onchange':'oninput';el[ev]=()=>{const s=d.sections.find(x=>x.id===el.dataset.s);s[el.dataset.sf]=el.value;counts();changed()}});
 $$('[data-mv]').forEach(b=>b.onclick=()=>{const i=d.sections.findIndex(x=>x.id===b.dataset.id),j=i+ +b.dataset.mv;if(j<0||j>=d.sections.length)return;[d.sections[i],d.sections[j]]=[d.sections[j],d.sections[i]];changed();drawPane()});
 $$('[data-del]').forEach(b=>b.onclick=()=>{const s=d.sections.find(x=>x.id===b.dataset.del);if(s.t.trim()&&!confirm('Delete the section "'+(s.h||'Untitled')+'"?'))return;d.sections=d.sections.filter(x=>x!==s);changed();drawPane()});
 const as=$('#bAddSec');if(as)as.onclick=()=>{d.sections.push({id:uid(),h:'New section',t:'',fig:''});changed();drawPane();const t=$$('[data-sf="t"]').pop();t&&t.focus()};
 const fl=$('#fLogo');if(fl)fl.onchange=async()=>{const f=fl.files[0];if(!f)return;const im=await readImg(f);(d.logos=d.logos||[]).push({src:im.src,alt:f.name.replace(/\.\w+$/,'')});changed();drawPane()};
 $$('[data-dellogo]').forEach(b=>b.onclick=()=>{d.logos.splice(+b.dataset.dellogo,1);changed();drawPane()});
 const fi=$('#fImg');if(fi)fi.onchange=()=>addImages([...fi.files]);
 const dr=$('#drop');if(dr){dr.ondragover=e=>{e.preventDefault();dr.classList.add('on')};dr.ondragleave=()=>dr.classList.remove('on');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('on');addImages([...e.dataTransfer.files])}}
 const bc=$('#bChart');if(bc)bc.onclick=()=>{d.figures.push({id:uid(),kind:'chart',cap:'',alt:'',chart:{type:'bar',y:'',rows:'Group A, 10\nGroup B, 14',max:''}});if(d.keyFig===''||d.keyFig==null)d.keyFig=d.figures.length-1;changed();drawPane()};
 $$('[data-f]').forEach(el=>el.oninput=()=>{const f=d.figures.find(x=>x.id===el.dataset.f);const k=el.dataset.ff;if(k.startsWith('chart.'))f.chart[k.slice(6)]=el.value;else f[k]=el.value;
  if(f.kind==='chart'){const th=el.closest('.fig').querySelector('.th');th.innerHTML=chartSVG(f.chart,80,9,themeOf(d))}changed()});
 $$('[data-kf]').forEach(r=>r.onchange=()=>{d.keyFig=+r.dataset.kf;changed()});
 $$('[data-delfig]').forEach(b=>b.onclick=()=>{const i=d.figures.findIndex(x=>x.id===b.dataset.delfig);const kf=d.keyFig;d.figures.splice(i,1);d.sections.forEach(s=>{if(s.fig===b.dataset.delfig)s.fig=''});
  if(kf!==''&&kf!=null){d.keyFig=kf===i?(d.figures.length?0:''):kf>i?kf-1:kf}changed();drawPane()});
 $$('[data-lay]').forEach(b=>b.onclick=()=>{d.layout=b.dataset.lay;changed();drawPane()});
 const ss=$('#sSize');if(ss)ss.onchange=()=>{d.size=ss.value;changed();drawPane()};
 $$('[data-or]').forEach(b=>b.onclick=()=>{d.orient=b.dataset.or;changed();drawPane()});
 $$('[data-th]').forEach(b=>b.onclick=()=>{d.theme=b.dataset.th;changed();drawPane()});
 const sf=$('#sFont');if(sf)sf.onchange=()=>{d.font=sf.value;changed()};
 const bf=$('#bFit');if(bf)bf.onclick=()=>autoFit();
 const rs=$('#rScale');if(rs)rs.oninput=()=>{d.scale=+rs.value;$('#scLab').textContent=d.scale+'%';changed()};
 $$('[data-fix]').forEach(b=>b.onclick=()=>{const x=LAST.I[+b.dataset.fix];const f=x.fix;
  if(f&&f.area){P.show=true;$('#cShow').checked=true;drawPoster();toast('The red area runs over the edge');return}
  const go=(tab,sel)=>{P.tab=tab;$$('[data-tab]').forEach(t=>t.setAttribute('aria-selected',t.dataset.tab===tab));drawPane();const el=sel&&$(sel);if(el){el.scrollIntoView({block:'center'});el.focus()}};
  if(f==='scale'||f==='theme')go('style',f==='scale'?'#rScale':'[data-th]');else if(f==='figs')go('figs','#fImg');else if(String(f).startsWith('fig:'))go('figs','[data-f="'+f.slice(4)+'"]');
  else if(f==='sections')go('content','[data-sf="t"]');else if(d.sections.some(s=>s.id===f))go('content','[data-s="'+f+'"][data-sf="t"]');else go('content','[data-k="'+f+'"]')})}
function overflowing(root){return $$('[data-area]',root).some(a=>a.scrollHeight-a.clientHeight>2||a.scrollWidth-a.clientWidth>2)}
async function autoFit(){const d=D(),fr=$('#frame');const old=d.scale;let best=70;for(let s=140;s>=70;s-=5){d.scale=s;fr.innerHTML=renderPoster(d);adjustCharts(fr);const imgs=$$('img',fr).filter(i=>!i.complete);if(imgs.length)await Promise.all(imgs.map(i=>new Promise(r=>{i.onload=i.onerror=r})));
  if(!overflowing($('#frame .pst'))){best=s;break}}d.scale=best;d.example=false;drawPoster();save();if(P.tab==='style')drawPane();toast(best===old?'Text already fills the space at '+best+'%':'Text size set to '+best+'%, the largest that fits');return best}
let DL=null;try{window.claude&&window.claude.use&&window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(e){}
async function saveFile(name,text,type){if(DL){try{await DL.save({filename:name,data:new Blob([text],{type})});return true}catch(e){return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return true}
function printNode(kind){const d=D();if(kind==='hand'){const t=document.createElement('div');t.innerHTML=handoutHTML(d);return t.firstElementChild}
 const c=$('#frame .pst').cloneNode(true);c.style.transform='';c.style.transformOrigin='';$$('.ex',c).forEach(e=>e.remove());$$('.hl',c).forEach(e=>e.classList.remove('hl'));return c}
function printFile(kind){const d=D(),{w,h}=sizeOf(d);const pw=kind==='hand'?210:w,ph=kind==='hand'?297:h;
 const css=$$('style').filter(s=>s.id!=='pageStyle').map(s=>s.textContent).join('\n');const fonts=$$('link[rel=stylesheet]').map(l=>'<link rel="stylesheet" href="'+esc(l.href)+'">').join('');
 const n=printNode(kind);
 return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(plain(d.title)||'Poster')+' (print file)</title>'+fonts+'<style>'+css+'\n@page{size:'+pw+'mm '+ph+'mm;margin:0}#printwrap{display:block!important}body{margin:0;background:#e9e9ee}'+
 '.pbar{font:16px/1.5 system-ui,sans-serif;background:#1b2559;color:#fff;padding:12px 16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}.pbar button{font:inherit;font-weight:700;padding:10px 18px;border:0;border-radius:8px;background:#fff;color:#1b2559;cursor:pointer}'+
 '@media screen{#printwrap{transform-origin:0 0;transform:scale(var(--z,1));margin:16px}}@media print{.pbar{display:none!important}}</style></head><body>'+
 '<div class="pbar"><button onclick="window.print()">Print or save as PDF</button><span>Choose <b>Save as PDF</b>, margins <b>None</b>, <b>Background graphics</b> on. Page size: '+Math.round(pw)+' × '+Math.round(ph)+' mm.</span></div>'+
 '<div id="printwrap">'+n.outerHTML+'</div><script>function z(){var p=document.querySelector("#printwrap>*");if(!p)return;var s=Math.min(1,(innerWidth-32)/p.offsetWidth);document.documentElement.style.setProperty("--z",s)}addEventListener("resize",z);(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){z();setTimeout(function(){window.print()},400)});<\/script></body></html>'}
function doPrint(kind){const d=D(),{w,h}=sizeOf(d);const pw=$('#printwrap');pw.innerHTML='';pw.appendChild(printNode(kind));
 let st=$('#pageStyle');if(!st){st=document.createElement('style');st.id='pageStyle';document.head.appendChild(st)}st.textContent=kind==='hand'?'@page{size:210mm 297mm;margin:0}':'@page{size:'+w+'mm '+h+'mm;margin:0}';
 const done=()=>{pw.innerHTML='';window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);
 const imgs=$$('img',pw).filter(i=>!i.complete);Promise.all(imgs.map(i=>new Promise(r=>{i.onload=i.onerror=r}))).then(()=>(document.fonts?document.fonts.ready:Promise.resolve())).then(()=>window.print())}
function printModal(kind){const d=D(),{w,h}=sizeOf(d);const A=LAST||analyze(d,$('#frame .pst'));const fn=fileName().replace('.legible.json',kind==='hand'?'-handout.html':'-print.html');
 modal('<h3>'+(kind==='hand'?'Print the handout':'Make the print PDF')+'</h3>'+(kind!=='hand'&&A.err?'<div class="iss err"><b>'+A.err+' thing'+(A.err>1?'s':'')+' to fix first</b><p>See the Check tab. You can still print.</p></div>':'')+
  '<ol><li>Press <b>Save print file</b> and open the file in Chrome or Edge. The print window opens by itself.</li><li>Choose <b>Save as PDF</b> as the printer.</li><li>Set margins to <b>None</b> and turn on <b>Background graphics</b>.</li><li>Check the page size reads '+(kind==='hand'?'A4':Math.round(w)+' × '+Math.round(h)+' mm')+', then save.</li></ol>'+
  '<p class="note">'+(kind==='hand'?'An A4 page with your finding, main figure, sections and QR code, for people to take away.':'The PDF keeps text sharp at any size and has no watermark. Print shops and university print services accept it as it is.')+' If this page is open on its own in your browser, <b>Print from here</b> skips the file.</p>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px"><button class="btn" data-close>Cancel</button><button class="btn" id="bHere">Print from here</button><button class="btn pri" id="bGo">Save print file</button></div>',(m,close)=>{
  $('#bGo',m).onclick=async()=>{const ok=await saveFile(fn,printFile(kind),'text/html');if(ok){close();toast('Saved '+fn+'. Open it to print.')}else toast('The file was not saved')};
  $('#bHere',m).onclick=()=>{close();doPrint(kind)}})}
function download(name,text){saveFile(name,text,'application/json')}
function fileName(){return(String(D().title||'poster').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'poster')+'.legible.json'}
function boot(){P.doc=load();document.getElementById('app').innerHTML=shell();drawPane();drawPoster();
 $$('[data-tab]').forEach(t=>t.onclick=()=>{P.tab=t.dataset.tab;$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===t));drawPane()});
 $('#cShow').onchange=e=>{P.show=e.target.checked;drawPoster()};
 $('#rWalk').oninput=e=>{P.walk=+e.target.value;fit();const fr=$('#frame');fr.style.setProperty('--blur',P.walk>0?(P.walk*.12).toFixed(2)+'px':'0px')};
 $('#bPrint').onclick=()=>printModal('poster');$('#bHand').onclick=()=>printModal('hand');
 $('#bSave').onclick=()=>{download(fileName(),JSON.stringify(D()));toast('Saved '+fileName())};
 $('#bOpen').onclick=()=>$('#fOpen').click();
 $('#fOpen').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||d.v!==1||!Array.isArray(d.sections))throw 0;P.doc=d;save();drawPane();drawPoster();toast('Opened '+f.name)}catch(err){toast('That file is not a Legible poster')}e.target.value=''};
 $('#bNew').onclick=()=>modal('<h3>Start a new poster?</h3><p class="note">Your current poster is replaced. Save it first if you want to keep it.</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Cancel</button><button class="btn" id="bSv">Save file first</button><button class="btn pri" id="bGoNew">Start new</button></div>',(m,close)=>{
  $('#bSv',m).onclick=()=>download(fileName(),JSON.stringify(D()));$('#bGoNew',m).onclick=()=>{P.doc=BLANK();save();close();P.tab='content';$$('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x.dataset.tab==='content'));drawPane();drawPoster()}});
 $('#bEx').onclick=()=>modal('<h3>Load the example poster?</h3><p class="note">It replaces your current poster. Save it first if you want to keep it.</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn" data-close>Cancel</button><button class="btn pri" id="bGoEx">Load example</button></div>',(m,close)=>{$('#bGoEx',m).onclick=()=>{P.doc=EX();save();close();drawPane();drawPoster()}});
 window.addEventListener('resize',()=>fit())}
boot();
