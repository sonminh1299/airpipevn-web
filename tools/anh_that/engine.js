// Engine dung chung: moi phan tu co data-c="cum tu trong loi doc" (hoac data-t="giay") + data-fx
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eo=x=>1-Math.pow(1-cl(x),3),eio=x=>{x=cl(x);return x*x*(3-2*x)},
sp=x=>{x=cl(x);return x==0?0:1-Math.exp(-6.5*x)*Math.cos(9*x)*(1-x)},L=(a,b,k)=>a+(b-a)*k;
const N=TL.st.length,ST=TL.st,END=i=>i<N-1?ST[i+1]:TL.total;
const nz=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(Boolean);
const SY=TL.w.map(ws=>{const r=[];ws.forEach(([t,x])=>nz(x).forEach((y,k)=>r.push([y,t+k*.18])));return r});
function cue(i,p){let n=1;const m=p.match(/#(\d)$/);if(m){n=+m[1];p=p.slice(0,-2)}const q=nz(p),s=SY[i];
 for(let a=0;a+q.length<=s.length;a++)if(q.every((x,b)=>s[a+b][0]==x)&&--n==0)return s[a][1]+TL.lead-.12;throw Error('CUE '+i+' '+p)}
root.innerHTML=SC.map((s,i)=>`<section class="s ${s.c||''}" id=S${i}>${s.h}</section>`).join('');
const EL=SC.map((s,i)=>[...document.querySelectorAll(`#S${i} [data-c],#S${i} [data-t]`)].map(e=>({e,t:e.dataset.c?cue(i,e.dataset.c)+(+e.dataset.d||0):+e.dataset.t,o:e.dataset.out?cue(i,e.dataset.out):1e9,fx:e.dataset.fx||'up',
 n:e.dataset.n?+e.dataset.n:null,p:+e.dataset.p||0,u:e.dataset.u||.55})));
window.POPS=[];EL.forEach((a,i)=>a.forEach(x=>{if(['pop','stamp'].includes(x.fx))POPS.push(ST[i]+x.t)}));
const KB=SC.map((s,i)=>[...document.querySelectorAll(`#S${i} .kb`)]);
const fmt=(v,p)=>v.toFixed(p).replace('.',',');
const Q=(i,q)=>document.querySelector(`#S${i} ${q}`),QA=(i,q)=>[...document.querySelectorAll(`#S${i} ${q}`)];
window.seek=t=>{let c=0;for(let i=0;i<N;i++)if(t>=ST[i]-.1)c=i;const k=c?eio((t-ST[c]+.1)/TR.d):1;
 for(let i=0;i<N;i++){const s=document.getElementById('S'+i),v=i==c||(i==c-1&&k<1);s.style.display=v?'block':'none';if(!v)continue;s.style.zIndex=i==c?2:1;s.style.transform=s.style.clipPath=s.style.opacity='';
  if(k<1)TR.f(s,i==c,k,c);
  const q=t-ST[i],D=END(i)-ST[i];
  KB[i].forEach(e=>{const[a,b,dx=0,dy=0]=e.dataset.k.split(',').map(Number),r=cl(q/D,-.1,1.1);e.style.transform=`translate(${L(-dx,dx,r)}px,${L(-dy,dy,r)}px) scale(${L(a,b,r)})`});
  EL[i].forEach(x=>{const d=q-x.t,r=eo(d/x.u);let o=cl(d/(x.u*.6)),T='';
   if(x.fx=='up')T=`translateY(${(1-r)*50}px)`;if(x.fx=='left')T=`translateX(${(1-r)*-90}px)`;if(x.fx=='right')T=`translateX(${(1-r)*90}px)`;
   if(x.fx=='pop'){const z=sp(d/.7);T=`scale(${.5+.5*z})`;o=cl(d/.12)}
   if(x.fx=='stamp'){T=`scale(${1+1.4*Math.pow(1-cl(d/.28),2)})`;o=cl(d/.14)}
   if(x.fx=='wipe'){x.e.style.clipPath=`inset(-20% ${100*(1-eio(d/(+x.u)))}% -20% -5%)`;o=1}
   if(x.fx=='grow'){T=`scaleX(${eio(d/x.u)})`;o=d>0?1:0}
   if(x.fx=='draw'){x.e.style.strokeDashoffset=1-eio(d/x.u);o=d>0?1:0}
   if(x.fx=='mark'){x.e.classList.toggle('on',d>0);return}
   o*=1-cl((q-x.o)/.35);x.e.style.opacity=o;if(T)x.e.style.transform=T;
   if(x.n!=null)x.e.textContent=fmt(x.n*eo(d/.9),x.p)});
  SC[i].f&&SC[i].f(q,D,i)}
 window.FRAME&&FRAME(t,c)};
document.documentElement.dataset.ok=1;
