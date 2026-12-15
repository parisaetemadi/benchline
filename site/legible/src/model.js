/* ================= model: sizes, themes, example poster, text helpers ================= */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const MM=96/25.4; /* CSS px per mm */
const PT2MM=25.4/72;
const SIZES=[
 {k:'A0',t:'A0',w:841,h:1189,s:'841 × 1189 mm, most of Europe, Canada and Asia'},
 {k:'A1',t:'A1',w:594,h:841,s:'594 × 841 mm, half of A0'},
 {k:'48x36',t:'48 × 36 in',w:1219.2,h:914.4,s:'1219 × 914 mm, the most common US board'},
 {k:'42x36',t:'42 × 36 in',w:1066.8,h:914.4,s:'1067 × 914 mm'},
 {k:'36x24',t:'36 × 24 in',w:914.4,h:609.6,s:'914 × 610 mm, small US boards'},
 {k:'56x42',t:'56 × 42 in',w:1422.4,h:1066.8,s:'1422 × 1067 mm, large US boards'}];
const THEMES=[
 {k:'ink',t:'Ink',bg:'#ffffff',tx:'#16181d',acc:'#1f4fd1',band:'#eef2fb',mut:'#4b5262',line:'#d6dbe6',on:'#ffffff'},
 {k:'forest',t:'Forest',bg:'#fbfaf6',tx:'#1b2420',acc:'#1d6b47',band:'#e6f0e9',mut:'#47534d',line:'#d3ddd6',on:'#ffffff'},
 {k:'crimson',t:'Crimson',bg:'#ffffff',tx:'#1c1a1a',acc:'#ad1f2c',band:'#f8eaeb',mut:'#55494a',line:'#e6d6d8',on:'#ffffff'},
 {k:'sun',t:'Amber',bg:'#fffdf6',tx:'#1f1a10',acc:'#9a4f00',band:'#fbefd9',mut:'#5a4f3d',line:'#eadfc8',on:'#ffffff'},
 {k:'night',t:'Night',bg:'#121620',tx:'#eef1f6',acc:'#7cc4ff',band:'#1c2331',mut:'#b4bccb',line:'#2c3547',on:'#0b1020'}];
const FONTS=[
 {k:'atk',t:'Atkinson Hyperlegible',css:"'Atkinson Hyperlegible',Arial,sans-serif",s:'Made by the Braille Institute for low vision readers'},
 {k:'plex',t:'IBM Plex Sans',css:"'IBM Plex Sans',Arial,sans-serif",s:'Neutral and technical'},
 {k:'serif',t:'Source Serif 4',css:"'Source Serif 4',Georgia,serif",s:'Classic, for humanities posters'},
 {k:'sys',t:'Arial',css:'Arial,Helvetica,sans-serif',s:'Matches PowerPoint posters'}];
const LAYOUTS=[
 {k:'claim',t:'Main finding in the centre',s:'The #betterposter idea: one sentence people read from the aisle, with the evidence beside it.'},
 {k:'classic',t:'Classic columns',s:'Header, a finding strip and sections in columns. What most conferences expect.'},
 {k:'board',t:'Billboard',s:'The finding as the headline and one big figure. For a crowded hall.'}];
