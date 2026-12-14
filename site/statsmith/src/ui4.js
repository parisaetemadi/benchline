
/* ================= State, rendering helpers ================= */
const S={view:'home',D:fromSample('sleep'),goal:null,o:{},rec:null,R:null,alpha:.05,report:[],draft:store.get('draft',null),assign:null,stu:null,dash:null,mine:store.get('mine',[])};
const rich=s=>esc(s).replace(/⟨sub⟩(.*?)⟨\/sub⟩/g,'<sub>$1</sub>').replace(/⟨n⟩(.*?)⟨\/n⟩/g,'<span class="note">$1</span>').replace(/⟨b⟩(.*?)⟨\/b⟩/g,'<b>$1</b>');
const apaHTML=s=>rich(s).replace(/(^|[\s,(\[])(t|F|p|M|SD|Mdn|U|H|V|r|d|N|R²|OR|b|z|χ²)(?=\(|<sub>| =| &lt;)/g,'$1<i>$2</i>');
const plainText=s=>String(s).replace(/⟨sub⟩(.*?)⟨\/sub⟩/g,'$1').replace(/⟨\/?[nb]⟩/g,'');
async function copyRich(s){const txt=plainText(s),html=apaHTML(s);try{if(window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([txt],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);toast('Copied with italics, ready for Word or Docs');return}}catch(e){}copy(txt)}
const ICON={
 logo:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="8" fill="#14181f"/><path d="M7 23h18" stroke="#3a4250" stroke-width="1.5"/><rect x="8.5" y="15" width="3.2" height="8" rx="1.2" fill="#2fb59c"/><rect x="14.4" y="9" width="3.2" height="14" rx="1.2" fill="#fff"/><rect x="20.3" y="12.5" width="3.2" height="10.5" rx="1.2" fill="#2fb59c"/></svg>',
 compare:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="9" width="8" height="16" rx="2"/><rect x="19" y="5" width="8" height="20" rx="2"/><path d="M4 28h24"/></svg>',
 relate:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 27V5M5 27h22"/><circle cx="10" cy="21" r="1.8" fill="currentColor"/><circle cx="15" cy="17" r="1.8" fill="currentColor"/><circle cx="19" cy="14" r="1.8" fill="currentColor"/><circle cx="24" cy="9" r="1.8" fill="currentColor"/><path d="M8 24L26 8" stroke-dasharray="2 3"/></svg>',
 assoc:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="22" height="22" rx="3"/><path d="M5 16h22M16 5v22"/></svg>',
 describe:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 27h24"/><path d="M7 27v-6M11 27v-11M15 27V8M19 27V12M23 27v-8"/></svg>',
 predict:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 25l7-7 5 4 10-12"/><path d="M21 10h6v6"/></svg>'};

function shell(inner){const v=S.view;const nav=[['lab','Lab'],['plan','Plan a study'],['dist','Distributions'],['epi','Epi 2×2','hide-s'],['teach','For teachers'],['compare','How it compares','hide-s'],['faq','FAQ','hide-s']];
 return'<header class="top"><div class="wrap"><button class="logo" data-go="home" aria-label="Statsmith home">'+ICON.logo+'Statsmith</button><nav class="links" aria-label="Main">'+nav.map(n=>'<button class="'+(n[2]||'')+'" data-go="'+n[0]+'"'+(v===n[0]?' aria-current="page"':'')+'>'+n[1]+'</button>').join('')+'<button class="btn sm acc" data-go="lab" style="margin-left:8px">Open the lab</button></nav></div></header>'+inner+
 '<footer><div class="wrap row" style="justify-content:space-between"><span>Statsmith runs entirely in your browser. Data you load stays on your device.</span><span>Every test checked against SciPy and statsmodels.</span></div></footer>'}
function go(v,scroll){if(v==='compare'||v==='faq'){S.view='home';render();setTimeout(()=>{const el=document.getElementById(v);if(el)el.scrollIntoView()},30);return}S.view=v;render();if(scroll!==false)window.scrollTo(0,0)}
function render(){const app=$('#app');const v=S.view;app.innerHTML=shell(v==='home'?homeHTML():v==='lab'?labHTML():v==='teach'?teachHTML():v==='dash'?dashHTML():v==='plan'?planHTML():v==='dist'?distHTML():v==='epi'?epiHTML():'');
 if(v==='home')homeAfter();if(v==='lab')labAfter();if(v==='teach')teachAfter();if(v==='dash')dashAfter();if(v==='plan')planAfter();if(v==='dist')distAfter();if(v==='epi')epiAfter()}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go)}});

