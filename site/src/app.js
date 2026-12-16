/* Assaycall site script: menu, charts, and the three forms.
   Forms send to the site's server (/api/...). In the Claude preview they don't send. */
(()=>{
const BRAND=document.documentElement.dataset.brand||'Assaycall';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PREVIEW=!!window.claude||location.protocol==='file:';
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
document.documentElement.classList.add('js');

/* mobile menu */
const mb=$('.menu-btn'),nav=$('nav.main');
if(mb&&nav)mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});

/* range bars: data-bars='[["label",lo,hi,isUs,"text"],...]' data-max="2000" */
document.querySelectorAll('[data-bars]').forEach(el=>{
  const rows=JSON.parse(el.dataset.bars),max=+el.dataset.max;
  el.innerHTML=rows.map(r=>{const l=r[1]/max*100,w=Math.max((r[2]-r[1])/max*100,1.5);
    return `<div class="bar${r[3]?' us':''}"><span>${esc(r[0])}</span><div class="track" role="img" aria-label="${esc(r[0]+': '+r[4])}"><div class="fill" style="left:${l}%;width:${w}%"></div><span class="val" style="left:calc(${Math.min(l+w,78)}% + 8px)">${esc(r[4])}</span></div></div>`}).join('');
});


/* ---- motion: reveal on scroll, play-when-visible, typing, counters, hero network ---- */
const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(e=>{
  const t=e.target;
  if(t.classList.contains('rv')&&e.isIntersecting){t.classList.add('in');io.unobserve(t)}
  if(t.classList.contains('play-on-view'))t.classList.toggle('play',e.isIntersecting);
  if(t._on)t._on(e.isIntersecting);
}),{rootMargin:'0px 0px -8% 0px',threshold:.12}):null;
const watch=(el,fn)=>{if(fn)el._on=fn;if(io&&!RM)io.observe(el);else{el.classList.add('in','play');fn&&fn(true)}};
document.querySelectorAll('.rv,.play-on-view').forEach(el=>watch(el));

/* typing loop: types the text, waits, clears, repeats while visible */
document.querySelectorAll('.type[data-type]').forEach(el=>{
  const txt=el.dataset.type;if(RM)return;
  let i=0,t=null,on=false,dir=1;
  const tick=()=>{if(!on)return;
    if(dir>0){i++;el.textContent=txt.slice(0,i);if(i>=txt.length){dir=-1;t=setTimeout(tick,2600);return}t=setTimeout(tick,38+Math.random()*40)}
    else{i=0;el.textContent='';dir=1;t=setTimeout(tick,500)}};
  el.classList.add('typing');el.textContent='';
  watch(el,v=>{on=v;clearTimeout(t);if(v)tick()});
});

