{
const PARTS=[
  ['cuff','Clamp cuff','Clamps to the backrest tube. No drilling or glue.'],
  ['m1','Motor 1: rotate','Turns the box 90° around the backrest tube.'],
  ['m2','Motor 2: release','Holds the box back, then lets it slide forward.'],
  ['rail','Guide rail','Keeps the slide straight and controlled.'],
  ['box','Storage box','Open top for phone, wallet, medication, water.'],
  ['btn','One button','Within reach of either hand. Press again to stow.']
];
document.getElementById('plist').innerHTML=PARTS.map(p=>`<div><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join('');
const fig=document.getElementById('fig'),cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const shc=document.createElement('canvas'),sctx=shc.getContext('2d');
const lbls={};
for(const p of PARTS){const d=document.createElement('div');d.className='lbl';d.textContent=p[1];fig.appendChild(d);lbls[p[0]]=d}

// ---------- tiny scene graph ----------
const node=(parent,p=[0,0,0])=>{const n={p,ry:0,kids:[],prims:[],parent};if(parent)parent.kids.push(n);return n};
function toWorld(n,v){let [x,y,z]=v;for(let m=n;m;m=m.parent){const c=Math.cos(m.ry),s=Math.sin(m.ry);const X=x*c+z*s,Z=-x*s+z*c;x=X+m.p[0];y=y+m.p[1];z=Z+m.p[2]}return [x,y,z]}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const COL={frame:'#2a303c',steel:'#c9d4e3',tire:'#15171c',fabric:'#1d2433',part:'#8096bb',btn:'#9a7cf0',phone:'#0d0f14',bottle:'#3f8fd9',pills:'#e08a2e'};
let boxCol='#6b46c1';
const tube=(n,a,b,r,c,key)=>n.prims.push({t:'tube',a,b,r,c,key});
const box=(n,w,h,d,o,c,key)=>n.prims.push({t:'box',w,h,d,o,c,key});
const ring=(n,o,R,w,c,fill)=>n.prims.push({t:'ring',o,R,w,c,fill});

let root,pivot,slider,bxN,side=1;const Y=0.70,SLIDE=0.41;
const anchors={};
function build(sd){
  side=sd;root=node(null);
  for(const s of [1,-1]){
    const x=0.23*s,F=COL.frame;
    tube(root,[x,0.42,-0.2],[x,0.95,-0.2],0.013,F);
    tube(root,[x,0.95,-0.2],[x,0.98,-0.3],0.013,F);
    tube(root,[x,0.98,-0.3],[x,0.98,-0.36],0.018,COL.fabric);
    tube(root,[x,0.5,-0.2],[x,0.5,0.28],0.013,F);
    tube(root,[x,0.5,0.28],[0.2*s,0.13,0.45],0.013,F);
    tube(root,[x,0.3,-0.16],[x,0.3,0.33],0.011,F);
    tube(root,[x,0.3,-0.16],[x,0.5,-0.2],0.011,F);
    tube(root,[x,0.32,0.33],[x,0.17,0.33],0.014,F);
    tube(root,[x,0.17,0.33],[x,0.075,0.37],0.008,COL.steel);
    const wx=0.295*s;
    ring(root,[wx,0.3,-0.12],0.285,0.046,COL.tire);
    ring(root,[wx,0.3,-0.12],0.262,0.014,COL.steel);
    ring(root,[wx+0.035*s,0.3,-0.12],0.255,0.013,COL.steel);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;tube(root,[wx,0.3,-0.12],[wx,0.3+Math.sin(a)*0.26,-0.12+Math.cos(a)*0.26],0.0025,COL.steel)}
    ring(root,[wx,0.3,-0.12],0.03,0.02,COL.steel,true);
    tube(root,[x,0.3,-0.12],[wx,0.3,-0.12],0.01,COL.steel);
    ring(root,[x,0.077,0.37],0.06,0.034,COL.tire);
  }
  box(root,0.4,0.012,0.1,[0,0.125,0.47],COL.frame);
  box(root,0.46,0.05,0.46,[0,0.53,0.03],COL.fabric);
  box(root,0.44,0.36,0.035,[0,0.75,-0.178],COL.fabric);
  const x=0.23*sd;
  tube(root,[x,Y-0.095,-0.2],[x,Y-0.025,-0.2],0.03,COL.part,'cuff');
  tube(root,[x,Y-0.025,-0.2],[x,Y+0.015,-0.2],0.023,COL.part,'m1');
  box(root,0.03,0.02,0.04,[0.245*sd,0.5,0.2],COL.part);
  tube(root,[0.245*sd,0.51,0.2],[0.245*sd,0.524,0.2],0.014,COL.btn,'btn');
  pivot=node(root,[x,Y,-0.2]);
  box(pivot,0.09,0.02,0.03,[0.045*sd,-0.085,0],COL.part);
  box(pivot,0.016,0.016,0.27,[0.09*sd,-0.088,-0.12],COL.steel,'rail');
  box(pivot,0.04,0.035,0.05,[0.09*sd,-0.112,-0.235],COL.part,'m2');
  slider=node(pivot);
  bxN=node(slider,[0.09*sd,0,-0.19]);
  const L=0.38,W=0.12,H=0.15,T=0.007,B='box';
  box(bxN,W,T,L,[0,-H/2+T/2,0],B,'box');
  box(bxN,T,H,L,[W/2-T/2,0,0],B,'wall');box(bxN,T,H,L,[-W/2+T/2,0,0],B,'wall');
  box(bxN,W,H,T,[0,0,L/2-T/2],B,'wall');box(bxN,W,H,T,[0,0,-L/2+T/2],B,'wall');
  box(bxN,0.06,0.008,0.13,[0,-H/2+0.012,0.1],COL.phone);
  tube(bxN,[0,-H/2+0.04,-0.16],[0,-H/2+0.04,0.03],0.032,COL.bottle);
  tube(bxN,[0.028*sd,-H/2+0.01,0.06],[0.028*sd,-H/2+0.07,0.06],0.016,COL.pills);
  apply();
}

// ---------- motion ----------
let p=0,target=0;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const statusEls=[...document.querySelectorAll('#status li')];
function apply(){
  const r=Math.min(p/0.45,1),sl=Math.max((p-0.45)/0.55,0);
  pivot.ry=(Math.PI/2)*side*(1-ease(r));
  slider.p=[0,0,SLIDE*ease(sl)];
  const st=p<=0.001?0:p<0.45?1:p<0.999?2:3;
  statusEls.forEach((e,i)=>{e.classList.toggle('on',i===st);e.classList.toggle('done',i<st)});
}

// ---------- camera ----------
const cam={th:0.854,ph:0.26,d:2.6,t:[0,0.4,0],fov:35};
let E,R,U,Fw,Fpx,W=1,H=1,DPR=1;
function setupCam(){
  const c=Math.cos(cam.ph);E=[cam.t[0]+cam.d*c*Math.sin(cam.th),cam.t[1]+cam.d*Math.sin(cam.ph),cam.t[2]+cam.d*c*Math.cos(cam.th)];
  Fw=norm(sub(cam.t,E));R=norm(cross(Fw,[0,1,0]));U=cross(R,Fw);
  Fpx=(H/2)/Math.tan(cam.fov*Math.PI/360);
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]};
function proj(P){const v=sub(P,E),z=Math.max(dot(v,Fw),0.02);return [W/2+dot(v,R)*Fpx/z,H/2-dot(v,U)*Fpx/z,z]}
const shadowPt=P=>[P[0]-P[1]*0.32,0.001,P[2]-P[1]*0.22];

// ---------- drawing ----------
const BG=[12,26,49],LIGHT=norm([0.5,0.85,0.45]);
function shade(c,k,z){const f=Math.min(Math.max((z-1.4)/4.5,0),0.55);
  return `rgb(${c.map((v,i)=>Math.round(Math.min(255,v*k)*(1-f)+BG[i]*f)).join(',')})`}
function boxCorners(n,pr){const {w,h,d,o}=pr,out=[];for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])out.push(toWorld(n,[o[0]+sx*w/2,o[1]+sy*h/2,o[2]+sz*d/2]));return out}
const FACES=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];
function collect(n,items,shadows){
  if(n===bxN){
    const cen=toWorld(n,[0,0,0]),toE=sub(E,cen),far=[],mid=[],near=[];
    for(const pr of n.prims){const one={...n,prims:[pr],kids:[]};const tmp=[];collect1(one,tmp,shadows);
      let bucket=mid;
      if(pr.key==='box')bucket=far;
      else if(pr.key==='wall'){const wc=toWorld(n,pr.o);bucket=dot(sub(wc,cen),toE)>0?near:far}
      for(const t of tmp)bucket.push(t)}
    const srt=a=>a.sort((x,y)=>y.z-x.z);
    items.push({z:proj(cen)[2],k:'g',list:[...srt(far),...srt(mid),...srt(near)]});
    return;
  }
  collect1(n,items,shadows);
  for(const k of n.kids)collect(k,items,shadows);
}
function collect1(n,items,shadows){
  for(const pr of n.prims){
    const c=hex(pr.c==='box'?boxCol:(pr.key==='btn'&&glow>0?'#dcd0ff':pr.c));
    if(pr.t==='tube'){
      const A=toWorld(n,pr.a),B=toWorld(n,pr.b),a=proj(A),b=proj(B),z=(a[2]+b[2])/2;
      items.push({z,k:'l',a,b,w:Math.max(1,2*pr.r*Fpx/z),c,hl:pr.c!==COL.tire&&pr.c!==COL.fabric});
      shadows.push({k:'l',a:proj(shadowPt(A)),b:proj(shadowPt(B)),w:2*pr.r*Fpx/z});
      if(pr.key)anchors[pr.key]=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];
    }else if(pr.t==='box'){
      const P=boxCorners(n,pr),cen=toWorld(n,pr.o);
      for(const f of FACES){const q=f.map(i=>P[i]);let nn=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])));
        const fc=[0,1,2].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4);if(dot(nn,sub(fc,cen))<0)nn=nn.map(v=>-v);
        if(dot(nn,sub(E,fc))<=0)continue;
        const pts=q.map(proj),z=pts.reduce((s,v)=>s+v[2],0)/4;
        const k=0.32+0.78*Math.max(0,dot(nn,LIGHT));
        items.push({z,k:'p',pts,c,sh:k});
        shadows.push({k:'p',pts:q.map(v=>proj(shadowPt(v)))});
      }
      if(pr.key&&pr.key!=='wall')anchors[pr.key]=toWorld(n,[pr.o[0],pr.o[1]+(pr.key==='box'?0.17:0),pr.o[2]]);
    }else if(pr.t==='ring'){
      const S=40,pts=[];for(let i=0;i<=S;i++){const a=i/S*Math.PI*2;pts.push(toWorld(n,[pr.o[0],pr.o[1]+Math.sin(a)*pr.R,pr.o[2]+Math.cos(a)*pr.R]))}
      if(pr.fill){const pp=pts.map(proj);items.push({z:pp[0][2]-0.01,k:'p',pts:pp,c,sh:1});continue}
      for(let i=0;i<S;i++){const a=proj(pts[i]),b=proj(pts[i+1]),z=(a[2]+b[2])/2;
        items.push({z,k:'l',a,b,w:Math.max(1,pr.w*Fpx/z),c,hl:pr.c!==COL.tire,ring:true,y:(pts[i][1]+pts[i+1][1])/2-pr.o[1]});
        shadows.push({k:'l',a:proj(shadowPt(pts[i])),b:proj(shadowPt(pts[i+1])),w:pr.w*Fpx/z})}
    }
  }
}
function drawItem(g,it,shadow){
  if(it.k==='g'){for(const x of it.list)drawItem(g,x,shadow);return}
  if(it.k==='l'){g.beginPath();g.moveTo(it.a[0],it.a[1]);g.lineTo(it.b[0],it.b[1]);g.lineWidth=it.w;
    if(shadow){g.stroke();return}
    g.strokeStyle=shade(it.c,it.ring&&!it.hl?0.9+0.4*Math.max(0,it.y/0.3):1,it.z);g.stroke();
    if(it.hl&&it.w>1.5){g.beginPath();const o=it.w*0.18;g.moveTo(it.a[0],it.a[1]-o);g.lineTo(it.b[0],it.b[1]-o);g.lineWidth=it.w*0.32;g.strokeStyle=shade(it.c,1.55,it.z);g.stroke()}
  }else{g.beginPath();it.pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();
    if(shadow){g.fill();return}
    g.fillStyle=shade(it.c,it.sh,it.z);g.fill();g.lineWidth=0.6;g.strokeStyle=shade(it.c,it.sh*1.1,it.z);g.stroke()}
}
function render(){
  setupCam();
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
  // floor glow and turntable ring
  const fc=proj([0,0,0]);const gr=ctx.createRadialGradient(fc[0],fc[1],0,fc[0],fc[1],Math.max(W,H)*0.55);
  gr.addColorStop(0,'rgba(80,130,220,0.32)');gr.addColorStop(1,'rgba(80,130,220,0)');
  ctx.fillStyle=gr;ctx.beginPath();for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,q=proj([Math.cos(a)*2.2,0,Math.sin(a)*2.2]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.fill();
  ctx.strokeStyle='rgba(70,120,200,0.45)';ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,q=proj([Math.cos(a)*0.95,0,Math.sin(a)*0.95]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();
  const items=[],shadows=[];collect(root,items,shadows);
  // soft shadow
  sctx.setTransform(DPR,0,0,DPR,0,0);sctx.clearRect(0,0,W,H);sctx.fillStyle=sctx.strokeStyle='#000';sctx.lineCap='round';
  for(const s of shadows)drawItem(sctx,s,true);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=0.5;ctx.filter=`blur(${Math.round(5*DPR)}px)`;ctx.drawImage(shc,0,0);ctx.restore();
  ctx.lineCap='round';ctx.lineJoin='round';
  items.sort((a,b)=>b.z-a.z);
  for(const it of items)drawItem(ctx,it,false);
  if(fig.classList.contains('labels'))for(const k in lbls){const A=anchors[k];if(!A)continue;const q=proj(A);
    const el=lbls[k],x=Math.min(q[0]+10,W-el.offsetWidth-8);el.style.transform=`translate(${x}px,${q[1]+(OFF[k]||0)}px) translateY(-50%)`}
}
const OFF={m2:14,rail:-12,m1:-8,cuff:8};

// ---------- controls ----------
const go=document.getElementById('go'),goTxt=document.getElementById('goTxt'),pr=document.getElementById('pr'),hint=document.getElementById('hint');
const label=()=>{goTxt.textContent=target>0.5?'Close storage':'Open storage'};
function setTarget(t){target=t;label();glow=1;hideHint()}
const hideHint=()=>hint.classList.add('gone');
let glow=0;
go.addEventListener('click',()=>setTarget(target?0:1));
pr.addEventListener('input',()=>{p=target=pr.value/1000;label();apply()});
const V={three:[0.854,0.26,2.6,[0,0.4,0]],side:[1.547,0.12,2.5,[0,0.42,0]],back:[2.6,0.3,2.3,[0,0.48,-0.1]],user:[-2.06,1.13,0.85,[0.3,0.6,0.14]]};
let fly=null,spin=true;
function view(k){stopSpin();let [th,ph,d,t]=V[k];if(k==='user'){th=-2.06*side;t=[0.3*side,0.6,0.14]}
  let dth=th-cam.th;dth=Math.atan2(Math.sin(dth),Math.cos(dth));
  fly={f:{th:cam.th,ph:cam.ph,d:cam.d,t:cam.t.slice()},to:{th:cam.th+dth,ph,d,t},u:0};
  document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k))}
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.v)));
document.querySelectorAll('[data-side]').forEach(b=>b.addEventListener('click',()=>{build(+b.dataset.side);document.querySelectorAll('[data-side]').forEach(o=>o.setAttribute('aria-pressed',o===b))}));
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{boxCol=b.dataset.c;document.querySelectorAll('[data-c]').forEach(o=>o.setAttribute('aria-pressed',o===b))}));
const lblBtn=document.getElementById('lblBtn'),spinBtn=document.getElementById('spinBtn');
lblBtn.addEventListener('click',()=>{const on=fig.classList.toggle('labels');lblBtn.setAttribute('aria-pressed',on)});
const moreBtn=document.getElementById('moreBtn'),opts=document.getElementById('opts');
moreBtn.addEventListener('click',()=>{const open=opts.hidden;opts.hidden=!open;moreBtn.setAttribute('aria-expanded',open)});
const stopSpin=()=>{spin=false;spinBtn.setAttribute('aria-pressed',false)};
spinBtn.addEventListener('click',()=>{spin=!spin;spinBtn.setAttribute('aria-pressed',spin)});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();setTarget(target?0:1)}});
// drag, pinch, wheel
const pts=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);fly=null;stopSpin();hideHint();opts.hidden=true;moreBtn.setAttribute('aria-expanded',false)});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);
  if(pts.size===1){cam.th-=(e.clientX-o[0])*0.008;cam.ph=Math.min(1.35,Math.max(0.02,cam.ph+(e.clientY-o[1])*0.006))}
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){const [a,b]=[...pts.values()],dd=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.d=Math.min(4.5,Math.max(0.6,cam.d*pinch/dd));pinch=dd}});
const up=e=>{pts.delete(e.pointerId);pinch=0};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;hideHint();cam.d=Math.min(4.5,Math.max(0.6,cam.d*(1+e.deltaY*0.001)))},{passive:false});

const fit=new ResizeObserver(()=>{DPR=Math.min(devicePixelRatio||1,2);W=fig.clientWidth;H=fig.clientHeight;
  for(const c of [cv,shc]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR)}cam.fov=W/H<0.8?62:W<900?44:36});
fit.observe(fig);
build(1);

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=performance.now();
function frame(now){
  const dt=Math.min((now-last)/1000,0.05);last=now;
  if(p!==target){const sp=reduce?10:0.42;p+=Math.sign(target-p)*Math.min(Math.abs(target-p),dt*sp);apply();pr.value=Math.round(p*1000)}
  if(glow>0){glow=Math.max(0,glow-dt*1.5)}
  if(fly){fly.u=Math.min(1,fly.u+dt*1.4);const e=ease(fly.u),f=fly.f,t=fly.to;
    cam.th=f.th+(t.th-f.th)*e;cam.ph=f.ph+(t.ph-f.ph)*e;cam.d=f.d+(t.d-f.d)*e;cam.t=f.t.map((v,i)=>v+(t.t[i]-v)*e);if(fly.u>=1)fly=null}
  if(spin&&!pts.size)cam.th+=dt*0.25;
  render();
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}
