const {sin,cos,abs,hypot,exp,min,max,pow}=Math
const dust=Array.from({length:4300},()=>[rnd(),rnd(),rnd(),nrm(),rnd()*tau])
const shots=[],trails=[],bursts=[]
function flare(x,y,r,l,c){
 dot(x,y,r*2,.106*l,c??.18,1);dot(x,y,r,l*1.68,c??.86,3)
 dot(x,y,r*.14,l*.8,c??.53);dot(x,y,9,l*1.45,c??1)
}
let skyTime=0
function sky(){
 let intro=act===1?1:act===2?1-smooth(e/2):0
 let now=t*motion,aurora=nocturneLight.sky*settings.aurora/62*smooth((t-dawn-1.2)/3.5)*(1+.47*exp(-(((t-extraSky-2)/2)**2)))
 const dt=t-skyTime,light=settings.skyLight/100,curtains=!gl&&aurora>0&&auroraColors()
 skyTime=t
 snowfall(now,dt*motion)
 optics.aurora=aurora;optics.time=now
 streaks(dt);specialSky()
 const limit=min(dust.length,max(curtains?280:0,(intro>0?43:6)*settings.skyDensity))
 for(let i=0;i<limit;i++){
  let [u,v,z,a,b]=dust[i],tw=.68+.32*sin(now*(.3+z)+b)
  if(i<6*settings.skyDensity){
   let x=u*W+10*sin(now*.24+b),y=v*H+10*cos(now*.36+b)
   const sh=shift(x,y,5);x+=(x-waveField.x)*sh;y+=(y-waveField.y)*sh;let d=hypot(x-mx,y-my),k=(.22-gravity*.97)*smooth(1-d/125)
   x+=(x-mx)*k;y+=(y-my)*k
   dot(x,y,1.25+4*z**6,light*tw*(.11+.59*z**3)*(i<2.3*settings.skyDensity?1:1-intro),u)
   if(i%39===0)dot(x,y,32,light*tw*.56,.85,2)
  }
  if(intro>0&&i<43*settings.skyDensity){
   let j=i%4,p=u-.5,side=abs(p)*2
   let y=.5-p*.43+sin(p*8+now*.09+j*.37)*(.026+.096*side)+a*(.014+.14*side)*(.12+z*z*2)
   let x=u*W+cos(now*.12+b)*6
   let f=hypot(mx-x,my-y*H)
   dot(x,y*H+sin(now*.44+b)*4+max(0,65-f)*.15*sin(b),1.1+3.4*v**7,light*intro*tw*(.12+.48*v**3)*(.58+.54*side),z)
   if(i<20)dot(x,y*H,W*.23,.016*intro*light,.22,1)
  }
  if(curtains&&i<280){
   const x=i/280,at=x-auroraClock*settings.auroraDrift*.0006
   const y=.0028*settings.auroraHeight-.12*u+settings.auroraWave/100*(.08*sin(7*at+auroraClock*.18)+.05*cos(13*at-auroraClock*.26))
   dot(W*x,H*y,W*.14,.028*aurora*(1-u),curtains[+(u>.5)],1)
  }
 }
 if(act<3){
 let v=act===1?.38+.08*sin(t*1.65):1-smooth(e/1.6),r=act===1?v:1-.82*sin(Math.PI*smooth(e/.42))
 flare(W/2,H/2,min(W,H)*.18*r,v)
 if(act===2){
 let k=smooth((e-.19)/2.1)
 for(let i=0;i<1250;i++){let a=i*tau/1250,d=(k**.56)*hypot(W,H)*.58*(1+.015*sin(i))
 dot(W/2+d*cos(a),H/2+d*sin(a),2.1,(1-k)**3*.52*min(1,k*100),.68)}
 }}
 for(let list of [trails,bursts])for(let i=list.length-1;i>=0;i--){
 let [start,x,y]=list[i],a=t-start
 if(a>1){list.splice(i,1);continue}
 let n=list===bursts?110:5
 for(let j=0;j<n;j++){
 let r=(n===5?13:120)*motion*dust[j][0]*(1-exp(-a*4)),b=j*2.4
 dot(x+r*cos(b),y+r*sin(b)+a*a*22,2+dust[j][1]*5,(1-a)**2*.84,.64)
 }}
}

