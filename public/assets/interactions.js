/* X-ray motion follows the Admiral implementation: eased position/radius and
   registered image layers, with a pinned view for touch and keyboard use. */
(() => {
 const root=document.querySelector('.hero-xray');
 if(root){
  const reveal=root.querySelector('.xray-reveal img'),toggle=root.querySelector('.xray-toggle');
  const m={x:0,y:0,r:0,tx:0,ty:0,tr:0,last:0};
  let frame=null,pinned=false,hover=false,touch=null,ready=false;
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  function paint(){root.style.setProperty('--xr-x',m.x+'px');root.style.setProperty('--xr-y',m.y+'px');root.style.setProperty('--xr-radius',m.r+'px')}
  function step(now){
   const dt=m.last?Math.min(50,now-m.last):16;m.last=now;
   m.x+=(m.tx-m.x)*(1-Math.exp(-dt/95));m.y+=(m.ty-m.y)*(1-Math.exp(-dt/95));m.r+=(m.tr-m.r)*(1-Math.exp(-dt/125));paint();
   if(Math.abs(m.x-m.tx)+Math.abs(m.y-m.ty)+Math.abs(m.r-m.tr)>.2)frame=requestAnimationFrame(step);
   else{frame=null;m.last=0;if(!m.tr){m.r=0;paint();root.dataset.lens='closed'}}
  }
  function target(x,y,r){
   m.tx=x;m.ty=y;m.tr=r;if(r>0)root.dataset.lens='open';
   if(reduced()){if(frame!==null)cancelAnimationFrame(frame);frame=null;m.x=x;m.y=y;m.r=r;paint();root.dataset.lens=r?'open':'closed'}
   else if(frame===null)frame=requestAnimationFrame(step);
  }
  function pin(value){
   if(!ready)return;pinned=value;root.classList.toggle('xray-pinned',value);toggle.setAttribute('aria-pressed',String(value));toggle.textContent=value?'Обычный вид':'Показать X-ray';
   if(value)target(root.clientWidth*.5,root.clientHeight*.45,Math.hypot(root.clientWidth,root.clientHeight));else target(m.tx,m.ty,0);
  }
  function move(e){
   if(!ready||pinned||e.pointerType==='touch'||reduced()||e.target.closest('button'))return;
   const rect=root.getBoundingClientRect(),x=(e.clientX-rect.left)*root.clientWidth/rect.width,y=(e.clientY-rect.top)*root.clientHeight/rect.height;
   if(!hover){m.x=x;m.y=y;hover=true}target(x,y,Math.max(65,Math.min(160,root.clientWidth*.22)));
  }
  root.addEventListener('pointerenter',move);root.addEventListener('pointermove',move);
  root.addEventListener('pointerleave',()=>{hover=false;if(!pinned)target(m.tx,m.ty,0)});
  root.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))touch={x:e.clientX,y:e.clientY}});
  root.addEventListener('pointerup',e=>{if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<8)pin(!pinned);touch=null});
  root.addEventListener('pointercancel',()=>touch=null);
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&pinned){pin(false);e.stopPropagation()}});
  toggle.addEventListener('click',()=>pin(!pinned));
  const loaded=()=>{ready=true;root.classList.add('xray-ready');toggle.disabled=false};
  reveal.addEventListener('load',loaded);reveal.addEventListener('error',()=>{ready=false;root.classList.remove('xray-ready');toggle.hidden=true});
  if(reveal.complete&&reveal.naturalWidth)loaded();
  new ResizeObserver(()=>{if(pinned)target(root.clientWidth*.5,root.clientHeight*.45,Math.hypot(root.clientWidth,root.clientHeight))}).observe(root);
 }
})();
