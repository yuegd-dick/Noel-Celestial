  // Umbra V5 / Noctilucent, 80 bpm. The tree can wait indefinitely for the start of the aurora.
  const bar=3, loopEnd=141, showAt=142, nocturne=93
  let master,filter,buffer,playing,started=0,offset=0,mode='',reading=false,freeTime=0
  let resync=true
  const changes='dmin dmin dmin dmin bb bb gm gm dmin bb gm a dmin dmin a dmin bb gm a dmin am bb a gm bb dmin c gm em a a dmin am bb gm dmin f gm a dmin bb gm am bb gm a a'.split(' ')
  const climax=['dmin','bb','gm','a','bb','c','dmin','am','dmin','bb']
  // The cue clock follows the actual source between scene cuts. When silent,
  // retain the same timeline so that muted playback and visual previews work.
  function position(){
    if(scene<5||finale>=0)return -1
    if(!playing||mode!=='story'||paused||muted||ctx.state!=='running')return freeTime
    const s=offset+ctx.currentTime-started
    return s<loopEnd?s:nocturne+(s-nocturne)%(loopEnd-nocturne)
  }
  // Independent sustain buffers keep the main arrangement intact. On the last
  // beat crossfade into the audio immediately preceding the next loop head.
  const beds={}
  function sustain(kind,start,end){
    if(beds[kind])return beds[kind]
    const sr=buffer.sampleRate,len=(end-start)*sr,fade=Math.round(sr*(start?.38:.72))
    const bed=ctx.createBuffer(buffer.numberOfChannels,len,sr)
    for(let k=0;k<buffer.numberOfChannels;k++){
      const src=buffer.getChannelData(k),dst=bed.getChannelData(k)
      dst.set(src.subarray(start*sr,end*sr))
      for(let i=0;i<fade;i++){
        const a=i/(fade-1)*Math.PI/2
        dst[len-fade+i]=dst[len-fade+i]*Math.cos(a)+(start?src[start*sr-fade+i]*Math.sin(a):0)
      }
    }
    return beds[kind]=bed
  }
  function prepare(){
    filter=ctx.createBiquadFilter()
    filter.type='lowpass';filter.frequency.value=17500;filter.Q.value=-3
    master=gain(music,.93);filter.connect(master)
  }
  // Offsets stay on the original score clock even if the network is late.
  const segments = {
    snow: {base:0, duration:40},
    aurora: {base:36, duration:105},
    stars: {base:showAt, duration:30.5}
  }
  // Decode independently of the gesture-gated playback context.
  const lengths=/*TRACK_BYTES*/null
  async function preload(progress){
    const decoder=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100)
    const total=Object.values(lengths).reduce((a,b)=>a+b,0)
    function report(){
      const bytes=Object.values(segments).reduce((n,t)=>n+(t.received||0),0)
      progress(Math.min(99,Math.floor(100*bytes/total)))
    }
    async function load(key){
      const track=segments[key]
      if(track.sound)return
      for(let attempt=0;attempt<4;attempt++){
        const controller=new AbortController()
        let timer
        function heartbeat(){
          clearTimeout(timer)
          timer=setTimeout(()=>controller.abort(),30000)
        }
        try{
          heartbeat()
          const response=await fetch('media/'+key+'.mp3?v=81',{signal:controller.signal,cache:attempt?'reload':'default'})
          if(!response.ok)throw Error(response.status)
          const reader=response.body?.getReader()
          let bytes
          if(reader){
            const data=new Uint8Array(lengths[key])
            track.received=0
            for(;;){
              const {done,value}=await reader.read()
              if(done)break
              heartbeat()
              data.set(value,track.received)
              track.received+=value.length
              report()
            }
            if(track.received!==data.length)throw Error('Incomplete download')
            bytes=data.buffer
          }else bytes=await response.arrayBuffer()
          clearTimeout(timer)
          const b=await new Promise((ok,fail)=>decoder.decodeAudioData(bytes,ok,fail))
          if(Math.abs(b.duration-track.duration)>.1)throw Error('Incomplete track')
          if(key==='aurora'){
            for(let k=0;k<b.numberOfChannels;k++){
              const data=b.getChannelData(k),n=Math.round(.006*b.sampleRate)
              const head=(nocturne-track.base)*b.sampleRate
              for(let i=0;i<n;i++){
                data[data.length-1-i]*=i/n
                data[head+i]*=i/n
                data[head-1-i]*=i/n
              }
            }
          }
          track.sound=b
          track.received=lengths[key]
          report()
          return
        }catch(error){
          clearTimeout(timer)
          controller.abort()
          track.received=0
          report()
          if(attempt===3)throw error
          await new Promise(resolve=>setTimeout(resolve,800*2**attempt))
        }
      }
    }
    report()
    const results=await Promise.allSettled(Object.keys(segments).map(load))
    if(results.some(r=>r.status==='rejected'))throw Error('Audio unavailable')
    progress(100)
  }
  function fadeOut(d=.18){
    if(!playing)return
    const {src,env}=playing,now=ctx.currentTime
    env.gain.cancelScheduledValues(now)
    env.gain.setTargetAtTime(0,now,d/5)
    src.stop(now+d+.03)
    playing=null
  }
  function transport(kind,pos,base){
    const now=ctx.currentTime
    let expected=offset+now-started
    const end=kind==='hold'?18:kind==='waiting'?38:loopEnd
    const start=kind==='hold'?0:kind==='waiting'?36:nocturne
    if(kind!=='show'&&expected>=end){
      expected=start+(expected-start)%(end-start)
    }
    const align=resync
    resync=false
    // Never chase individual slow frames. Only align on scene cuts or resume.
    if(playing&&playing.track===buffer&&mode===kind&&(!align||Math.abs(pos-expected)<.42))return
    fadeOut(.22)
    const src=ctx.createBufferSource(),env=gain(filter,0)
    const bed=kind==='hold'||kind==='waiting'
    src.buffer=bed?sustain(kind,start,end):buffer
    src.connect(env)
    if(kind!=='show'&&(bed||base===36)){
      src.loop=true;src.loopStart=bed?0:start-base;src.loopEnd=bed?end-start:end-base
    }
    src.onended=()=>{src.disconnect();env.disconnect()}
    env.gain.setTargetAtTime(1,now,.033)
    src.start(now,bed?pos-start:pos-base)
    playing={src,env,track:buffer};mode=kind;started=now;offset=pos
  }
  function follow(n,elapsed,dt){
    if(n>=5&&finale<0){
      freeTime+=dt
      if(freeTime>=loopEnd)freeTime=nocturne+(freeTime-nocturne)%(loopEnd-nocturne)
    }
    if(!ctx||failed||paused||muted||n===1)return
    const key=finale>=0?'stars':n<5?'snow':'aurora'
    const track=segments[key]
    buffer=track.sound
    const held=n===2&&pinned,show=finale>=0
    const waiting=n===4&&elapsed>=3.1
    const pos=show?showAt+finale:held?elapsed%18:n===2?elapsed:n===3?18+elapsed:
      n===4?(elapsed<3?35+elapsed:36+(elapsed-3)%2):freeTime
    const name = show?(finale<2.5?'a':climax[Math.floor((finale-2.5)/(35/12))]):changes[Math.floor(pos/bar)]
    harmony=chords[name]||chords.dmin
    if(reading!==!!selected){
      reading=!!selected
      filter.frequency.setTargetAtTime(reading?1650:17500,ctx.currentTime,reading?.16:.24)
      master.gain.setTargetAtTime(reading?.44:.93,ctx.currentTime,.18)
    }
    transport(show?'show':held?'hold':waiting?'waiting':'story',pos,track.base)
  }



