/* Statsmith engine
 - Distributions (normal, t, F, chi-square, studentized range), descriptive stats, and tests.
 - Pure functions on arrays; no DOM. Checked against SciPy and statsmodels (see test_engine.py).
*/
const ST=(()=>{
const LN_SQRT_2PI=0.9189385332046728;
function lgamma(x){if(x<0.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgamma(1-x);x-=1;const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61503916999185,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];let a=c[0];const t=x+g+0.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
function betacf(a,b,x){const MAXIT=300,EPS=3e-16,FPMIN=1e-300;let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<FPMIN)d=FPMIN;d=1/d;let h=d;
 for(let m=1;m<=MAXIT;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<FPMIN)d=FPMIN;c=1+aa/c;if(Math.abs(c)<FPMIN)c=FPMIN;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<FPMIN)d=FPMIN;c=1+aa/c;if(Math.abs(c)<FPMIN)c=FPMIN;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<EPS)break}return h}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b}
function igamma(a,x){/* regularized lower P(a,x) */if(x<=0)return 0;if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-16)break}return sum*Math.exp(-x+a*Math.log(x)-lgamma(a))}
 let b=x+1-a,c=1/1e-300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-16)break}return 1-Math.exp(-x+a*Math.log(x)-lgamma(a))*h}
function erfc(x){const z=Math.abs(x),t=1/(1+0.5*z);const r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));return x>=0?r:2-r}
function pnorm(z){/* Cody-style via complementary error function with a refinement */if(z<-38)return 0;if(z>38)return 1;const a=Math.abs(z);let p;
 if(a<7){const t=1/(1+0.2316419*a);/* high-accuracy: use igamma for erf */p=0.5*(1-igamma(0.5,a*a/2));if(z<0)return p;return 1-p}
 p=Math.exp(-a*a/2-LN_SQRT_2PI)/a*(1-1/(a*a)+3/(a**4)-15/(a**6));return z<0?p:1-p}
