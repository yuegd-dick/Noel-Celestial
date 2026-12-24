// Shared material and gesture response for both offline builds.
const GlassFeel=(()=>{
 const preset=Object.freeze([100,115,68,100])
 const quiet=matchMedia('(prefers-reduced-motion:reduce)')
 const material=()=>new Float32Array([preset[0]/100,preset[1]/100,preset[2]/100,1])
 function spring(x=0){
  let v=0
  return (goal,dt,bounce=100,k=560)=>{
   if(quiet.matches){v=0;return x=goal}
   const drag=(2.13-.99*bounce/100)*Math.sqrt(k)
   for(let left=Math.min(dt,.075);left>0;left-=1/160){
    const h=Math.min(left,1/160)
    v+=(k*(goal-x)-v*drag)*h;x+=v*h
   }
   if(Math.abs(goal-x)<.0001&&Math.abs(v)<.001){v=0;x=goal}
   return x
  }
 }
 function bind(el,limit=16){
  let hot=false,key=false,down=null,cancelClick=false,pulse=0,dx=0,dy=0
  const size=spring(1),x=spring(),y=spring(),bulge=spring()
  const reset=()=>{hot=key=false;down=null;dx=dy=pulse=0}
  el.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='touch')hot=true})
  el.addEventListener('pointerleave',()=>{hot=false})
  el.addEventListener('pointerdown',ev=>{
   if(!ev.isPrimary||ev.button!==0)return
   down={id:ev.pointerId,x:ev.clientX,y:ev.clientY}
   cancelClick=false;pulse=performance.now()+88
   el.setPointerCapture(ev.pointerId)
  })
  el.addEventListener('pointermove',ev=>{
   if(!down||down.id!==ev.pointerId)return
   dx=ev.clientX-down.x;dy=ev.clientY-down.y
   if(Math.hypot(dx,dy)>12)cancelClick=true
  })
  el.addEventListener('pointerup',ev=>{
   if(!down||down.id!==ev.pointerId)return
   const r=el.getBoundingClientRect()
   hot=ev.pointerType!=='touch'&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom
   down=null;dx=dy=0
  })
  el.addEventListener('click',ev=>{
   if(cancelClick&&ev.detail){ev.preventDefault();ev.stopImmediatePropagation()}
   cancelClick=false
  },true)
  el.addEventListener('pointercancel',reset)
  el.addEventListener('lostpointercapture',()=>{if(down)reset()})
  el.addEventListener('keydown',ev=>{if(['Enter','Space'].includes(ev.code))key=true})
  el.addEventListener('keyup',()=>key=false)
  el.addEventListener('blur',()=>key=false)
  window.addEventListener('blur',reset)
  return (dt,bounce=100,enabled=true)=>{
   if(!enabled)reset()
   const press=!!down||key||performance.now()<pulse
   const over=hot||el.matches(':focus-visible')
   const state=press?'按住':over?'悬停':'静止'
   const s=size(quiet.matches?1:press?1.08:over?1.04:1,dt,bounce)
   const length=Math.hypot(dx,dy)
   const pull=quiet.matches?0:Math.tanh(length/74)
   const tx=x(limit*pull*dx/(length||1),dt,bounce,410)
   const ty=y(limit*pull*dy/(length||1),dt,bounce,410)
   const k=bulge((Math.abs(dx)-Math.abs(dy))/(length||1)*pull*.098,dt,bounce,385)
   const sx=s*(1+k),sy=s/(1+k*.75)
   const transform='translate('+tx.toFixed(3)+'px,'+ty.toFixed(3)+'px) scale('+sx.toFixed(5)+','+sy.toFixed(5)+')'
   if(el._shape!==transform){el.style.transform=transform;el._shape=transform}
   return {s,sx,sy,press,over,state,el}
  }
 }
 return {preset,material,spring,bind,quiet}
})()