/* ================= Home ================= */
function homeHTML(){return`
<section class="hero"><div class="wrap grid">
 <div><div class="eyebrow">Free statistics lab for classes</div>
  <h1>Statistics that runs <em>anywhere</em> and checks itself.</h1>
  <p class="lede">Load data, say what you want to know, and get the right test with its assumption checks, an APA write-up and a clear chart. Teachers turn any dataset into an assignment where every student gets their own numbers and every answer is checked on the spot.</p>
  <div class="cta"><button class="btn acc" data-go="lab">Open the lab</button><button class="btn line" data-go="teach">Make a class assignment</button></div>
  <div class="chips"><span>Runs on school Chromebooks</span><span>Nothing to install</span><span>No account needed</span><span>Data stays on your device</span></div></div>
 <div class="demo" aria-label="Live example"><div class="bar"><i></i><i></i><i></i></div><div class="eyebrow" style="margin-bottom:8px">Live example: does a phone on the desk lower exam scores?</div><div id="demo"></div></div>
</div></section>
<section class="band"><div class="wrap"><div class="eyebrow">Why now</div><h2>The class tools have not kept up with the classroom.</h2>
 <div class="kpis">
  <div class="kpi"><b>267,690</b><p>students took the AP Statistics exam in 2025, plus millions more in college statistics, psychology and health courses.</p><div class="src">College Board, 2025 score distributions</div></div>
  <div class="kpi"><b>About half</b><p>of the computers in US classrooms are Chromebooks, which cannot install desktop statistics programs like SPSS, JASP or jamovi.</p><div class="src">Futuresource classroom device estimates</div></div>
  <div class="kpi"><b>0 installs</b><p>Statsmith is one web page. It opens on any laptop, tablet or Chromebook, and the analysis runs on that device.</p><div class="src">Statsmith</div></div>
 </div></div></section>
<section class="band alt"><div class="wrap"><div class="eyebrow">How it works</div><h2>From a question to a write-up in four steps.</h2>
 <div class="steps"><div><h3>Load data</h3><p>Paste from a spreadsheet, open a CSV, or start from one of four class-ready datasets.</p></div><div><h3>Say what you want to know</h3><p>Compare groups, relate two measures, check a link between categories, or predict an outcome.</p></div><div><h3>Get the right test</h3><p>Statsmith checks normality, spread and cell counts, picks the test, and tells you why in plain words.</p></div><div><h3>Copy the write-up</h3><p>An APA sentence with italics, APA tables and charts, ready for Word or Google Docs.</p></div></div>
 <div class="feat">
  <div><h3>It explains itself</h3><p>Every result comes with what it means in everyday words, how big the effect is, and what the confidence interval says.</p></div>
  <div><h3>Assumption checks with a fix</h3><p>When a check fails, Statsmith says which test to use instead and switches with one click.</p></div>
  <div><h3>Plan studies, find probabilities, read 2×2 tables</h3><p>Plan a study works out how many people you need. Distributions shades any Normal, t, chi-square, binomial or geometric probability with the TI-84 command and the work, Practice gives endless problems that name the mistake, and Epi 2×2 gives risk ratios, odds ratios, NNT and test accuracy. All 222 reference results match SciPy and statsmodels.</p></div>
  <div><h3>Assignments that grade themselves</h3><p>Teachers pick data questions and probability problems. Students get instant feedback that names the mistake, not just "wrong".</p></div>
  <div><h3>Everyone gets their own numbers</h3><p>Each student works on a resampled copy of the class data, so one answer cannot be passed around.</p></div>
  <div><h3>See where the class is stuck</h3><p>The class view shows which question tripped people up and the most common mistake on it.</p></div>
 </div></div></section>
<section class="band"><div class="wrap"><div class="eyebrow">For teachers</div><h2>Turn any dataset into an <em>auto-checked</em> assignment.</h2>
 <p class="lede" style="margin-top:14px">Run an analysis in the lab and press "Add to assignment". Choose what students must report: the right test, the statistic, the p-value, the effect size, the decision, or a full APA sentence. Share one code. Students enter their name and work in the same lab, with their own copy of the data. When they finish, they send you a completion code, and the class view turns those codes into a gradebook.</p>
 <div class="cta"><button class="btn acc" data-go="teach">Make an assignment</button><button class="btn line" id="tryStudent">Try it as a student</button></div></div></section>
<section class="band alt" id="compare"><div class="wrap"><div class="eyebrow">How it compares</div><h2>Built for the class, not just the analysis.</h2>
 <div class="cmpwrap"><table class="cmp"><thead><tr><th></th><th class="us">Statsmith</th><th>JASP / jamovi desktop</th><th>jamovi Cloud (free)</th><th>SPSS</th><th>StatCrunch</th><th>A general chatbot</th></tr></thead><tbody>
 <tr><td>Runs on a Chromebook</td><td class="us y">Yes</td><td class="n">No</td><td class="y">Yes</td><td class="n">No</td><td class="y">Yes</td><td class="y">Yes</td></tr>
 <tr><td>Cost for a student</td><td class="us y">Free</td><td class="y">Free</td><td class="m">Free with session limits</td><td class="n">Paid licence</td><td class="m">Pearson access code</td><td class="m">Free tier, often blocked at school</td></tr>
 <tr><td>Picks the test and says why</td><td class="us y">Yes</td><td class="n">No</td><td class="n">No</td><td class="n">No</td><td class="n">No</td><td class="m">Sometimes</td></tr>
 <tr><td>Assumption checks with a one-click fix</td><td class="us y">Yes</td><td class="m">Checks, no fix</td><td class="m">Checks, no fix</td><td class="m">Checks, no fix</td><td class="m">Partly</td><td class="m">Varies</td></tr>
 <tr><td>APA sentence and tables</td><td class="us y">Yes</td><td class="m">Tables</td><td class="m">Tables</td><td class="n">No</td><td class="n">No</td><td class="m">Not checked</td></tr>
 <tr><td>Auto-checked class assignments</td><td class="us y">Yes</td><td class="n">No</td><td class="n">No</td><td class="n">No</td><td class="m">Through the course platform</td><td class="n">No</td></tr>
 <tr><td>Each student gets different numbers</td><td class="us y">Yes</td><td class="n">No</td><td class="n">No</td><td class="n">No</td><td class="m">Some textbook problems</td><td class="n">No</td></tr>
 <tr><td>Data stays on the device</td><td class="us y">Yes</td><td class="y">Yes</td><td class="n">No</td><td class="y">Yes</td><td class="n">No</td><td class="n">No</td></tr>
 <tr><td>Same answer every time</td><td class="us y">Yes</td><td class="y">Yes</td><td class="y">Yes</td><td class="y">Yes</td><td class="y">Yes</td><td class="n">No</td></tr>
 </tbody></table></div>
 <p class="note" style="margin-top:12px">Based on each product's public pages in December 2026. A chatbot can run tests on a file you upload, but it does not give each student their own data or check the class's answers, and many schools block it.</p></div></section>
<section class="band" id="faq"><div class="wrap" style="max-width:900px"><div class="eyebrow">Questions</div><h2>FAQ</h2>
 <details class="faq"><summary>Is it really free?</summary><p>Yes. The lab and class assignments are free. Statsmith runs on your device, so it costs almost nothing to serve.</p></details>
 <details class="faq"><summary>Where does my data go?</summary><p>Nowhere. Every calculation runs in your browser. Data only leaves your device when you copy a code or save a file yourself.</p></details>
 <details class="faq"><summary>Which tests does it run?</summary><p>Descriptives, Shapiro-Wilk, one-sample, Welch and Student t-tests, paired t-test, one-way and Welch ANOVA with Tukey, Levene, Mann-Whitney, Wilcoxon signed-rank, Kruskal-Wallis, Pearson and Spearman correlation, chi-square (independence and goodness of fit), Fisher's exact test, linear regression and logistic regression.</p></details>
 <details class="faq"><summary>How accurate is it?</summary><p>Each test was checked against SciPy and statsmodels on the same data: 72 reference results, plus 16 sample-size and power results, 16 proportion and goodness-of-fit results, 26 probabilities from the five AP distributions, and 92 risk ratios, odds ratios, test-accuracy figures and p-values from 2×2 tables, including exact p-values, Tukey p-values and regression standard errors, all match. Like R, it uses exact Mann-Whitney and Wilcoxon p-values for small samples without ties.</p></details>
 <details class="faq"><summary>Can students just ask a chatbot?</summary><p>They can ask a chatbot to explain, which is fine. But each student's data is a different resample, and answers are checked against their own copy. An answer worked out on the class data is flagged in the teacher's view, and the full APA sentence check needs their own numbers.</p></details>
 <details class="faq"><summary>Do students need an account?</summary><p>No. Students open the assignment, type their name and work. When they finish, they copy a completion code and send it to you, for example through your class page. You paste the codes into the class view.</p></details>
 <details class="faq"><summary>Can I use my own data?</summary><p>Yes. Paste from Excel or Google Sheets, or open a CSV. Columns are typed as numbers or categories automatically, and you can switch any of them.</p></details>
</div></section>`}
function homeAfter(){const D=fromSample('sleep');const R=run(D,{kind:'ind',y:'exam_score',g:'phone_on_desk'});const el=$('#demo');if(!el)return;
 el.innerHTML='<div class="apa">'+apaHTML(R.apa)+'</div><div class="chart">'+R.charts[0].svg+'</div><p class="note">'+esc(plainText(R.plain[0]))+'</p>';
 const t=$('#tryStudent');if(t)t.onclick=()=>startDemoAssignment()}