function qnorm(p){if(p<=0)return -Infinity;if(p>=1)return Infinity;const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00],b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01],c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00],d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];const pl=0.02425;let q,r,x;
 if(p<pl){q=Math.sqrt(-2*Math.log(p));x=(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}else if(p<=1-pl){q=p-0.5;r=q*q;x=(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)}else{q=Math.sqrt(-2*Math.log(1-p));x=-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
 for(let i=0;i<2;i++){const e=pnorm(x)-p;const u=e*Math.sqrt(2*Math.PI)*Math.exp(x*x/2);x=x-u/(1+x*u/2)}return x}
const dnorm=z=>Math.exp(-z*z/2-LN_SQRT_2PI);
function pt(t,df){if(!isFinite(df))return pnorm(t);const x=df/(df+t*t);const tail=0.5*ibeta(x,df/2,0.5);return t>0?1-tail:tail}
function ptTail2(t,df){return ibeta(df/(df+t*t),df/2,0.5)}
function pf(f,d1,d2){if(f<=0)return 0;return ibeta(d1*f/(d1*f+d2),d1/2,d2/2)}
function pfUpper(f,d1,d2){if(f<=0)return 1;return ibeta(d2/(d2+d1*f),d2/2,d1/2)}
function pchisq(x,df){return igamma(df/2,x/2)}
function pchisqUpper(x,df){return x<=0?1:1-igamma(df/2,x/2)}
function invert(cdf,p,lo,hi){/* monotone bisection then secant */for(let i=0;i<200;i++){const m=(lo+hi)/2;if(cdf(m)<p)lo=m;else hi=m;if(hi-lo<1e-12*Math.max(1,Math.abs(m)))break}return(lo+hi)/2}
function qt(p,df){if(!isFinite(df))return qnorm(p);let hi=1;while(pt(hi,df)<p)hi*=2;let lo=-1;while(pt(lo,df)>p)lo*=2;return invert(x=>pt(x,df),p,lo,hi)}
function qf(p,d1,d2){let hi=1;while(pf(hi,d1,d2)<p)hi*=2;return invert(x=>pf(x,d1,d2),p,0,hi)}
function qchisq(p,df){let hi=Math.max(1,df);while(pchisq(hi,df)<p)hi*=2;return invert(x=>pchisq(x,df),p,0,hi)}
/* studentized range: P(Q<=q) for k groups, df error; double integral by composite Simpson */
const WG=(()=>{const n=240,lo=-8,h=16/n,z=[],d=[],P=[];for(let i=0;i<=n;i++){z.push(lo+i*h);d.push(dnorm(lo+i*h)*(i===0||i===n?1:i%2?4:2));P.push(pnorm(lo+i*h))}return{n,h,z,d,P}})();
function wprob(w,k){/* P(range of k std normals <= w) */if(w<=0)return 0;const{n,h,z,d,P}=WG;let s=0;for(let i=0;i<=n;i++){const a=P[i]-pnorm(z[i]-w);if(a>0)s+=d[i]*Math.pow(a,k-1)}return Math.min(1,k*s*h/3)}
function ptukey(q,k,df){if(q<=0)return 0;if(!isFinite(df)||df>5000)return wprob(q,k);
 /* density of s = sqrt(chi2_df/df) */const ld=Math.log(2)+(df/2)*Math.log(df/2)-lgamma(df/2);const fs=s=>Math.exp(ld+(df-1)*Math.log(s)-df*s*s/2);
 const sd=1/Math.sqrt(2*df),lo=Math.max(1e-6,1-9*sd),hi=1+12*sd;const n=96,h=(hi-lo)/n;let tot=0;for(let i=0;i<=n;i++){const s=lo+i*h;tot+=(i===0||i===n?1:i%2?4:2)*fs(s)*wprob(q*s,k)}return Math.min(1,tot*h/3)}
const QT={};function qtukey(p,k,df){const key=p+'|'+k+'|'+df;if(QT[key]!=null)return QT[key];return QT[key]=qtukey0(p,k,df)}
function qtukey0(p,k,df){let lo=0,hi=4;while(ptukey(hi,k,df)<p){lo=hi;hi*=1.6}for(let i=0;i<40&&hi-lo>1e-7;i++){const m=(lo+hi)/2;if(ptukey(m,k,df)<p)lo=m;else hi=m}return(lo+hi)/2}

/* ---- basics ---- */
const num=a=>a.filter(v=>v!==null&&v!==''&&isFinite(v)).map(Number);
const sum=a=>{let s=0;for(const v of a)s+=v;return s};
const mean=a=>sum(a)/a.length;
function variance(a){const m=mean(a);let s=0;for(const v of a)s+=(v-m)**2;return s/(a.length-1)}
const sd=a=>Math.sqrt(variance(a));
function quantile(a,p){/* R type 7 */const s=[...a].sort((x,y)=>x-y);const h=(s.length-1)*p,lo=Math.floor(h);return s[lo]+(h-lo)*((s[Math.min(lo+1,s.length-1)])-s[lo])}
function ranks(a){/* average ranks for ties; returns {r, ties: sum(t^3-t)} */const idx=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]);const r=new Array(a.length);let ties=0;for(let i=0;i<idx.length;){let j=i;while(j+1<idx.length&&idx[j+1][0]===idx[i][0])j++;const rk=(i+j)/2+1;for(let k=i;k<=j;k++)r[idx[k][1]]=rk;const t=j-i+1;if(t>1)ties+=t*t*t-t;i=j+1}return{r,ties}}
function describe(a){const x=num(a);const n=x.length;if(!n)return{n:0};const m=mean(x),s=n>1?sd(x):NaN;let m3=0,m4=0;for(const v of x){m3+=(v-m)**3;m4+=(v-m)**4}
 const g1=n>2?(n*m3)/((n-1)*(n-2)*s**3):NaN;/* SPSS/Excel adjusted skew */const g2=n>3?(n*(n+1)*m4/((n-1)*(n-2)*(n-3)*s**4))-3*(n-1)**2/((n-2)*(n-3)):NaN;
 const se=s/Math.sqrt(n),tc=n>1?qt(0.975,n-1):NaN;
 return{n,mean:m,sd:s,se,ciLo:m-tc*se,ciHi:m+tc*se,min:Math.min(...x),q1:quantile(x,.25),median:quantile(x,.5),q3:quantile(x,.75),max:Math.max(...x),skew:g1,kurt:g2,missing:a.length-n}}

/* ---- Shapiro-Wilk (Royston 1995, AS R94), n 3..5000 ---- */
function poly(c,x){let r=c[c.length-1];for(let i=c.length-2;i>=0;i--)r=r*x+c[i];return r}
function shapiro(a){const x=num(a).sort((p,q)=>p-q);const n=x.length;if(n<3)return null;if(n>5000)return null;const nn2=Math.floor(n/2);const m=new Array(nn2),aw=new Array(nn2);
 const small=1e-19,g=[-2.273,0.459],c1=[0,0.221157,-0.147981,-2.07119,4.434685,-2.706056],c2=[0,0.042981,-0.293762,-1.752461,5.682633,-3.582633],c3=[0.544,-0.39978,0.025054,-6.714e-4],c4=[1.3822,-0.77857,0.062767,-0.0020322],c5=[-1.5861,-0.31082,-0.083751,0.0038915],c6=[-0.4803,-0.082676,0.0030302];
 const an=n;if(n===3){aw[0]=Math.SQRT1_2}else{const an25=an+0.25;let summ2=0;for(let i=0;i<nn2;i++){m[i]=qnorm((i+1-0.375)/an25);summ2+=m[i]*m[i]}summ2*=2;const ssumm2=Math.sqrt(summ2),rsn=1/Math.sqrt(an);const a1=poly(c1,rsn)-m[0]/ssumm2;let i1,fac;
  if(n>5){i1=3;const a2=-m[1]/ssumm2+poly(c2,rsn);fac=Math.sqrt((summ2-2*m[0]**2-2*m[1]**2)/(1-2*a1**2-2*a2**2));aw[1]=a2}else{i1=2;fac=Math.sqrt((summ2-2*m[0]**2)/(1-2*a1**2))}
  aw[0]=a1;for(let i=i1;i<=nn2;i++)aw[i-1]=-m[i-1]/fac}
 const range=x[n-1]-x[0];if(range<small)return null;const xx=x.map(v=>v/range);let ssa=0,ssx=0,sx=0,sa=0;/* compute W */
 const mx=mean(xx);let num_=0;for(let i=0;i<nn2;i++){num_+=aw[i]*(xx[n-1-i]-xx[i])}let den=0;for(const v of xx)den+=(v-mx)**2;let w=num_*num_/den;if(w>1)w=1;
 const w1=1-w;let pw;if(n===3){const pi6=1.90985931710274,stqr=1.04719755119660;pw=Math.max(0,pi6*(Math.asin(Math.sqrt(w))-stqr));return{W:w,p:pw,n}}
 const y=Math.log(w1),xxn=Math.log(an);if(n<=11){const gamma=poly(g,an);if(y>=gamma)return{W:w,p:1e-99,n};const y2=-Math.log(gamma-y);const mm=poly(c3,an),s=Math.exp(poly(c4,an));pw=1-pnorm((y2-mm)/s)}else{const mm=poly(c5,xxn),s=Math.exp(poly(c6,xxn));pw=1-pnorm((y-mm)/s)}
 return{W:w,p:pw,n}}

