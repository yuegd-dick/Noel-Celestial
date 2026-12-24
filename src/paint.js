function paint(dt){
 age=act===1?-1:act===2?0:act===3?e*20/17:20+min(4,t-born)
 motion=reduced.matches?.25:1
 fluid(dt);let goal=selected?1:0
 acc+=min(.07,dt)
 while(acc>=1/120){
 acc-=1/120
 spring+=((goal-blend)*62-spring*12.4)/120;blend+=spring/120
 if(act>=2)soft.step(1/120,act!==2&&!!drag?.body&&settings.flow&&!universe.broken,drag?clamp((mx-drag.x)/S,-.3,.3):0,drag?clamp((drag.y-my)/S,-.28,.28):0,act!==2&&mx>=0&&settings.flow&&!selected,(mx-X)/S,(Y-my)/S,flowX*motion,flowY*motion)
 }
 let m=reduced.matches?goal:clamp(blend,0,1),parallax=look
 X=W*.5
 Y=(H-102)*(.5-.005*smooth(age/19))+17
 let scale=min((H-105)*.49,W*.67)
 S=mix(min(H*.56,W*.74),scale,smooth((age-12)/10))*(1+.23*sin(Math.PI*clamp(age/20,0,1))*motion)
 S*=mix(1,settings.treeScale/100,smooth((age-6)/12))
 let pull=act!==2&&!universe.broken&&drag&&!drag.orb&&(!drag.body||act===2)&&t-drag.start>.38
 gravity=mix(gravity,pull?settings.gravity/100:0,1-exp(-6*dt))
 const speed=act===2?0:settings.rotate?settings.turnRate*.00075*(settings.turnSign==='back'?-1:1):0
 if(!drag&&!selected)angle+=dt*(speed*motion*(inShow()&&finalStage===5?.54:1)+spin)
 spin*=exp(-dt*(drag?8:2.3))
 if(!selected&&act!==2)pitch=mix(pitch,((my<0?0:my/H-.5)*.14+(drag?clamp((my-drag.y)/S,-.35,.35):0))*motion,1-exp(-4*dt))
 director(dt)
 if(inShow()){
   let a=t-secretTime
   S*=1-.18*smooth(a/.7)*(1-smooth((a-1.35)/.6))+.065*exp(-(((a-2)/.51)**2))
 }
 universe.step(dt)
 scoreLight()
 sky()
 if(act>=2){
 let fade=act===2?smooth(e/1.9):1
 let size=clamp(S/400,.68,1.65),reflect=smooth((age-17)/4)*settings.reflection/100,num=0
 dot(X,Y,S*2,.058*fade,.16,1)
 const deform=soft.active,brightness=mix(1,settings.light/80,smooth(age/12))*fade*(rhythm?1.12:1),lift=smooth((age-9)/7)
 renderTree({t,age,angle:angle+(act===2?0:parallax*.12*motion),pitch,q:Q,motion,wave:t-wave,explode:t-explode,aspect:W/H},(x,y,d,l,c,kind=0)=>{
 if(deform){
 let ix=clamp((x+.97)*18/1.94,0,17.999),iy=clamp((y+.99)*23/1.98,0,22.999),k=(ix|0)+(iy|0)*19
 ix%=1;iy%=1
 x+=soft.at(soft.dx,k,ix,iy);y+=soft.at(soft.dy,k,ix,iy)
 }
 let px=X+x*S,py=Y-y*S
 if(waveField.pull||waveField.release){
  let s=shift(px,py,25)
  px+=(px-waveField.x)*s;py+=(py-waveField.y)*s
 }
 if(gravity>.01){
 let f=min(1,gravity*.81)*smooth(1-hypot(px-mx,py-my)/(S*.74))
 let dx=mx-px,dy=my-py
 px+=f*(dx-.39*dy*motion);py+=f*(dy+.39*dx*motion)
 }
 if(nocturneLight.rise>=0){
   const dy=y-(2.2*nocturneLight.rise-1.08)
   l*=1+.64*max(0,1-dy*dy*17)**2
 }
 dot(px,py,d*size,l*brightness*(1+lift*(.26-.48*y)),c,age>14&&kind===0?-1:kind)
 if(reflect&&y<-.22&&++num%3===0)dot(px+sin(260*y+t)*6,Y+S*(.79+(.77+y)*.41),d*size*1.37,l*.22*reflect,c)
 })
 
 if(reflect)for(let i=0;i<1100;i++){
 let [u,v,z,a,b]=dust[i],x=(u-.5)*1.9
 dot(X+x*S,Y+S*(.78+.09*a+.08*x*x),1+3*z,reflect*v*.35*(1-abs(x))*(.6+.4*sin(t+b)),.62)
 }
 }
 starStep(dt)
 draw(ornaments(dt,m))
}
let bootScreen=document.getElementById("boot")
let prev=0,raf,lost=false,samples=0,total=0,fast=0
function frame(ms){
 let dt=prev?min(.25,(ms-prev)/1000):0;prev=ms
 t+=dt;e+=dt;idle+=dt
 advanceClock();score.update(act===6?7:act,e,dt);paint(dt)
 winterGlass(dt)
 if(!window.styleFailed&&bootScreen){bootScreen.remove();bootScreen=null}
 if(gl&&dt>0){
 total+=dt;samples++
 if(samples>=90 || (samples>=15 && total/samples>.036)){
 let mean=total/samples,old=Q
 canvas.dataset.ms=(mean*1000).toFixed(2)
 if(mean>.023){Q=max(0,Q-1);fast=0}
 else if(mean<.0176){if(++fast>=4){Q=min(qualityLimit,Q+1);fast=0}}else fast=0
 if(old!==Q)resize()
 canvas.dataset.q=Q;total=samples=0
 }}
 if(!lost&&!document.hidden)raf=requestAnimationFrame(frame)
}
function resume(){if(!act)return
 cancelAnimationFrame(raf);prev=samples=total=fast=0;drag=null
 score.pause(document.hidden||lost||!document.hasFocus())
 if(!lost&&!document.hidden)raf=requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();lost=true;resume()})
