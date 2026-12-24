const randomSkySide=Math.random()<.5?-1:1
let due=[],lastDawn=Infinity
function meteor(n,kind='normal'){
 if(!settings.stars||!n)return
 const storm=kind==='storm',big=kind==='large',tiny=kind==='micro'
 const direction=settings.meteorDirection,side=direction==='down'?0:direction==='left'?-1:direction==='right'?1:randomSkySide
 const slope=rnd()
 for(let i=0;i<n&&shots.length<150;i++){
  const v=rnd(),intensity=tiny?.46:big?1.45:storm?.6+rnd():.86
  const dx=side*(.26+v*.42),dy=side?Math.abs(dx)*Math.tan(.61+(rnd()-.5)*.28):.49+.35*v
  // Aim inside the viewport: both ends of a long arc may extend beyond it.
  const x=.06+rnd()*.88-dx*.42,y=rnd()*(storm?.63:.4)-.10
  shots.push({born:t+i*(storm?.026:.13),age:0,x,y,dx,dy,life:(tiny?.84:big?2.5:1.28)*(1+.46*rnd()),intensity,split:rnd(),big})
 }
 if(!tiny&&!storm)score.cue('meteor')
}
function streaks(dt){
 if(dawn!==lastDawn){lastDawn=dawn;due=[.4,1.1,7,18]}
 if(settings.stars&&t>dawn&&!inShow()&&!selected&&settings.meteorRate>0){
  for(let j=0;j<4;j++){
   due[j]-=dt*settings.meteorRate/100
   if(due[j]>0)continue
   const count=(j===3?7:1)*settings.meteorDensity/100
   meteor(Math.floor(count+rnd()),['micro','normal','large','group'][j])
   due[j]=[.55,1.65,6,15][j]+rnd()*[1.1,1.7,5,12][j]
  }
 }
 // ponytail: share a point budget in a storm; use line geometry for longer trails at 4K.
 const limit=Math.floor((Q?20000:9000)/max(1,shots.length))
 for(let i=shots.length-1;i>=0;i--){
  const s=shots[i]
  if(!settings.stars){shots.splice(i,1);continue}
  if(t<s.born)continue
  const a=s.age+=min(dt,t-s.born)*settings.meteorSpeed/(100*s.life)
  if(a>1){shots.splice(i,1);continue}
  const w=s.intensity,fade=smooth(a/.14)*(1-smooth((a-.52)/.48))*settings.meteorLight/100
  if(fade<.001)continue
  const size=settings.meteorSize/100,color=settings.meteorColor
  const x=W*(s.x+s.dx*a),y=H*(s.y+s.dy*a),dx=W*s.dx,dy=H*s.dy
  const tail=.57*w*settings.meteorLength/100,distance=hypot(dx,dy)*tail
  const steps=min(limit,500,Math.ceil(distance/(1.45*size)))
  const width=max((2.5+3*w)*size,min(13,2.2*distance/steps))
  const split=s.split<settings.meteorSplit/100&&a>.36
  for(let j=0;j<steps;j++){
   const k=j/steps
   if(a<k*tail)break
   let px=x-k*tail*dx,py=y-k*tail*dy
   if(waveField.pull||waveField.release){
    const sh=shift(px,py,12*w)
    px+=(px-waveField.x)*sh;py+=(py-waveField.y)*sh
   }
   const energy=fade*w*(1-k)**2
   dot(px,py,width*(1-.5*k),energy*1.16,color)
   if(j%5===0)dot(px,py,width*3,.14*energy,color)
   if(split&&j%9===0){
    const scatter=k*(s.big?54:27)*smooth((a-.36)/.23)
    dot(px+sin(j*7)*scatter,py+cos(j)*scatter,4*size,energy*.95,color)
   }
  }
  const sh=shift(x,y,12*w)
  flare(x+(x-waveField.x)*sh,y+(y-waveField.y)*sh,58*w*size,1.13*fade*w,color)
 }
}
const flakes=[]
function snowfall(now,dt){
 const amount=clamp(W*H/950000,.45,1.65)*settings.snow*(Q?8.3:5.6)
 const limit=Math.floor((Q?9500:4000)/max(1,amount*settings.snowStreak/100))
 for(let i=0;i<amount;i++){
  const [u,v,z,p,k]=dust[i+600],b=z*z
  const f=flakes[i]??={x:u,y:v,age:Math.random(),shape:Math.random(),length:Math.random()}
  // Renewal, particle count and the actual distance travelled use separate controls.
  f.age+=dt*settings.snowRate/100/(4+7*u)
  if(f.age>=1){
   f.age%=1;f.x=Math.random();f.y=Math.random();f.shape=Math.random();f.length=Math.random()
  }
  const drift=settings.sway/100,wind=settings.wind*(.45+b),speed=(22+b*98+9*k)*settings.snowSpeed/100
  const gust=sin(now*.68+f.y*3)*smooth((cos(now*.32-f.x*5)-.36)*1.6)
  const dx=wind+drift*(gust*(18+32*b)+19*cos(.47*now+v*6)+12*sin(now*(.7+abs(p))+k))
  f.x=(f.x+dt*dx/(W+90)+1)%1
  f.y=(f.y+dt*speed/(H+100))%1
  let x=f.x*(W+90)-45,y=f.y*(H+100)-40
  const sh=shift(x,y,6+51*b)
  x+=(x-waveField.x)*sh;y+=(y-waveField.y)*sh
  let near=smooth((b-.84)/.16)*settings.snowBlur/100,size=(1.65+4.9*b+near*(8+1.5*k))*settings.snowSize/100
  let energy=(.34+.54*b)*(.66+.34*abs(cos(now*1.3+k)))/(1+2.5*near)*(act===2?.39:1)*settings.snowLight/100
  energy*=smooth(f.age/.1)*smooth((1-f.age)/.12)
  const warm=act>=4?1-smooth(hypot(x-X,y-Y)/S*1.58):0
  if(f.shape<settings.snowStreak/100&&settings.snowLength>0&&(dx||speed)){
   const length=(5+53*f.length**3)*(.55+b)*settings.snowLength/100
   const n=min(limit,42,Math.ceil(length/max(1,size*.24)))
   const gap=min(length/n,3),step=gap/hypot(dx,speed),width=max(2.2,size*.68,2*gap)
   for(let j=0;j<n;j++)dot(x-j*dx*step,y-j*speed*step,width,energy*(1-j/n)*.52,warm,4+near)
  }else if(i%29===0&&z>.47&&z<.94&&Q>0){
   for(let j=0;j<6;j++)for(let m=1;m<7;m++){
    const angle=j*tau/6+now*.48+k,r=m*(.52+.53*z)*settings.snowSize/100
    dot(x+r*cos(angle),y+r*sin(angle)*cos(now*.65+k),2.2,energy*.68,-1)
    if(m===4)for(const side of [-1,1])dot(x+r*cos(angle)+2*cos(angle+side*.87),y+r*sin(angle)*cos(now*.65+k)+2*sin(angle+side*.87),2,energy*.6,-1)
   }
  }else dot(x,y,size,energy,warm,4+near)
 }
}