/* ---- Levene (Brown-Forsythe, median centred, as R car::leveneTest default) ---- */
function levene(groups,center='median'){const z=groups.map(g=>{const c=center==='median'?quantile(g,.5):mean(g);return g.map(v=>Math.abs(v-c))});const r=anovaCore(z);return{F:r.F,df1:r.dfB,df2:r.dfW,p:r.p}}
function anovaCore(groups){const all=groups.flat(),N=all.length,k=groups.length,gm=mean(all);let ssb=0,ssw=0;groups.forEach(g=>{const m=mean(g);ssb+=g.length*(m-gm)**2;for(const v of g)ssw+=(v-m)**2});const dfB=k-1,dfW=N-k,msb=ssb/dfB,msw=ssw/dfW,F=msb/msw;return{ssb,ssw,sst:ssb+ssw,dfB,dfW,msb,msw,F,p:pfUpper(F,dfB,dfW),N,k}}

/* ---- t-tests ---- */
function cohenCI(d,n1,n2){/* approximate 95% CI (Hedges & Olkin) */const se=n2?Math.sqrt((n1+n2)/(n1*n2)+d*d/(2*(n1+n2))):Math.sqrt(1/n1+d*d/(2*n1));return[d-1.959964*se,d+1.959964*se]}
function ttestOne(a,mu=0){const x=num(a),n=x.length,m=mean(x),s=sd(x),se=s/Math.sqrt(n),t=(m-mu)/se,df=n-1,tc=qt(.975,df);const d=(m-mu)/s;return{test:'one',n,mean:m,sd:s,mu,t,df,p:ptTail2(t,df),diff:m-mu,ciLo:m-mu-tc*se,ciHi:m-mu+tc*se,d,dCI:cohenCI(d,n)}}
function ttestPaired(a,b){const pairs=[];for(let i=0;i<a.length;i++){const u=+a[i],v=+b[i];if(a[i]!==''&&b[i]!==''&&a[i]!=null&&b[i]!=null&&isFinite(u)&&isFinite(v))pairs.push(u-v)}const r=ttestOne(pairs,0);return{...r,test:'paired',dz:r.d,diffs:pairs}}
function ttestInd(a,b,equal=false){const x=num(a),y=num(b),n1=x.length,n2=y.length,m1=mean(x),m2=mean(y),v1=variance(x),v2=variance(y);let se,df;
 if(equal){const sp=((n1-1)*v1+(n2-1)*v2)/(n1+n2-2);se=Math.sqrt(sp*(1/n1+1/n2));df=n1+n2-2}else{se=Math.sqrt(v1/n1+v2/n2);df=(v1/n1+v2/n2)**2/((v1/n1)**2/(n1-1)+(v2/n2)**2/(n2-1))}
 const t=(m1-m2)/se,tc=qt(.975,df),spool=Math.sqrt(((n1-1)*v1+(n2-1)*v2)/(n1+n2-2)),d=(m1-m2)/spool,J=1-3/(4*(n1+n2)-9);
 return{test:'ind',equal,n1,n2,m1,m2,sd1:Math.sqrt(v1),sd2:Math.sqrt(v2),t,df,p:ptTail2(t,df),diff:m1-m2,ciLo:m1-m2-tc*se,ciHi:m1-m2+tc*se,d,g:d*J,dCI:cohenCI(d,n1,n2)}}

