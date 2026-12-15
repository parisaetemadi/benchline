// Page content. Facts with numbers carry their public source. No made-up clients, experts or stats.
import { BRAND as B, SITE, icon } from './layout.mjs';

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
  ['rec','After each call','Calls are recorded. Experts confirm they kept to the rules, and clients rate the call.'],
];
const PRICES = [['GLG',1300,1400,0,'about $1,350'],['AlphaSights',700,1800,0,'$700–1,800'],['Guidepoint',500,1200,0,'$500–1,200'],['Third Bridge',350,1000,0,'$350–1,000'],[B,590,610,1,'$600 intro rate']];
const SHARE = [['Large networks',15,25,0,'15–25% to the expert'],[B+' plan',38,42,1,'about 40% to the expert']];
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

export const PAGES = [
/* ---------------- HOME ---------------- */
{ file:'index.html', title:'Home', desc:`${B} connects investors and consultants with checked doctors, scientists and former industry staff for one-hour expert calls. Starting with brain and nerve medicine.`,
schema:{'@context':'https://schema.org','@type':'Organization',name:B,url:SITE+'/',description:'Expert network for biotech and life science expert calls.'},
body:`
<section class="hero"><div class="wrap split">
  <div>
    <div class="eyebrow">Expert network for biotech</div>
    <h1>Talk to a checked biotech expert this week</h1>
    <p class="lede">${B} connects investors and consultants with doctors, scientists and former industry staff for one-hour calls. We confirm every expert's identity and licence on live video before their first call.</p>
    <div class="ctas"><a class="btn" href="clients.html#request">Request an expert call</a><a class="btn ghost" href="experts.html#join">I'm an expert</a></div>
    <div class="proof"><span>${icon('check')}Pay per call</span><span>${icon('check')}No prepaid credits</span><span>${icon('check')}Every call recorded</span></div>
  </div>
  <div class="panel" aria-label="Example of the checks on an expert profile">
    <div class="who"><div class="avatar" aria-hidden="true">N</div><div><b style="color:var(--ink)">Example profile</b><div class="small muted">Neurologist · movement disorders</div></div></div>
    <div class="row"><span>Live video ID check</span><span class="ok">Passed</span></div>
    <div class="row"><span>Licence in public register</span><span class="ok">Found</span></div>
    <div class="row"><span>Work history</span><span class="ok">Confirmed</span></div>
    <div class="row"><span>Topics blocked</span><span>Own employer · Trial they run</span></div>
    <div class="row"><span>Rules signed</span><span class="ok">Yes</span></div>
    <p class="small muted" style="margin:10px 0 0">An illustration of what you see before you book. Not a real person.</p>
  </div>
</div></section>

<section><div class="wrap">
  <div class="head"><div class="eyebrow">Why ${B}</div><h2>Fewer, better checked experts in one field</h2><p class="lede">Big networks cover every industry. We go deep in biotech, check every expert in person, and charge per call.</p></div>
  ${cards([
    ['brain','Built for biotech','We start with brain and nerve medicine: drugs, devices and care. Then cancer, immunology and the rest of biotech.'],
    ['id','Every expert checked live','AI-made fake experts have reached other networks. A live video ID check and licence lookup stop that.'],
    ['card','Pay only for calls','No prepaid credits that expire, no yearly minimum. One invoice per call.'],
    ['dollar','Experts keep more','We plan to pass about 40% of the fee to the expert. Better pay brings better experts.'],
    ['shield','Compliance first','Signed rules, conflict checks, blocked topics and recorded calls, on every call.'],
    ['clock','Fast matching','Send a question and get profiles to screen. You choose who to speak with.'],
  ])}
</div></section>

<section class="soft"><div class="wrap">
  <div class="head"><div class="eyebrow">How it works</div><h2>From question to call in three steps</h2></div>
  <div class="grid g3">
    <div class="card"><div class="num">1</div><h3 style="margin-top:14px">Send your question</h3><p class="muted" style="margin:0">Tell us the topic, the kind of expert and your deadline.</p></div>
    <div class="card"><div class="num">2</div><h3 style="margin-top:14px">Screen checked profiles</h3><p class="muted" style="margin:0">See each expert's background, checks and conflict answers. Pick who you want.</p></div>
    <div class="card"><div class="num">3</div><h3 style="margin-top:14px">Take the call</h3><p class="muted" style="margin:0">A one-hour phone or video call, recorded, with a transcript after. Pay for that call only.</p></div>
  </div>
  <p style="margin-top:28px"><a href="how-it-works.html">See the full process →</a></p>
</div></section>

<section><div class="wrap split">
  <div>
    <div class="eyebrow">Areas</div><h2>Starting with brain and nerve medicine</h2>
    <p class="lede">Brain and nerve drugs and devices are some of the hardest areas to judge from outside. That's where expert views help most.</p>
    <ul class="ticks"><li>Alzheimer's, Parkinson's, epilepsy and multiple sclerosis</li><li>Migraine, pain, sleep and stroke</li><li>Depression, schizophrenia and bipolar</li><li>Neuro devices and brain-computer interfaces</li></ul>
    <p class="muted">Next: cancer, immunology, cardiology and rare disease. Experts in any biotech area can <a href="experts.html#join">join now</a>.</p>
  </div>
  <div class="card">
    <h3>Who you can speak with</h3>
    <ul class="ticks"><li>Practising neurologists, psychiatrists and neurosurgeons</li><li>Researchers and postdocs in neuroscience and life science</li><li>Former pharma, biotech and device staff</li><li>Pharmacists, nurses and clinical trial staff</li><li>Hospital buyers and administrators</li></ul>
    <p class="small muted" style="margin:0">We are building our expert network now, so the first calls may take longer to match.</p>
  </div>
</div></section>

<section class="dark"><div class="wrap">
  <div class="head"><div class="eyebrow" style="color:#8fe0c9">Trust</div><h2>Six checks on every expert</h2><p class="muted">Insider trading cases in 2010–2012 showed what goes wrong without them. Today, AI-made impostors are the new risk.</p></div>
  ${cards(CHECKS)}
  <p style="margin-top:28px"><a href="trust.html">Read how we check experts →</a></p>
</div></section>

${ctaClient}`},

/* ---------------- CLIENTS ---------------- */
{ file:'clients.html', title:'For clients', desc:`Request one-hour calls with checked biotech experts for investment research, due diligence and strategy. Pay per call, no prepaid credits.`,
body:`
<section class="hero"><div class="wrap split">
  <div>
    <div class="eyebrow">For investors and consultants</div>
    <h1>Biotech answers from people who do the work</h1>
    <p class="lede">Hear how doctors and scientists see a disease, a drug or a device before you invest or advise. Every expert is checked, every call is recorded, and you pay per call.</p>
    <ul class="ticks"><li>See background, checks and conflict answers before you book</li><li>Pay only for calls you take, billed after the call</li><li>Your compliance team can review any recording</li></ul>
  </div>
  ${requestForm}
</div></section>

<section><div class="wrap">
  <div class="head"><div class="eyebrow">Use cases</div><h2>What clients ask experts</h2></div>
  ${cards([
    ['chart','Investment research','How do doctors see a new drug against current treatments? Who will switch, and why?'],
    ['doc','Due diligence','Test a company\'s story with clinicians and former staff before a deal.'],
    ['people','Prescriber views','Learn how neurologists and psychiatrists choose treatments and what holds them back.'],
    ['flask','Trial and science questions','Understand trial design, endpoints and what results mean, from researchers who know the field.'],
    ['card','Market access','Hear from hospital buyers, pharmacists and administrators on price, access and uptake.'],
    ['globe','Device adoption','Find out how clinics decide on new devices, and what training and billing they need.'],
  ])}
</div></section>

<section class="soft"><div class="wrap">
  <div class="head"><div class="eyebrow">Compared</div><h2>How ${B} differs from large networks</h2></div>
  <div class="tbl card" style="padding:0"><table>
    <thead><tr><th scope="col"></th><th scope="col">Large general networks</th><th scope="col">${B}</th></tr></thead>
    <tbody>
      <tr><th scope="row">Focus</th><td>Every industry</td><td class="yes">Biotech only, brain and nerve first</td></tr>
      <tr><th scope="row">How you pay</th><td>Often prepaid credits or yearly contracts</td><td class="yes">Per call, after the call</td></tr>
      <tr><th scope="row">Expert ID check</th><td>Varies</td><td class="yes">Live video ID for every expert</td></tr>
      <tr><th scope="row">Recording</th><td>Often optional</td><td class="yes">Every call, with transcript</td></tr>
      <tr><th scope="row">Intro price per hour</th><td>About $350 to $1,800</td><td class="yes">$600 (draft)</td></tr>
    </tbody></table></div>
  <p class="small muted" style="margin-top:12px">${SRC_PRICES}</p>
</div></section>

<section><div class="wrap narrow">
  <div class="head"><h2>Client questions</h2></div>
  ${faq([
    ['How fast can I speak with an expert?','We send profiles as soon as we find good matches. While we are building the network, some topics may take longer. We tell you up front.'],
    ['Can my compliance team review calls?','Yes. Every call is recorded and transcribed, and your compliance team can review it.'],
    ['What can experts not talk about?','Confidential information from their employer, trials they help run, and anything their topic block covers. Read the <a href="trust.html">rules</a>.'],
    ['Do I have to buy credits?','No. You pay per call. Short calls are billed by the half hour.'],
  ])}
</div></section>
${cta('Ready to ask your question?','It takes two minutes, and asking is free.','<a class="btn light" href="#request">Request a call</a>')}`},

/* ---------------- EXPERTS ---------------- */
{ file:'experts.html', title:'For experts', desc:`Doctors, scientists and former industry staff: get paid for one-hour calls about your field, at the rate you set. Free to join.`,
body:`
<section class="hero"><div class="wrap split">
  <div>
    <div class="eyebrow">For doctors, scientists and industry staff</div>
    <h1>Get paid for what you already know</h1>
    <p class="lede">Investors and strategy teams want to hear how real clinicians and scientists see a disease, a treatment or a device. Share your view in a one-hour call, at the rate you set.</p>
    <ul class="ticks"><li>Free to join. Say no to any call.</li><li>No selling, no slides, no reports</li><li>We plan to pay you about 40% of the fee, more than large networks</li></ul>
    <p class="small muted">Doctors on expert networks often get $200–500 an hour (Residency Advisor).</p>
  </div>
  ${joinForm}
</div></section>

<section><div class="wrap">
  <div class="head"><div class="eyebrow">Why join</div><h2>Built around your time and your rules</h2></div>
  ${cards([
    ['dollar','You set your rate','Pick an hourly rate between $100 and $2,000. Change it any time.'],
    ['clock','Short calls','Usually one hour, by phone or video, at a time that suits you.'],
    ['chat','No prep','Answer questions from what you already know. No slides, no reports.'],
    ['card','Paid fast','We aim to pay within 7 days of each call.'],
    ['ban','Say no any time','Every request is an invitation. Decline anything for any reason.'],
    ['shield','Protected by rules','Clients sign rules too. They can\'t ask for confidential information.'],
  ])}
</div></section>

<section class="soft"><div class="wrap split">
  <div>
    <div class="eyebrow">Pay</div><h2>What experts earn</h2>
    <p>Large networks keep most of what clients pay. We plan to pass on a bigger share.</p>
    <div class="bars" data-bars='${attr(SHARE)}' data-max="60"></div>
    <p class="small muted">The 15–25% share is a public estimate by Woozle Research as quoted by Unanswered. Our share is a plan, not yet final.</p>
  </div>
  <div class="card">
    <h3>Who we're looking for</h3>
    <ul class="ticks"><li>Neurologists, psychiatrists and neurosurgeons</li><li>Neuroscience and life science researchers, including postdocs</li><li>Former pharma, biotech and device staff</li><li>Pharmacists, nurses and clinical trial staff</li><li>Hospital buyers and administrators</li><li>Experts in cancer, immunology and cardiology, for our next areas</li></ul>
    <p class="small muted" style="margin:0">Postdocs and university staff: most universities allow paid consulting with your supervisor's OK. Stanford, for example, asks postdocs to get their faculty sponsor's permission, and visa holders may need extra approval.</p>
  </div>
</div></section>

<section><div class="wrap narrow">
  <div class="head"><h2>Expert questions</h2></div>
  ${faq([
    ['Is joining free?','Yes. Experts never pay anything.'],
    ['Why do you check my ID on video?','People have used AI and deepfakes to pose as experts on other networks. A live check stops that and keeps clients paying well for real experts.'],
    ['What if I\'m asked something I can\'t answer?','Say so and move on, or end the call. You never need to share anything confidential.'],
    ['Will my employer know?','Only if you tell them. You must follow your employer\'s rules on outside work, and we block topics linked to your employer.'],
    ['How do I get paid?','By bank transfer after each call. We aim to pay within 7 days.'],
  ])}
</div></section>
${cta('Join the network','About 5 minutes, and free.','<a class="btn light" href="#join">Join as an expert</a>')}`},

/* ---------------- HOW IT WORKS ---------------- */
{ file:'how-it-works.html', title:'How it works', desc:`How ${B} expert calls work for clients and experts: request, screen, call, pay. Every expert is checked and every call recorded.`,
body:`
<section class="hero"><div class="wrap narrow">
  <div class="eyebrow">How it works</div><h1>Simple for clients, fair for experts</h1>
  <p class="lede">One process for both sides, with checks and rules built in at every step.</p>
</div></section>
<section><div class="wrap split">
  <div><div class="eyebrow">Clients</div><h2>For clients</h2>
    <div class="grid" style="gap:18px">${[['Send your question','Topic, kind of expert and deadline. Two minutes.'],['Screen profiles','We send checked experts with their background, checks and conflict answers.'],['Book and talk','Pick a time. One-hour call by phone or video, recorded, with a transcript.'],['Pay for that call','One invoice per call. No credits. Rate the call so we keep quality high.']].map((s,i)=>`<div class="card" style="display:flex;gap:16px"><div class="num" style="flex:none">${i+1}</div><div><h3 style="margin:0 0 4px">${s[0]}</h3><p class="muted" style="margin:0">${s[1]}</p></div></div>`).join('')}</div>
    <div class="ctas"><a class="btn" href="clients.html#request">Request a call</a></div>
  </div>
  <div><div class="eyebrow">Experts</div><h2>For experts</h2>
    <div class="grid" style="gap:18px">${[['Sign up','Five short steps: about you, your areas, conflicts, licence and rate.'],['Get checked','A 10-minute video ID check, a licence lookup and a work history check.'],['Accept calls you want','We send invitations that fit your areas. Say yes or no.'],['Get paid','We aim to pay within 7 days of each call.']].map((s,i)=>`<div class="card" style="display:flex;gap:16px"><div class="num" style="flex:none;background:var(--accent)">${i+1}</div><div><h3 style="margin:0 0 4px">${s[0]}</h3><p class="muted" style="margin:0">${s[1]}</p></div></div>`).join('')}</div>
    <div class="ctas"><a class="btn ghost" href="experts.html#join">Join as an expert</a></div>
  </div>
</div></section>
<section class="soft"><div class="wrap">
  <div class="head"><h2>On every call</h2></div>
  ${cards([['shield','Rules reminder','Both sides see the rules at the start of the call.'],['rec','Recorded','Every call is recorded and transcribed for compliance review.'],['ban','Blocked topics','Experts never discuss their employer\'s confidential plans or trials they run.'],['check','After the call','The expert confirms they kept to the rules. The client rates the call.']],'g4')}
</div></section>
${ctaClient}`},

/* ---------------- TRUST ---------------- */
{ file:'trust.html', title:'Trust and compliance', desc:`How ${B} checks every expert and keeps calls compliant: live ID checks, licence lookups, conflict screens, signed rules and recorded calls.`,
body:`
<section class="hero"><div class="wrap narrow">
  <div class="eyebrow">Trust and compliance</div><h1>Every expert is who they say they are</h1>
  <p class="lede">Expert calls only work if clients can trust the expert and nobody shares what they shouldn't. Here's how we make sure.</p>
</div></section>
<section><div class="wrap">
  <div class="head"><h2>Six checks</h2></div>${cards(CHECKS)}
</div></section>
<section class="soft"><div class="wrap split">
  <div><div class="eyebrow">Why it matters</div><h2>Two risks we design against</h2>
    <h3>Insider information</h3><p>In 2012 the US SEC charged a case in which a neurologist leaked secret drug trial results through expert calls. It led to the strict rules networks use today: no confidential information, no talk about trials an expert runs, and recorded calls.</p>
    <h3>Fake experts</h3><p>In 2026, Semafor reported that AI-made impostors had posed as experts at a large network. A live video ID check and a licence lookup are our answer.</p>
  </div>
  <div class="card"><h3>What we never do</h3><ul class="ticks"><li>Pass on confidential company information</li><li>Let experts talk about trials they help run</li><li>Sell expert or client data</li><li>Keep a copy of your photo ID</li><li>Hide a call from compliance review</li></ul></div>
</div></section>
<section><div class="wrap narrow">
  <div class="head"><h2>Our rules <span class="tag">Draft for a lawyer to review</span></h2><p class="muted">These rules are drafts. A securities lawyer will review them before the first paid call.</p></div>
  ${faq([
    ['Expert rules','Do not share confidential information from any employer or company. Do not discuss trials you help run or results that are not public. Follow your employer\'s rules on outside work. Tell us about new conflicts straight away. End a call if a question crosses a line.'],
    ['Client rules','Do not ask for confidential or non-public information. Do not ask about trials the expert helps run. Accept that calls are recorded. Report any call where an expert shared something they shouldn\'t have.'],
    ['Who can\'t take calls','Government staff who regulate or pay for the topic, unless their employer allows it in writing. Anyone who works for the company being discussed. Experts who help run the trial being discussed.'],
    ['Records we keep','Signed terms, conflict answers, ID check results (pass or fail only) and call recordings. We keep them for a period agreed with our lawyer, then delete them.'],
  ])}
</div></section>
${ctaClient}`},

/* ---------------- PRICING ---------------- */
{ file:'pricing.html', title:'Pricing', desc:`${B} pricing: pay per expert call, no prepaid credits or yearly minimum. Intro rate $600 an hour (draft).`,
body:`
<section class="hero"><div class="wrap narrow center">
  <div class="eyebrow">Pricing <span class="tag">Draft</span></div><h1>Pay per call. Nothing to prepay.</h1>
  <p class="lede" style="margin:0 auto">One simple rate while we launch. You pay after each call.</p>
</div></section>
<section><div class="wrap split">
  <div class="card" style="padding:36px">
    <div class="small muted">Intro rate for new clients</div>
    <div style="font:600 56px var(--serif);color:var(--ink);margin:6px 0">$600<span style="font-size:20px;color:var(--muted)"> / hour</span></div>
    <ul class="ticks"><li>Billed after the call</li><li>No prepaid credits or yearly minimum</li><li>Recording and transcript included</li><li>Short calls billed by the half hour</li><li>Cancel free up to 24 hours before</li></ul>
    <div class="ctas"><a class="btn" href="clients.html#request">Request a call</a></div>
    <p class="small muted" style="margin:16px 0 0">Draft price. The final price is set before the first paid call.</p>
  </div>
  <div>
    <h2 style="font-size:26px">What large networks charge per hour</h2>
    <div class="bars" data-bars='${attr(PRICES)}' data-max="2000"></div>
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
<section class="hero"><div class="wrap narrow">
  <div class="eyebrow">About</div><h1>Better expert calls for biotech</h1>
  <p class="lede">${B} is a new expert network. We think biotech investors deserve experts who are checked in person, and experts deserve a fair share of the fee.</p>
</div></section>
<section><div class="wrap narrow">
  <h2>Why we started</h2>
  <p>Expert calls help investors and consultants understand diseases, drugs and devices. But large networks cover every industry, often sell prepaid credits, and keep most of what clients pay. And as AI makes fake profiles easier, checking experts matters more than ever.</p>
  <p>So we chose one field, biotech, and started with brain and nerve medicine, where expert views help most. We check every expert live, we charge per call, and we plan to pay experts more.</p>
  <h2 style="margin-top:40px">What we believe</h2>
  <ul class="ticks"><li><b>Trust is the product.</b> A call is only useful if the expert is real and the rules are kept.</li><li><b>Experts' time is valuable.</b> Fair pay brings the best people.</li><li><b>Simple pricing.</b> Pay for what you use, nothing more.</li><li><b>Honest about where we are.</b> We are early, and we will say so.</li></ul>
  <div class="ctas"><a class="btn" href="contact.html">Contact us</a></div>
</div></section>
${ctaClient}`},

/* ---------------- FAQ ---------------- */
{ file:'faq.html', title:'Questions', desc:`Answers to common questions about ${B} expert calls, for clients and for experts.`,
schema:null,
body:`
<section class="hero"><div class="wrap narrow"><div class="eyebrow">Questions</div><h1>Frequently asked questions</h1></div></section>
<section><div class="wrap narrow">
  <h2>Clients</h2>
  ${faq([['What is an expert call?','A one-hour phone or video call with a doctor, scientist or former industry worker, to hear their view on a topic you are researching.'],['How do I pay?','Per call, by invoice after the call. No prepaid credits.'],['Are calls recorded?','Yes, every call, with a transcript.'],['Which areas do you cover?','We start with brain and nerve drugs, devices and care, then add the rest of biotech, such as cancer, immunology and rare disease.'],['Does '+B+' give investment advice?','No. Experts share their own views. You make your own decisions.']])}
  <h2 style="margin-top:48px">Experts</h2>
  ${faq([['Is joining free?','Yes. Experts never pay.'],['Can a postdoc join?','Usually yes, with your supervisor\'s OK. Check your university\'s rules on outside work, and your visa if you have one.'],['How much will I earn?','You set your rate. Doctors on expert networks often get $200–500 an hour (Residency Advisor).'],['What happens on the ID check?','A 10-minute video call where you show a photo ID. We record only that the check passed.'],['How do I leave?','<a href="contact.html">Message us</a> and we delete your profile, except records the law asks us to keep.']])}
</div></section>
${ctaClient}`},

/* ---------------- CONTACT ---------------- */
{ file:'contact.html', title:'Contact', desc:`Contact ${B} about expert calls, joining as an expert, or partnerships.`,
body:`
<section class="hero"><div class="wrap split">
  <div><div class="eyebrow">Contact</div><h1>Talk to us</h1><p class="lede">Questions about expert calls, joining, or working together. We reply by email.</p>
    <ul class="ticks"><li>Clients: for a call, the <a href="clients.html#request">request form</a> is fastest</li><li>Experts: to join, use the <a href="experts.html#join">sign-up</a></li><li>Everything else: send a message here</li></ul></div>
  <div class="card">
    <form id="contactForm" novalidate>
      <div class="row2"><label for="ct-name">Your name<input id="ct-name" autocomplete="name" maxlength="200"></label><label for="ct-email">Email<input id="ct-email" type="email" autocomplete="email" maxlength="200"></label></div>
      <label for="ct-topic">About<select id="ct-topic">${opts(['A question as a client','A question as an expert','Partnership','Press','Something else'])}</select></label>
      <label for="ct-msg">Message<textarea id="ct-msg" maxlength="3000"></textarea></label>
      <div class="err" id="ctErr" role="alert" aria-live="polite"></div>
      <button class="btn" type="submit" style="width:100%">Send message</button>
    </form>
    <div id="ctDone" class="done" hidden tabindex="-1"></div>
  </div>
</div></section>`},

/* ---------------- PRIVACY ---------------- */
{ file:'privacy.html', title:'Privacy notice (draft)', desc:`How ${B} collects, uses and protects personal information. Draft for legal review.`,
body:`
<section class="tight"><div class="wrap narrow legal">
  <h1>Privacy notice</h1>
  <div class="note-box"><b>Draft.</b> This notice is a draft for a lawyer to review. It describes how we plan to handle information.</div>
  <h2>What we collect</h2>
  <p><b>Clients:</b> name, firm, work email and the question you send. <b>Experts:</b> name, email, role, areas, work history link, employer, conflict answers, licence details, preferred times and rate. <b>Everyone:</b> messages sent through our contact form.</p>
  <p>We also keep a short, scrambled code made from your network address for one day, to stop spam. We do not use tracking cookies or ads. Our fonts load from Google Fonts, which sees your network address.</p>
  <h2>How we use it</h2>
  <ul class="ticks"><li>To match clients with experts and arrange calls</li><li>To check experts' identity, licence and conflicts</li><li>To meet compliance and legal duties</li><li>To answer messages</li></ul>
  <h2>Who sees it</h2>
  <p>Only the ${B} team. When we suggest an expert to a client, the client sees the expert's background, checks and conflict answers, not their contact details. We use Cloudflare to host the site and store data. We never sell personal information.</p>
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
    <li>You agree that calls are recorded and may be reviewed for compliance.</li>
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
  <h2 id="calls">4. Calls and records</h2><p>Calls are recorded and transcribed. We keep records as described in our <a href="privacy.html">privacy notice</a>.</p>
  <h2 id="liability">5. Liability</h2><p>To be completed with legal advice.</p>
</div></section>`},
];
