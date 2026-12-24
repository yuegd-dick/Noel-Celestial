// V5 Noctilucent score, interactive cues and resonance.
const score = (() => {
  'use strict'
  let ctx, output, music, effects, air, hiss, choir, failed = false
  let scene = 1, paused = false, muted = false, effectBells, levels
  let finale = -1, suspended
  let slide, axis = 0, moved = -100
  const active = new Set(), last = new Map()
  const hz = m => 440 * 2 ** ((m-69)/12)
  const clip = x => Math.min(1,Math.max(0,x))
  const chords = {
    dmin:[38,50,57,65,69,76], dor:[38,50,57,65,71,76], g:[31,50,59,62,69,74],
    c:[36,48,55,64,71,74], f:[29,48,57,64,69,77], bb:[34,50,57,62,65,72],
    a:[33,52,57,61,71,76], d:[38,50,57,66,69,76], bm:[35,50,57,62,69,78],
    em:[28,47,55,62,71,78], dsus:[38,50,57,64,69,74], gm:[31,50,58,65,70,74]
  }
  chords.am=[33,52,55,60,64,69]
  // AFTERGLOW_TRANSPORT
  // RESONANCE_ENGINE
  const openingChord = [null,'dmin','dmin','dmin','a','dsus','d','d']
  let harmony = chords.dmin
  function gain(out,value) {
    const g=ctx.createGain();g.gain.value=value;g.connect(out);return g
  }
  function noise(channels,seconds,fall) {
    const b=ctx.createBuffer(channels,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate)
    let rng=5010
    for (let c=0;c<channels;c++) {
      const a=b.getChannelData(c)
      for (let i=0;i<a.length;i++) {
        rng=(Math.imul(rng,1664525)+1013904223)>>>0
        a[i]=(rng/2147483648-1)*(1-i/a.length)**fall
      }
    }
    return b
  }
  function balances() {
    if (!ctx||failed) return
    for(const level of levels){
      const value=clip(settings[level.key]/100)*level.scale
      if(value!==level.value)level.node.gain.setTargetAtTime(level.value=value,ctx.currentTime,.033)
    }
  }
  function mix() {
    if (!ctx||failed) return
    if(paused||muted){resync=true;resonance.cancel()}
    balances()
    clearTimeout(suspended)
    output.gain.setTargetAtTime(paused||muted?0:.87,ctx.currentTime,.027)
    if (paused||muted) {
      suspended=setTimeout(()=>{if(paused||muted)ctx.suspend().catch(()=>{})},215)
    } else if(ctx.state!=='running') ctx.resume().catch(()=>{})
  }
  function unlock() {
    if(failed)return
    try {
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
        output=gain(ctx.destination,0)
        const limiter=ctx.createDynamicsCompressor()
        limiter.threshold.value=-14;limiter.knee.value=9;limiter.ratio.value=7
        limiter.attack.value=.004;limiter.release.value=.25;limiter.connect(output)
        music=gain(limiter,0);effects=gain(limiter,0)
        const hall=ctx.createConvolver(), velvet=ctx.createBiquadFilter(), pre=ctx.createDelay()
        hall.buffer=noise(2,3.7,3.7);pre.delayTime.value=.042;velvet.frequency.value=5100
        music.connect(pre);effects.connect(gain(pre,.67))
        const send=ctx.createBiquadFilter()
        send.type='highpass';send.frequency.value=150;send.Q.value=.65
        pre.connect(send);send.connect(hall)
        const wet=gain(limiter,0),windLevel=gain(music,0)
        hall.connect(velvet);velvet.connect(wet)
        effectBells=gain(effects,0)
        levels=[
          {node:music,key:'volume',scale:1},{node:effects,key:'sfx',scale:1},
          {node:wet,key:'reverb',scale:.62},{node:windLevel,key:'windVolume',scale:1.82},
          {node:effectBells,key:'bellVolume',scale:4/3}
        ]
        const wave=a=>ctx.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a))
        choir=wave([0,1,.19,.13,.32,.21,.05,.015,.051,.027])
        hiss=noise(1,6,0)
        const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
        wind.buffer=hiss;wind.loop=true;filter.type='bandpass';filter.frequency.value=390;filter.Q.value=.84
        air=gain(windLevel,0);wind.connect(filter);filter.connect(air);wind.start();prepare();resonance.init()
      }
      mix()
    } catch(err) {
      failed=true
      if(ctx)ctx.close().catch(()=>{})
    }
  }
  function damp(group,fade=.16) {
    if(!ctx||failed)return
    const now=ctx.currentTime
    for(const item of active){
      if(group&&item.group!==group)continue
      const a=item.env.gain
      a.cancelScheduledValues(now);a.setTargetAtTime(0,now,fade/5)
      item.src.stop(now+fade+.01);active.delete(item)
    }
    if(!group||group===effects)slide=null
  }
  // Transient, held and reverse swells share one lifetime, including cancelled future cues.
  function note(out,f,at,v,attack,len,pan=0,shape=null,from=0,hold=0,panEnd=pan) {
    if(active.size>=116||v<=0)return
    const src=shape==='wind'?ctx.createBufferSource():ctx.createOscillator()
    let tail=src
    if(shape==='wind'){
      src.buffer=hiss;src.loop=true
      tail=ctx.createBiquadFilter();tail.type='bandpass';tail.Q.value=1.18;src.connect(tail)
    }else if(shape)src.setPeriodicWave(shape)
    const pitch=tail.frequency
    pitch.setValueAtTime(from||f,at)
    if(from)pitch.exponentialRampToValueAtTime(f,at+Math.min(len*.75,attack*1.6+.085))
    const env=gain(out,0),a=env.gain
    if(ctx.createStereoPanner&&(pan||panEnd)){
      const stereo=ctx.createStereoPanner()
      stereo.pan.setValueAtTime(pan,at);stereo.pan.linearRampToValueAtTime(panEnd,at+len*.82)
      tail.connect(stereo);stereo.connect(env)
    }else tail.connect(env)
    a.setValueAtTime(0,at)
    a.linearRampToValueAtTime(v,at+attack)
    if(hold>attack)a.linearRampToValueAtTime(v*.8,at+hold)
    a.exponentialRampToValueAtTime(.00001,at+len)
    const item={src,env,out,at,group:out===effectBells?effects:out}
    active.add(item)
    src.onended=()=>{active.delete(item);src.disconnect();env.disconnect();if(slide===item)slide=null}
    src.start(at);src.stop(at+len+.02)
    return item
  }
  function chime(out,m,at,v,pan=0,glass=true) {
    const f=hz(m)
    out=effectBells
    note(out,f,at,v,.009,glass?4.4:3.35,pan)
    note(out,f*2.002,at,v*.28,.005,1.85,-pan*.6)
    note(out,f*(glass?2.706:3.008),at,v*.102,.002,.87,pan)
  }
  function breath(out,at,d,v,pan,reverse=false){
    note(out,reverse?1880:430,at,v,d*(reverse?.77:.19),d,pan,'wind',reverse?220:2400,d*.53,-pan)
  }
  function act(n){
    const previousScene=scene
    if(n===5)freeTime=38
    else if(n===7&&(scene<5||finale>=0))freeTime=nocturne
    else if(n<5)freeTime=0
    if(n<=5||scene<5)resync=true
    if(n===1)fadeOut()
    scene=n;finale=-1;harmony=chords[openingChord[n]]
    damp(music,n===1?.15:.59)
    if(n===1){damp(effects);last.clear()}
    else if(n===2) damp(effects,.32)
    resonance.enter(n,previousScene)
    if(ctx&&!failed)air.gain.setTargetAtTime(n===1?0:n<5?.005:.018,ctx.currentTime,.5)
  }
  function update(n,elapsed,dt){
    if(n!==scene)act(n)
    balances()
    if(finale>=0){
      finale+=dt
      if(finale>=finaleDuration){finale=-1;freeTime=nocturne;dt=0}
    }
    follow(n,elapsed,dt)
    resonance.step(n,elapsed)
  }
  const aliases={secret:'open',holiday:'wish',break:'crack',restore:'reform',burst:'star',collect:'star'}
  const gaps={preview:2.1,hover:.16,press:.068,slide:.03,tab:.082,switch:.11,pop:.12,meteor:1.25,sweep:1.4}
  function cue(raw,pan=axis,value=.5) {
    const name=aliases[raw]||raw
    if(name==='finale'){finale=0;freeTime=0;resonance.finaleHit();return}
    if(!ctx||failed||muted||paused)return
    if(name==='meteor'&&scene<7)return
    const at=ctx.currentTime+.007
    if(at-(last.get(name)??-5)<(gaps[name]??.26))return
    last.set(name,at)
    if(resonance.interact(name,at))return
    const c=harmony,root=c[1]+12,f=hz(c[4]+12)
    const run=(notes,delay,v,side=pan)=>notes.forEach((m,i)=>chime(effects,m,at+delay*i,v,side*Math.cos(i*.67)))
    switch(name){
      case 'hover':note(effects,f*1.5,at,.017,.019,.42,pan);break
      case 'press':
        note(effects,f,at,.079,.004,.38,pan,null,f*1.18)
        note(effects,f*2.59,at,.021,.002,.16,-pan)
        break
      case 'tab':
        note(effects,f,at,.072,.039,.63,pan,null,f*(pan<0?1.46:.72))
        note(effects,f*2,at+.082,.026,.004,.36,-pan)
        break
      case 'slide':{
        const pitch=hz(root+5+value*12),now=ctx.currentTime
        if(!slide||now-moved>.13||now-slide.start>8){
          slide=note(effects,pitch,at,.029,.046,.49,pan,choir)
          if(!slide)return
          slide.start=now
        }
        const a=slide.env.gain
        a.cancelScheduledValues(now)
        a.setTargetAtTime(.03,now,.03)
        a.setTargetAtTime(0,now+.063,.045)
        slide.src.frequency.setTargetAtTime(pitch,now,.043)
        slide.src.stop(now+.36);moved=now
        break
      }
      case 'switch':run(value?[root,c[4]+12]:[c[4]+12,root],.067,.047);break
      case 'pop':note(effects,f,at,.072,.052,.56,pan,null,.43*f);breath(effects,at,.26,.087,pan,true);break
      case 'midnight':run([38,50,57,62,74],.68,.086);break
      case 'meteor':note(effects,f,at,.018,.043,1.68,.86,null,f*2,-1,-.8);break
      case 'star':run([c[4]+12,c[5]+12],.096,.042);break
    }
  }
  const widgets='button,[role=radio],[role=tab],[role=switch],[role=combobox],[role=menuitem],[role=option],input[type=checkbox]'
  const tracks='[role=slider],input[type=range],.cursor-grab'
  let tracking=null
  function pos(ev){axis=clip(ev.clientX/Math.max(1,innerWidth))*1.5-.75}
  document.addEventListener('pointerover',ev=>{
    const el=ev.target.closest(widgets)
    if(!el||el.matches('#drop,#crown,#balls button,#skip,#stay')||el.closest('.soundPreview')||el.closest('.sceneBar')||el.contains(ev.relatedTarget)||ev.pointerType==='touch'||ev.buttons)return
    pos(ev);cue('hover')
  },true)
  function unlockInteraction(){
    if(document.getElementById("boot"))return
    if(!ctx||(!muted&&!paused&&ctx.state!=='running'))unlock()
  }
  document.addEventListener('touchend',()=>{if(ctx&&!muted&&!document.hidden){
    if(paused&&!lost){paused=false;mix();return}
    if(!paused&&ctx.state!=='running')mix()
  }},{passive:true})
  document.addEventListener('pointerdown',ev=>{
    unlockInteraction();pos(ev);tracking=ev.target.closest(tracks)
  },true)
  document.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' ')unlockInteraction()},true)
  document.addEventListener('pointermove',ev=>{
    if(!tracking||!ev.buttons)return
    const r=tracking.getBoundingClientRect()
    cue('slide',axis,clip((ev.clientX-r.x)/Math.max(1,r.width)))
  },true)
  for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>tracking=null,true)
  document.addEventListener('click',ev=>{
    const el=ev.target.closest(widgets)
    if(!el||el.matches('#crown,#drop,#balls button,#skip,#stay')||el.closest('.soundPreview')||el.closest('.sceneBar')&&!el.matches(':last-of-type')||el.closest(tracks))return
    if(el.matches('[role=radio],[role=tab]')||el.closest('nav,[role=radiogroup]'))cue('tab')
    else if(el.matches('[role=switch],input[type=checkbox]'))cue('switch',axis,el.checked??(el.getAttribute('aria-checked')!=='true'))
    else if(el.matches('[aria-haspopup],[role=combobox]'))cue('pop')
    else cue('press')
  },true)
  return {preload,unlock,act,update,cue,position,
    mute(value=!muted){muted=!!value;if(muted){damp()}mix();return muted},
    pause(value){paused=!!value;if(paused){damp()}mix()}
  }
})()


