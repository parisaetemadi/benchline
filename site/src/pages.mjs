// Page content. Facts with numbers carry their public source. No made-up clients, experts or stats.
import { BRAND as B, SITE, icon } from './layout.mjs';
import { heroNet, marquee, stepAsk, stepScreen, stepCall, idScan, shareRing, brainVis, waveVis, receiptVis, timeline, tiles, earnVis } from './visuals.mjs';

const AREAS = ["Alzheimer's and dementia","Parkinson's and movement disorders","Epilepsy","Multiple sclerosis","ALS","Migraine and headache","Pain","Depression and anxiety","Schizophrenia and bipolar","Sleep","Stroke","Brain tumours","Rare neurological diseases","Neuro devices and brain-computer interfaces","Cancer","Immunology","Cardiology","Other biotech area"];
const ROLES = ['Neurologist','Psychiatrist','Neurosurgeon','Doctor, other specialty','Neuroscience researcher','Other life science researcher','Postdoc','Former pharma or biotech staff','Pharmacist','Nurse','Clinical trial staff','Hospital buyer or administrator','Other'];
const WHO = ['Practising neurologist','Psychiatrist','Neurosurgeon','Doctor, other specialty','Neuroscience researcher','Other life science researcher','Former pharma or biotech staff','Pharmacist or nurse','Hospital buyer or administrator','Not sure'];
const attr = (o) => JSON.stringify(o).replace(/&/g, '&amp;').replace(/'/g, '&#39;');
const opts = (a) => a.map((x) => `<option>${x}</option>`).join('');
const cards = (rows, cls = 'g3') => `<div class="grid ${cls}">${rows.map(([ic, h, p]) => `<div class="card"><div class="icon">${icon(ic)}</div><h3>${h}</h3><p class="muted" style="margin:0">${p}</p></div>`).join('')}</div>`;
const faq = (rows) => rows.map(([q, a]) => `<details><summary>${q}</summary><div><p>${a}</p></div></details>`).join('');
const cta = (h, p, a1, a2) => `<section class="tight"><div class="wrap"><div class="cta-band"><div><h2>${h}</h2><p style="margin:0">${p}</p></div><div class="ctas" style="margin:0">${a1}${a2 || ''}</div></div></div></section>`;
const ctaClient = cta('Need a biotech expert this week?', 'Tell us your question. We send checked profiles before you book anyone.', '<a class="btn light" href="clients.html#request">Request a call</a>', '<a class="btn outline-light" href="experts.html#join">Join as an expert</a>');

const CHECKS = [
  ['id','Live video ID check','A 10-minute video call with a photo ID before your first call. This stops fake and AI-made profiles.'],
  ['lic','Licence lookup','We look up doctors, nurses and pharmacists in their public licence register.'],
  ['doc','Work history','We confirm current and past roles against a public profile or employer page.'],
  ['ban','Conflict screen','Experts tell us their employers, company ties and trials. We block those topics for them.'],
  ['shield','Rules signed','Every expert signs terms: no confidential information, no talk about trials they help run.'],
  ['rec','After each call','Experts confirm they kept to the rules, and clients rate the call.'],
];
const PRICES = [['GLG',1300,1400,0,'about $1,350'],['AlphaSights',700,1800,0,'$700–1,800'],['Guidepoint',500,1200,0,'$500–1,200'],['Third Bridge',350,1000,0,'$350–1,000'],[B,590,610,1,'$600 intro rate']];
const SHARE = [['Large networks',15,25,0,'15–25% to the expert'],[B+' plan',38,42,1,'about 40% to the expert']];
const USES = [ // example questions, from how biotech investors use expert calls (KOL call guides)
  ['flask','Before a readout','Know what a good result looks like.','What change on the main endpoint would doctors call meaningful?'],
  ['chart','After a readout','Judge new data in hours, not weeks.','Would these results change how you treat patients?'],
  ['people','Launch uptake','Learn how prescribers choose.','Which patients would you start on the new drug first, and why?'],
  ['doc','Deal diligence','Test a company story before you invest.','What stops clinics from using this treatment today?'],
];
const SRC_PRICES = 'Public estimates of what clients pay per hour, by Woozle Research as quoted by Unanswered (2025). Real prices vary by contract.';

const requestForm = `<div class="card" id="request" style="scroll-margin-top:90px">
  <h3 style="font-size:22px">Request an expert call</h3>
  <p class="muted small">Free to ask. You pay only for calls you take.</p>
  <form id="reqForm" novalidate>
    <label for="rq-topic">What do you want to understand?<span class="h">For example: how neurologists choose between two migraine drugs</span><textarea id="rq-topic" maxlength="2000"></textarea></label>
    <div class="row2">
      <label for="rq-area">Area<select id="rq-area">${opts(AREAS)}</select></label>
      <label for="rq-who">Expert you want<select id="rq-who">${opts(WHO)}</select></label>
    </div>
    <label for="rq-when">When<select id="rq-when">${opts(['This week','Next 2 weeks','This month'])}</select></label>
    <div class="row2">
      <label for="rq-name">Your name<input id="rq-name" autocomplete="name" maxlength="200"></label>
      <label for="rq-firm">Firm<input id="rq-firm" autocomplete="organization" maxlength="200"></label>
    </div>
    <label for="rq-email">Work email<input id="rq-email" type="email" autocomplete="email" maxlength="200"></label>
    <div class="err" id="rqErr" role="alert" aria-live="polite"></div>
    <button class="btn" type="submit" style="width:100%">Send request</button>
    <p class="small muted" style="margin:12px 0 0">We use your details only to answer this request. See our <a href="privacy.html">privacy notice</a>.</p>
  </form>
  <div id="reqDone" class="done" hidden tabindex="-1"></div>
</div>`;

const joinForm = `<div class="card" id="join" style="scroll-margin-top:90px">
  <h3 style="font-size:22px">Join as an expert</h3>
  <p class="muted small">About 5 minutes. Free. You can say no to any call.</p>
  <div class="steps" id="prog" aria-hidden="true"></div>
  <form id="joinForm" novalidate data-areas='${attr(AREAS)}' data-roles='${attr(ROLES)}'></form>
  <div id="joinDone" class="done" hidden tabindex="-1"></div>
  <p class="small muted" style="margin:12px 0 0">Only the ${B} team sees your answers. See our <a href="privacy.html">privacy notice</a>.</p>
</div>`;

const dhero = (eb, h1, lede, right, after = '') => `<section class="hx"><div class="glow g1"></div><div class="glow g2"></div><div class="wrap split">
  <div class="rv"><div class="pill">${eb}</div><h1>${h1}</h1><p class="lede">${lede}</p>${after}</div>
  <div class="rv" style="--d:.12s">${right}</div>
</div></section>`;
const dheroN = (eb, h1, lede, after = '') => `<section class="hx short"><div class="glow g1"></div><div class="wrap narrow center rv"><div class="pill">${eb}</div><h1>${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}${after}</div></section>`;
const MQ = [['brain',"Alzheimer's"],['brain',"Parkinson's"],['brain','Epilepsy'],['brain','Multiple sclerosis'],['brain','ALS'],['brain','Migraine'],['clock','Sleep'],['shield','Stroke'],['chat','Depression'],['chat','Schizophrenia'],['flask','Neuro devices'],['globe','Brain-computer interfaces'],['flask','Cancer · next'],['shield','Immunology · next'],['chart','Cardiology · next']];
const CHK = CHECKS.map(([k, t]) => [k, t]);
const stepsBlock = `<div class="steps3">
  <div class="st rv"><div class="st-n">1</div><h3>Ask</h3><p>Your question, the expert you want, your deadline.</p>${stepAsk}</div>
  <div class="st rv" style="--d:.1s"><div class="st-n">2</div><h3>Pick</h3><p>Checked profiles with conflicts shown.</p>${stepScreen}</div>
  <div class="st rv" style="--d:.2s"><div class="st-n">3</div><h3>Talk</h3><p>One hour. Recorded only if both sides agree.</p>${stepCall}</div>
</div>`;
const bento = `<div class="bento">
  <div class="bx b-wide rv"><div class="bx-t"><span class="pill sm">Biotech only</span><h3>Brain and nerve medicine first</h3><p>Then cancer, immunology and the rest of biotech.</p></div>${brainVis}</div>
  <div class="bx rv" style="--d:.08s"><span class="pill sm">Pricing</span><h3>Pay per call</h3>${receiptVis}</div>
  <div class="bx rv" style="--d:.16s"><span class="pill sm">Experts</span><h3>Experts keep more</h3>${shareRing()}<p class="src">Large-network share: Woozle Research via Unanswered. Ours is a plan.</p></div>
  <div class="bx b-wide dk rv" style="--d:.24s"><div class="bx-t"><span class="pill sm">Compliance</span><h3>Private, optional recording</h3><p>Rules shown at the start. A call is recorded only if both sides agree, and only you and your compliance team see it.</p></div>${waveVis}</div>
</div>`;

export const PAGES = [
/* ---------------- HOME ---------------- */
{ file:'index.html', title:'Home', desc:`${B} connects investors and consultants with checked doctors, scientists and former industry staff for one-hour expert calls. Starting with brain and nerve medicine.`,
schema:{'@context':'https://schema.org','@type':'Organization',name:B,url:SITE+'/',logo:SITE+'/icon-512.png',description:'Expert network for biotech and life science expert calls.'},
body:`
${dhero('Expert network for biotech','Biotech experts, <em>checked</em> and on call','One-hour calls with doctors, scientists and former industry staff. Every expert checked on live video.', heroNet(),
`<div class="ctas"><a class="btn glow-btn" href="clients.html#request">Request a call</a><a class="btn outline-light" href="experts.html#join">I'm an expert</a></div>
<div class="stats"><div><b>1 hr</b><span>calls</span></div><div><b>6</b><span>checks per expert</span></div><div><b>$0</b><span>to prepay</span></div></div>`)}

<section class="mqs"><div class="wrap"><p class="mq-l">Areas we cover</p></div>${marquee(MQ)}</section>

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">How it works</div><h2>Question to call in three steps</h2></div>
  ${stepsBlock}
</div></section>

<section class="soft"><div class="wrap">
  <div class="head rv"><div class="eyebrow">Why ${B}</div><h2>Deep in one field. Checked in person.</h2></div>
  ${bento}
</div></section>

<section class="dark trustx"><div class="glow g2"></div><div class="wrap split">
  <div class="rv"><div class="eyebrow" style="color:#8fe0c9">Trust</div><h2>Six checks before any call</h2><p class="muted">AI-made fake experts are a new risk. A live ID check stops them.</p><a class="btn outline-light" href="trust.html">How we check experts</a></div>
  <div class="rv" style="--d:.1s">${idScan(CHK)}</div>
</div></section>

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Who you can speak with</div><h2>People who do the work</h2></div>
  ${tiles([['brain','Neurologists'],['chat','Psychiatrists'],['shield','Neurosurgeons'],['flask','Researchers'],['card','Former pharma staff'],['lic','Pharmacists and nurses'],['doc','Trial staff'],['people','Hospital buyers']],'t4')}
</div></section>
${ctaClient}`},

/* ---------------- CLIENTS ---------------- */
{ file:'clients.html', title:'For clients', desc:`Request one-hour calls with checked biotech experts for investment research, due diligence and strategy. Pay per call, no prepaid credits.`,
body:`
${dhero('For investors and consultants','Biotech answers from people who do the work','Checked experts. Private calls. Pay per call.', requestForm,
`<div class="minis"><div class="mini">${icon('id')}<b>Checked live</b></div><div class="mini">${icon('shield')}<b>Private</b></div><div class="mini">${icon('card')}<b>Per call</b></div></div>`)}

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Use cases</div><h2>When clients call an expert</h2><p class="muted">Example questions. Pick one to start your request.</p></div>
  <div class="grid g4">${USES.map(([ic, h, p, q], i) => `<div class="card uc rv" style="--d:${(i * 0.08).toFixed(2)}s"><div class="icon">${icon(ic)}</div><h3>${h}</h3><p class="muted">${p}</p><blockquote class="exq">${q}</blockquote><a class="exq-go" href="clients.html?q=${encodeURIComponent(q)}#request">Ask this <span aria-hidden="true">→</span></a></div>`).join('')}</div>
  <div style="margin-top:40px">${tiles([
    ['chart','Investment firms','Hedge funds, venture, private equity, banks'],
    ['people','Consulting firms','Strategy and life science consultants'],
    ['flask','Biotech and pharma teams','Strategy, business development, medical affairs'],
  ])}</div>
</div></section>

<section class="soft"><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Compared</div><h2>${B} vs large networks</h2></div>
  <div class="vs rv">
    <div class="vs-h"><span></span><span>Large networks</span><span class="us">${B}</span></div>
    ${[['Focus','Every industry','Biotech only'],['Payment','Credits or yearly deals','Per call, after the call'],['Expert ID','Varies','Live video, every expert'],['Recording','Varies','Your choice, kept private'],['Per hour','About $350–1,800','$600 (draft)']].map(([a,b,c])=>`<div class="vs-r"><span>${a}</span><span class="no">${b}</span><span class="yes">${icon('check')}${c}</span></div>`).join('')}
  </div>
  <p class="small muted center" style="margin-top:14px">${SRC_PRICES}</p>
</div></section>

<section><div class="wrap narrow">
  <div class="head"><h2>Client questions</h2></div>
  ${faq([
    ['How fast can I speak with an expert?','We send profiles as soon as we find good matches. While we are building the network, some topics may take longer. We tell you up front.'],
    ['Can my compliance team review calls?','Yes. If you choose to record a call, both sides agree first. Only you and your compliance team get the recording and transcript. We never share or publish it.'],
    ['What can experts not talk about?','Confidential information from their employer, trials they help run, and anything their topic block covers. Read the <a href="trust.html">rules</a>.'],
    ['Do I have to buy credits?','No. You pay per call. Short calls are billed by the half hour.'],
  ])}
</div></section>
${cta('Ready to ask your question?','Two minutes. Asking is free.','<a class="btn light" href="#request">Request a call</a>')}`},

/* ---------------- EXPERTS ---------------- */
{ file:'experts.html', title:'For experts', desc:`Doctors, scientists and former industry staff: get paid for one-hour calls about your field, at the rate you set. Free to join.`,
body:`
${dhero('For doctors, scientists and industry staff','Get paid for what you already know','One-hour calls about your field, at the rate you set.', joinForm,
`<div class="minis"><div class="mini">${icon('dollar')}<b>Your rate</b></div><div class="mini">${icon('ban')}<b>Say no any time</b></div><div class="mini">${icon('card')}<b>Free to join</b></div></div>
<p class="small hx-note">Doctors on expert networks often get $200–500 an hour (Residency Advisor).</p>`)}

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Why join</div><h2>Your time, your rules</h2></div>
  ${tiles([
    ['dollar','You set your rate','$100 to $2,000 an hour'],
    ['clock','Short calls','Usually one hour'],
    ['chat','No prep','No slides, no reports'],
    ['card','Paid fast','Within 7 days, our aim'],
    ['ban','Say no any time','Every call is an invite'],
    ['shield','Protected','Clients sign rules too'],
  ])}
</div></section>

<section class="soft"><div class="wrap split">
  <div class="rv"><div class="eyebrow">Pay</div><h2>A bigger share of the fee</h2>${shareRing()}<p class="src">Large-network share: public estimate by Woozle Research as quoted by Unanswered. Ours is a plan, not final.</p></div>
  <div class="rv" style="--d:.1s">${earnVis}</div>
</div></section>

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Who we're looking for</div><h2>Clinicians, scientists, industry</h2></div>
  ${tiles([['brain','Neurologists, psychiatrists, neurosurgeons'],['flask','Researchers and postdocs'],['card','Former pharma, biotech, device staff'],['lic','Pharmacists, nurses, trial staff'],['people','Hospital buyers'],['globe','Cancer, immunology, cardiology: next']])}
  <p class="small muted center" style="margin-top:18px">Postdocs: most universities allow paid consulting with your supervisor's OK. Visa holders may need extra approval.</p>
</div></section>

<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Handled with care</div><h2>Your details stay with us</h2></div>
  ${tiles([
    ['id','Contact details private','Clients see your background, never your email or phone'],
    ['people','You speak for yourself','Not for your employer'],
    ['ban','Nothing confidential','We never ask for it, and clients agree not to'],
    ['card','No selling of data','Not to anyone, ever'],
  ],'t4')}
  <p class="small muted center" style="margin-top:18px">Details in our <a href="privacy.html">privacy notice</a> and <a href="trust.html">expert rules</a>.</p>
</div></section>

<section class="soft"><div class="wrap narrow">
  <div class="head"><h2>Expert questions</h2></div>
  ${faq([
    ['Is joining free?','Yes. Experts never pay anything.'],
    ['Why do you check my ID on video?','People have used AI and deepfakes to pose as experts on other networks. A live check stops that and keeps clients paying well for real experts.'],
    ['What if I\'m asked something I can\'t answer?','Say so and move on, or end the call. You never need to share anything confidential.'],
    ['Will my employer know?','Only if you tell them. You must follow your employer\'s rules on outside work, and we block topics linked to your employer.'],
    ['How do I get paid?','By bank transfer after each call. We aim to pay within 7 days.'],
  ])}
</div></section>
${cta('Join the network','About 5 minutes. Free.','<a class="btn light" href="#join">Join as an expert</a>')}`},

/* ---------------- HOW IT WORKS ---------------- */
{ file:'how-it-works.html', title:'How it works', desc:`How ${B} expert calls work for clients and experts: request, screen, call, pay. Every expert is checked, and calls stay private.`,
body:`
${dheroN('How it works','Simple for clients. Fair for experts.','Checks and rules built into every step.')}
<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Clients</div><h2>Four steps to an answer</h2></div>
  ${timeline([['chat','Ask','Topic, expert, deadline'],['people','Screen','Checked profiles'],['rec','Talk','1 hour, private'],['card','Pay','Per call, after']])}
  <div class="ctas center"><a class="btn" href="clients.html#request">Request a call</a></div>
</div></section>
<section class="soft"><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Experts</div><h2>Four steps to your first call</h2></div>
  ${timeline([['doc','Sign up','5 short steps'],['id','Get checked','10-minute video ID'],['check','Accept','Only calls you want'],['dollar','Get paid','Within 7 days, our aim']])}
  <div class="ctas center"><a class="btn ghost" href="experts.html#join">Join as an expert</a></div>
</div></section>
<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">On every call</div><h2>What happens in the call</h2></div>
  ${stepsBlock}
  <div style="margin-top:40px">${tiles([['shield','Rules shown first'],['rec','Recorded only with consent'],['ban','Topics blocked'],['check','Expert confirms rules after']],'t4')}</div>
</div></section>
${ctaClient}`},

/* ---------------- TRUST ---------------- */
{ file:'trust.html', title:'Trust and compliance', desc:`How ${B} checks every expert and keeps calls compliant: live ID checks, licence lookups, conflict screens, signed rules and private calls.`,
body:`
${dhero('Trust and compliance','Every expert is who they say they are','Six checks before any call. Rules on every call.', idScan(CHK))}
<section><div class="wrap">
  <div class="head center rv"><div class="eyebrow">The checks</div><h2>What each check does</h2></div>
  ${tiles(CHECKS.map(([k,h,p])=>[k,h,p.split('. ')[0].replace(/\.$/,'')]))}
</div></section>
<section class="soft"><div class="wrap">
  <div class="head center rv"><div class="eyebrow">Why it matters</div><h2>Two risks we design against</h2></div>
  <div class="risk rv">
    <div class="rk"><div class="rk-y">2012</div><span class="tl-ic">${icon('ban')}</span><b>Insider information</b><span>The US SEC charged a case where a neurologist leaked secret trial results through expert calls.</span></div>
    <div class="rk"><div class="rk-y">2026</div><span class="tl-ic">${icon('id')}</span><b>Fake experts</b><span>Semafor reported AI-made impostors posing as experts at a large network.</span></div>
  </div>
  <div style="margin-top:32px">${tiles([['ban','No confidential company info'],['flask','No talk about trials they run'],['card','No selling of data'],['id','No copy of your photo ID kept']],'t4')}</div>
</div></section>
<section><div class="wrap narrow">
  <div class="head"><h2>Our rules <span class="tag">Draft for a lawyer to review</span></h2><p class="muted">A securities lawyer will review these before the first paid call.</p></div>
  ${faq([
    ['Expert rules','Do not share confidential information from any employer or company. Do not discuss trials you help run or results that are not public. Follow your employer\'s rules on outside work. Tell us about new conflicts straight away. End a call if asked for something you should not share.'],
    ['Client rules','Do not ask for confidential or non-public information. Do not ask about trials the expert helps run. Record a call only if the expert agrees, and keep the recording private. Report any call where an expert shared something they shouldn\'t have.'],
    ['Who can\'t take calls','Government staff who regulate or pay for the topic, unless their employer allows it in writing. Anyone who works for the company being discussed. Experts who help run the trial being discussed.'],
    ['Records we keep','Signed terms, conflict answers, ID check results (pass or fail only) and recordings of calls both sides agreed to record. We keep them for a period agreed with our lawyer, then delete them.'],
  ])}
</div></section>
${ctaClient}`},

/* ---------------- PRICING ---------------- */
{ file:'pricing.html', title:'Pricing', desc:`${B} pricing: pay per expert call, no prepaid credits or yearly minimum. Intro rate $600 an hour (draft).`,
body:`
${dheroN('Pricing · draft','Pay per call. Nothing to prepay.','')}
<section class="pull"><div class="wrap split">
  <div class="price rv">
    <div class="small muted">Intro rate for new clients</div>
    <div class="pnum">$<span class="count" data-to="600">600</span><span> / hour</span></div>
    <ul class="ticks"><li>Billed after the call</li><li>No credits or yearly minimum</li><li>Recording and transcript if both sides agree</li><li>Short calls billed by the half hour</li><li>Free cancel up to 24 hours before</li></ul>
    <div class="ctas"><a class="btn" href="clients.html#request">Request a call</a></div>
    <p class="small muted" style="margin:16px 0 0">Draft price, set before the first paid call.</p>
  </div>
  <div class="rv" style="--d:.1s">
    <h2 style="font-size:26px">What large networks charge per hour</h2>
    <div class="bars play-on-view" data-bars='${attr(PRICES)}' data-max="2000"></div>
    <p class="small muted">${SRC_PRICES}</p>
  </div>
</div></section>
<section class="soft"><div class="wrap narrow">
  <div class="head"><h2>Pricing questions</h2></div>
  ${faq([['Are there setup fees?','No.'],['Do you offer team plans?','Not yet. If you expect many calls a month, <a href="contact.html">tell us</a> and we will talk about a volume rate.'],['How do I pay?','By invoice after each call.']])}
</div></section>
${ctaClient}`},

/* ---------------- ABOUT ---------------- */
{ file:'about.html', title:'About', desc:`About ${B}: a new expert network for biotech, starting with brain and nerve medicine.`,
body:`
${dheroN('About','Better expert calls for biotech','Checked experts for investors. A fair share for experts.')}
<section><div class="wrap">
  <div class="head center rv"><h2>What we believe</h2></div>
  ${tiles([['shield','Trust is the product','A call is only useful if the expert is real'],['dollar','Experts\' time is valuable','Fair pay brings the best people'],['card','Simple pricing','Pay for what you use'],['brain','Depth over breadth','One field, done well']],'t4')}
</div></section>
<section class="soft"><div class="wrap narrow rv">
  <h2>Why we started</h2>
  <p>Large networks cover every industry, often sell prepaid credits, and keep most of what clients pay. As AI makes fake profiles easier, checking experts matters more.</p>
  <p>So we chose biotech, starting with brain and nerve medicine. We check every expert live, charge per call, and plan to pay experts more.</p>
  <div class="ctas"><a class="btn" href="contact.html">Contact us</a></div>
</div></section>
${ctaClient}`},

/* ---------------- FAQ ---------------- */
{ file:'faq.html', title:'Questions', desc:`Answers to common questions about ${B} expert calls, for clients and for experts.`,
schema:null,
body:`
${dheroN('Questions','Frequently asked questions','')}
<section><div class="wrap narrow">
  <h2>Clients</h2>
  ${faq([['What is an expert call?','A one-hour phone or video call with a doctor, scientist or former industry worker, to hear their view on a topic you are researching.'],['How do I pay?','Per call, by invoice after the call. No prepaid credits.'],['Are calls recorded?','Only if both sides agree. Recordings stay private to the client and our compliance checks, and we never share or publish them. Before each call, experts agree not to share confidential or insider information.'],['Which areas do you cover?','We start with brain and nerve drugs, devices and care, then add the rest of biotech, such as cancer, immunology and rare disease.'],['Does '+B+' give investment advice?','No. Experts share their own views. You make your own decisions.']])}
  <h2 style="margin-top:48px">Experts</h2>
  ${faq([['Is joining free?','Yes. Experts never pay.'],['Can a postdoc join?','Usually yes, with your supervisor\'s OK. Check your university\'s rules on outside work, and your visa if you have one.'],['How much will I earn?','You set your rate. Doctors on expert networks often get $200–500 an hour (Residency Advisor).'],['What happens on the ID check?','A 10-minute video call where you show a photo ID. We record only that the check passed.'],['How do I leave?','<a href="contact.html">Message us</a> and we delete your profile, except records the law asks us to keep.']])}
</div></section>
${ctaClient}`},

/* ---------------- CONTACT ---------------- */
{ file:'contact.html', title:'Contact', desc:`Contact ${B} about expert calls, joining as an expert, or partnerships.`,
body:`
${dhero('Contact','Talk to us','We reply by email.', `<div class="card">
    <form id="contactForm" novalidate>
      <div class="row2"><label for="ct-name">Your name<input id="ct-name" autocomplete="name" maxlength="200"></label><label for="ct-email">Email<input id="ct-email" type="email" autocomplete="email" maxlength="200"></label></div>
      <label for="ct-topic">About<select id="ct-topic">${opts(['A question as a client','A question as an expert','Partnership','Press','Something else'])}</select></label>
      <label for="ct-msg">Message<textarea id="ct-msg" maxlength="3000"></textarea></label>
      <div class="err" id="ctErr" role="alert" aria-live="polite"></div>
      <button class="btn" type="submit" style="width:100%">Send message</button>
    </form>
    <div id="ctDone" class="done" hidden tabindex="-1"></div>
  </div>`,
`<div class="minis col"><a class="mini" href="clients.html#request">${icon('chat')}<b>Need a call?</b><span>Use the request form</span></a><a class="mini" href="experts.html#join">${icon('people')}<b>Want to join?</b><span>Use the expert sign-up</span></a><div class="mini">${icon('doc')}<b>Anything else</b><span>Send a message here</span></div></div>`)}`},
/* ---------------- PRIVACY ---------------- */
{ file:'privacy.html', title:'Privacy notice (draft)', desc:`How ${B} collects, uses and protects personal information. Draft for legal review.`,
body:`
<section class="tight"><div class="wrap narrow legal">
  <h1>Privacy notice</h1>
  <div class="note-box"><b>Draft.</b> This notice is a draft for a lawyer to review. It describes how we plan to handle information.</div>
  <h2>What we collect</h2>
  <p><b>Clients:</b> name, firm, work email and the question you send. <b>Experts:</b> name, email, role, areas, work history link, employer, conflict answers, licence details, preferred times and rate. <b>Calls:</b> a recording and transcript, only when both sides agree to record. <b>Everyone:</b> messages sent through our contact form.</p>
  <p>We also keep a short, scrambled code made from your network address for one day, to stop spam. We do not use tracking cookies or ads. Our fonts load from Google Fonts, which sees your network address.</p>
  <h2>How we use it</h2>
  <ul class="ticks"><li>To match clients with experts and arrange calls</li><li>To check experts' identity, licence and conflicts</li><li>To meet compliance and legal duties</li><li>To answer messages</li></ul>
  <h2>Who sees it</h2>
  <p>Only the ${B} team. When we suggest an expert to a client, the client sees the expert's background, checks and conflict answers, not their contact details. A call recording goes only to the client on that call and our compliance checks; we never share or publish it. We use Cloudflare to host the site and store data. We never sell personal information.</p>
  <h2>ID checks</h2><p>On the video ID check we look at your photo ID. We record only that the check passed. We do not keep a copy of the ID.</p>
  <h2>How long we keep it</h2><p>We keep information while you use ${B}, and compliance records for a period agreed with our lawyer. Then we delete it.</p>
  <h2>Your choices</h2><p>You can ask to see, correct or delete your information. <a href="contact.html">Send us a message</a>. If you are in Canada, PIPEDA and provincial laws give you these rights; elsewhere, local laws such as GDPR may apply.</p>
  <h2>Changes</h2><p>We will update this page when anything changes.</p>
</div></section>`},

/* ---------------- TERMS ---------------- */
{ file:'terms.html', title:'Terms (draft)', desc:`${B} terms for clients and experts. Draft for legal review.`,
body:`
<section class="tight"><div class="wrap narrow legal">
  <h1>Terms</h1>
  <div class="note-box"><b>Draft.</b> These terms are drafts for a securities lawyer to review. They are not in force yet.</div>
  <h2 id="general">1. General</h2>
  <p>${B} arranges calls between clients and independent experts. ${B} does not give investment, medical or legal advice. Experts share their own views.</p>
  <h2 id="experts">2. Expert terms</h2>
  <ul class="ticks">
    <li>You will not share confidential or non-public information from any employer, client or company.</li>
    <li>You will not discuss clinical trials you run or help run, or trial results that are not public.</li>
    <li>You will follow your employer's rules on outside work, and get any permission you need.</li>
    <li>You will tell us about new conflicts straight away, and we will block those topics.</li>
    <li>Before each call, you confirm again that you will not share confidential or insider information.</li>
    <li>A call is recorded only if you and the client agree. Recordings may be reviewed for compliance and are never shared or published.</li>
    <li>You may decline any call and end any call at any time.</li>
    <li>You are an independent contractor, responsible for your own taxes.</li>
  </ul>
  <h2 id="clients">3. Client terms</h2>
  <ul class="ticks">
    <li>You will not ask for confidential or non-public information.</li>
    <li>You will not ask experts about trials they help run.</li>
    <li>You will not contact experts outside ${B} to arrange paid work for 12 months.</li>
    <li>You pay per call as invoiced. Cancellations within 24 hours may be billed.</li>
  </ul>
  <h2 id="calls">4. Calls and records</h2><p>A call is recorded and transcribed only if both sides agree. Recordings stay private to the client and our compliance checks. We keep records as described in our <a href="privacy.html">privacy notice</a>.</p>
  <h2 id="liability">5. Liability</h2><p>To be completed with legal advice.</p>
</div></section>`},
];
