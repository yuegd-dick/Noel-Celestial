// Scene-space lens composite. Physical pixels throughout, DOM origin at top left.
const skies={
 midnight:['#040c1a','#000105'],violet:['#1c1037','#080616'],frost:['#162c42','#030a18'],
 ocean:['#002a40','#000613'],rose:['#381931','#160917'],gold:['#21170f','#040302'],
 forest:['#06312d','#010b12'],wine:['#340e25','#100412'],black:['#000000','#000000']
}
const curtains={
 borealis:['#139173','#543397'],lilac:['#54389c','#c24d7d'],jade:['#0da157','#17597a'],
 ice:['#33bde8','#364bce'],pink:['#e16599','#85a8ee'],gold:['#df9d4c','#edcd99'],
 rainbow:['#53d8bb','#e378b5'],silver:['#85a5cd','#dcdffa'],violet:['#5c49dc','#adeaff']
}
const auroraColors=()=>curtains[settings.palette]||[settings.auroraLow,settings.auroraHigh]
function makeGlass(gl) {
  const vertex = `attribute vec2 position;
    void main(){gl_Position=vec4(position,0.,1.);}`;
  const header = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif
    uniform sampler2D scene;
    uniform vec2 size;
    vec3 four(vec2 uv,vec2 d){
      return .25*(texture2D(scene,uv+d).rgb+texture2D(scene,uv-d).rgb+
        texture2D(scene,uv+vec2(d.x,-d.y)).rgb+texture2D(scene,uv+vec2(-d.x,d.y)).rgb);
    }`;
  function program(body) {
    const p = gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,header+body]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
      gl.deleteShader(s);
    }
    gl.bindAttribLocation(p,0,'position');
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const uniforms = {};
    for(const key of ['lab','slabs[0]','curves','goldWave','crown','skyTint','midSky','midLight','floorTint','low','high','air','exposure','warp','weather','surge','vector','material','skyTime','pointer','lens','size','scene','glow','clock','quality','count','box[0]','params[0]'])
      uniforms[key] = gl.getUniformLocation(p,key);
    gl.uniform1i(uniforms.scene,0);
    gl.uniform1i(uniforms.glow,1);
    return {p,uniforms};
  }
  const bright = program(`
    void main(){
      vec3 c=four(gl_FragCoord.xy/size,.25/size);
      gl_FragColor=vec4(c*smoothstep(.08,.56,max(c.r,max(c.g,c.b))),1.);
    }`);
  const composite = program(`
    uniform sampler2D glow;
    uniform float clock,quality;
    uniform float goldWave;
    uniform vec2 skyTime,pointer,crown;
    uniform vec4 surge,vector; uniform vec4 lens,material;

    uniform vec3 midSky,midLight,skyTint,floorTint,low,high,air;
    uniform vec4 weather,exposure,warp,lab,slabs[2],curves;
    vec3 curtain(vec2 uv){
      if(skyTime.x<.002||uv.y<.08)return vec3(0.);
      float t=skyTime.y*.21;
      float sway=(.073*sin(t*.83)+.056*sin(t*1.31+weather.z))*weather.y;
      float x=uv.x+sway+.18*(1.-uv.y)*sin(t*.72)*weather.y-t*air.y;
      float bend=(sin(6.4*x+t*.57)+.49*sin(13.*x-t*1.17)+.22*cos(25.*x+t))*weather.y;
      float h=uv.y-1.+air.x+.089*bend+weather.y*(.06*sin(t*1.45+.9)+.026*cos(4.*x-t*2.));
      float y=h+.019*sin(48.*x+t+2.3*bend)*weather.y;
      float f=.5+.5*sin(44.*x+4.*bend+t*2.);
      float filament=.76+.13*sin(172.*x+bend*6.+t)+.07*sin(389.*x+t*3.)+.04*cos(813.*x-t);
      float silk=exp(-abs(y)*(y<0.?85.:9.))*(.42+.32*f)*filament;
      float halo=.18*exp(-abs(h-.085)*7.);
      float b=uv.y-1.+.57*air.x+weather.y*(.102*cos(x*8.2-t)+.06*sin(15.*x+t*.8))+sway;
      float r=weather.x<1.5?0.:exp(-abs(b)*(b<0.?65.:8.))*(.18+.075*cos(78.*x+3.*bend))*filament;
      if(weather.x>2.5)r+=.21*exp(-abs(h+.095+.077*sin(7.*x+t)*weather.y)*16.)*filament;
      vec3 c=mix(low,high,smoothstep(.01,.25,y)+.13*sin(x*8.-t));
      if(midLight.r>=0.)c=mix(c,midLight,1.-abs(2.*smoothstep(.01,.25,y)-1.));
      if(air.z>.5)c=.52+.46*cos(vec3(0.,2.09,4.19)+x*7.+y*6.-t*.6);
      return (c*(silk+halo)+high*r*(1.+weather.w))*skyTime.x*(.71+.27*cos(8.*x+t))*smoothstep(.08,.52,uv.y);
    }
    uniform int count;
    uniform vec4 box[13];
    uniform vec3 params[13];
    vec3 light(vec2 uv){
      if(quality<.5) return vec3(0.);
      vec2 d=vec2(3.6,1.9)/size;
      vec2 e=vec2(-1.9,3.6)/size;
      vec3 b=texture2D(glow,uv+d).rgb+texture2D(glow,uv-d).rgb+
             texture2D(glow,uv+e).rgb+texture2D(glow,uv-e).rgb;
      if(quality>1.5){
        vec2 a=vec2(9.)/size;
        b+=.55*(texture2D(glow,uv+a).rgb+texture2D(glow,uv-a).rgb+
          texture2D(glow,uv+vec2(a.x,-a.y)).rgb+texture2D(glow,uv+vec2(-a.x,a.y)).rgb);
        return .038*b;
      }
      return .045*b;
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/size;
      
      vec2 split=vec2(0.);
      float ridge=0.;
      if(surge.w>.001&&warp.z>.0){
        vec2 rel=gl_FragCoord.xy-vec2(surge.x,size.y-surge.y);
        float range=length(rel);
        float phase=(range-surge.z)/warp.x;
        vec2 axis=rel/max(16.,range);
        // Keep the point of the star under its button even at the highest intensity.
        float force=surge.w*warp.z*smoothstep(0.,warp.x*1.15,length(gl_FragCoord.xy-crown));
        for(int j=0;j<3;j++){
          if(float(j)>=warp.y)break;
          float z=phase+1.8*float(j);
          float peak=force*exp(-1.35*z*z);
          vec2 tilt=axis*(.79*cos(z*2.5)+.16)+vec2(-axis.y,axis.x)*(.48*sin(2.1*z));
          uv-=tilt*peak*warp.x*.46/size;
          split+=axis*peak*warp.x*.014/size;
          ridge+=peak*(.042+.1*exp(-abs(z-.35)*12.));
          force*=.56;
        }
      }
      uv=1.-abs(1.-abs(uv));
      vec3 base=texture2D(scene,uv).rgb;
      if(ridge>.002){
       base.r=mix(base.r,texture2D(scene,uv+split).r,.52);
       base.b=mix(base.b,texture2D(scene,uv-split).b,.52);
       base+=ridge*mix(vec3(.75,.86,1.),vec3(2.7,1.76,.72),goldWave);
      }
      float dim=exposure.x*(1.-exposure.y*smoothstep(.18,.75,length(uv-.5)));
      vec3 night=mix(floorTint,skyTint,clamp(uv.y,0.,1.))+(.48*skyTint+.25*floorTint)*exp(-length(uv-.5)*4.);
      if(midSky.r>=0.)night=mix(night,midSky,1.-abs(2.*uv.y-1.));
      base=(base+light(uv)+curtain(uv)+night)*dim;
      vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);
      // PANES
      gl_FragColor=vec4(base,1.);
      if(count==0) return;
      float rear=0.,dist=4096.,opacity=0.,radius=1.;
      vec2 normal=vec2(0.),local=vec2(0.);
      for(int i=0;i<13;++i){
        if(i>=count) break;
        vec2 p=px-box[i].xy;
        
        if(i==count-1&&vector.z>.0){
          vec2 axis=vector.xy;
          float along=dot(axis,p);
          p+=(1./(1.+vector.z)-1.)*along*axis+vector.z*.52*(p-along*axis);
        }
        vec2 halfSize=box[i].zw;
        float r=params[i].x;
        vec2 offset=abs(p)-halfSize+r;
        if(max(offset.x,offset.y)>r+max(18.,r*1.9)) continue;
        vec2 outside=max(offset,0.);
        float len=length(outside);
        float d=len+min(max(offset.x,offset.y),0.)-r;
        vec2 n=sign(p)*(len>.001?outside/len:(offset.x>offset.y?vec2(1.,0.):vec2(0.,1.)));
        // Polynomial smooth union creates a neck as two controls approach.
        float k=max(.1,min(32.,r)*params[i].y*warp.w);
        float t=clamp(.5+.5*(dist-d)/k,0.,1.);
        dist=mix(dist,d,t)-k*t*(1.-t);
        normal=mix(normal,n,t);
        opacity=mix(opacity,params[i].y,t);rear=mix(rear,params[i].z,t);
        radius=mix(radius,r,t);
        local=mix(local,p,t);
      }
      // OPTICAL_STAGE
      if(dist>1.) return;
      float rim=clamp(1.+dist/(radius*.78),0.,1.);
      float tilt=.94*rim*rim;
      vec3 N=vec3(normal*tilt,sqrt(1.-tilt*tilt));
      vec3 ray=refract(vec3(0.,0.,-1.),N,1./1.46);
      vec2 bend=(ray.xy*radius*.96-local*.067)*vec2(1.,-1.)/size;
      vec2 coord=uv+bend;
      vec3 transmitted=texture2D(scene,coord).rgb;
      if(quality>.5){
        vec2 aperture=vec2(clamp(radius*.05,1.,3.))/size;
        transmitted=mix(transmitted,four(coord,aperture),.33);
        if(quality>1.5){
          transmitted.r=mix(transmitted.r,texture2D(scene,coord-.025*bend).r,.42);
          transmitted.b=mix(transmitted.b,texture2D(scene,coord+.025*bend).b,.42);
        }
        transmitted+=light(coord);
      }
      transmitted+=curtain(coord);
      vec2 toward=(pointer-px)/size.y;
      float proximity=exp(-5.*length(toward));
      vec2 key=normalize(vec2(-.67+.24*sin(clock*.61),-.82)+toward*proximity*4.);
      float focus=length((px-lens.xy)/max(1.,lens.z));
      float bubble=lens.w*(1.-smoothstep(.76,1.,focus));
      float bead=lens.w*exp(-abs(focus-.91)*29.);
      float wash=pow(max(0.,1.-abs(dot(local,vec2(.57,.82))/radius+.7*sin(clock*.52))*.42),3.);
      float glint=pow(abs(dot(normal,key)),5.);
      float line=1.-smoothstep(.1,max(1.1,radius*.054),abs(dist+.79));
      float fresnel=pow(1.-N.z,3.);
      vec3 tint=mix(vec3(.036,.037,.052),vec3(.088,.081,.076),
                     .5+.5*sin(local.y/radius+.56*local.x/radius+clock*.21));
      vec3 glass=tint+transmitted*(.66+.27*rim)+vec3(1.,.91,.76)*
        (line*(.18+.56*glint)+fresnel*.27+rim*rim*(.038+.09*glint))
         +vec3(.78,.89,1.)*(.046*wash+.09*proximity+.16*bubble+.29*bead+.08*exp(-abs(dist+radius*.23)*.38)*glint);
      gl_FragColor=vec4(mix(base,glass,opacity*(1.-smoothstep(-.65,.65,dist))),1.);
    }`);
  const tri=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,tri);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  function target(){
    const tex=gl.createTexture(),fb=gl.createFramebuffer();
    let width=0,height=0;
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    return {tex,bind(w,h){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(0,0,w,h);
      if(w===width && h===height) return;
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
        throw Error('Incomplete scene texture');
      width=w; height=h;
    },dispose(){gl.deleteTexture(tex);gl.deleteFramebuffer(fb)}};
  }
  const defaults=GlassFeel.material(),off=[-1,0,0];
  const scene=target(),halo=target();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const boxes=new Float32Array(52),params=new Float32Array(39);
  let width,height;
  return {
    begin(w,h){
      width=w; height=h;
      gl.activeTexture(gl.TEXTURE0);
      scene.bind(w,h);
      gl.bindTexture(gl.TEXTURE_2D,null);
    },
    end(rects=[],time=0,q=1,fx){
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,tri);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,scene.tex);
      gl.activeTexture(gl.TEXTURE1);
      if(q>0){
        const w=Math.ceil(width/4),h=Math.ceil(height/4);
        halo.bind(w,h);
        gl.useProgram(bright.p);
        gl.uniform2f(bright.uniforms.size,w,h);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,width,height);
      gl.bindTexture(gl.TEXTURE_2D,q>0?halo.tex:scene.tex);
      gl.activeTexture(gl.TEXTURE0);
      gl.useProgram(composite.p);
      const u=composite.uniforms;
      let n=0;
      for(const {x,y,w,h,r=24,alpha=1,rear=0} of rects){
        if(w<1||h<1||alpha<=.001) continue;
        boxes[n*4]=x+w/2; boxes[n*4+1]=y+h/2;
        boxes[n*4+2]=w/2; boxes[n*4+3]=h/2;
        params[n*3]=Math.max(.5,Math.min(w/2,h/2,r));
        params[n*3+1]=Math.min(1,alpha);params[n*3+2]=rear;
        if(++n===13) break;
      }
      gl.uniform4fv(u.weather,fx.weather);gl.uniform4fv(u.surge,fx.surge);
      const [upper,lower]=skies[settings.theme]||[settings.sceneTop,settings.sceneBottom]
      const [low,high]=auroraColors()
      gl.uniform1f(u.goldWave,fx.goldWave||0)
      gl.uniform2f(u.crown,star.x*D,height-star.y*D)
      gl.uniform3fv(u.midSky,settings.theme==='custom'?customTint(settings.sceneMid):off)
      gl.uniform3fv(u.midLight,settings.palette==='custom'?customTint(settings.auroraMid):off)
      gl.uniform3fv(u.skyTint,customTint(upper));gl.uniform3fv(u.floorTint,customTint(lower))
      gl.uniform3fv(u.low,customTint(low));gl.uniform3fv(u.high,customTint(high))
      gl.uniform3f(u.air,.0028*settings.auroraHeight,.003*settings.auroraDrift,+(settings.palette==='rainbow'))
      const panes=liquid.measure(D)
      gl.uniform4fv(u['slabs[0]'],panes.boxes)
      gl.uniform4f(u.curves,panes.radii[0],panes.radii[1],D,settings.glassTone/100)
      gl.uniform4f(u.lab,settings.glassDepth/100,settings.glassSplit/100,settings.glassReflect/100,settings.glassShadow/100)
      gl.uniform4f(u.exposure,settings.brightness/100,settings.vignette/100,settings.glassOpacity/100,settings.glassEdge/100)
      gl.uniform4f(u.warp,waveField.width*D,settings.sweepCount,settings.sweepWarp/100,settings.glassFusion/100)
      gl.uniform4fv(u.vector,fx.vector);
      gl.uniform2f(u.size,width,height);
      gl.uniform4fv(u.material,fx.material||defaults);
      gl.uniform1f(u.clock,time);
      gl.uniform2f(u.skyTime,fx.aurora,auroraClock);
      gl.uniform2f(u.pointer,fx.x,fx.y);
      gl.uniform4f(u.lens,fx.lx,fx.ly,fx.radius,fx.alpha);
      gl.uniform1f(u.quality,q);
      gl.uniform1i(u.count,n);
      if(n){
        gl.uniform4fv(u['box[0]'],boxes);
        gl.uniform3fv(u['params[0]'],params);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    dispose(){
      scene.dispose(); halo.dispose();
      gl.deleteBuffer(tri);
      gl.deleteProgram(bright.p); gl.deleteProgram(composite.p);
    }
  };
}
