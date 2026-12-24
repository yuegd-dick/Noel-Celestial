// Shared pointer filter and spring-driven glass highlights.
const optics={x:-500,y:-500,lx:0,ly:0,radius:0,alpha:0,time:0,aurora:0}
let nextMeteor=0,pendingTurn=0,flowX=0,flowY=0,prevX=-500,prevY=-500,look=0
function fluid(dt){
 const k=1-exp(-dt*13)
 if(mx>=0&&prevX>=0){
 const rate=1/max(.008,dt)/S
 flowX=mix(flowX,clamp((mx-prevX)*rate,-4,4),k)
 flowY=mix(flowY,clamp((prevY-my)*rate,-4,4),k)
 }else flowX=flowY=0
 prevX=mx;prevY=my
 look=mix(look,mx<0?0:mx/W-.5,k*.52)
 let step=pendingTurn*(1-exp(-dt*21))
 pendingTurn-=step;angle+=step
 optics.x=mix(optics.x,mx*D,k);optics.y=mix(optics.y,my*D,k)
}