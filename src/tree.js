// A fixed population shares three sets of cylindrical coordinates: dust,
// a rotating double helix, and the whorls of a fir. No per-frame allocation.
const renderTree = (() => {
  const {sin,cos,PI,pow,atan2,sqrt} = Math;
  const motes = [], shapes=['spiral','bar','multi','ellipse','disk','orion','rose','eye','butterfly','vortex','ocean'];
  let layers,bands,variant,layout,arms,shape,spinTime=0,prev=0;
  // Each grab fixes membership once. Track displacement in projected scene units.
  const nucleus={ox:0,oy:0,fx:0,fy:0,luck:.5,phase:0}
  function deform(p,x,y,g,follow,relax,coast,release){
    if(g&&p.grab!==g.id){
      const dx=x+p.ox-g.x,dy=y+p.oy-g.y
      p.grab=g.id
      p.weight=smooth(1-hypot(dx,dy)/(.42+.12*p.luck))
      if(p.weight){
        p.anchorX=x+p.ox;p.anchorY=y+p.oy
        p.fx=p.fy=0
      }
    }
    if(g&&p.weight){
      const w=p.weight,force=1-(1-w)**(settings.fluidity*.01)
      const pull=.075*w*settings.gravity*.01
      const trail=(.5+.5*sin(p.phase))**2
      const ribbon=force*(1-trail*(.12+.48*(1-w)+.29*g.stretch))
      const tx=p.anchorX+(g.x-p.anchorX)*pull+g.dx*ribbon
      const ty=p.anchorY+(g.y-p.anchorY)*pull+g.dy*ribbon
      const easing=release?1:follow*(.52+.48*w)
      p.ox+=(tx-x-p.ox)*easing;p.oy+=(ty-y-p.oy)*easing
      if(release){
        const speed=g.throw*force*(.24+1.25*p.luck),cross=.16*sin(p.phase)
        p.fx=(g.vx-g.vy*cross)*speed;p.fy=(g.vy+g.vx*cross)*speed
      }
    }else if(p.ox||p.oy||p.fx||p.fy){
      p.ox=p.ox*relax+p.fx*coast;p.oy=p.oy*relax+p.fy*coast
      p.fx*=1-7*coast;p.fy*=1-7*coast
      if(abs(p.ox)+abs(p.oy)+abs(p.fx)+abs(p.fy)<.00015)p.ox=p.oy=p.fx=p.fy=0
    }
  }
  const angleDelta = (a,b) => atan2(sin(b-a),cos(b-a));
  function populate(){
    layers=settings.tiers;bands=settings.ribbons;
    // Reset only this population, leaving the weather's random stream untouched.
    const saved=seed;seed=18091471;
    for(let i=0;i<32400;i++){
      // Phyllotaxis: staggering the branch axes keeps the silhouette
      // asymmetric even when the camera looks along a primary branch.
      const tier = 1+Math.floor(layers*pow(rnd(),.65));
      const count = 7+tier;
      const limb = Math.floor(rnd()*count);
      const key = tier*29+limb;
      const reach = sqrt(rnd());
      const twig = Math.floor(reach*12)/12;
      const side = (rnd()<.5?-1:1)*rnd();
      const tip = tier*.98/layers+.009*sin(key*89);
      const edge = (.018+.54*pow(tip,1.09))*(.95+.072*sin(key*71));
      let a = tau*limb/count+tier*2.4+.084*sin(key*13)
              +.107*reach*sin(key*5)+.21*side+.025*nrm();
      let r = edge*(.09+.9*twig+.13*Math.abs(side)+.055*nrm());
      let y = .70-tip*1.4+(.115+.092*tip)*(1-twig)**2
              +.032*sin(key*.87)*reach+.026*side*side+.029*nrm();
      const kind = rnd();
      const lamp = kind<.015;
      const ribbon = bands>0 && !lamp && kind<.205;
      const scatter = kind>.85;
      const luck = rnd()**4;
      let size = 2.86+3.28*luck;
      let energy = (.26+.65*rnd()**2)*(.55+.45*reach);
      let tone = .13+.65*rnd();
      if(ribbon){
        // A few loosely scattered bulbs outline the main strands.
        const h = .04+.937*pow(rnd(),.79);
        const strand = Math.floor(rnd()*4);
        const d = strand===3?.095:.012;
        a = tau*bands*h+.65+.105*sin(h*28)+strand*.047+nrm()*d;
        r = .019+.593*h+.016*cos(h*41+strand)+d*.46*nrm();
        y = .70-1.4*h+.015*sin(a*2.0)+d*.31*nrm();
        size = 3.6+1.87*luck;
        energy = (.68+.57*rnd())*(.83+.17*sin(h*109+strand));
        tone = .54+.46*rnd();
      }else if(lamp){
        r = edge*(.87+rnd()*.19);
        y = .70-tip*1.4+.062*nrm();
        size = 6.3+5.3*luck;
        tone = rnd()<.53?.17:.97;
        energy = .99;
      }else if(scatter){
        r += .09*nrm()+.04;
        y += nrm()*.06;
        energy *= .62;
      }
      y = clamp(y,-.713+rnd()*.023,.694-rnd()*.017);
      let [cx,cy,cz] = cloud(i);
      if(i%3===0){
        const d=.10+.99*pow(rnd(),.74);
        const az=d*4.75+(i%2)*PI+nrm()*.18;
        cx=d*cos(az);
        cy=.42*d*sin(az)+.27*cx+nrm()*.05;
        cz=d*sin(az)*.82;
      }
      const phase = rnd()*tau;
      const speed = .54+1.38*rnd();
      const v = rnd();
      const helix = v*9.8+PI*(i%2)+nrm()*(scatter?1.32:.078);
      const radius = .80-.48*v+.048*nrm();
      const lag = rnd();
      const arrival = 5.0+(y+.70)*6.37+lag*1.9+(ribbon?1.7:0);
      motes[i]={cx,cy,cz,a,r,y,phase,speed,v,helix,radius,arrival,side:+(cos(a)<0),
        distance:0,longitude:0,haze:0,shade:0,lane:0,band:0,
        turn:angleDelta(helix,a),size,energy,tone,lamp,ribbon,lag,luck};
    }
    seed=saved;variant=null;
  }

  function formGalaxy(){
    variant=settings.nebula;layout=settings.seed;arms=settings.arms;
    const saved=seed;seed=Math.imul(layout,2654435761);
    shape=variant==='random'?shapes[Math.floor(rnd()*shapes.length)]:variant;
    const phase=tau*rnd(),wind=3.5+1.6*rnd(),symmetry=4+Math.floor(4*rnd());
    for(let i=0;i<motes.length;i++){
      const p=motes[i], arm=i%arms, u=rnd(), j=nrm(), h=rnd()*tau;
      const band=.044+.067*u+.31*p.lag**5;
      let d=.01+1.22*pow(u,.67),a=h;
      switch(shape){
        case 'bar':
          a=phase+i%2*PI+j*.085+Math.max(0,d-.49)*4;break;
        case 'ellipse':
          d=.95*sqrt(u)*(.65+.23*j);break;
        case 'disk':
          d=.38+.88*u*u;a=h+7*d;break;
        case 'multi':
        case 'spiral':
          a=phase+arm*tau/arms+wind*Math.log(.28+d)+band*j+.088*sin(17*d+arm);
          break;
        case 'orion': {
          const x=p.cx*1.46+.22*j, y=.96*p.cy+.17*sin(6*x+phase)+.18*p.cz;
          d=hypot(x,y);a=atan2(y,x);break;
        }
        case 'rose':
          d=(.22+.6*sqrt(u)+.035*j)*(1+.32*sin(h*symmetry+phase+5*u)+.04*cos(17*h+phase));
          break;
        case 'eye':
          d=(.67+.26*u+.049*j+.08*sin(h*3+phase)+.025*cos(19*h))*(p.lag<.24?.54:1);
          break;
        case 'butterfly': {
          const wing=sin(h+phase);
          a=(i%2)*PI+.74*wing+j*band;
          d*=.36+.56*Math.abs(wing)+.11*sin(4*wing);break;
        }
        case 'vortex':
          d=.12+1.14*u*u;a=phase+arm*tau/arms-9*d+j*band*2;break;
        case 'ocean': {
          const x=2.64*u-1.32, y=.39*sin(3*x+phase+p.lag*2)+.11*sin(9*x+phase)+j*.25+p.cy*.36;
          d=hypot(x,y);a=atan2(y,x);break;
        }
      }
      p.ox=p.oy=p.fx=p.fy=p.grab=0;p.longitude=a;p.distance=d;p.band=band;
      p.haze=sin(17*d+arm*4.4+phase)+.52*cos(d*37+p.cx*2.2+arm*7)+.24*sin(p.cy*3.57+d*81);
      p.shade=d<.18?.55:arm===3&&p.lag>.65?.33:p.haze+sin(arm+d*8)>.12?0:arm===2?-1.37:-1.08;
      p.lane=.22+.78*smooth(1.08+1.28*p.cx+sin(31*d+arm)*.41);
    }
    seed=saved;
  }

  return function renderTree(s,dot){
    if(layers!==settings.tiers||bands!==settings.ribbons||!motes.length)populate();
    const {t,age,angle,pitch,q,motion,wave,explode,aspect} = s;
    const boost = [1.72,1.26,1][q];
    const clock = t*motion;
    const width = clamp(aspect*.78+.35,.74,1.66);
    const tilt = pitch+.065*smooth(age/9);
    const ct=cos(tilt),st=sin(tilt);
    const lit = smooth((age-16)/2);
    const flare = smooth((age-17.66)/.34)*(1-smooth((age-18)/1.95));
    const burst = smooth(explode/.61)*(1-smooth((explode-.62)/1.62))*motion;
    const precession = motion*(.96*age+.024*age*age);
    const halo = smooth(age/4);
    const gas = 1-smooth((age-.12)/4.4);
    if(age<5&&(variant!==settings.nebula||layout!==settings.seed||arms!==settings.arms))formGalaxy();
    const n=Math.round([6800,13200,21600][q]*mix(settings.treeDensity,settings.nebulaDensity,gas)/100);
    const open = universe.broken;
    const dt=Math.min(.1,t-prev);prev=t;
    if(!grip)spinTime+=dt*settings.nebulaSpeed*.01*motion;
    const petal=shape==='rose'||shape==='butterfly';
    const slant=sin(settings.tilt*PI/180);
    const tiltDisk=(shape==='disk'?.19:shape==='ellipse'?.82:(petal?.6+.4*slant:slant)+pitch*.65+.07*sin(spinTime*.16))+cloudTilt;
    const twist=angle*.68+cloudYaw+spinTime*.029;
    const roll=.32+.07*sin(clock*.13);
    const ro=cos(roll),ri=sin(roll);
    const sides=Math.min(width,petal?1.04:1.26);
    const flight=settings.nebulaSize*.01*(petal?.8:1)*(act===2?1-.21*(1-smooth(e/7)):1);
    const fixedGalaxy=age===0;
    if(fixedGalaxy)cloudGrid.fill(0);
    const g=fixedGalaxy?grip:null,release=g&&!drag?.body
    const relax=exp(-dt*1.26*settings.returnRate*.01),coast=(1-exp(-7*dt))/7,follow=1-exp(-dt*48)
    if(g){
      const speed=hypot(g.vx,g.vy)*exp(-max(0,t-g.at-.05)*19)
      g.stretch=max(g.stretch||0,smooth((speed-.85)/2.25)*smooth(hypot(g.dx,g.dy)/.25))
      g.throw=motion*settings.disturb*.01*smooth((speed-.45)/2.4)*smooth(hypot(g.dx,g.dy)/.22)
      if(release)grip=null
    }
    if(fixedGalaxy)deform(nucleus,0,0,g,follow,relax,coast,release)
    else nucleus.ox=nucleus.oy=nucleus.fx=nucleus.fy=0
    if(gas>.02){
      // Tight, bright bulge with a broad outer glow; distant galaxy in idle view.
      const core=gas*settings.core*.01*(shape==='disk'?0:1);
      dot(nucleus.ox,nucleus.oy,160,.26*core,settings.cloudCore);
      dot(nucleus.ox,nucleus.oy,316,.10*core,.40);
      dot(nucleus.ox,nucleus.oy,138,.17*core,.67);
      dot(nucleus.ox,nucleus.oy,54,.54*core,.98,2);
      if(act===2&&e>23){
        const ghost=smooth((e-23)/4);
        for(let j=0;j<680;j++){
          const z=motes[j],rad=.196*z.v,b=22*rad+j%2*PI+z.cx*.5+clock*.1;
          const x=rad*cos(b),y=.31*rad*sin(b)-.32*x+z.cy*.029;
          dot(x-.65*width,y+.49,1.2+z.luck*2,.45*ghost,-1.18);
        }
      }
    }
    for(let i=0;i<n;i++){
      const p=motes[i];
      const drift=sin(clock*p.speed+p.phase);
      const flicker=1-.22*settings.spark/100+.22*settings.spark/100*sin(t*(p.speed+.53)*settings.twinkle*.01+p.phase);
      const settle=age>18?1:smooth((age-p.arrival)/2.38);
      let a=p.a,r=p.r*settings.treeWidth*.01,y=p.y,x=0,z=0;
      if(settle<1){
        const whirl = smooth((age-.85*p.lag)/3.94);
        // Accelerate in the vortex, coast into the correct azimuth and
        // arrest radial motion last. Keep the original cloud's pockets.
        a=p.helix+precession;
        if(settle>0){
          const stop=p.arrival+2.38;
          const end=motion*(.96*stop+.024*stop*stop);
          a+=angleDelta(end,p.turn)*settle;
        }
        r=mix(p.radius,r,settle)+.088*sin(PI*settle);
        y=mix(-.83+1.38*p.v+.014*drift+.35*smooth((age-4)/10)+.14*settle,p.y,settle);
        if(whirl<1){
          // Differential rotation bounded in time preserves filamentary arms
          // even if the visitor leaves the universe in indefinite orbit.
          const d=p.distance*flight;
          const driftAngle=shape==='vortex'?spinTime*.39/(p.distance+.15):.31*sin(.19*spinTime+.9*d)/(d+.56);
          const theta=p.longitude+twist+driftAngle+precession*whirl*.32;
          const radial=d*(1+p.band*p.cy*.49);
          const u=radial*cos(theta),v=radial*sin(theta);
          const diskZ=v*.74+p.cz*.22*settings.thickness/100;
          const w=tiltDisk*v+(.04*p.haze+.045*p.cy+.016*drift+.12*p.cz*p.lag)*settings.thickness/100;
          const lens=1+.06/(.45+radial);
          let diskX=(u*ro-w*ri)*sides*lens, cloudY=(u*ri+w*ro)*lens;
          if(fixedGalaxy){
            x=diskX;z=diskZ;y=cloudY;
          }else{
            // Blend cartesian positions first. A direct angle lerp opens a
            // seam when the observer drags through a whole revolution.
            const start=atan2(diskZ,diskX)-angle;
            const d0=sqrt(diskX*diskX+diskZ*diskZ);
            const ax=mix(cos(start+whirl*precession*.55)*d0,r*cos(a),whirl);
            const az=mix(sin(start+whirl*precession*.55)*d0,r*sin(a),whirl);
            a=atan2(az,ax);r=sqrt(ax*ax+az*az);
            y=mix(cloudY,y,whirl);
          }
        }
      }
      if(burst>0){
        a+=burst*(p.lag-.36)*2;
        r+=burst*(.09+.53*p.lag);
        y+=burst*.44*sin(p.phase);
      }
      const pulse=wave<2.7?Math.max(0,1-Math.abs(.77-y-wave*.86)*6):0;
      r+=.004*drift*motion+.022*pulse*motion;
      if(!fixedGalaxy){x=cos(a+angle)*r;z=sin(a+angle)*r}
      const depth=z*ct+y*st;
      const zoom=4.7/(4.7-depth);
      let px=x*zoom,py=(y*ct-z*st)*zoom;
      if(fixedGalaxy){
        deform(p,px,py,g,follow,relax,coast,release)
        px+=p.ox;py+=p.oy
        const col=Math.floor(px*16+32),row=Math.floor(py*16+32);
        if(col>=0&&col<64&&row>=0&&row<64)cloudGrid[col+row*64]++;
      }
      if(open){
        const row=Math.round((.7-p.y)/1.4*((universe.nodes.length-1)/2));
        const b=universe.nodes[Math.max(0,row*2-p.side)],f=b.weight;
        const dx=px-b.homeX,dy=py-b.homeY;
        // The far needles trail into a loose spiral around their branch.
        const gather=1-f*(.79-.14*p.lag-b.depth*.11);
        const twist=f*(.17*sin(clock+p.phase)+b.vx*.18);
        px=b.homeX+b.dx+gather*(dx-twist*dy)+f*p.cx*.058;
        py=b.homeY+b.dy+gather*(dy+twist*dx)+f*p.cy*.095;
      }
      const cloudLum=(.10+.59*p.luck)*(.8+.2*halo);
      let power=p.energy*(.78+.22*lit);
      if(p.lamp) power*=smooth((age-14.3-p.lag*2.7)/.99);
      if(p.ribbon) power*=.82+.18*sin(clock*1.3+21*y);
      const focus = clamp(.79+depth*.0067*settings.depth,.24,1.16);
      const lum=mix(cloudLum,power,settle)*flicker*boost*focus*
                (1+.84*flare+2.32*pulse+.57*sin(PI*settle));
      const size=mix(2.53+3.75*p.luck,p.size,settle)*zoom*(1+.22*flare+.28*pulse);
      const fog=gas;
      if(fog>0){
        const shade=p.distance<.21?settings.cloudCore:p.distance>.85+.24*p.lag||p.shade<0?settings.cloudEdge:settings.nebulaColor;
        const veil=(.93+.33*p.haze)*p.lane*settings.gas*.01/(1+(fixedGalaxy?1.4*hypot(p.ox,p.oy):0));
        // Subsample independently of arm and wing indices.
        if(p.luck>.586)dot(px,py,(47+69*p.lag)*zoom,.032*boost*fog*veil,shade,1);
        if(i%5===0)dot(px,py,(7+14*p.lag)*zoom,.071*boost*fog*veil,shade);
        if(i%237===0)dot(px,py,24+36*p.lag,.82*fog,.98,2);
        if(i%157===0)dot(px,py,10*p.lag+5,.77*fog,p.luck>.67?.4:-1);
        if(fog>.99){dot(px,py,size,lum*(.43+.87*veil),shade);continue}
      }
      if(p.lamp && settle<.1 && age<4 && fog<.98){
        const glint=1-smooth((age-1)/3);
        dot(px,py,size*6.3,.102*flicker*glint*(1-fog),p.tone);
        dot(px,py,size*1.55,.97*flicker*glint*(1-fog),.91);
      }
      if(p.lamp && settle>.97 && lum>.08){
        dot(px,py,size*4.6,lum*.19,settings.lampColor);
        dot(px,py,size*1.82,lum*.46,settings.lampColor);
      }
      dot(px,py,size,Math.min(1,lum),fog>p.lag?(p.shade||settings.nebulaColor):p.ribbon||p.lamp?settings.lampColor:p.tone);
    }
    if(open)universe.links(dot);
  };
})();