/* ---- ANOVA family ---- */
function anova1(groups,names){const r=anovaCore(groups);const eta2=r.ssb/r.sst,omega2=Math.max(0,(r.ssb-r.dfB*r.msw)/(r.sst+r.msw));
 /* Welch ANOVA */const k=groups.length,w=groups.map(g=>g.length/variance(g)),W=sum(w),mw=sum(groups.map((g,i)=>w[i]*mean(g)))/W;let a=0,tmp=0;groups.forEach((g,i)=>{a+=w[i]*(mean(g)-mw)**2;tmp+=(1-w[i]/W)**2/(g.length-1)});const Fw=(a/(k-1))/(1+2*(k-2)*tmp/(k*k-1)),df2w=(k*k-1)/(3*tmp);
 /* Tukey HSD (Tukey-Kramer) */const tk=[];const qc=qtukey(.95,k,r.dfW);for(let i=0;i<k;i++)for(let j=i+1;j<k;j++){const gi=groups[i],gj=groups[j],diff=mean(gi)-mean(gj),se=Math.sqrt(r.msw/2*(1/gi.length+1/gj.length)),q=Math.abs(diff)/se;tk.push({a:names[i],b:names[j],diff,lo:diff-qc*se,hi:diff+qc*se,p:Math.max(0,Math.min(1,1-ptukey(q,k,r.dfW)))})}
 const lev=levene(groups);return{...r,eta2,omega2,welch:{F:Fw,df1:k-1,df2:df2w,p:pfUpper(Fw,k-1,df2w)},tukey:tk,levene:lev,groups:groups.map((g,i)=>({name:names[i],...describe(g)}))}}

/* ---- nonparametric ---- */
function mannWhitney(a,b){const x=num(a),y=num(b),n1=x.length,n2=y.length;const{r,ties}=ranks([...x,...y]);const R1=sum(r.slice(0,n1));const U1=R1-n1*(n1+1)/2,U2=n1*n2-U1;const N=n1+n2;let p,exact=false,z;
 const mu=n1*n2/2,sig=Math.sqrt(n1*n2/12*((N+1)-ties/(N*(N-1))));
 if(n1<50&&n2<50&&ties===0){exact=true;/* distribution of U by DP */const cnt=uCounts(n1,n2);const tot=sum(cnt);const u=Math.min(U1,U2);let c=0;for(let i=0;i<=u;i++)c+=cnt[i];p=Math.min(1,2*c/tot);z=(U1-mu)/sig}else{const cc=0.5*Math.sign(U1-mu);z=(U1-mu-cc)/sig;p=2*(1-pnorm(Math.abs(z)))}
 const rbc=1-2*U2/(n1*n2);/* rank-biserial, positive when group a tends higher */return{U:U1,W:U1,n1,n2,z,p,exact,r:-(1-2*U1/(n1*n2))*-1,rbc:(U1-U2)/(n1*n2),md1:quantile(x,.5),md2:quantile(y,.5)}}
function uCounts(m,n){/* number of arrangements giving each U value */let f=[];for(let i=0;i<=m;i++){f[i]=[];for(let j=0;j<=n;j++)f[i][j]=null}const memo=new Map();
 const rec=(m,n)=>{const key=m*1000+n;if(memo.has(key))return memo.get(key);let out;if(m===0||n===0){out=[1]}else{const A=rec(m-1,n),B=rec(m,n-1);/* U(m,n)=U(m-1,n) shifted by n  + U(m,n-1) */const len=m*n+1;out=new Array(len).fill(0);A.forEach((v,i)=>out[i+n]+=v);B.forEach((v,i)=>out[i]+=v)}memo.set(key,out);return out};return rec(m,n)}
function wilcoxonSigned(a,b){const d=[];for(let i=0;i<a.length;i++){const u=+a[i],v=b?+b[i]:0;if(a[i]===''||a[i]==null||(b&&(b[i]===''||b[i]==null))||!isFinite(u)||!isFinite(v))continue;const x=+(u-v).toPrecision(12);if(x!==0)d.push(x)}const n=d.length;const{r,ties}=ranks(d.map(Math.abs));let Vp=0;d.forEach((x,i)=>{if(x>0)Vp+=r[i]});
 const mu=n*(n+1)/4,sig=Math.sqrt(n*(n+1)*(2*n+1)/24-ties/48);let p,exact=false,z;
 if(n<50&&ties===0){exact=true;const dist=srCounts(n),tot=2**n;const v=Math.min(Vp,n*(n+1)/2-Vp);let c=0;for(let i=0;i<=v;i++)c+=dist[i];p=Math.min(1,2*c/tot);z=(Vp-mu)/sig}else{const cc=0.5*Math.sign(Vp-mu);z=(Vp-mu-cc)/sig;p=2*(1-pnorm(Math.abs(z)))}
 const T=n*(n+1)/2;return{V:Vp,n,z,p,exact,rbc:(Vp-(T-Vp))/T}}
