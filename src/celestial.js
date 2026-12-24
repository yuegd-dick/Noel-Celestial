// Shared stage director. All cue times follow the animation clock, including tab suspension.
let pinned=false,taps=0,lastTap=-100,secretTime=-100,extraSky=-90,finalStage=0,ringAt=-100,ringX,ringY,ringR
let starDown=-100,starHeld=false,nightDate=new Date(),checkedAt=-2,midnightDay='',rhythm=0,festival=false
const auroraSeed=Math.random()*tau
const waveField={x:0,y:0,r:0,pull:0,release:0}
const sweepDuration=()=>settings.sweepSeconds
let auroraClock=0
// Two long accents, with no change to the tree physics or the independent finale.
const nocturneLight={sky:1,crown:1,rise:-2}
function scoreLight(){
 const s=score.position(),light=nocturneLight
 light.sky=light.crown=1;light.rise=-2
 if(reduced.matches||s<41||s>76||selected||inShow()||universe.broken)return
 const bloom=(start,attack,release)=>smooth((s-start)/attack)*(1-smooth((s-start-attack)/release))
 light.sky=1-.17*bloom(43.7,1.13,.32)+.40*bloom(44.96,.56,5.1)+.19*bloom(69,.9,5.5)
 light.crown=1+.23*bloom(45,.6,3.9)+.52*bloom(70.65,.63,3.8)
 if(s>=69&&s<=71.8)light.rise=(s-69)/2.8
}
optics.weather=new Float32Array(4)
const star={x:0,y:0,vx:0,vy:0,tail:[],forms:[1,0,0,0,0],speed:0}
const finaleDuration=30.5
const inShow=()=>act>=4&&t-secretTime<finaleDuration
function holdCloud(stay){
 if(stay&&!pinned&&act===2)score.cue('stay')
 pinned=stay
 $('#stay').textContent=tr(stay?'让星云成树 →':'停留观赏')
 $('#stay').setAttribute('aria-pressed',String(stay))
}
$('#stay').onclick=()=>{if(pinned)go(3);else holdCloud(true)}
function knock(){
 if(act<4||inShow()||selected||menu)return
 if(t-lastTap>14)taps=0
 ++taps;lastTap=wave=t
 if(taps===1){score.cue('awaken');tell('The star remembers.　再轻敲一次，听听回声。')}
 if(taps===2){score.cue('resonate');tell('Something is coming.　最后一次，唤醒星海。');if(settings.stars)meteor(4)}
 if(taps===3){
   if(act!==6)go(6)
   taps=0;secretTime=t;finalStage=0;score.cue('finale');noticeUntil=0;drag=null
 }
}
const crownButton=$('#crown')
crownButton.onpointerdown=ev=>{starDown=t;starHeld=false;crownButton.setPointerCapture(ev.pointerId)}
crownButton.onpointercancel=()=>{starHeld=true;starDown=-100}
crownButton.onpointerup=()=>{starDown=-100}
crownButton.onclick=ev=>{if(!starHeld||ev.detail===0)knock();starHeld=false}
function starStep(dt){
 const a=t-secretTime,b=t-lastTap,btn=crownButton,enabled=act>=4&&!selected&&!menu&&!inShow()
 btn.hidden=!enabled
 if(act<3){star.tail.length=0;star.x=0;return}
 if(enabled&&starDown>=0&&t-starDown>.45)starHeld=true
 const cx=X,cy=Y-S*.78*smooth(age/17)
 const near=motion*.26*smooth(1-hypot(mx-cx,my-cy)/145)
 const off=universe.offset(0)
 const f=waveField,force=shift(cx,cy,19)
 const tx=cx+clamp(off[0]*.21,-60,60)+near*(mx-cx)+motion*(clamp(flowX*6,-22,22)+sin(t*.91)*3+clamp(spin*10,-20,20))+(cx-f.x)*force
 const ty=max(39,cy+clamp(off[1]*.18,-28,36)+near*(my-cy)+motion*(cos(t*1.3)*3-clamp(flowY*5,-18,18))+(cy-f.y)*force+15*f.pull)
 const inertia=200/(100+settings.starInertia)
 if(!star.x||hypot(star.x-tx,star.y-ty)>min(W,H)*.32){star.x=tx;star.y=ty;star.vx=star.vy=0;star.tail.length=0}
 for(let left=min(dt,.1);left>0;left-=.008){
  let d=min(.008,left)
  star.vx+=((tx-star.x)*174-star.vx*12)*d*inertia;star.vy+=((ty-star.y)*174-star.vy*12)*d*inertia
  star.x+=star.vx*d;star.y+=star.vy*d
 }
 const {x,y,tail}=star
 btn.style.cssText='left:'+x+'px;top:'+y+'px;touch-action:none'
 if(age<9)return
 const appear=smooth((age-9)/7),l=appear*settings.starLight/100*nocturneLight.crown,speed=min(1,hypot(star.vx,star.vy)/120)
 const color=settings.starColor
 const squeeze=taps===1?-.42*exp(-b*12)+.78*exp(-((b-.36)**2)/.046):0
 let boom=exp(-((a-1.63)**2)/.14)
 const size=clamp(S*.109,24,57)*appear*settings.starSize/100*(1+.078*sin(t*.021*settings.starPulse)+squeeze+boom*1.6+.32*near+.23*f.pull)
 const form=(a>=11&&a<24||festival)&&settings.star==='living'?'bethlehem':settings.star
 const idx=['polaris','bethlehem','crystal','nova','halo'].indexOf(form)
 const mixClock=t*.107*motion
 for(let i=0;i<5;i++){
  let target=idx<0?(Math.floor(mixClock)%5===i?1-smooth(mixClock%1):(Math.floor(mixClock)+1)%5===i?smooth(mixClock%1):0):+(i===idx)
  star.forms[i]=mix(star.forms[i],target,1-exp(-dt*5))
 }
 const [pole,eight,ice,nova,halo]=star.forms
 const trail=.0048*settings.starTrail
 if(trail)tail.push([t,x,y,speed])
 while(tail.length&&t-tail[0][0]>=trail)tail.shift()
 for(const [born,xx,yy,v] of tail)dot(xx,yy,16,((1-(t-born)/trail)**2)*v*.22*l,color)
 for(let j=0;j<38;j++)dot(mix(x,cx,j/38),mix(y,cy+S*.09,j/38),1.6,.36*l,.68)
 dot(x,y,size*6,.23*l,color,1);dot(x,y,size*2.1,.52*l,color,1);dot(x,y,size*.86,1.35*l,color)
 dot(x,y,size*.42,l*2,1)
 for(let i=0;i<16;i++){
  const major=i%4===0,mid=i%2===0
  let theta=tau*i/16+sin(t*.62)*.06+.22*clamp(star.vx/180,-1,1)
  let len=size*(major?1.1+.62*pole+(i%8===4?.72*eight:0):mid?.32+.57*eight+.31*halo:.09+.45*nova)
  len*=settings.starRay/100*(.89+.13*sin(t*2.2+i*135))
  for(let j=0;j<45;j++){
   let q=j/45
   dot(x+len*q*cos(theta),y+len*q*sin(theta),1.45+4*(1-q)**4,l*(1-q)*(.29+(major?.7:.12)),color)
  }
 }
 if(ice>.01)for(let i=0;i<180;i++){
  let q=i/15,h=Math.floor(q),p=mix(h%2?.38:1,h%2?1:.38,q%1)
  dot(x+size*sin(q*tau/12)*p,y-size*cos(q*tau/12)*p,2,ice*l,-1)
 }
 for(let j=0;j<110;j++){
  let [u,v,z,h,p]=dust[j],r=size*(.18+1.44*u),theta=p+t*(.19+v)*motion
  if(starHeld&&starDown>=0)r=size*(1-((t*.74+v)%1))*2.8
  dot(x+r*cos(theta),y+r*sin(theta),1.4+2*z,l*v*(.42+.37*nova),color)
 }
 for(let j=0;j<2;j++){
  let strength=halo+(taps===2?1-smooth((b-9)/3):0)
  if(strength<.03)break
  let tilt=.54-j*1.12+.17*sin(t*.51),rr=size*(1.45+j*.54)
  for(let i=0;i<170;i++){
   let theta=tau*i/170+t*.5,u=rr*cos(theta),v=rr*.34*sin(theta)
   dot(x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),i%17?1.6:4,l*strength*(.48+.27*sin(theta)),j?-1:color)
  }
 }
}
function director(dt){
 if(t-checkedAt>1){
  checkedAt=t;nightDate=new Date()
  let d=nightDate.getDate(),dec=nightDate.getMonth()===11,hr=nightDate.getHours()
  festival=dec&&d===25
  if(dec&&d===24&&hr>=18&&act>=4)rhythm=1;else rhythm=0
  if(!hr&&!nightDate.getMinutes()&&act>=4&&!selected&&!inShow()&&midnightDay!==nightDate.toDateString()){
    midnightDay=nightDate.toDateString();score.cue('midnight');if(settings.stars)meteor(10);tell('午夜已至，愿新的这一天温柔待你。')
  }
 }
 const a=t-secretTime
 if(inShow()){
  if(a>=2.5&&!finalStage){finalStage=1;universe.burst()}
  if(a>=5&&finalStage===1){finalStage=2;if(settings.stars)meteor(108,'storm')}
  if(a>=8&&finalStage===2){finalStage=3;extraSky=t}
  if(a>=11&&finalStage===3){finalStage=4;universe.recall();wave=t}
  if(a>=14&&finalStage===4){finalStage=5;$('#notice').innerHTML=(locale==='en'?'':'<em>Of all the stars in the universe, I’m glad we found each other.</em><br>')+tr('在漫天星辰之中，很庆幸我们找到了彼此。');noticeUntil=secretTime+finaleDuration}
 }
 if(taps&&t-lastTap>14)taps=0
 auroraClock+=dt*motion*settings.auroraSpeed/100
 const saving=saveWave&&t-saveWave.start<1.05
 optics.goldWave=saving?1:0
 const pace=saving?(t-saveWave.start)/1.05:inShow()?(a-1.4)/1.1:act===5?e/sweepDuration():0
 const p=clamp(pace,0,1),f=waveField
 const origin=inShow()?'star':settings.sweepFrom
 f.x=origin==='left'?0:origin==='right'?W:X
 f.y=origin==='star'?Y-S*.78:origin==='top'?0:origin==='bottom'?H:H/2
 if(saving){f.x=saveWave.x;f.y=saveWave.y}
 f.width=max(56,H*.117)
 const distance=hypot(max(f.x,W-f.x),max(f.y,H-f.y))
 const power=motion*settings.sweepPower/100
 f.r=(distance+f.width*(1.5+1.8*(settings.sweepCount-1)))*smooth((p-.13)/.79)**(100/settings.sweepSpeed)
 f.pull=power*(smooth(p/.24)*(1-smooth((p-.24)/.32))-.25*settings.sweepBounce/100*sin(Math.PI*smooth((p-.67)/.33)))
 f.release=power*smooth((p-.1)/.13)*(1-smooth((p-.82)/.16))
 optics.surge.set([f.x*D,f.y*D,f.r*D,f.release])
 optics.weather.set([settings.auroraLayers,settings.auroraWave/100,auroraSeed,2.4*smooth((t-extraSky)/.6)*(1-smooth((t-extraSky-3)/6))])
 const moving=p>0&&p<1&&power>0
 if(moving||director.moved)warpInterface(moving,p)
 director.moved=moving
}
function shift(x,y,depth){
 const f=waveField
 if(!f.pull&&!f.release)return 0
 const d=hypot(x-f.x,y-f.y),z=(d-f.r)/f.width
 let peak=0
 if(f.release&&z<3&&z>-7){
  for(let i=0;i<settings.sweepCount;i++){
   const r=z+i*1.8
   peak+=(i===0?1:i===1?.57:.32)*(1.55*exp(-1.35*r*r)-.009*settings.sweepBounce*exp(-2.4*(r+.98)**2))
  }
 }
 return depth*(-.86*f.pull+f.release*peak)/max(d,100)
}
// 曲面波沿整条玻璃底板移动。按钮仍用实际 CSS 变换响应点击，滤镜只负责细小弯曲。
const ribbon=document.createElementNS('http://www.w3.org/2000/svg','svg')
ribbon.setAttribute('width',0);ribbon.setAttribute('height',0)
ribbon.style.position='absolute'
const rippleMap='<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="8"><linearGradient id="g">'+
 Array.from({length:41},(_,i)=>'<stop offset="'+i/40+'" stop-color="rgb(128,'+Math.round(128+127*sin(i*tau/20))+',128)"/>').join('')+
 '</linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>'