/* base sizes in points for an A0 poster; scaled by the square root of the area */
const BASE={T:92,C:112,H:42,B:30,A:34,Af:24,Cap:24,R:18};
const EX=()=>({v:1,example:true,size:'48x36',orient:'land',layout:'claim',theme:'ink',font:'atk',scale:100,
 title:'Short naps after learning improve next-day recall in older adults',
 claim:'A 20-minute nap after studying raised next-day recall by *14 percentage points* in adults over 65.',
 authors:'Maya Okafor¹, Daniel Reyes¹, Priya Natarajan²',
 affil:'¹ Department of Psychology, Example University  ² School of Public Health, Example University',
 email:'m.okafor@example.edu',
 qr:'https://doi.org/10.0000/example-preprint',qrLabel:'Scan for the full paper and data',
 sections:[
  {id:uid(),h:'Why it matters',t:'- Memory for new facts declines with age.\n- Night sleep gets shorter and lighter after 60.\n- A daytime nap is cheap, safe and easy to try.',fig:''},
  {id:uid(),h:'What we did',t:'- 96 adults aged 65 to 82 (RCT, pre-registered).\n- Learned 40 word pairs, then **napped 20 minutes** or watched a calm video.\n- Recall tested 24 hours later by a blinded researcher.',fig:''},
  {id:uid(),h:'What we found',t:'- Nap group recalled 62% of pairs, video group 48%.\n- Difference 14 points (95% CI 8 to 20).\n- The gain was largest for people who slept under 6 hours a night.',fig:''},
  {id:uid(),h:'What it means',t:'- A short nap is a low-cost way to help older adults learn.\n- Next: a 6-week home trial with sleep trackers.',fig:''}],
 figures:[{id:uid(),kind:'chart',cap:'Next-day recall by group, with 95% confidence intervals.',alt:'Bar chart: nap 62 percent, video 48 percent',
   chart:{type:'bar',y:'Pairs recalled (%)',rows:'Nap, 62, 57, 67\nVideo, 48, 43, 53',max:''}}],
 keyFig:0,
 refs:'1. Mander BA, et al. Sleep and human aging. Neuron. 2017.\n2. Example trial registration, 2025.',
 ack:'Funded by an example foundation grant.',
 logos:[]});
const BLANK=()=>({v:1,size:'A0',orient:'port',layout:'classic',theme:'ink',font:'atk',scale:100,title:'',claim:'',authors:'',affil:'',email:'',qr:'',qrLabel:'Scan for the full paper',
 sections:[{id:uid(),h:'Background',t:'',fig:''},{id:uid(),h:'Methods',t:'',fig:''},{id:uid(),h:'Results',t:'',fig:''},{id:uid(),h:'Conclusions',t:'',fig:''}],figures:[],keyFig:'',refs:'',ack:'',logos:[]});
const P={doc:null,tab:'content',walk:0,show:false};
const sizeOf=d=>{const s=SIZES.find(x=>x.k===d.size)||SIZES[0];return d.orient==='land'?{w:Math.max(s.w,s.h),h:Math.min(s.w,s.h)}:{w:Math.min(s.w,s.h),h:Math.max(s.w,s.h)}};
const themeOf=d=>THEMES.find(x=>x.k===d.theme)||THEMES[0];
const fontOf=d=>FONTS.find(x=>x.k===d.font)||FONTS[0];
/* font sizes in points for this document */
function sizesPt(d){const{w,h}=sizeOf(d);const k=Math.sqrt(w*h/(841*1189))*(d.scale||100)/100;const o={};for(const key in BASE)o[key]=BASE[key]*k;
 if(d.layout==='classic')o.C=BASE.C*.62*k;if(d.layout==='board')o.C=BASE.C*1.12*k;o.k=k;return o}
const readM=pt=>pt/16; /* rule of thumb: 24 pt reads at about 1.5 m, 96 pt at about 6 m */
/* text helpers */
function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>')}
function md(t){const L=String(t||'').split('\n');let h='',list=false,para=[];const flushP=()=>{if(para.length){h+='<p>'+inl(para.join(' '))+'</p>';para=[]}};
 for(const raw of L){const l=raw.trim();const m=l.match(/^[-•*]\s+(.*)/);if(m){flushP();if(!list){h+='<ul>';list=true}h+='<li>'+inl(m[1])+'</li>'}else{if(list){h+='</ul>';list=false}if(!l)flushP();else para.push(l)}}
 if(list)h+='</ul>';flushP();return h}