function srCounts(n){let dist=[1];for(let k=1;k<=n;k++){const nd=new Array(dist.length+k).fill(0);dist.forEach((v,i)=>{nd[i]+=v;nd[i+k]+=v});dist=nd}return dist}
function kruskal(groups,names){const all=groups.flat(),N=all.length;const{r,ties}=ranks(all);let off=0,H=0;const mr=[];groups.forEach(g=>{const R=sum(r.slice(off,off+g.length));mr.push(R/g.length);H+=R*R/g.length;off+=g.length});H=12/(N*(N+1))*H-3*(N+1);H/=1-ties/(N**3-N);const df=groups.length-1;return{H,df,p:pchisqUpper(H,df),eps2:H/((N*N-1)/(N+1)),meanRanks:mr.map((m,i)=>({name:names[i],rank:m,n:groups[i].length,median:quantile(groups[i],.5)}))}}

/* ---- correlation ---- */
function pearson(a,b){const P=[];for(let i=0;i<a.length;i++){const u=+a[i],v=+b[i];if(a[i]!==''&&b[i]!==''&&a[i]!=null&&b[i]!=null&&isFinite(u)&&isFinite(v))P.push([u,v])}const n=P.length,mx=mean(P.map(p=>p[0])),my=mean(P.map(p=>p[1]));let sxy=0,sxx=0,syy=0;P.forEach(([u,v])=>{sxy+=(u-mx)*(v-my);sxx+=(u-mx)**2;syy+=(v-my)**2});const r=sxy/Math.sqrt(sxx*syy),df=n-2,t=r*Math.sqrt(df/(1-r*r));const z=Math.atanh(r),se=1/Math.sqrt(n-3);
 return{r,n,df,t,p:Math.abs(r)>=1?0:ptTail2(t,df),ciLo:Math.tanh(z-1.959964*se),ciHi:Math.tanh(z+1.959964*se),slope:sxy/sxx,intercept:my-sxy/sxx*mx,pts:P}}
function spearman(a,b){const P=[];for(let i=0;i<a.length;i++){const u=+a[i],v=+b[i];if(a[i]!==''&&b[i]!==''&&a[i]!=null&&b[i]!=null&&isFinite(u)&&isFinite(v))P.push([u,v])}const rx=ranks(P.map(p=>p[0])).r,ry=ranks(P.map(p=>p[1])).r;const c=pearson(rx,ry);return{rho:c.r,n:c.n,df:c.df,t:c.t,p:c.p,pts:P}}

/* ---- chi-square ---- */
function crosstab(a,b){const ra=[],rb=[];for(let i=0;i<a.length;i++){if(a[i]===''||a[i]==null||b[i]===''||b[i]==null)continue;ra.push(String(a[i]));rb.push(String(b[i]))}const R=[...new Set(ra)].sort(natural),C=[...new Set(rb)].sort(natural);const O=R.map(()=>C.map(()=>0));ra.forEach((v,i)=>O[R.indexOf(v)][C.indexOf(rb[i])]++);return{R,C,O,n:ra.length}}
function chisqIndep(a,b){const{R,C,O,n}=crosstab(a,b);const rs=O.map(r=>sum(r)),cs=C.map((_,j)=>sum(O.map(r=>r[j])));const E=O.map((r,i)=>r.map((_,j)=>rs[i]*cs[j]/n));let x2=0;O.forEach((r,i)=>r.forEach((o,j)=>{x2+=(o-E[i][j])**2/E[i][j]}));const df=(R.length-1)*(C.length-1);const V=Math.sqrt(x2/(n*(Math.min(R.length,C.length)-1)));const low=E.flat().filter(e=>e<5).length;
 let fisher=null;if(R.length===2&&C.length===2)fisher=fisher22(O);const resid=O.map((r,i)=>r.map((o,j)=>(o-E[i][j])/Math.sqrt(E[i][j]*(1-rs[i]/n)*(1-cs[j]/n))));
 return{R,C,O,E,rs,cs,n,x2,df,p:pchisqUpper(x2,df),V,lowCells:low,cells:E.flat().length,fisher,resid}}
function lchoose(n,k){return lgamma(n+1)-lgamma(k+1)-lgamma(n-k+1)}
function fisher22(O){const[[a,b],[c,d]]=O,r1=a+b,c1=a+c,n=a+b+c+d;const pr=x=>Math.exp(lchoose(c1,x)+lchoose(n-c1,r1-x)-lchoose(n,r1));const p0=pr(a);let p=0;for(let x=Math.max(0,r1+c1-n);x<=Math.min(r1,c1);x++){const px=pr(x);if(px<=p0*(1+1e-7))p+=px}const or=(a*d)/(b*c);return{p:Math.min(1,p),or}}
function chisqGOF(a,expected){const x=a.filter(v=>v!==''&&v!=null).map(String);const cats=[...new Set(x)].sort(natural);const O=cats.map(c=>x.filter(v=>v===c).length),n=x.length;const pe=expected||cats.map(()=>1/cats.length);const E=pe.map(p=>p*n);let x2=0;O.forEach((o,i)=>x2+=(o-E[i])**2/E[i]);const df=cats.length-1;return{cats,O,E,n,x2,df,p:pchisqUpper(x2,df)}}