ribbon.innerHTML='<filter id="bendBar" x="-10%" y="-60%" width="120%" height="220%" color-interpolation-filters="sRGB"><feImage width="210%" height="220%" y="-60%" preserveAspectRatio="none" href="data:image/svg+xml,'+encodeURIComponent(rippleMap)+'" result="ripple"/><feDisplacementMap in="SourceGraphic" in2="ripple" xChannelSelector="R" yChannelSelector="G"/></filter>'
document.body.append(ribbon)
function warpInterface(moving,p){
 const f=waveField
 const items=document.querySelectorAll('#memory,#chapter,#brand,.drums .unit,#caption,#notice,#stay,#skip,#controls nav,.sceneBar > button,#controls .panel,.studio')
 const boxes=Array.from(items,el=>el.getBoundingClientRect())
 items.forEach((el,i)=>{
  const nav=el.tagName==='NAV',small=el.matches('.drums .unit,.sceneBar > button')
  const q=boxes[i],s=el.style
  if(!moving||!q.width||el.matches('.panel:hover,.studio:hover')){
   s.translate=s.rotate='';el._wx=el._wy=0
   if(nav)s.filter=''
   return
  }
  const x=q.left+q.width/2-(el._wx||0),y=q.top+q.height/2-(el._wy||0)
  const dx=x-f.x,dy=y-f.y
  const panel=el.matches('.panel,.studio')
  const d=shift(x,y,small?2:nav?20:panel?6:15)
  const warp=settings.sweepWarp/100
  const a=(hypot(dx,dy)-f.r)/f.width
  const oscillation=warp*f.release*sin(3*a)*exp(-.13*a*a)
  const sway=small?oscillation*sin(9*x/W+14*p):0
  const tilt=clamp(oscillation,-1,1)*(small?3:nav?.73:panel?.28:2)
  const bend=nav?clamp(warp*(.55*f.pull+f.release*exp(-.13*a*a)),-1,1):0
  const caption=el.matches('#caption,#notice')
  el._wx=clamp(dx*d,small?-2:-19,small?2:19)
  el._wy=small?clamp(dy*d+2*sway,-3,3):nav?clamp(dy*d,-21,7-13*abs(bend)-5*abs(tilt)):
   caption?min(0,dy*d)-14*min(1,abs(f.pull)+f.release*exp(-.13*a*a)):clamp(dy*d,-10,13)
  s.translate=el._wx+'px '+el._wy+'px'
  s.rotate=tilt+'deg'
  if(nav){
   s.filter=abs(bend)>.015?'url(#bendBar)':''
   ribbon.querySelector('feImage').setAttribute('x',(-56+42*sin(10*p))+'%')
   ribbon.querySelector('feDisplacementMap').setAttribute('scale',22*bend)
  }
 })
}
function specialSky(){
 if(act===2&&e<2.1){
  const q=smooth(e/2.1)
  for(let j=0;j<600;j++){
   let [u,v,z,g,b]=dust[j]
   dot(W*.5+(u-.5)*min(W*.69,H*.81)*(1-q)+sin(b+t)*q*90,H*mix(.29,.50,q)+g*14*(1+2*q),1.6+2*z,v*sin(q*Math.PI)*.7,.88)
  }
 }
 if(act===1){
  const dx=mx/W-.5,dy=my/H-.5
  $('#start h1').style.translate=mx<0?'':clamp(dx*8,-4,4)*motion+'px '+clamp(dy*6,-3,3)*motion+'px'
 }

 const a=t-ringAt
 if(a<3.5)for(let j=0;j<400;j++){
  const theta=j*tau/400+t*.53, r=ringR*(1+.06*a+.025*sin(5*theta+t))
  dot(ringX+r*cos(theta),ringY+r*sin(theta),2.2,1-smooth(a/3.5),.82)
 }
 if(act===2&&e>32){
  for(let i=0;i<1200;i++){
   let [u,v,z,g]=dust[i],theta=u*10+t*.14+(i%2)*Math.PI+.24*g,r=u*min(W,H)*.14
   dot(W*.76+cos(theta)*r,H*.23+sin(theta)*r*.44+g*3,z*3.4,smooth((e-32)/4)*v,-1)
  }
 }
 const pulse=t-lastTap
 if(act>=4&&taps===1&&pulse<2){
  let r=H*.83*smooth(pulse/2)
  for(let i=0;i<1350;i++){let h=tau*i/1350;dot(star.x+cos(h)*r,star.y+sin(h)*r,2.4,.42*sin(Math.PI*pulse/2),.91)}
 }
}

