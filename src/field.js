const tau=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,u)=>a+(b-a)*u;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const norm=(x,y,r)=>{let d=Math.hypot(x,y);return d>r?[x*r/d,y*r/d]:[x,y]};
let seed=18091471;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
const nrm=()=>rnd()+rnd()+rnd()+rnd()-2;
const field=(nx=19,ny=24)=>{
 const N=nx*ny, zero=()=>new Float32Array(N);
 const x=zero(),y=zero(),dx=zero(),dy=zero(),vx=zero(),vy=zero(),ax=zero(),ay=zero(),gw=zero(),links=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const k=j*nx+i; x[k]=mix(-.97,.97,i/(nx-1));y[k]=mix(-.99,.99,j/(ny-1));
  for(const [di,dj,K] of [[1,0,110],[0,1,98],[1,1,32],[-1,1,32]]){
   if(i+di>=0&&i+di<nx&&j+dj<ny)links.push([k,(j+dj)*nx+i+di,K]);
  }
 }
 function engage(gx,gy){
   for(let i=0;i<N;i++){const u=x[i]-gx,v=y[i]-gy;gw[i]=.07+.93*Math.exp(-(u*u+v*v)/.075)}
 }
 let settle=0
 function kick(mx,my){
   settle=3
   for(let i=0;i<N;i++){vx[i]+=mx*gw[i]*.15;vy[i]+=my*gw[i]*.15}
 }
 function clear(){
   settle=0
   dx.fill(0);dy.fill(0);vx.fill(0);vy.fill(0);gw.fill(0);
 }
 function step(h,held,lx,ly,hover,px,py,sx,sy){
  if(held||hover)settle=3
  else if(!settle)return
  else if((settle-=h)<=0)return clear()
  for(let k=0;k<N;k++){
   let fx=-37*dx[k],fy=-39*dy[k];
   if(held){
    const s=150*gw[k]*gw[k];
    fx+=s*(lx-dx[k]);fy+=s*(ly-dy[k]);
   }else if(hover){
    const ox=x[k]+dx[k]-px,oy=y[k]+dy[k]-py;
    const d=ox*ox+oy*oy;
    if(d<.17){
     const a=(1-d/.17)**2, curl=(ox*sy-oy*sx)*19
     fx+=a*(ox*13+sx*2.7-oy*curl)
     fy+=a*(oy*13+sy*2.7+ox*curl)
    }
   }
   ax[k]=fx;ay[k]=fy;
  }
  for(const [a,b,k] of links){
   const xt=(dx[b]-dx[a])*k+.64*(vx[b]-vx[a]),yt=(dy[b]-dy[a])*k+.64*(vy[b]-vy[a]);
   ax[a]+=xt;ax[b]-=xt;ay[a]+=yt;ay[b]-=yt;
  }
  const damp=Math.exp(-5.9*h);
  for(let i=0;i<N;i++){
   vx[i]=(vx[i]+ax[i]*h)*damp;vy[i]=(vy[i]+ay[i]*h)*damp;
   dx[i]+=vx[i]*h;dy[i]+=vy[i]*h;
  }
 }
 function weights(x,y){
  const a=clamp((x+.97)/1.94*(nx-1),0,nx-1.001),b=clamp((y+.99)/1.98*(ny-1),0,ny-1.001);
  let i=Math.floor(a),j=Math.floor(b);return [j*nx+i,a-i,b-j];
 }
 function at(array,k,u,v){return mix(mix(array[k],array[k+1],u),mix(array[k+nx],array[k+nx+1],u),v)}
 return {get active(){return settle>0},dx,dy,engage,kick,clear,step,weights,at};
};
const soft=field();
const knots=[[-.61,.07,.24,.15],[-.40,.37,.26,.18],[-.23,.09,.19,.25],[.09,.19,.24,.16],[.29,-.22,.23,.19],[.52,.08,.20,.13],[.65,-.27,.20,.13],[.10,-.40,.25,.11],[-.54,-.32,.23,.14]];
function cloud(i){
 const k=knots[(rnd()*knots.length)|0], f=rnd(), sign=rnd()<.5?-1:1;
 if(f<.74){
  const u=nrm(),v=nrm();
  return [k[0]+u*k[2]+v*.05,k[1]+v*k[3]-.12*u,.5*nrm()];
 }
 if(f<.94){
  const r=.20+.83*Math.pow(rnd(),.69),q=r*3.75+(sign<0?Math.PI:0)+nrm()*.63;
  return [Math.cos(q)*r*.94+nrm()*.08,Math.sin(q)*r*.63-.13*Math.cos(q)+nrm()*.11,.6*nrm()];
 }
 return [rnd()*2-1,rnd()*1.64-.82,nrm()*.64];
}