/* ---- linear algebra ---- */
function inv(M){const n=M.length,A=M.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-12)return null;[A[c],A[p]]=[A[p],A[c]];const v=A[c][c];for(let j=0;j<2*n;j++)A[c][j]/=v;for(let r=0;r<n;r++)if(r!==c){const f=A[r][c];if(f)for(let j=0;j<2*n;j++)A[r][j]-=f*A[c][j]}}return A.map(r=>r.slice(n))}
function xtx(X,w){const p=X[0].length,M=Array.from({length:p},()=>new Array(p).fill(0));X.forEach((row,i)=>{const wi=w?w[i]:1;for(let a=0;a<p;a++){const v=row[a]*wi;if(!v)continue;for(let b=a;b<p;b++)M[a][b]+=v*row[b]}});for(let a=0;a<p;a++)for(let b=0;b<a;b++)M[a][b]=M[b][a];return M}
function xty(X,y,w){const p=X[0].length,v=new Array(p).fill(0);X.forEach((row,i)=>{const wi=w?w[i]:1;for(let a=0;a<p;a++)v[a]+=row[a]*y[i]*wi});return v}
const mv=(M,v)=>M.map(r=>sum(r.map((x,i)=>x*v[i])));
const natural=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true});

/* design matrix from predictors: {name, values, type:'num'|'cat', ref} */
function design(y,preds){const rows=[];for(let i=0;i<y.length;i++){if(y[i]===''||y[i]==null||(typeof y[i]!=='number'&&!isFinite(+y[i])))continue;let ok=true;for(const p of preds){const v=p.values[i];if(v===''||v==null||(p.type==='num'&&!isFinite(+v))){ok=false;break}}if(ok)rows.push(i)}
 const cols=['(Intercept)'],build=[()=>1],terms=[{name:'(Intercept)',idx:[0]}];preds.forEach(p=>{if(p.type==='num'){terms.push({name:p.name,idx:[cols.length]});cols.push(p.name);build.push(i=>+p.values[i])}else{const lv=[...new Set(rows.map(i=>String(p.values[i])))].sort(natural);const ref=p.ref!=null&&lv.includes(p.ref)?p.ref:lv[0];const t={name:p.name,idx:[],ref,levels:lv};lv.filter(l=>l!==ref).forEach(l=>{t.idx.push(cols.length);cols.push(`${p.name}: ${l}`);build.push(i=>String(p.values[i])===l?1:0)});terms.push(t)}});
 return{rows,cols,terms,X:rows.map(i=>build.map(f=>f(i))),y:rows.map(i=>+y[i])}}
function ols(y,preds){const D=design(y,preds);const{X,y:Y,cols}=D,n=X.length,p=cols.length;if(n<=p)return{error:'Not enough rows for this many predictors.'};const XtXi=inv(xtx(X));if(!XtXi)return{error:'Two predictors carry the same information, so the model cannot be fitted. Remove one of them.'};const b=mv(XtXi,xty(X,Y));
 const fit=X.map(r=>sum(r.map((x,i)=>x*b[i]))),res=Y.map((v,i)=>v-fit[i]),sse=sum(res.map(e=>e*e)),my=mean(Y),sst=sum(Y.map(v=>(v-my)**2)),df=n-p,s2=sse/df;const tc=qt(.975,df);
 const sy=sd(Y);const coef=cols.map((c,i)=>{const se=Math.sqrt(s2*XtXi[i][i]),t=b[i]/se;let beta=null;if(i>0){const xc=X.map(r=>r[i]);beta=b[i]*sd(xc)/sy}return{name:c,b:b[i],se,t,p:ptTail2(t,df),lo:b[i]-tc*se,hi:b[i]+tc*se,beta}});
 const r2=1-sse/sst,adj=1-(1-r2)*(n-1)/df,dfm=p-1,F=((sst-sse)/dfm)/s2;
 /* VIF for numeric/dummy columns */const vif=cols.map((c,i)=>{if(i===0||p<3)return null;const yi=X.map(r=>r[i]),Xi=X.map(r=>r.filter((_,j)=>j!==i));const A=inv(xtx(Xi));if(!A)return Infinity;const bi=mv(A,xty(Xi,yi));const fi=Xi.map(r=>sum(r.map((x,j)=>x*bi[j])));const m=mean(yi);const ss=sum(yi.map(v=>(v-m)**2)),se_=sum(yi.map((v,j)=>(v-fi[j])**2));return ss/se_});
 const sw=res.length>=3&&res.length<=5000?shapiro(res):null;
 return{n,p,cols,coef,r2,adj,F,dfm,df,pF:pfUpper(F,dfm,df),sigma:Math.sqrt(s2),fit,res,vif,shapiroRes:sw,terms:D.terms,y:Y,X}}
