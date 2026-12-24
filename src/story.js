const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let t=0,e=0,act=0,age=-1,idle=0,motion=1,spin=0,angle=0,pitch=0,gravity=0
let mx=-500,my=-500,drag=null,wave=-100,explode=-100,X=W/2,Y=H/2,S=H/2,blend=0,spring=0
let acc=0,selected=null,current=null,born=0,dawn=Infinity,noticeUntil=0,menu=false,lastWrite=-20
let pointerX=-500,pointerY=-500,fluidScale=GlassFeel.spring(),dropSize=GlassFeel.spring(1),aim=null
optics.material=new Float32Array([1,.32,.98,1]);optics.surge=new Float32Array(4);optics.vector=new Float32Array(4)
const memories=[
 ['✧','First snow','每一片雪，都记得\n它从哪一颗星出发。'],
 ['☾','Moonlight','愿今夜的月光，\n也落在你想念的人窗前。'],
 ['＋','Make a wish',''],
 ['❄','December','把这一年的辛苦留在雪地里。\n明天醒来，路又是新的。'],
 ['✴','Home','世界再大，也愿有一盏灯\n知道你回来的方向。'],
 ['♡','Your wish','']
]
try{memories[5][2]=localStorage.getItem('noel.star.1')||''}catch{}
for(const glyph of ['✶','✧','☽','❅','✴','✧'])memories.push([glyph,'Starlight',''])
const anchors=[[.24,-.53],[.39,.59],[.53,-.69],[.67,.72],[.82,-.60],[.88,.32],[.32,-1],[.27,1],[.7,-1],[.81,1],[.5,-1],[.47,1]]
let landscapeKey='',lastTouch=-2,touchX=0,touchY=0
function scatter(){
 const places=[],wide=W>=760
 for(const b of balls){
  b.depth=.1+.9*Math.random()
  b.phase=Math.random()*tau;b.rate=.32+Math.random()*.7;b.radius=.83+Math.random()*.36
  if(b.i===2||b.i===5)continue
  let best=-1
  for(let j=0;j<35;j++){
   let x=.055+.89*Math.random(),y=.155+.605*Math.random()
   if(!wide)x=b.side<0?.075+.18*Math.random():.745+.18*Math.random()
   const spacing=min(...places.map(p=>hypot((x-p.u)*W,(y-p.v)*H)),hypot((x-.5)*W,(y-.22)*H),hypot((x-.5)*W,(y-.56)*H))
   const val=min(spacing,wide?min(W,H)*.2:115)*(.46+.54*Math.random())*(abs(x-.5)<.14?.38:1)
   if(val>best){best=val;b.u=x;b.v=y}
  }
  places.push(b)
 }
 landscapeKey=W+'x'+H
}
const balls=anchors.map(([h,side],i)=>{
 const el=document.createElement('button');el.textContent=memories[i][0];el.setAttribute('aria-label',memories[i][1]);el.hidden=true;el.dataset.i=i
 $('#balls').append(el);el.onclick=ev=>{if(!ev.detail)openBall(balls[i])}
 return {i,h,side,el,scale:GlassFeel.spring(1),offset:0,speed:0}
})
const titles=['','初雪','星云','生长','心愿','极光','永恒']
const lines=[[],[],['Stardust.','拖动星云，或停留在这片星海'],['Branch by branch.','星光正沿枝头攀升'],['Make a wish.','轻触 ＋ 写下心愿，或打开一颗玻璃球'],['Look up.','树顶的星光，正在唤醒极光'],['Merry Christmas.','拖动旋转 · 点球读信 · 双击夜空召唤流星']]
function tell(msg){$('#notice').textContent=tr(msg);noticeUntil=t+2.7}
function go(n){
 const earlyExit=act===5&&n===6&&e<sweepDuration()-.1
 if(n<=2){universe.reset();star.x=0;star.tail.length=0;landscapeKey=''}
 if(n===6&&act<4){born=t-2;wave=t}
 if(n===5||n<=2){secretTime=-100;finalStage=0;taps=0}
 act=n;e=0;drag=null;grip=null;score.act(n===6?7:n);document.body.dataset.act=n
 if(earlyExit)score.cue('settle')
 localizeScene()
 $('#start').style.opacity=n===1?1:0;$('#start').inert=n!==1
 $('#skip').hidden=n===1||n>=6;$('#controls').hidden=false
 $('#stay').hidden=n!==2;holdCloud(false);ui.refresh()
 if(n<=2){noticeUntil=0;dawn=Infinity;secretTime=-100;taps=0;shots.length=0;wave=-100}
 if(n===2){cloudTilt=cloudYaw=0;soft.clear();angle=pitch=spin=pendingTurn=0}
 if(n===1){pendingTurn=angle=spin=pitch=0;wave=-100;dawn=Infinity;soft.clear();shots.length=bursts.length=trails.length=0;closeBall();blend=spring=0;noticeUntil=0;lastWrite=-20}
 if(n===4){born=t;wave=t}
 if(n===5){dawn=t;nextMeteor=t+.8;wave=t}
 if(n===6&&(dawn===Infinity||t-dawn<sweepDuration()-.1))dawn=t-sweepDuration()-1
}
function advanceClock(){
 if(act===2&&!pinned&&e>=18)go(3)
 else if(act===3&&e>=17)go(4)
 else if(act===4&&e>=3.1&&!selected&&!menu&&!taps)go(5)
 else if(act===5&&e>=sweepDuration())go(6)
}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('当前浏览器不支持全屏')}}
function start(){if(act===1){ui.hide();score.unlock();go(2)}}
function openBall(b){
 if(selected||act<4||menu||inShow())return
 selected=current=b;drag=null;spin=0
 document.body.classList.add('reading')
 $('#brand').inert=true
 score.cue('open')
 $('#memory').hidden=false;$('#memory').style.opacity=0;$('#memory').inert=false
 $('#balls').inert=true;ui.card(b.i)
}
function closeBall(){
 if(selected){score.cue('close');document.body.classList.remove('reading');$('#brand').inert=false;selected=null;$('#memory').inert=true;$('#balls').inert=false}
}
function wishComplete(){
 current=balls[5];lastWrite=t;closeBall();wave=t;score.cue('wish');meteor(1,'large');tell('你的心愿，已经挂上枝头')
}
function ornaments(dt,m){
 optics.material.set([settings.bend/100,.32*settings.scatter/115,.98*settings.shine/68,1])
 if(landscapeKey!==W+'x'+H)scatter()
 const rects=[],card=$('#memory'),visible=act>=4
 const add=(x,y,w,h,r,a=1,rear=0)=>rects.push({rear,x:(x-w/2)*D,y:(y-h/2)*D,w:w*D,h:h*D,r:r*D,alpha:a})
 const open=m>.002&&current
 if(!selected&&!open&&current){card.hidden=true;ui.card(-1);current.el.focus({preventScroll:true});current=null}
 
 if(!card.hidden){
   card.style.opacity=smooth((m-.44)/.50)
   if(current){
    const f=1-m
    card.style.translate=((current.x-X)||0)*f+'px '+(((current.y-H/2)||0)*f-40*sin(m*Math.PI))+'px'
    card.style.scale=String(m+.10*(1-m))
    card.style.borderRadius=(34+32*(1-m))+'px'
   }
   card.style.pointerEvents=m>.72&&selected?'auto':'none'}
 if(act===6){
   const delay=settings.recallDelay
   const h=!universe.broken&&!universe.recovering&&e<10?tr(lines[6][1]):hintText(delay)|| (universe.recovering?'星光正在归位，拖动可再次牵引':universe.broken?'双击或静候'+delay+'秒，星光将重新生长':'快速拖动散开星光 · 双击让它们归位')
   if($('#caption').dataset.hint!==h||!$('#caption').textContent.includes(h)){$('#caption').dataset.hint=h;$('#caption').innerHTML='<em>Merry Christmas.</em>'+h}
 }
 $('#caption').style.opacity=selected||menu||inShow()||t<noticeUntil?0:act===6?1-.28*smooth((e-10)/2):1
 const ending=inShow()&&finalStage===5
 $('#notice').classList.toggle('isEnding',ending)
 $('#notice').style.transition=ending?'none':''
 $('#notice').style.opacity=ending?smooth((t-secretTime-14)/1.5)*smooth((noticeUntil-t)/3):t<noticeUntil?1:0
 let r=min(48,min(W,H)*.065)*dropSize(reduced.matches?1:$('#drop').matches(':active')?1-.0012*settings.glassPress:aim===$('#drop')?1+.0017*settings.glassStretch:1,dt,settings.bounce)
 if(act===1||act===2&&e<.72){
 let a=act===1?1:1-smooth(e/.72);r*=a*(1+.05*motion*sin(t*2));add(W/2,H/2,r*2,r*2,r,a)
 for(let i=0;i<100;i++){let u=tau*i/100+t*.1;dot(W/2+cos(u)*r*1.48,H/2+sin(u)*r*1.48,i%10?1.5:3,a*.54,.83)}
 }
 let closest=null,near=1e3,lettersLeft=min(settings.orbs,W>=760?10:4)
 for(const b of balls){
 const {i,side,h,el}=b
 const free=i!==2&&i!==5
 if(!visible||(free&&lettersLeft--<=0&&b!==current)||(i===5&&!memories[5][2])){el.hidden=true;continue}
 let appear=smooth((t-born-i*.105)/.55),a=angle+look*.12*motion
 let turn=side*.88+.38*sin(a+i*1.42),rad=.047+.565*h,z=cos(turn)*rad
 let zoom=4.7/(4.7-z),x=sin(turn)*rad*zoom*settings.treeWidth/100,y=(.70-1.4*h-(pitch+.065)*z)*zoom
 let [k,u,v]=soft.weights(x,y)
 let ax=X+S*(x+soft.at(soft.dx,k,u,v)),ay=Y-S*(y+soft.at(soft.dy,k,u,v))
 let depth=free?clamp(1-(1-b.depth)*settings.orbDepth/100,.09,1):1
 b.time=(b.time||0)+dt*b.rate*settings.orbSpeed/100*motion
 const drift=b.time+b.phase,move=settings.orbMove/100,spread=settings.orbSpread/100
 if(free){
  ax=(.5+(b.u-.5)*spread)*W+move*(cos(drift)*min(42,W*.048)+sin(drift*1.61+b.phase)*17+look*depth*32)
  ay=(.46+(b.v-.46)*spread)*H+move*(sin(drift*1.2)*min(30,H*.047)+cos(drift*.75)*15+pitch*depth*32)
  if(taps===2){let lean=.17*sin(Math.PI*clamp((t-lastTap)/6,0,1));ax=mix(ax,star.x,lean);ay=mix(ay,star.y,lean)}
 }else{
   let offset=universe.offset(h);ax+=offset[0];ay+=offset[1]
 }
 let s=shift(ax,ay,24+18*depth)
 ax+=(ax-waveField.x)*s;ay+=(ay-waveField.y)*s
 const held=drag?.orb===b,over=(aim===el||document.activeElement===el&&el.matches(":focus-visible"))&&!selected
 for(let left=min(dt,.08);left>0;left-=1/120){
 let d=min(left,1/120),goal=held?clamp((mx-drag.x)*.017,-1.2,1.2):over?clamp((mx-ax)*.009,-.16,.16):0
 b.speed+=((goal-b.offset)*(held?185:57)-b.speed*(held?17:4))*d;b.offset+=b.speed*d}
 const pend=b.offset+.12*sin(drift*2.3)*motion*move,L=clamp(S*.112,25,54)
 b.x=ax+L*sin(pend);b.y=ay+L*(cos(pend)-1)
 if(free){b.tx=mix(b.tx||0,held?clamp(mx-b.x,-W*.48,W*.48):0,1-exp(-dt*(held?24:5)));b.ty=mix(b.ty||0,held?clamp(my-b.y,-H*.42,H*.42):0,1-exp(-dt*(held?24:5)));b.x+=b.tx;b.y+=b.ty}
 if(free&&b!==current&&!held){
  for(const other of balls)if(other!==b&&!other.el.hidden&&other.r>1&&(other.i<i||other.i===2||other.i===5)){
    let dx=b.x-other.x,dy=b.y-other.y,d=max(.1,hypot(dx,dy)),limit=other.r+clamp(S*.062,17,36)+10
    if(d<limit&&!drag?.orb){b.x+=dx/d*(limit-d);b.y+=dy/d*(limit-d)}
  }
  const pad=clamp(S*.078*settings.orbSize/100,30,68)
  const d=hypot(b.x-star.x,b.y-star.y),away=max(0,pad+60-d)/max(1,d)
  b.x=clamp(b.x+(b.x-star.x)*away,pad,W-pad)
  b.y=clamp(b.y+(b.y-star.y)*away,95+pad*.65,max(120,H-135-pad))
 }
 let radius=b.r=clamp(S*.061,17,35)*zoom*(free?(.63+.51*depth)*b.radius*settings.orbSize/100:1.07)*(i===2?1.14:1)*b.scale(reduced.matches?1:held?1-.0008*settings.glassPress:over?1+.0028*settings.glassStretch:1,dt,settings.bounce,318)*appear
 let f=current===b?m:0
 const wobble=free?settings.orbWobble*.01*motion:0
 const squash=1+clamp(s*3,-.15,.15)+wobble*(.055*sin(3.4*drift)+.024*cos(drift*5.3))
 const wobbleAngle=wobble*(10*sin(drift*2.33)+4*cos(drift*3.7))
 const behind=!held&&free&&depth<.5&&abs(b.x-X)<max(0,(b.y-Y+S*.68)*.36)&&b.y<Y+S*.65
 let alpha=appear*(free?settings.orbOpacity/100:1)*(current===b?1:(1-m)*(.48+.52*depth)*(behind?.65:1))*(inShow()?.12:1)
 if(i===5&&t-lastWrite<1.3)radius*=1+.35*sin((t-lastWrite)*4.8)
 if(!free)for(let j=0;j<24;j++)dot(mix(ax,b.x,j/24),mix(ay-L,b.y,j/24),1.65,alpha*.62,.61)
 dot(b.x,b.y,radius*3,.27*alpha,i%2?-1:.32)
 if(f>0){
 let cx=W/2,cy=card.offsetTop+card.offsetHeight/2
 add(mix(b.x,cx,f),mix(b.y,cy,f)-sin(Math.PI*f)*40,mix(radius*2,card.offsetWidth,f),mix(radius*2,card.offsetHeight,f),mix(radius,34,f),1)
 }else add(b.x,b.y,radius*2*squash,radius*2/squash,radius,alpha,free?smooth((.7-depth)/.38):0)
 el.hidden=alpha<.06||m>.24;el.style.cssText='left:'+b.x+'px;top:'+b.y+'px;width:'+2*radius+'px;height:'+2*radius+'px;font-size:'+radius*.93+'px;opacity:'+alpha*(1-f)
 el.style.transform='translate(-50%,-50%) rotate('+wobbleAngle+'deg) scale('+squash+','+(1/squash)+')'
 el.style.pointerEvents=inShow()?'none':'auto';el.style.zIndex=String(Math.round(depth*2));el.classList.toggle('beacon',i===2&&!memories[5][2])
 let gap=hypot(mx-b.x,my-b.y)-radius;if(gap<near){near=gap;closest=b}
 }
 let active=settings.flow&&!selected&&!menu&&mx>=0&&(aim===canvas||aim?.parentNode===$('#balls'))
 let size=fluidScale(active?(drag?22:14):0,dt,92,330)
 if(drag?.orb&&drag.moved)size=0
 let speed=hypot(flowX,flowY),stretch=reduced.matches?0:min(.63,speed*.0015*settings.glassStretch)*motion
 let tug=closest?.x!=null ? .0032*settings.glassPull*smooth(1-max(0,near)/50):0
 let tx=mix(mx,closest?.x??mx,tug),ty=mix(my,closest?.y??my,tug)
 if(pointerX<0||!active){pointerX=tx;pointerY=ty}
 pointerX=mix(pointerX,tx,1-exp(-dt*36));pointerY=mix(pointerY,ty,1-exp(-dt*36))
 if(size>.5&&mx>=0)add(pointerX,pointerY,size*2,size*2,size,min(1,size/12));else stretch=0
 optics.lx=pointerX*D;optics.ly=pointerY*D;optics.radius=size*D;optics.alpha=active?.45:0
 optics.vector.set([flowX/max(.001,speed),-flowY/max(.001,speed),stretch,m])
 return rects
}
$('#drop').onclick=start;$('#skip').onclick=()=>go(min(6,act+1))
function track(ev){if(selected)return;mx=ev.clientX;my=ev.clientY;aim=ev.target}
addEventListener('pointermove',ev=>{
 track(ev)
 if(drag&&drag.id===ev.pointerId){
 const dx=mx-drag.last,dy=my-drag.lastY,delta=(ev.timeStamp-drag.stamp)/1000
 drag.last=mx;drag.lastY=my;drag.stamp=ev.timeStamp
 if(act===2){
   if(drag.body){
    if(grip){
     const seconds=max(.008,delta),blend=1-exp(-seconds*23)
     grip.dx=(mx-drag.x)/S;grip.dy=(drag.y-my)/S
     grip.vx=mix(grip.vx,clamp(dx/S/seconds,-5,5),blend)
     grip.vy=mix(grip.vy,clamp(-dy/S/seconds,-5,5),blend)
     grip.at=t
    }
   }else{
    cloudYaw+=dx*.009;cloudTilt=clamp(cloudTilt+dy*.003,-.7,.7)
    spin=clamp(dx/max(.01,delta)*.006,-3,3)
   }
 }
 if(!drag.orb&&act>=4&&!inShow())universe.move(dx,dy,delta,mx,my)
 if(!drag.orb){drag.path.push([mx,my]);if(drag.path.length>160)drag.path.shift()}
 if(act!==2&&!drag.orb&&!universe.broken){pendingTurn+=dx*.006;spin=clamp(dx*.032,-1.6,1.6)*settings.inertia/100}
 if(hypot(mx-drag.x,my-drag.y)>6)drag.moved=true
 }
 if(!selected&&settings.flow&&aim===canvas&&trails.length<75)trails.push([t,mx,my])
})
addEventListener('pointerdown',ev=>{
 track(ev);universe.activity();if(ev.button!==0||drag)return
 if((ev.target===canvas||ev.target.parentNode===$('#balls'))&&menu&&!(act===2&&$('.studio'))){ui.hide();return}
 if((ev.target===canvas||ev.target===$('#veil'))&&selected){closeBall();return}
 if(ev.target!==canvas&&ev.target.parentNode!==$('#balls'))return
 if(act===1||inShow())return
 const orb=balls[ev.target.dataset.i]
 drag={x:mx,y:my,last:mx,lastY:my,stamp:ev.timeStamp,path:[[mx,my]],start:t,id:ev.pointerId,orb,body:!orb&&(act===2?cloudHit(mx-X,Y-my):hypot(mx-X,my-Y)<S*.72)}
 if(act===2&&drag.body){
  spin=0
  grip={id:++gripId,x:(mx-X)/S,y:(Y-my)/S,dx:0,dy:0,vx:0,vy:0,at:t}
 }
 soft.engage((mx-X)/S,(Y-my)/S);ev.target.setPointerCapture(ev.pointerId)
})
addEventListener('pointerup',ev=>{
 if(drag?.id===ev.pointerId){
 universe.activity()
 if(drag.moved&&!drag.orb&&drag.path.length>14){
   const xs=drag.path.map(p=>p[0]),ys=drag.path.map(p=>p[1]),w=max(...xs)-min(...xs),h=max(...ys)-min(...ys)
   let area=0
   for(let j=1;j<xs.length;j++)area+=(xs[j]-xs[j-1])*((ys[j]+ys[j-1])/2-my)
   if(w>60&&h>60&&abs(area)>w*h*.55&&hypot(mx-xs[0],my-ys[0])<.32*min(w,h)){
     ringAt=t;ringX=(max(...xs)+min(...xs))/2;ringY=(max(...ys)+min(...ys))/2;ringR=(w+h)/4;score.cue('star')
   }
 }
 if(!drag.moved&&ev.pointerType==='touch'&&!drag.orb){if(t-lastTouch<.36&&hypot(mx-touchX,my-touchY)<42){doubleSky(my);lastTouch=-2}else{lastTouch=t;touchX=mx;touchY=my}}
 if(!drag.moved){if(drag.orb)openBall(drag.orb)
 else {bursts.push([t,mx,my]);wave=t;score.cue('star')}}
 drag=null}
 if(ev.pointerType==='touch')mx=my=-500
})
addEventListener('pointercancel',()=>{drag=null;mx=my=-500})
document.documentElement.onpointerleave=()=>{if(!drag)mx=my=-500}
canvas.ondblclick=ev=>{if(!ev.sourceCapabilities?.firesTouchEvents)doubleSky(ev.clientY)}
function doubleSky(y){
 if(act<4||inShow()||selected)return
 if(universe.broken){universe.recall();return}
 if(y<H*.38&&t>dawn){extraSky=t;score.cue('star')}
 else meteor(3)
}
addEventListener('keydown',ev=>{
 if(document.getElementById('boot'))return
 if(ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey)return
 if(ev.key==='Escape'){if(document.querySelector('[role=listbox],[role=menu]'))return;closeBall();ui.hide();return}
 if(ev.key==='Tab'&&selected){
 const items=[...$('#memory').querySelectorAll('button,textarea,[tabindex="0"]')]
 if(items.length&&(!$('#memory').contains(document.activeElement)||document.activeElement===(ev.shiftKey?items[0]:items.at(-1)))){
  ev.preventDefault();(ev.shiftKey?items.at(-1):items[0]).focus()
 }
 return
 }
 if(!selected&&!menu&&act===6&&ev.key.toLowerCase()==='f'){fullscreen();return}
 if(selected||menu||ev.target.closest('input,textarea,[role=slider]'))return; if(ev.key==='Enter'&&ev.target.closest('button'))return
 if(ev.key==='Enter')start()
 if(!ev.target.closest('button,[role=radiogroup]')&&ev.key==='ArrowRight'&&act>1&&act<6)go(act+1)
 if(ev.key.toLowerCase()==='m')ui.sound()
})

