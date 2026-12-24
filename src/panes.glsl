// Broad shallow lenses are independent from the smooth union of the ornaments.
for(int k=0;k<2;k++){
  vec4 slab=slabs[k];
  vec2 p=px-slab.xy;
  vec2 d=abs(p)-slab.zw;
  if(slab.z<=0.||max(d.x,d.y)>0.) continue;
  float rad=k==0?curves.x:curves.y;
  vec2 corner=max(d+rad,0.);
  float sd=length(corner)+min(max(d.x,d.y)+rad,0.)-rad;
  if(sd>0.)continue;
  float band=max(2.,min(rad,curves.z*(k==0?18.:26.))*exposure.w);
  float w=1.-smoothstep(0.,band,-sd);
  if(w<.001)continue;
  vec2 N=sign(p)*(length(corner)>.001?normalize(corner):step(d.yx,d));
  vec2 ray=N*vec2(-1.,1.)*w*band*lab.x*material.x/size;
  vec2 sampleAt=clamp(uv+ray,.001,.999);
  vec3 tx=texture2D(scene,sampleAt).rgb;
  if(quality>.5){
    tx.r=texture2D(scene,sampleAt-ray*.083*lab.y).r;
    tx.b=texture2D(scene,sampleAt+ray*.083*lab.y).b;
  }
  vec3 reflected=mix(low,high,.5+.5*sin(uv.x*9.+skyTime.y*.27))*min(1.,skyTime.x);
  vec2 crownRay=vec2(crown.x,size.y-crown.y)-px;
  float facing=dot(N,crownRay/max(length(crownRay),1.));
  float glint=pow(max(0.,facing),8.)+.54*pow(max(0.,-facing),9.);
  vec3 sheen=reflected*(.15+.26*curves.w)+vec3(1.,.84,.57)*(.08+ridge*2.)*glint;
  base=mix(base,(tx+night+curtain(sampleAt))*dim,.88*w*exposure.z)+sheen*w*lab.z*material.z*exposure.z;
}