const plain=t=>String(t||'').replace(/\*\*?/g,'').replace(/^[-•*]\s+/gm,'');
const words=t=>(plain(t).match(/[A-Za-zÀ-ÿ0-9][\w'’.\-%]*/g)||[]).length;
/* bar chart as SVG, drawn at the size it will print so its text matches the poster */
function chartRows(c){return String(c.rows||'').split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(r=>r[0]&&r[1]!==undefined&&r[1]!==''&&isFinite(+r[1])).map(r=>({l:r[0],v:+r[1],lo:r[2]!==undefined&&r[2]!==''&&isFinite(+r[2])?+r[2]:null,hi:r[3]!==undefined&&r[3]!==''&&isFinite(+r[3])?+r[3]:null}))}
function niceMax(m){if(!(m>0))return 1;const p=Math.pow(10,Math.floor(Math.log10(m)));return[1,1.2,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*p).find(x=>x>=m*1.04)}
function chartSVG(c,widthMm,fpt,th){const R=chartRows(c);const W=widthMm,fs=fpt*PT2MM;if(!R.length)return'<svg viewBox="0 0 '+W+' '+W*.5+'"><text x="'+W/2+'" y="'+W*.25+'" text-anchor="middle" font-size="'+fs+'" fill="'+th.mut+'">Type the bars as: label, value, low, high</text></svg>';
 const H=W*.62,ml=fs*3.2,mb=fs*2.1,mt=fs*1.2,mr=fs*.6,iw=W-ml-mr,ih=H-mt-mb;const mx=+c.max>0?+c.max:niceMax(Math.max(...R.map(r=>Math.max(r.v,r.hi??r.v))));
 const Y=v=>mt+ih-v/mx*ih;let s='';const ticks=4;for(let i=0;i<=ticks;i++){const v=mx*i/ticks,y=Y(v);s+='<line x1="'+ml+'" x2="'+(W-mr)+'" y1="'+y+'" y2="'+y+'" stroke="'+th.line+'" stroke-width="'+fs*.05+'"/><text x="'+(ml-fs*.35)+'" y="'+(y+fs*.35)+'" text-anchor="end" font-size="'+fs*.85+'" fill="'+th.mut+'">'+(+v.toFixed(2))+'</text>'}
 const bw=iw/R.length;R.forEach((r,i)=>{const x=ml+bw*i+bw*.18,w=bw*.64,y=Y(Math.max(0,r.v)),rad=Math.min(fs*.35,w/6);
  s+='<path d="M'+x+' '+(mt+ih)+'V'+(y+rad)+'q0 '+(-rad)+' '+rad+' '+(-rad)+'H'+(x+w-rad)+'q'+rad+' 0 '+rad+' '+rad+'V'+(mt+ih)+'Z" fill="'+(i===0?th.acc:th.mut)+'" opacity="'+(i===0?1:.55)+'"/>';
  if(r.lo!=null&&r.hi!=null){const cx=x+w/2,cw=w*.18;s+='<path d="M'+cx+' '+Y(r.lo)+'V'+Y(r.hi)+'M'+(cx-cw)+' '+Y(r.lo)+'H'+(cx+cw)+'M'+(cx-cw)+' '+Y(r.hi)+'H'+(cx+cw)+'" stroke="'+th.tx+'" stroke-width="'+fs*.09+'" fill="none"/>'}
  const ly=Math.min(Y(r.hi??r.v),y)-fs*.4;s+='<text x="'+(x+w/2)+'" y="'+ly+'" text-anchor="middle" font-size="'+fs+'" font-weight="700" fill="'+th.tx+'">'+(+r.v.toFixed(2))+'</text>';
  s+='<text x="'+(x+w/2)+'" y="'+(mt+ih+fs*1.25)+'" text-anchor="middle" font-size="'+fs+'" fill="'+th.tx+'">'+esc(r.l)+'</text>'});
 s+='<line x1="'+ml+'" x2="'+(W-mr)+'" y1="'+(mt+ih)+'" y2="'+(mt+ih)+'" stroke="'+th.tx+'" stroke-width="'+fs*.07+'"/>';
 if(c.y)s+='<text transform="translate('+fs*.95+' '+(mt+ih/2)+') rotate(-90)" text-anchor="middle" font-size="'+fs*.85+'" fill="'+th.mut+'">'+esc(c.y)+'</text>';
 return'<svg viewBox="0 0 '+W.toFixed(2)+' '+H.toFixed(2)+'" role="img" aria-label="'+esc(c.y||'Bar chart')+'">'+s+'</svg>'}
function figHTML(f,widthMm,d,cls){if(!f)return'';const th=themeOf(d),sz=sizesPt(d);let inner;
 if(f.kind==='chart')inner=chartSVG(f.chart||{},widthMm,sz.Cap*1.05,th);else if(f.src)inner='<img src="'+f.src+'" alt="'+esc(f.alt||'')+'" data-fig="'+f.id+'">';else inner='<div class="ph">Figure</div>';
 return'<figure class="'+(cls||'')+'" data-figid="'+f.id+'">'+inner+(f.cap?'<figcaption>'+inl(f.cap)+'</figcaption>':'')+'</figure>'}