/* number counters */
document.querySelectorAll('.count[data-to]').forEach(el=>{
  const to=+el.dataset.to,f=n=>el.dataset.sep?n.toLocaleString('en-US'):String(n);
  if(RM){el.textContent=f(to);return}
  let done=false;el.textContent=f(0);
  watch(el,v=>{if(!v||done)return;done=true;const t0=performance.now(),D=1200;
    const step=n=>{const k=Math.min((n-t0)/D,1),e=1-Math.pow(1-k,3);el.textContent=f(Math.round(to*e));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
});

/* hero network: a pulse leaves a client, passes the check hub, reaches an expert */
const net=document.querySelector('svg.net');
if(net&&!RM){
  const NS='http://www.w3.org/2000/svg',layer=net.querySelector('.pulses');
  const pc=[...net.querySelectorAll('[id^=pc]')],pe=[...net.querySelectorAll('[id^=pe]')];
  const cn=[...net.querySelectorAll('.nn.c')],en=[...net.querySelectorAll('.nn.e')];
  let on=false,timer=null;
  const flash=n=>{n.classList.remove('hit');void n.getBoundingClientRect();n.classList.add('hit')};
  const run=(path,dot,D)=>new Promise(res=>{if(!path.getTotalLength)return res();const L=path.getTotalLength(),t0=performance.now();
    const f=n=>{const k=Math.min((n-t0)/D,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,p=path.getPointAtLength(e*L);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);k<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)});
  const fire=async()=>{
    const ci=Math.floor(Math.random()*pc.length),ei=Math.floor(Math.random()*pe.length);
    const d=document.createElementNS(NS,'circle');d.setAttribute('r','4.5');d.setAttribute('class','pd');layer.appendChild(d);
    flash(cn[ci]);await run(pc[ci],d,1100);await run(pe[ei],d,1100);flash(en[ei]);d.remove();
  };
  const loop=()=>{if(!on)return;fire();timer=setTimeout(loop,950)};
  const setOn=v=>{if(v===on)return;on=v;clearTimeout(timer);if(v)loop()};
  watch(net,setOn);
  document.addEventListener('visibilitychange',()=>setOn(!document.hidden&&net.getBoundingClientRect().bottom>0));
}

async function send(kind,entry){
  entry.website=($('#hp')||{}).value||'';
  if(PREVIEW)return 'preview';
  try{
    const r=await fetch('/api/'+kind,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(entry)});
    return r.ok?'saved':r.status===429?'busy':'failed';
  }catch(e){return 'failed'}
}
const NOTE={preview:'Preview only: this copy of the site does not send anything. The live site does.',busy:'Too many sends from your network in the last hour. Please try again later.',failed:'Sorry, that did not send. Please check your connection and try again.'};
const busy=(btn,on,label)=>{btn.disabled=on;btn.textContent=on?'Sending…':label};

/* call request */
const rq=$('#reqForm');
if(rq){ // prefill from "Ask this" links: ?q=question&area=Area
  const qp=new URLSearchParams(location.search),q=qp.get('q'),a=qp.get('area'),t=$('#rq-topic'),s=$('#rq-area');
  if(q&&!t.value)t.value=q.slice(0,2000);
  if(a&&[...s.options].some(o=>o.text===a))s.value=a;
}
if(rq)rq.addEventListener('submit',async e=>{
  e.preventDefault();
  const v=id=>$('#'+id).value.trim(),err=$('#rqErr');
  const miss=[['rq-topic','your question'],['rq-name','your name'],['rq-firm','your firm'],['rq-email','your work email']].filter(f=>!v(f[0])).map(f=>f[1]);
  if(miss.length){err.textContent='Please add '+miss.join(', ')+'.';return}
  if(!EMAIL.test(v('rq-email'))){err.textContent='Please check the email address.';return}
  err.textContent='';
  const btn=rq.querySelector('[type=submit]');busy(btn,true);
  const res=await send('requests',{topic:v('rq-topic'),area:v('rq-area'),who:v('rq-who'),when:v('rq-when'),name:v('rq-name'),firm:v('rq-firm'),email:v('rq-email')});
  busy(btn,false,'Send request');
  if(res==='busy'||res==='failed'){err.textContent=NOTE[res];return}
  rq.hidden=true;const d=$('#reqDone');d.hidden=false;
  d.innerHTML=`<h3>${res==='saved'?'Request received':'Request ready'}</h3><p>${esc(v('rq-name'))}, ${esc(v('rq-firm'))}: ${esc(v('rq-who'))} for ${esc(v('rq-area'))}, ${esc(v('rq-when').toLowerCase())}.</p><p class="small">${res==='saved'?'We will email you at '+esc(v('rq-email'))+' with expert profiles to choose from.':NOTE.preview}</p><button class="btn ghost" type="button" id="rqAgain">Send another request</button>`;
  $('#rqAgain').onclick=()=>{d.hidden=true;rq.hidden=false;rq.reset()};
  d.focus();
});

/* contact */
const ct=$('#contactForm');
if(ct)ct.addEventListener('submit',async e=>{
  e.preventDefault();
  const v=id=>$('#'+id).value.trim(),err=$('#ctErr');
  if(!v('ct-name')||!v('ct-msg')){err.textContent='Please add your name and a message.';return}
  if(!EMAIL.test(v('ct-email'))){err.textContent='Please check the email address.';return}
  err.textContent='';
  const btn=ct.querySelector('[type=submit]');busy(btn,true);
  const res=await send('messages',{name:v('ct-name'),email:v('ct-email'),topic:v('ct-topic'),message:v('ct-msg')});
  busy(btn,false,'Send message');
  if(res==='busy'||res==='failed'){err.textContent=NOTE[res];return}
  ct.hidden=true;const d=$('#ctDone');d.hidden=false;
  d.innerHTML=`<h3>${res==='saved'?'Message received':'Message ready'}</h3><p class="small">${res==='saved'?'Thanks, '+esc(v('ct-name').split(' ')[0])+'. We will reply to '+esc(v('ct-email'))+'.':NOTE.preview}</p>`;
});

/* expert sign-up, 5 steps */
const jf=$('#joinForm');
if(jf){
const areas=JSON.parse(jf.dataset.areas),roles=JSON.parse(jf.dataset.roles);
const steps=['About you','Expertise','Conflicts','Checks','Rate'];
const st={step:0,data:{}};
const opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
const F=[
 ()=>`<label for="ex-name">Full name<input id="ex-name" autocomplete="name"></label>
   <label for="ex-email">Email<input id="ex-email" type="email" autocomplete="email"></label>
   <label for="ex-role">Your role<select id="ex-role">${opt(roles)}</select></label>
   <label for="ex-link">LinkedIn or university profile<span class="h">Helps us confirm your work history. Optional.</span><input id="ex-link" type="url" placeholder="https://"></label>`,
 ()=>`<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;color:var(--ink);margin-bottom:10px">Areas you know well</legend><div class="chips">${areas.map((a,i)=>`<label><input type="checkbox" name="ex-area" value="${esc(a)}">${esc(a)}</label>`).join('')}</div></fieldset>
   <label for="ex-years">Years of experience<select id="ex-years">${opt(['Under 3','3 to 10','Over 10'])}</select></label>
   <label for="ex-what">What could you speak about?<span class="h">For example: treatments you use, how patients get them, what is changing</span><textarea id="ex-what"></textarea></label>`,
 ()=>`<label for="ex-emp">Current employer<input id="ex-emp" autocomplete="organization"></label>
   <label for="ex-pub">Do you work for, advise or own shares in a drug, device or biotech company?<span class="h">Name them, or write none</span><input id="ex-pub"></label>
   <label for="ex-trial">Are you running or helping run a clinical trial now?<select id="ex-trial"><option value="">Choose</option><option>No</option><option>Yes</option></select></label>
   <label for="ex-gov">Do you work for a government health agency or a payer?<select id="ex-gov"><option value="">Choose</option><option>No</option><option>Yes</option></select></label>
   <p class="small muted">We block topics linked to your answers. A yes does not stop you joining.</p>`,
 ()=>`<label for="ex-lic">Licensing body<span class="h">For example, a college of physicians. Leave blank if you have no licence.</span><input id="ex-lic"></label>
   <label for="ex-licno">Licence or registration number<input id="ex-licno"></label>
   <label for="ex-slot">Best time for a 10-minute video ID check<select id="ex-slot">${opt(['Weekday mornings','Weekday afternoons','Evenings','Weekends'])}</select></label>
   <p class="small muted">On the video call you show a photo ID. We record only that the check passed, not a copy of your ID.</p>`,
 ()=>`<label for="ex-rate">Your hourly rate in US dollars<span class="h">Between $100 and $2,000. You can change it later.</span><input id="ex-rate" type="number" min="100" max="2000" step="25" value="300" inputmode="numeric"></label>
   <label for="ex-hours">Calls per month you would take<select id="ex-hours">${opt(['1 to 2','3 to 5','More than 5'])}</select></label>
   <label class="check" for="ex-ok"><input type="checkbox" id="ex-ok"><span>I have read the <a href="terms.html#experts" target="_blank">expert terms</a> and will follow my employer's rules on outside work.</span></label>`
];
const need=[['ex-name','ex-email'],[],['ex-emp','ex-pub','ex-trial','ex-gov'],[],['ex-rate']];
const keep=()=>{jf.querySelectorAll('input,select,textarea').forEach(i=>{if(i.name==='ex-area')return;st.data[i.id]=i.type==='checkbox'?i.checked:i.value});const a=[...jf.querySelectorAll('input[name=ex-area]')];if(a.length)st.data.areas=a.filter(x=>x.checked).map(x=>x.value)};
const fill=()=>{for(const[k,v]of Object.entries(st.data)){const i=document.getElementById(k);if(!i||i.form!==jf)continue;if(i.type==='checkbox')i.checked=v;else i.value=v}jf.querySelectorAll('input[name=ex-area]').forEach(i=>{i.checked=(st.data.areas||[]).includes(i.value)})};
const draw=()=>{
  $('#prog').innerHTML=steps.map((s,i)=>`<span class="${i<=st.step?'on':''}">${i+1}. ${s}</span>`).join('');
  jf.innerHTML=F[st.step]()+`<div class="err" id="exErr" role="alert"></div><div class="ctas" style="margin-top:8px">${st.step?'<button class="btn ghost" type="button" id="exBack">Back</button>':''}<button class="btn" type="submit">${st.step<4?'Continue':'Join '+esc(BRAND)}</button></div>`;
  fill();
  if(st.step)$('#exBack').onclick=()=>{keep();st.step--;draw();const t=$('#prog');if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start',behavior:'smooth'})};
};
jf.addEventListener('submit',async e=>{
  e.preventDefault();keep();
  const err=$('#exErr'),d=st.data;
  if(need[st.step].some(k=>!String(d[k]||'').trim())){err.textContent='Please answer every question on this step.';return}
  if(st.step===0&&!EMAIL.test(d['ex-email'])){err.textContent='Please check the email address.';return}
  if(st.step===1&&!(d.areas||[]).length){err.textContent='Pick at least one area.';return}
  if(st.step===4){const r=+d['ex-rate'];if(!(r>=100&&r<=2000)){err.textContent='Rates go from $100 to $2,000 an hour.';return}if(!d['ex-ok']){err.textContent='Please tick the box to agree.';return}}
  if(st.step<4){st.step++;draw();const t=$('#prog');if(t&&t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start',behavior:'smooth'});jf.querySelector('input,select,textarea')?.focus({preventScroll:true});return}
  const btn=jf.querySelector('[type=submit]');busy(btn,true);
  const res=await send('experts',{...d});
  busy(btn,false,'Join '+BRAND);
  if(res==='busy'||res==='failed'){err.textContent=NOTE[res];return}
  jf.hidden=true;$('#prog').hidden=true;
  const blocked=[d['ex-trial']==='Yes'?'trials you help run':null,d['ex-gov']==='Yes'?'decisions your agency makes':null,d['ex-pub']&&!/^none$/i.test(d['ex-pub'].trim())?d['ex-pub']:null,d['ex-emp']].filter(Boolean).map(esc);
  const box=$('#joinDone');box.hidden=false;
  box.innerHTML=`<h3>Thanks, ${esc(d['ex-name'].split(' ')[0])}</h3><p>${esc(d['ex-role'])} · ${d.areas.map(esc).join(', ')} · $${esc(d['ex-rate'])} an hour</p><p><b>Next:</b> a 10-minute video ID check (${esc(d['ex-slot'].toLowerCase())})${d['ex-licno']?', then a licence lookup':''}.</p><p><b>Topics blocked for you:</b> ${blocked.join('; ')}.</p><p class="small">${res==='saved'?'We will email you to book the video check.':NOTE.preview}</p>`;
  box.focus();
});
draw();
}
})();
