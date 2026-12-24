// Elastic skeleton. The nodes, their links, and every needle are expressed
// in units of the same camera scale S. The tree never loses particle IDs.
const universe = (() => {
  const edges=[],nodes=[],modes=['gravity','spiral','rain','reverse'];
  let N=0,mode,turn=0,trajectory=[],interval,stamp;
  function skeleton(){
    const old=nodes.slice();
    N=settings.clusters;
    edges.length=nodes.length=0;
    for(let j=0;j<N;j++){
      const side=j%2?-1:1,h=Math.ceil(j/2)*2/(N-1);
      const previous=old[Math.max(0,Math.round(h*(old.length-1)/2)*2-j%2)];
      nodes.push({x:0,y:0,vx:0,vy:0,ax:0,ay:0,restX:side*h*.26,
        restY:.66-h*1.32,h,side,homeX:0,homeY:0,weight:0,
        catchX:0,catchY:0,catchWeight:0,arc:0,phase:0,
        dx:previous?.dx||0,dy:previous?.dy||0});
      if(j)edges.push([Math.max(0,j-2),j]);
      if(j>0&&j%2===0)edges.push([j-1,j]);
    }
  }
  let active=false,amount=0,last=0,began=0,release=-1,scaleAtRelease=0,caught=-10;
  let grip=-1,energy=0,lastDrag=-10,dramatic=false;
  const span=()=>clamp(.413*W/Math.max(1,S),.53,1.29);
  function reset(){
    active=false;amount=energy=turn=0;grip=release=-1;lastDrag=caught=-10;trajectory.length=0;
    for(const b of nodes)b.vx=b.vy=b.dx=b.dy=b.weight=b.arc=0;
  }
  function activity(){last=t}
  function project(){
    const c=cos(angle)*settings.treeWidth*.01,s=sin(angle)*sin(pitch+.065)*settings.treeWidth*.01;
    for(const b of nodes){
      b.homeX=b.restX*c;
      b.homeY=b.restY-b.restX*s;
    }
  }
  function burst(big=true,dx=0,dy=0){
    const resizing=N!==settings.clusters;
    if(resizing)skeleton();
    project();
    const bias=dx>0?1:-1, power=settings.inertia*.01;
    for(let j=0;j<N;j++){
      const b=nodes[j];
      b.x=b.homeX+b.dx;b.y=b.homeY+b.dy;
      b.phase=rnd()*tau;b.mass=.66+.73*rnd();
      b.radial=(big?.51:.32)+rnd()*(big?.42:.6);
      b.jitter=(rnd()-.5)*.26;
      b.depth=rnd()-.5;
      b.vx=power*((.48+.72*b.h)*b.side+.5*sin(b.phase)+dx*.59)/b.mass;
      b.vy=power*(1.1*cos(b.phase)+dy*.61)/b.mass;
      b.arc=bias*(rnd()-.5)*.42;
    }
    last=t;began=t-amount*(big?1.22:.65);
    active=true;dramatic=big;release=grip=-1;caught=-10;
    energy=turn=0;
    trajectory=[new Float32Array(3*N)];interval=1/30;stamp=t;
    if(!resizing||!amount)score.cue('crack');
  }
  // Bound reverse playback memory even while a cluster is held indefinitely.
  function remember(){
    if(trajectory.length>=600){
      trajectory=trajectory.filter((_,i)=>i%2===0);
      interval*=2;
    }
    const pose=new Float32Array(3*N);
    nodes.forEach((b,j)=>{pose[3*j]=b.dx;pose[3*j+1]=b.dy;pose[3*j+2]=b.weight});
    trajectory.push(pose);stamp=t;
  }
  function recall(){
    if(!active||release>=0)return;
    grip=-1;release=t;scaleAtRelease=amount;
    mode=settings.recallMode==='random'?modes[Math.floor(rnd()*4)]:settings.recallMode;
    remember();
    for(const b of nodes){b.fromX=b.dx;b.fromY=b.dy;b.fromWeight=b.weight}
    score.cue('reform');
  }
  function move(dx,dy,dtSeconds,x,y){
    if(act<4||selected||!S)return;
    const speedFrac=hypot(dx,dy)/S;
    const elapsed=clamp(dtSeconds||.016,.004,.1);
    const speed=speedFrac/elapsed;
    const sensitivity=clamp((settings.physics??70)/100,0,1);
    energy*=exp(-9*Math.max(0,t-lastDrag));
    energy+=Math.min(.145,speedFrac)*smooth((speed-(2.1-1.2*sensitivity))/1.95);
    if(t-lastDrag>.16){grip=-1;turn=0}
    lastDrag=last=t;
    if(!active&&energy>.46-.34*sensitivity){
      burst(false,clamp(dx/elapsed/S,-4,4),clamp(-dy/elapsed/S,-4,4));
    }
    if(!active)return;
    if(release>=0){
      // Start from the visible state when a hand catches the returning net.
      caught=t;
      for(const b of nodes){
        b.catchX=b.dx;b.catchY=b.dy;b.catchWeight=b.weight;
        b.x=b.homeX+b.dx;b.y=b.homeY+b.dy;b.vx=b.vy=0;
      }
      release=-1;began=t-.65*amount;dramatic=false;
    }
    const px=(x-X)/S,py=(Y-y)/S;
    if(grip<0){
      let best=Infinity;
      for(let j=0;j<N;j++){
        const b=nodes[j],d=(b.homeX+b.dx-px+dx/S)**2+(b.homeY+b.dy-py-dy/S)**2;
        if(d<best){grip=j;best=d}
      }
    }
    const b=nodes[grip];
    const impulse=settings.inertia*.08/b.mass;
    b.vx+=clamp(dx/S*impulse,-2,2);b.vy-=clamp(dy/S*impulse,-2,2);
    turn=clamp(turn+(py*dx+px*dy)*impulse/S,-4,4);
  }
  function integrate(h,xrange){
    const held=grip>=0&&drag, spring=settings.elasticity*.01,dragK=settings.damping*.01;
    turn*=exp(-h*dragK*1.85);
    for(let j=0;j<N;j++){
      const b=nodes[j], k=b.phase+t*.42*motion;
      let gx=xrange*((j?b.side*b.radial:0)+.095*cos(k));
      let gy=b.restY*.87+.073*sin(k*1.37)+b.jitter;
      if(held&&j===grip){
        gx=clamp((mx-X)/S,-xrange,xrange);gy=clamp((Y-my)/S,-.70,.73);
      }
      const grasp=held&&j===grip,tight=grasp?320:15*spring,damp=grasp?27:4.1*dragK;
      b.ax=(gx-b.x)*tight-b.vx*damp-turn*b.y*6;
      b.ay=(gy-b.y)*tight-b.vy*damp+turn*b.x*6;
      if(mx>=0&&!grasp){
        // Let adjacent clumps follow the hand without collapsing the network.
        const dx=(mx-X)/S-b.x,dy=(Y-my)/S-b.y;
        const f=(held?20:2.2)*settings.gravity*.01*Math.exp(-(dx*dx+dy*dy)*5);
        b.ax+=dx*f;b.ay+=dy*f;
      }
    }
    for(const pair of edges){
      const a=nodes[pair[0]],b=nodes[pair[1]];
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.0001,hypot(dx,dy));
      const rung=pair[1]-pair[0]===1&&pair[0]>0;
      const rest=rung?xrange*1.19:.18+2.66/(N-1);
      const stress=d-rest;
      const strength=(stress*(rung?4:13)*spring+Math.max(0,d-rest*1.55)*82)/d;
      a.ax+=dx*strength;a.ay+=dy*strength;
      b.ax-=dx*strength;b.ay-=dy*strength;
    }
    for(const b of nodes){
      b.vx=clamp(b.vx+b.ax*h/b.mass,-5,5);b.vy=clamp(b.vy+b.ay*h/b.mass,-5,5);
      b.x=clamp(b.x+b.vx*h,-xrange,xrange);b.y=clamp(b.y+b.vy*h,-.7,.73);
      if(Math.abs(b.x)===xrange)b.vx*=-.46;
      if(b.y===-.7||b.y===.73)b.vy*=-.46;
    }
  }
  function step(dt){
    if(!active)return;
    if(act<4){reset();return}
    if(release<0&&N!==settings.clusters)burst(dramatic);
    project();
    if(drag)last=t;else grip=-1;
    if(!inShow()&&t-last>=settings.recallDelay&&release<0)recall();
    if(release>=0&&t-release>=3){reset();return}
    if(release>=0){
      const u=(t-release)/3,c=smooth(u),idx=(1-c)*(trajectory.length-1);
      amount=scaleAtRelease*(1-c);
      for(let j=0;j<N;j++){
        const b=nodes[j];
        b.vx*=exp(-dt*5);
        if(mode==='reverse'){
          const a=trajectory[Math.floor(idx)],z=trajectory[Math.ceil(idx)];
          b.dx=mix(a[3*j],z[3*j],idx%1);b.dy=mix(a[3*j+1],z[3*j+1],idx%1);
          b.weight=mix(a[3*j+2],z[3*j+2],idx%1);
          continue;
        }
        const k=smooth((u-.24*b.h)/.76),arc=sin(Math.PI*k)*motion*b.fromWeight;
        b.weight=b.fromWeight*(1-k);
        b.dx=b.fromX*(1-k)+arc*b.arc;
        b.dy=b.fromY*(1-k)+arc*(mode==='rain'?.9*b.h+.16:Math.abs(b.arc)*.64);
        if(mode==='spiral'){
          const a=tau*k*motion,x=b.dx;
          b.dx=x*cos(a)-b.dy*sin(a);b.dy=x*sin(a)+b.dy*cos(a);
        }
      }
      return;
    }
    const r=span();
    for(let left=Math.min(.11,dt);left>0;left-=1/120)integrate(Math.min(left,1/120),r);
    amount=smooth((t-began)/(dramatic?1.22:.65));
    const catching=smooth((t-caught)/.24);
    for(const b of nodes){
      b.weight=mix(b.catchWeight,amount,catching);
      b.dx=mix(b.catchX,(b.x-b.homeX)*amount,catching);
      b.dy=mix(b.catchY,(b.y-b.homeY)*amount,catching);
    }
    if(t-stamp>=interval)remember();
  }
  // Filaments are rendered through the same warp as the tree so that a tug
  // moves both endpoints and every point between them in the same frame.
  function links(plot){
    if(!active)return;
    for(let j=0;j<=edges.length;j++){
      const a=j?nodes[edges[j-1][0]]:null,b=j?nodes[edges[j-1][1]]:nodes[0];
      const x=a?a.homeX+a.dx:0, y=a?a.homeY+a.dy:.78;
      const dx=b.homeX+b.dx-x,dy=b.homeY+b.dy-y;
      const n=Math.max(18,Math.ceil(hypot(dx,dy)*S*.87));
      const w=Math.max(b.weight,a?a.weight:0);
      const pulse=(t*.47+j*.381)%1;
      for(let l=0;l<=n;l++){
        const u=l/n,curve=sin(Math.PI*u),cx=x+u*dx,cy=y+u*dy;
        const pointer=mx<0?0:Math.max(0,1-hypot(cx*S+X-mx,Y-cy*S-my)/88);
        const sag=curve*(.055*w+.032*pointer*sin(t*14-u*6));
        const light=Math.max(0,1-Math.abs(u-pulse)*17);
        plot(cx,cy-sag,2.4+2*light,(.31+.47*pointer+.74*light)*w,j%3?.7:-1.2);
      }
      plot(b.homeX+b.dx,b.homeY+b.dy,27,w*.68,.74,2);
    }
  }
  function offset(h){
    if(!active)return [0,0];
    const b=nodes[clamp(2*Math.round(h*(N-1)/2)-(h===0?0:1),0,N-1)];
    return [b.dx*S,-b.dy*S];
  }
  return {nodes,links,move,reset,step,activity,burst,recall,offset,
    get broken(){return active},get recovering(){return release>=0},
    get amount(){return amount},get breakAge(){return active?t-began:0}};
})();
