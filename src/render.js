let canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false}), ctx=gl?null:canvas.getContext('2d')
const touchScreen=matchMedia("(pointer:coarse)").matches,qualityLimit=touchScreen?1:2
let W,H,D,Q=gl?qualityLimit:0,used=0,device
const data=new Float32Array(9*104000)
const tintCache=new Map()
function customTint(hex){
 if(!tintCache.has(hex)){
   if(tintCache.size>128)tintCache.clear()
   tintCache.set(hex,rgb(hex))
 }
 return tintCache.get(hex)
}
function resize(){
 W=innerWidth;H=innerHeight
 D=Math.min(devicePixelRatio,[1,touchScreen?1.2:1.45,2][Q],Math.sqrt([950000,touchScreen?1200000:1850000,3400000][Q]/(W*H)))
 canvas.width=Math.max(1,Math.round(W*D));canvas.height=Math.max(1,Math.round(H*D))
}
function dot(x,y,d,l,c=.72,k=0){
 if(l<.003||used>=data.length||x<-d||y<-d||x>W+d||y>H+d)return
 data[used++]=x;data[used++]=y;data[used++]=d;data[used++]=l;const tint=typeof c==='string'?customTint(c):null
 data[used++]=tint?0:c;data[used++]=k
 data[used++]=tint?tint[0]:-1;data[used++]=tint?tint[1]:0;data[used++]=tint?tint[2]:0
}
function setup(){
 resize()
 if(!gl){document.body.classList.add('lite');return}
 const g=gl,p=g.createProgram(),b=g.createBuffer()
 function attach(type,src){
  const s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s)
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
  g.attachShader(p,s)
 }
 attach(g.VERTEX_SHADER,`
 attribute vec3 a,v,tint;
 uniform vec3 screenSize;
 varying mediump vec3 f,customColor;
 void main(){
 gl_Position=vec4((a.xy/screenSize.xy*2.-1.)*vec2(1.,-1.),0.,1.);
 gl_PointSize=max(1.4,a.z*screenSize.z); f=v;customColor=tint;}`)
 attach(g.FRAGMENT_SHADER,`
 precision mediump float;
 varying mediump vec3 f,customColor;
 void main(){
 vec2 u=abs(gl_PointCoord*2.-1.);
 float r=dot(u,u);
 vec3 gold=mix(vec3(1.,.51,.19),vec3(1.,.963,.845),clamp(f.y,0.,1.));
 if(f.y<0.)gold=mix(vec3(.49,.72,1.),vec3(.18,1.,.72),max(0.,-f.y-1.));
 if(f.y < -2.)gold=vec3(.69,.49,1.);
 if(customColor.r>=0.)gold=customColor;
 if(f.z>3.5){
   vec2 v=gl_PointCoord*2.-1.;
   float blurAmt=clamp(f.z-4.,0.,1.);
   vec2 tilted=vec2(v.x-.19*v.y,v.y*.78);
   float d=length(mix(tilted,v,blurAmt));
   float alpha=mix(exp(-4.*d*d),.39*(1.-smoothstep(.42,.97,d)),blurAmt);
   gl_FragColor=vec4(mix(vec3(.81,.91,1.),vec3(1.,.84,.63),clamp(f.y,0.,1.))*alpha*f.x,0.);return;
 }
 float a=exp(-5.8*r);
 if(f.z>.5)a=exp(-5.*r)*smoothstep(0.,.55,1.-r);
 if(f.z>1.5){
 vec2 z=u*vec2(1.38,1.);
 float crosslight=min(z.x+z.y*.035,z.y+z.x*.035);
 a=(exp(-crosslight*63.)+exp(-length(z)*11.)*.7)*pow(max(0.,1.-length(z)),2.)+exp(-r*8.)*.09;
 if(f.z>2.5)a+=.29*exp(-abs(u.x-u.y)*110.)*max(0.,1.-length(u)*2.5);
 }
 gl_FragColor=vec4(gold*a*f.x,f.z<0.?min(1.,a*f.x*2.7):0.);
 }`)
 g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'v');g.bindAttribLocation(p,2,'tint');g.linkProgram(p)
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 const screen=g.getUniformLocation(p,'screenSize'),glass=makeGlass(g)
 device=rects=>{
  let w=canvas.width,h=canvas.height
  glass.begin(w,h);g.viewport(0,0,w,h);g.clearColor(.008,.011,.021,0);g.clear(g.COLOR_BUFFER_BIT)
  g.useProgram(p);g.uniform3f(screen,W,H,D);g.bindBuffer(g.ARRAY_BUFFER,b)
  g.bufferData(g.ARRAY_BUFFER,data.subarray(0,used),g.STREAM_DRAW)
  for(let j=0;j<3;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3,g.FLOAT,false,36,j*12)}
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,used/9);g.disableVertexAttribArray(1);g.disableVertexAttribArray(2)
  g.disable(g.BLEND);glass.end(rects,t,Q,optics)
 }
}
function draw(rects){
 if(gl)device(rects)
 else{
 ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';const [top,bottom]=skies[settings.theme]||[settings.sceneTop,settings.sceneBottom]
 const gradient=ctx.createLinearGradient(0,0,0,H)
 gradient.addColorStop(0,top);gradient.addColorStop(1,bottom)
 if(settings.theme==='custom')gradient.addColorStop(.5,settings.sceneMid)
 ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='lighter'
 for(let i=0;i<used;i+=9){
 let x=data[i],y=data[i+1],s=data[i+2],l=data[i+3],c=data[i+4],k=data[i+5],color=data[i+6]>=0?"#"+[6,7,8].map(j=>Math.round(data[i+j]*255).toString(16).padStart(2,"0")).join(""):c<0?'#abceff':c>.75?'#fff1d1':'#ffba74'
 ctx.globalAlpha=Math.min(l,1);ctx.fillStyle=color
 if(s>6){let r=s/2,grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(.4,color+'52');grad.addColorStop(1,color+'00');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,s,s)
 if(k>1&&k<4){ctx.fillRect(x-1,y-r,2,s);ctx.fillRect(x-r*.7,y-1,s*.7,2)}}
 else ctx.fillRect(x-s*.21,y-s*.21,s*.43,s*.43)
 }}
 canvas.dataset.points=used/9;used=0
}
try{setup()}catch(error){
 // Some mobile drivers expose WebGL but fail to compile the optical pass.
 if(!gl)throw error
 const replacement=canvas.cloneNode(false)
 canvas.replaceWith(replacement)
 canvas=replacement;gl=null;ctx=canvas.getContext('2d');Q=0
 setup()
}
addEventListener('resize',resize)