canvas.addEventListener('webglcontextrestored',()=>{setup();lost=false;resume()})
document.addEventListener('visibilitychange',resume)
addEventListener('blur',()=>{drag=null;mx=my=-500;score.pause(true)})
addEventListener('focus',()=>score.pause(document.hidden||lost))
async function beginWinter(){
 if(window.styleFailed)return
 const text=bootScreen.querySelector('span'),retry=bootScreen.querySelector('button')
 bootScreen.dataset.music='loading'
 retry.hidden=true
 retry.onclick=beginWinter
 const meter=document.createElement('progress')
 meter.max=100
 meter.setAttribute('aria-label','《夜光》加载进度')
 bootScreen.insertBefore(meter,retry)
 try{
   await score.preload(n=>{
     if(meter.value===n&&n!==0)return
     meter.value=n
     text.textContent='正在加载《夜光》 · '+n+'%'
   })
 }catch{
   meter.remove()
   text.textContent='音乐加载中断，请检查网络'
   retry.textContent='重试加载音乐'
   retry.hidden=false
   return
 }
 go(1);resume()
const demo=location.hash.slice(1)
if(['tree','sweep','wish','glass','physics','star','finale','studio','lab'].includes(demo)){
 go(4);born=t-2;go(demo==='sweep'?5:6)
 if(demo==='physics')setTimeout(()=>{if(act===6)universe.burst(false)},650)
 if(demo==='star')setTimeout(()=>{if(act===6)tell('轻敲树顶主星三次，每次都等一等。')},400)
 if(demo==='finale'){tell('点一下夜空，开始星辰盛典。');canvas.addEventListener('pointerdown',()=>{score.unlock();taps=2;lastTap=t;knock()},{once:true})}
 if(demo==='wish')setTimeout(()=>openBall(balls[2]),400)
 if(demo==='lab')setTimeout(()=>ui.lab(),450)
 if(demo==='studio')setTimeout(()=>ui.studio(),350)
 if(demo==='glass')setTimeout(()=>ui.optics(),450)
 addEventListener('pointerdown',()=>score.unlock(),{once:true})
}

if(demo==='nebula'){go(2);holdCloud(true);addEventListener('pointerdown',()=>score.unlock(),{once:true})}



}
beginWinter()

