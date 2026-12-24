// Celestial glass. Scene coordinates in CSS pixels, compositor boxes in device pixels.
const liquid=(()=>{
 const defaults=Object.fromEntries(Object.keys(sections.玻璃).map(k=>[k,baseStyle[k]]))
 const finishes={
  水晶:{...defaults,bend:122,scatter:41,shine:85,glassEdge:78,glassDepth:88,glassSplit:125,glassFrost:38,glassTone:12,glassReflect:116,glassStretch:64},
  液态:defaults,
  冰霜:{...defaults,bend:65,scatter:178,shine:52,glassFrost:172,glassEdge:136,glassSplit:22,glassReflect:51,glassStretch:56,glassPress:61,glassTone:24},
  黑曜石:{...defaults,bend:86,scatter:69,shine:39,glassDepth:161,glassFrost:118,glassShadow:155,glassReflect:36,glassTone:0,glassStretch:36,glassPress:51,glassSplit:40},
  极光玻璃:{...defaults,bend:137,scatter:79,shine:91,glassEdge:134,glassDepth:120,glassSplit:162,glassTone:147,glassReflect:148,glassFrost:70,glassFusion:137,glassStretch:122}
 }
 function style(s){
  const [low,high]=auroraColors(),vars={
   lensPull:s.glassStretch*.01,lensPress:s.glassPress*.01,lensSplit:s.glassSplit*.01,lensDepth:s.glassDepth*s.bend*.0001,
   skyLow:low,skyHigh:high,skyMix:s.glassTone*.16+'%',rim:Math.max(.6,s.glassEdge/100)+'px',
   blurGlass:s.glassFrost*.145+'px',gloss:Math.min(.8,.0031*s.shine+.0008*s.glassReflect),
   density:Math.min(.94,.35+.0024*s.glassOpacity+.00165*s.glassShadow),
   depthShadow:s.glassShadow*.0042,react:s.glassReflect*.00135,grain:s.glassFrost*.00079
  }
  for(const [key,val] of Object.entries(vars))document.documentElement.style.setProperty('--'+key,val)
 }
 const panes={boxes:new Float32Array(8),radii:[0,0]}
 function measure(d){
  panes.boxes.fill(0)
  for(let i=0;i<2;i++){
   const el=i?$('.panel,.studio'):$('.sceneBar')
   if(!el)continue
   const r=el.getBoundingClientRect()
   if(!r.width||!r.height)continue
   const k=i*4,b=panes.boxes
   b[k]=(r.left+r.width/2)*d;b[k+1]=(r.top+r.height/2)*d
   b[k+2]=r.width*d/2;b[k+3]=r.height*d/2
   panes.radii[i]=Math.min(i?(el.classList.contains('studio')?28:32):settings.barRadius,r.height/2)*d
  }
  return panes
 }
 // Use individual transforms so the scene's sweep and the layout transforms survive.
 function unfold(el,closing){
  const anchor=$('.sceneBar button:last-of-type')
  if(!anchor||!el.animate||reduced.matches)return
  const a=anchor.getBoundingClientRect(),r=el.getBoundingClientRect()
  const x=a.left+a.width/2-r.left-r.width/2,y=a.top+a.height/2-r.top-r.height/2
  const small={opacity:0,translate:x+'px '+y+'px',scale:(a.width/r.width)+' '+(a.height/r.height)}
  const full={opacity:1,translate:'0px 0px',scale:'1 1'}
  return el.animate(closing?[full,small]:[small,full],{duration:closing?205:445,
   easing:closing?'cubic-bezier(.46,0,.86,.52)':'cubic-bezier(.19,.92,.22,1.035)',fill:closing?'forwards':'none'})
 }
 let leaving
 function dismiss(close,done){
  if(leaving){leaving.onfinish=null;leaving.cancel();leaving=null}
  const el=close&&$('.panel,.studio')
  if(el&&(leaving=unfold(el,true))){leaving.onfinish=()=>{leaving=null;done()}}
  else done()
 }
 const observer=new MutationObserver(records=>{
  for(const m of records)for(const node of m.addedNodes){
   if(node.nodeType===1&&node.matches('.panel,.studio'))unfold(node,false)
  }
 })
 observer.observe($('#controls'),{childList:true})
 observer.observe(document.body,{childList:true})
 const hit='.studio button:not(:disabled),.panel button:not([role=radio]),#memory :is(.actions button:not(.saveAction),.close,.quill),#skip,#stay'
 const states=new Map()
 let held,hover,x=0,y=0,raf=0,last=0
 function track(el){
  if(!el||reduced.matches)return
  if(!states.has(el))states.set(el,{sx:1,sy:1,dx:0,dy:0,vx:0,vy:0,tx:0,ty:0})
  if(!raf)raf=requestAnimationFrame(step)
 }
 // Atlas hover X 17/.42, Y 12/.34, press 16/.60 and drag 40/.999.
 function step(now){
  raf=0
  const dt=Math.min(.064,(now-last)/1000||.016)
  last=now
  for(const [el,s] of states){
   if(!el.isConnected){states.delete(el);continue}
   const pressed=held?.el===el||now<s.pulse,over=hover===el,elastic=settings.glassStretch*.00043
   const force=settings.glassPress*.001
   const gx=pressed?1+force*.51:over?1+elastic:1,gy=pressed?1-force*.84:over?1+elastic*.83:1
   const drag=held?.el===el,dx=drag?Math.tanh((x-held.x)/64)*settings.glassPull*.068:0,dy=drag?Math.tanh((y-held.y)/64)*settings.glassPull*.053:0
   const damping=1-settings.bounce*.01
   function move(key,speed,goal,w,z){
    for(let left=dt;left>0;left-=1/144){
     const h=Math.min(1/144,left)
     s[speed]+=h*((goal-s[key])*w*w-2*w*(z+(1-z)*damping)*s[speed])
     s[key]+=h*s[speed]
    }
    if(Math.abs(goal-s[key])<.0005&&Math.abs(s[speed])<.008){s[key]=goal;s[speed]=0}
   }
   move('sx','vx',gx,pressed?16:17,pressed?.60:.42)
   move('sy','vy',gy,pressed?16:12,pressed?.60:.34)
   move('dx','tx',dx,drag?40:14,drag?.999:.75)
   move('dy','ty',dy,drag?40:14,drag?.999:.75)
   if(reduced.matches||(!pressed&&!over&&s.sx===1&&s.sy===1&&!s.dx&&!s.dy)){
    states.delete(el);el.style.removeProperty('scale');el.style.removeProperty('translate');continue
   }
   el.style.scale=s.sx.toFixed(4)+' '+s.sy.toFixed(4)
   el.style.translate=s.dx.toFixed(2)+'px '+s.dy.toFixed(2)+'px'
   if(s.sx!==gx||s.sy!==gy||s.dx!==dx||s.dy!==dy||now<s.pulse)raf||=requestAnimationFrame(step)
  }
 }
 const bead=document.createElement('div')
 bead.className='valueBead';bead.hidden=true;bead.setAttribute('aria-hidden','true');document.body.append(bead)
 function showValue(input){
  const r=input.getBoundingClientRect(),u=(input.valueAsNumber-Number(input.min))/(input.max-input.min)
  bead.textContent=input.nextElementSibling.textContent
  bead.hidden=false;bead.style.top=Math.max(4,r.top-33)+'px'
  bead.style.left=clamp(r.left+10+u*(r.width-20),39,innerWidth-39)+'px'
 }
 function point(ev){
  x=ev.clientX;y=ev.clientY
  if(held)track(held.el)
  const target=ev.target
  const next=ev.pointerType==='touch'?null:target.closest(hit)
  if(next!==hover){track(hover);hover=next;track(hover)}
  if(reduced.matches)return
  for(const el of [ev.target.closest('button'),ev.target.closest('.studio,.panel,#memory,.sceneBar,.timeReel')]){
   if(!el||el.closest('#balls')||el.id==='drop'||el.id==='crown')continue
   const r=el.getBoundingClientRect()
   el.style.setProperty('--shineX',x-r.left+'px');el.style.setProperty('--shineY',y-r.top+'px')
  }
 }
 document.addEventListener('pointermove',point,{passive:true})
 document.addEventListener('pointerdown',ev=>{
  if(!ev.isPrimary||ev.button!==0)return
  point(ev)
  if(ev.target.matches('.studio input[type=range]'))showValue(ev.target)
  const el=ev.target.closest(hit)
  if(el&&!reduced.matches){held={el,x,y};track(el);states.get(el).pulse=performance.now()+100}
 },true)
 document.addEventListener('input',ev=>{
  if(!bead.hidden&&ev.target.matches('.studio input[type=range]'))queueMicrotask(()=>{if(ev.target.isConnected&&!bead.hidden)showValue(ev.target)})
 })
 function release(){bead.hidden=true;if(held){track(held.el);held=null}}
 for(const e of ['pointerup','pointercancel'])window.addEventListener(e,release,true)
 window.addEventListener('blur',()=>{track(hover);hover=null;release()})
 document.addEventListener('pointerleave',()=>{track(hover);hover=null})
 return {defaults,finishes,style,measure,dismiss}
})()