function logistic(y,preds,positive){/* IRLS; y categorical with 2 levels */const lv=[...new Set(y.filter(v=>v!==''&&v!=null).map(String))].sort(natural);if(lv.length!==2)return{error:'The outcome needs exactly 2 categories.'};const pos=positive&&lv.includes(positive)?positive:lv[1];const yy=y.map(v=>v===''||v==null?'':(String(v)===pos?1:0));
 const D=design(yy,preds),{X,y:Y,cols}=D,n=X.length,p=cols.length;if(n<=p)return{error:'Not enough rows for this many predictors.'};let b=new Array(p).fill(0),ll=0,iters=0,conv=false;
 for(;iters<50;iters++){const eta=X.map(r=>sum(r.map((x,i)=>x*b[i])));const mu=eta.map(e=>1/(1+Math.exp(-e)));const w=mu.map(m=>Math.max(m*(1-m),1e-10));const z=eta.map((e,i)=>e+(Y[i]-mu[i])/w[i]);const A=inv(xtx(X,w));if(!A)return{error:'Two predictors carry the same information, so the model cannot be fitted.'};const nb=mv(A,xty(X,z,w));const ch=Math.max(...nb.map((v,i)=>Math.abs(v-b[i])));b=nb;if(ch<1e-9){conv=true;break}}
 const eta=X.map(r=>sum(r.map((x,i)=>x*b[i]))),mu=eta.map(e=>1/(1+Math.exp(-e)));const w=mu.map(m=>m*(1-m));const A=inv(xtx(X,w));ll=sum(Y.map((v,i)=>v?Math.log(mu[i]):Math.log(1-mu[i])));const p0=mean(Y),ll0=sum(Y.map(v=>v?Math.log(p0):Math.log(1-p0)));
 const coef=cols.map((c,i)=>{const se=Math.sqrt(A[i][i]),z=b[i]/se;return{name:c,b:b[i],se,z,p:2*(1-pnorm(Math.abs(z))),or:Math.exp(b[i]),lo:Math.exp(b[i]-1.959964*se),hi:Math.exp(b[i]+1.959964*se)}});
 const lr=2*(ll-ll0),df=p-1;let tp=0,tn=0,fp=0,fn=0;mu.forEach((m,i)=>{const pr=m>=.5?1:0;if(pr&&Y[i])tp++;else if(pr)fp++;else if(Y[i])fn++;else tn++});
 const sep=coef.some(c=>Math.abs(c.b)>15||c.se>1e3);
 return{n,cols,coef,ll,ll0,lr,df,pLR:pchisqUpper(lr,df),mcfadden:1-ll/ll0,nagelkerke:(1-Math.exp(2*(ll0-ll)/n))/(1-Math.exp(2*ll0/n)),aic:-2*ll+2*p,table:{tp,tn,fp,fn,acc:(tp+tn)/n},pos,neg:lv.find(l=>l!==pos),conv,sep,iters}}

/* ---------- Power analysis (noncentral t, F, chi-square) ---------- */
function poisW(lam,j){return Math.exp(-lam+j*Math.log(Math.max(lam,1e-300))-lgamma(j+1))}
function pnct(t,df,d){/* P(T'<=t), Poisson series (Guenther / AS 243 form) */
 if(t<0)return 1-pnct(-t,df,-d);
 const x=t*t/(t*t+df),h=d*d/2;let s=pnorm(-d);if(t===0)return s;
 const jmax=Math.ceil(h+12*Math.sqrt(h+1)+60);
 for(let j=0;j<=jmax;j++){const lp=-h+j*Math.log(Math.max(h,1e-300))-lgamma(j+1);const lq=-h+j*Math.log(Math.max(h,1e-300))-lgamma(j+1.5);
  const pj=Math.exp(lp),qj=d*Math.exp(lq)/Math.SQRT2;
  s+=0.5*(pj*ibeta(x,j+0.5,df/2)+qj*ibeta(x,j+1,df/2));
  if(j>h&&pj<1e-15&&Math.abs(qj)<1e-15)break}
 return Math.min(1,Math.max(0,s))}
function pncfUpper(f,d1,d2,lam){if(f<=0)return 1;const x=d1*f/(d1*f+d2),h=lam/2;let s=0;const jmax=Math.ceil(h+12*Math.sqrt(h+1)+60);
 for(let j=0;j<=jmax;j++){const w=poisW(h,j);s+=w*(1-ibeta(x,d1/2+j,d2/2));if(j>h&&w<1e-16)break}return Math.min(1,Math.max(0,s))}
function pncchisqUpper(x,df,lam){const h=lam/2;let s=0;const jmax=Math.ceil(h+12*Math.sqrt(h+1)+60);
 for(let j=0;j<=jmax;j++){const w=poisW(h,j);s+=w*pchisqUpper(x,df+2*j);if(j>h&&w<1e-16)break}return Math.min(1,Math.max(0,s))}
