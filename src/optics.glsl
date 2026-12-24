// Fragment stage after smooth-union distance evaluation.
// material.x = refraction, y = diffusion, z = reflections, w = revision
if(material.w>.5){
  opacity*=exposure.z;
  if(rear>.001)opacity*=1.-rear*smoothstep(.03,.63,texture2D(scene,uv).a);
  float coverage=1.-smoothstep(-.8,.8,dist);
  float bevel=max(2.,radius*.97);
  float edge=clamp(1.+dist/bevel,0.,1.);
  float thick=smoothstep(0.,1.,opacity);
  vec2 mouse=(pointer-px)/max(radius,12.);
  float nearLight=1./(1.+.13*dot(mouse,mouse));
  vec2 lightDir=normalize(vec2(-.62+.24*sin(clock*.39),-.86)+mouse*nearLight*.46);
  float facing=dot(lightDir,normal);
  float spec=pow(max(0.,facing),6.)+.72*pow(max(0.,-facing),10.);
  float shadow=exp(-max(0.,dist)/(.36*radius+1.))*(.21-.12*facing);
  vec3 under=base*(1.-shadow*thick*lab.w);
  if(coverage<=0.){gl_FragColor=vec4(under,1.);return;}
  // Convex shoulders on a flatter inner slab. Use the refracted ray's
  // intersection with the scene plane instead of a fixed UV offset.
  float slope=.965*pow(edge,1.12);
  vec2 nxy=normal*slope;
  float nz=sqrt(max(.001,1.-dot(nxy,nxy)));
  vec3 ray=refract(vec3(0.,0.,-1.),vec3(nxy,nz),1./1.46);
  vec2 delta=ray.xy/max(.35,-ray.z)*radius*(1.3-.39*edge)-local*.045;
  vec2 disc=(px-lens.xy)/max(1.,lens.z);
  float r=length(disc);
  float bubble=lens.w*(1.-smoothstep(.72,1.,r));
  delta-=disc*bubble*lens.z*(.12+.11*r);
  vec2 displacement=delta*lab.x*material.x*thick*vec2(1.,-1.)/size;
  vec2 at=uv+displacement;
  vec3 through=texture2D(scene,at).rgb;
  vec2 aperture=vec2(min(6.,radius*.098)*material.y*(1.-.61*edge))/size;
  if(quality>.5&&material.y>.001){
    vec3 haze=four(at,aperture);
    if(quality>1.5) haze=.5*(haze+four(at,aperture*vec2(.37,1.42)));
    through=mix(through,haze,min(.81,material.y*.54));
  }
  if(quality>.5){
    vec2 spread=displacement*.052*edge*lab.y;
    through.r=mix(through.r,texture2D(scene,at-spread).r,.54);
    through.b=mix(through.b,texture2D(scene,at+spread).b,.54);
  }
  through=(through+curtain(at)+light(at)+night)*dim;
  float brightness=dot(through,vec3(.21,.72,.07));
  float reflection=pow(1.-nz,3.);
  float rim=1.-smoothstep(.12,max(1.35,radius*.047)*exposure.w,abs(dist+.95));
  float arc=exp(-abs(dist+bevel*.29)*.29);
  float streak=pow(max(0.,1.-abs(dot(local,lightDir)/radius-.54*sin(clock*.51))*.39),3.);
  float bead=lens.w*exp(-abs(r-.91)*24.);
  vec3 pearl=mix(vec3(.72,.87,1.),vec3(1.,.92,.79),.5+.5*facing);
  vec3 gloss=pearl*(rim*(.18+.72*spec)+reflection*.39+arc*.12*spec+
    edge*edge*(.048+.11*spec)+.048*streak+.088*nearLight+.32*bead+.14*bubble);
  vec2 q=local/radius;
  vec2 spot=q-vec2(-.33,-.46)-mouse*nearLight*.06;
  float caustic=exp(-abs(length(q-vec2(.06,.18))-.69)*22.)*max(0.,q.y);
  gloss+=vec3(.51,.79,1.)*(.86*exp(-dot(spot,spot)*46.)+.51*caustic+.17*pow(edge,4.));
  gloss+=vec3(1.,.73,.32)*.24*exp(-dot(q,q)*5.);
  // Reflected aurora in the upper shoulder and starlight along the return edge.
  vec3 sky=mix(low,high,.5+.5*sin(6.*uv.x+skyTime.y*.29+normal.x));
  float crownDot=dot(normal,normalize(vec2(crown.x,size.y-crown.y)-px+vec2(.001)));
  float starArc=pow(max(0.,crownDot),12.);
  gloss+=lab.z*(sky*min(1.,skyTime.x)*(.07+curves.w*.25)*(rim+.46*edge*edge)
    +vec3(1.,.81,.52)*starArc*(rim*.45+.13*edge+ridge));
  vec3 pane=through*(.86-.4*smoothstep(.24,.92,brightness)+.09*edge)
    +vec3(.041,.048,.062)+gloss*material.z*1.24;
  gl_FragColor=vec4(mix(under,pane,coverage*opacity),1.);
  return;
}
