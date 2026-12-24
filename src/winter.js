let saveWave=null,cloudTilt=0,cloudYaw=0,grip=null,gripId=0
const cloudGrid=new Uint16Array(64*64)
function cloudHit(x,y){
 const col=Math.floor(x/S*16+32),row=Math.floor(y/S*16+32)
 if(col<1||col>62||row<1||row>62)return false
 let count=0
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)count+=cloudGrid[col+i+(row+j)*64]
 return count>5
}
// Fine deposits on the near glass. Bake the individual grains once, not on every frame.
const pane=$('#frostPane'),ice=pane.getContext('2d'),patches=[]
let snowClock=0,brush=null,snowAmount=.46,stampKey=''
function frostStamp(length,thickness){
 const rand=Math.random,stamp=document.createElement('canvas')
 stamp.width=2*(length+32);stamp.height=112
 const c=stamp.getContext('2d'),bend=rand()*17-8,skew=rand()-.5
 c.scale(2,2);c.translate(16,28)
 const clumps=3+Math.floor(rand()*7)
 for(let k=0;k<clumps;k++){
  const a=(k+rand())/clumps,spread=length*(.022+.105*rand()),mass=.35+.65*rand()
  const offset=(rand()-.5)*thickness*1.5
  for(let j=0;j<spread*thickness*3;j++){
   const u=a+(rand()-rand())*spread/length
   if(u<0||u>1)continue
   const x=u*length,depth=mass*(.3+.7*sin(Math.PI*u))*(1+skew*(u-.5))
   const y=bend*sin(u*4)+offset+(rand()-rand())*thickness*depth*(j%11?1:2.6)
   const r=.16+rand()**3*1.45*depth
   c.fillStyle=j%5?'#b7d9f3':'#f7fcff';c.globalAlpha=.15+rand()*.57
   c.beginPath();c.ellipse(x,y,r*1.25,r,rand()*3,0,tau);c.fill()
   if(r>.69){
    c.fillStyle='#405978';c.fillRect(x-r*.6,y+r*.42,r*1.45,.55)
    c.fillStyle='#ffffff';c.fillRect(x-r*.5,y-r*.75,r,.65)
   }
  }
 }
 return stamp
}
function arrangeFrost(){
 patches.length=0
 const rand=Math.random,count=clamp(Math.round(W*H/82000),12,32)
 for(let i=0;i<150&&patches.length<count;i++){
  const side=rand()<.5?1:-1,x=side*(.48-.31*rand()**1.5)+.5,y=.112+.85*rand()
  const len=(22+rand()**1.6*min(177,W*.13))*(.65+y*.45)
  if(patches.some(p=>hypot((x-p.x)*W/(len+p.len+50)*1.7,(y-p.y)*H/68)<1))continue
  if(y*H>H-165&&abs(x-.5)*W<settings.barWidth/2+len/2+40)continue
  const angle=(rand()-.5)*1.2+(rand()<.18?side*.82:0)
  const thick=(1.4+rand()**2*6.6)
  patches.push({x,y,len,angle,thick,stamp:frostStamp(len,thick),opacity:.46+.52*rand(),phase:rand()*tau,
   cover:snowAmount,rate:.5+rand(),mask:new Float32Array(30).fill(1)})
 }
}
function fillSnow(amount){
 snowAmount=amount;snowClock=1
 for(const p of patches){p.cover=amount;p.mask.fill(1)}
}
document.addEventListener('pointermove',ev=>{
 const x=ev.clientX,y=ev.clientY
 if(brush&&settings.windowSnow&&settings.brush&&ev.target===canvas&&!drag&&!selected&&!menu){
  const dx=x-brush.x,dy=y-brush.y,d2=dx*dx+dy*dy
  if(d2>0)for(const p of patches){
   const c=cos(p.angle),s=sin(p.angle)
   for(let i=0;i<p.mask.length;i++){
    const u=((i+.5)/p.mask.length-.5)*(p.len+32)
    const rx=p.x*W+c*u-brush.x,ry=p.y*H+s*u-brush.y
    const a=clamp((rx*dx+ry*dy)/d2,0,1)
    const amount=smooth(1-hypot(rx-a*dx,ry-a*dy)/28)
    p.mask[i]*=max(0,1-amount*settings.brush*.015)
   }
  }
 }
 brush=ev.target===canvas?{x,y}:null
})
document.addEventListener('pointerleave',()=>brush=null)
function winterGlass(dt){
 pane.hidden=!settings.windowSnow||!settings.bank
 if(pane.hidden)return
 snowClock+=dt
 if(snowClock<.1)return
 const step=min(.25,snowClock);snowClock=0
 const ratio=min(touchScreen?1:1.5,devicePixelRatio),key=[W,H,settings.barWidth].join('/')
 if(key!==stampKey){
  stampKey=key;pane.width=Math.round(W*ratio);pane.height=Math.round(H*ratio)
  ice.setTransform(ratio,0,0,ratio,0,0);arrangeFrost()
 }
 ice.clearRect(0,0,W,H)
 const rate=step*settings.snow/150*settings.deposit*.00025
 snowAmount=min(1,snowAmount+rate)
 for(const p of patches){
  p.cover=min(1,p.cover+rate*p.rate)
  const light=.82+.001*settings.bounceLight*sin(t*.56+p.phase)+.0016*settings.glints*max(0,cos(t*1.6+p.phase))**8
  const alpha=min(1,p.cover*p.opacity*settings.bank*.01*light)
  if(alpha<.003)continue
  ice.save();ice.translate(p.x*W,p.y*H);ice.rotate(p.angle)
  const sy=clamp(settings.fluff*.01,.3,1.6)
  ice.scale(1,sy)
  const n=p.mask.length,w=p.stamp.width/2
  for(let i=0;i<n;i++){
   p.mask[i]=min(1,p.mask[i]+rate*p.rate*1.5)
   ice.globalAlpha=alpha*p.mask[i]
   const a=Math.round(i*w/n),b=Math.round((i+1)*w/n)
   ice.drawImage(p.stamp,a*2,0,(b-a)*2,112,a-w/2,-28,b-a+.25,56)
   if(settings.rime&&i%3===0){
    ice.globalAlpha*=settings.rime*.0025
    ice.drawImage(p.stamp,a*2,0,(b-a)*2,112,a-w/2,-32+sin(i+p.phase)*5,b-a,56)
   }
  }
  ice.restore()
 }
}