/* power for a design at total size n. kind: ind (d, n per group, ratio n2/n1), paired (dz), one (d), anova (f, k groups), reg (f2, p predictors), chisq (w, df), prop2 (h, n per group), corr (r) */
function power(o){const a=o.alpha??.05,tails=o.tails??2;
 if(o.kind==='ind'||o.kind==='paired'||o.kind==='one'){let df,dl;
  if(o.kind==='ind'){const n1=o.n,n2=o.n*(o.ratio??1);df=n1+n2-2;dl=o.es*Math.sqrt(n1*n2/(n1+n2))}else{df=o.n-1;dl=o.es*Math.sqrt(o.n)}
  if(df<1)return 0;
  if(tails===2){const tc=qt(1-a/2,df);return 1-pnct(tc,df,dl)+pnct(-tc,df,dl)}
  const tc=qt(1-a,df);return 1-pnct(tc,df,dl)}
 if(o.kind==='anova'){const N=o.n*o.k,d1=o.k-1,d2=N-o.k;if(d2<1)return 0;return pncfUpper(qf(1-a,d1,d2),d1,d2,o.es*o.es*N)}
 if(o.kind==='reg'){const d1=o.p,d2=o.n-o.p-1;if(d2<1)return 0;return pncfUpper(qf(1-a,d1,d2),d1,d2,o.es*o.n)}
 if(o.kind==='chisq'){return pncchisqUpper(qchisq(1-a,o.df),o.df,o.es*o.es*o.n)}
 if(o.kind==='prop2'){const s=o.es*Math.sqrt(o.n*(o.n*(o.ratio??1))/(o.n+o.n*(o.ratio??1)));
  if(tails===2){const z=qnorm(1-a/2);return pnorm(s-z)+pnorm(-s-z)}return pnorm(s-qnorm(1-a))}
 if(o.kind==='corr'){if(o.n<4)return 0;const z=Math.atanh(o.es)*Math.sqrt(o.n-3);
  if(tails===2){const c=qnorm(1-a/2);return pnorm(z-c)+pnorm(-z-c)}return pnorm(z-qnorm(1-a))}
 return NaN}
function sampleSize(o,target){/* smallest n (per group for ind/anova/prop2, total otherwise) with power>=target */
 const lo0={ind:2,paired:2,one:2,anova:2,reg:o.p+2,chisq:1,prop2:1,corr:4}[o.kind]||2;
 if(power({...o,n:lo0})>=target)return lo0;let hi=lo0;
 while(power({...o,n:hi})<target){hi*=2;if(hi>2e6)return Infinity}
 let lo=Math.max(lo0,Math.floor(hi/2));while(hi-lo>1){const m=Math.floor((lo+hi)/2);if(power({...o,n:m})>=target)hi=m;else lo=m}return hi}
function minEffect(o,target){let lo=1e-4,hi=5;if(o.kind==='corr')hi=.9999;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(power({...o,es:m})>=target)hi=m;else lo=m}return hi}

/* ---------- Proportion z-tests (AP Statistics style) ---------- */
function propZ1(x,n,p0,alt,conf){alt=alt||'two';conf=conf||.95;const ph=x/n,se0=Math.sqrt(p0*(1-p0)/n),z=(ph-p0)/se0;
 const p=alt==='two'?2*(1-pnorm(Math.abs(z))):alt==='greater'?1-pnorm(z):pnorm(z);const zc=qnorm(1-(1-conf)/2),se=Math.sqrt(ph*(1-ph)/n);
 const w=wilson(x,n,conf);return{x,n,ph,p0,z,p,ciLo:ph-zc*se,ciHi:ph+zc*se,wLo:w[0],wHi:w[1],h:2*Math.asin(Math.sqrt(ph))-2*Math.asin(Math.sqrt(p0)),large:n*p0>=10&&n*(1-p0)>=10}}
function wilson(x,n,conf){const z=qnorm(1-(1-conf)/2),ph=x/n,d=1+z*z/n,c=(ph+z*z/(2*n))/d,h=z*Math.sqrt(ph*(1-ph)/n+z*z/(4*n*n))/d;return[c-h,c+h]}
function propZ2(x1,n1,x2,n2,alt,conf){alt=alt||'two';conf=conf||.95;const p1=x1/n1,p2=x2/n2,pp=(x1+x2)/(n1+n2),se0=Math.sqrt(pp*(1-pp)*(1/n1+1/n2)),z=(p1-p2)/se0;
 const p=alt==='two'?2*(1-pnorm(Math.abs(z))):alt==='greater'?1-pnorm(z):pnorm(z);const zc=qnorm(1-(1-conf)/2),se=Math.sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2);
 return{x1,n1,x2,n2,p1,p2,pp,diff:p1-p2,z,p,ciLo:p1-p2-zc*se,ciHi:p1-p2+zc*se,h:2*Math.asin(Math.sqrt(p1))-2*Math.asin(Math.sqrt(p2)),large:[x1,n1-x1,x2,n2-x2].every(c=>c>=10)}}

return{propZ1,propZ2,wilson,pnct,pncfUpper,pncchisqUpper,power,sampleSize,minEffect,lgamma,ibeta,igamma,pnorm,qnorm,dnorm,pt,qt,pf,pfUpper,qf,pchisq,pchisqUpper,qchisq,ptukey,qtukey,ptTail2,num,mean,sd,variance,quantile,ranks,describe,shapiro,levene,ttestOne,ttestPaired,ttestInd,anova1,mannWhitney,wilcoxonSigned,kruskal,pearson,spearman,crosstab,chisqIndep,chisqGOF,fisher22,ols,logistic,natural}})();
if(typeof module!=='undefined')module.exports=ST;
