  // The sub stays centred. Only the upper partials move in stereo.
  // All frequencies are in Hz and all scheduled times use AudioContext time.
  const resonance=(()=>{
    let hum,hit,fx,core,colour,shade,body,glint,lastRoot=0
    let lastClock=-1,lastStep=-1,anticipation=0
    const pulses=[]
    const tones=[],marks=new Set()
    // Use a fifth over G minor so the sub never falls below 32 Hz.
    const rootHz={dmin:36.708,bb:43.654,gm:36.708,a:41.203,am:41.203,c:32.703,f:43.654,em:41.203}
    const enabled=()=>hum&&!failed&&!muted&&!paused
    const wave=values=>ctx.createPeriodicWave(new Float32Array(values.length),Float32Array.from(values))
    function init(){
      hum=gain(music,0);hit=gain(effects,0);fx=gain(effects,0)
      levels.push({node:hum,key:'droneLevel',scale:1},{node:hit,key:'impactLevel',scale:1},{node:fx,key:'transitionLevel',scale:1})
      balances()
      core=gain(hum,0);colour=gain(hum,0)
      shade=ctx.createBiquadFilter();shade.type='lowpass';shade.frequency.value=180;shade.Q.value=.85;shade.connect(colour)
      body=wave([0,1,.28,.115,.055,.018])
      glint=wave([0,1,.037,.13,.025,.076,.008,.016])
      const reed=wave([0,0,.77,.49,.39,.18,.13,.094,.061,.03,.022])
      for(const side of [0,-1,1]){
        const osc=ctx.createOscillator()
        osc.frequency.value=rootHz.dmin
        if(!side){osc.setPeriodicWave(wave([0,1,.36,.19,.045]));osc.connect(core)}
        else{
          osc.setPeriodicWave(reed)
          osc.detune.value=side*6.4
          const drift=ctx.createOscillator(),depth=gain(osc.detune,side*2.6)
          drift.frequency.value=1/9;drift.connect(depth);drift.start()
          if(ctx.createStereoPanner){
            const p=ctx.createStereoPanner();p.pan.value=.49*side;osc.connect(p);p.connect(shade)
          }else osc.connect(shade)
        }
        tones.push(osc);osc.start()
      }
    }
    // Fade live tails on a manual cut, also removing queued notes from the previous scene.
    function cancel(){
      if(!hum)return
      const now=ctx.currentTime
      for(const item of active){
        if(item.out!==hit&&item.out!==fx)continue
        const p=item.env.gain
        if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now)
        else{const v=p.value;p.cancelScheduledValues(now);p.setValueAtTime(v,now)}
        p.setTargetAtTime(0,now,.036)
        item.src.stop(now+.18)
      }
      pulses.length=0;lastStep=-1
    }
    function setRoot(f,now,glide=.16){
      if(f===lastRoot)return
      for(const osc of tones)osc.frequency.setTargetAtTime(f,now,glide)
      lastRoot=f
    }
    // Short chest register, longer tuned body, and a very soft skin transient.
    // The lows of the song itself are left alone.
    function strike(at,f,power){
      if(pulses.some(t=>Math.abs(t-at)<.14))power*=.58
      pulses.push(at)
      note(hit,f*2,at,.285*power,.009,.54,0,body,131,.064)
      note(hit,f,at+.023,.202*power,.055,1.94,0,body,f*1.42,.184)
      note(hit,172,at,.23*power,.007,.31,0,'wind',560)
    }
    function crystal(at,m,v,p=0,d=2.5){
      const f=hz(m)
      note(fx,f,at,v,.023,d,p,glint,0,.068,p*.4)
      note(fx,f*2.004,at+.016,v*.18,.065,d*.57,-p)
    }
    function arc(at,notes,spacing,v,side=.48){
      notes.forEach((n,j)=>crystal(at+j*spacing,n,v*(1-.11*j),side*(j%2?1:-1)))
    }
    function drawIn(at,d,v){
      for(const p of [-1,1]){
        note(fx,1480,at,.116*v,d*.84,d+.18,p*.78,'wind',145,0,p*.04)
        note(fx,146.83,at,.032*v,d*.86,d+.33,.46*p,body,73.41,0,.09*p)
      }
    }
    function enter(n,old){
      if(!hum)return
      const at=ctx.currentTime+.009
      anticipation=0;lastStep=-1
      // End of the visual sweep is not a second musical downbeat.
      if(n===7&&old===5)return
      cancel();marks.clear();lastClock=-1
      if(n===1){
        core.gain.setTargetAtTime(0,at,.06);colour.gain.setTargetAtTime(0,at,.09)
        return
      }
      if(!enabled())return
      if(n===2){
        setRoot(rootHz.dmin,at,.05)
        note(fx,554,at,.076,.006,.42,0,null,272)
        crystal(at+.076,76,.04,-.21,3.5)
        crystal(at+.39,69,.024,.45,3.1)
        strike(at+.028,rootHz.dmin,.62)
        breath(fx,at+.09,1.93,.072,-.81)
      }else if(n===3){
        strike(at,rootHz.gm,.46)
        arc(at+.042,[50,57,65,70],.1875,.044)
        breath(fx,at,1.78,.078,.7)
      }else if(n===4){
        strike(at,rootHz.a,.79)
        arc(at+.064,[45,52,61,69,76],.115,.057)
        breath(fx,at,1.25,.085,-.56)
      }else if(n===5){
        const d=Math.min(7,sweepDuration()),p=settings.sweepFrom==='right'?.92:-.92
        note(fx,1550,at,.102,d*.51,d*.81,p,'wind',196,0,-p)
        note(fx,319,at+d*.37,.089,d*.17,d*.59,-p,'wind',1870,0,p*.29)
        arc(at+.035,[57,64,69],.28,.04,p)
      }else if(n===7){
        strike(at,rootHz.dmin,.38)
        crystal(at+.08,69,.033,-.31)
        breath(fx,at,.96,.065,.55)
      }
    }
    function finaleHit(){
      if(!enabled())return
      cancel();marks.clear();lastClock=-1
      const now=ctx.currentTime+.008
      strike(now,rootHz.a,.78);drawIn(now+.19,1.29,.98)
      strike(now+1.61,rootHz.dmin,1.05)
      arc(now+1.67,[50,57,65,76],.094,.062,.8)
    }
    function interact(name,at){
      const c=harmony
      switch(name){
        case 'stay':
          crystal(at,c[3],.034,-.3,2.1)
          crystal(at+.136,c[2],.029,.35,2.8)
          break
        case 'settle':
          // A manual skip settles the sweep without replaying the main downbeat.
          if(position()<44.5||position()>45.6){
            breath(fx,at,.75,.057,-.34)
            crystal(at+.02,c[4],.026,.24,1.6)
          }
          break
        case 'preview':
          drawIn(at,.83,.81)
          strike(at+.9,lastRoot||rootHz.dmin,1)
          arc(at+.96,[c[1],c[2],c[3],c[4]],.146,.046,.6)
          break
        case 'open':
          breath(fx,at,.61,.071,.54,true)
          arc(at,[c[4]+12,c[3],c[2]],.122,.045,.3)
          break
        case 'close':
          if(scene!==1){crystal(at+.02,c[3],.026,.33);breath(fx,at,.66,.066,-.58)}
          break
        case 'wish':
          arc(at,[c[2],c[3],c[4]+12,c[5]+12],.175,.061)
          strike(at+.09,lastRoot||36.708,.25)
          break
        case 'awaken':
          strike(at,lastRoot||36.708,.34);arc(at,[50,69,76],.065,.052)
          break
        case 'resonate':
          strike(at,lastRoot||36.708,.57);drawIn(at,1.02,.68)
          arc(at,[50,57,65,69,76],.109,.057)
          break
        case 'crack':
          if(finale>=0)break
          strike(at,lastRoot||36.708,.69)
          for(const p of [-1,1])note(fx,283,at,.11,.02,1.16,0,'wind',2600,0,p)
          arc(at,[c[4]+12,c[3]+12,c[2]+12,c[3]],.064,.051,.86)
          break
        case 'reform':
          if(finale>=0)break
          drawIn(at,1.05,.72)
          arc(at,[c[1],c[2],c[3],c[4],c[5]],.213,.043,.65)
          strike(at+1.04,lastRoot||36.708,.41)
          break
        default:return false
      }
      return true
    }
    // Predict to audio time so the hit does not depend on a paint frame landing on a beat.
    function accents(s,now){
      if(s<lastClock-.55)marks.clear()
      lastClock=s
      function once(beat,fn){
        if(marks.has(beat)||beat-s>.23||s-beat>.25)return
        marks.add(beat);fn(now+Math.max(.003,beat-s))
      }
      once(43.37,at=>drawIn(at,1.07,.76))
      once(45,at=>{
        strike(at,rootHz.dmin,1.1)
        breath(fx,at+.017,2.73,.12,-.92)
        crystal(at+.09,81,.027,.41,4.1)
      })
      once(67.7,at=>drawIn(at,1.11,.62))
      once(69,at=>{
        strike(at,rootHz.gm,.86)
        arc(at+.08,[43,50,58,65,69,74],.375,.037,.77)
        crystal(at+2.25,81,.034,.12,3.8)
      })
      once(92.05,at=>{breath(fx,at,1.71,.063,.52);crystal(at+.95,64,.029,-.34,3.6)})
    }
    function step(n,e){
      if(!enabled()||n===1||ctx.state!=='running')return
      const now=ctx.currentTime
      if(now-lastStep<.015)return
      lastStep=now
      const showing=finale>=0,clock=position()
      const s=showing?finale:n===2?e%18:n===3?18+e:n===4?(e<3?35+e:36+(e-3)%2):clock
      const chord=showing?(s<2.5?'a':climax[Math.floor((s-2.5)/(35/12))]):changes[Math.floor(s/3)]
      setRoot(rootHz[chord]||36.708,now)
      if(!showing){
        if(clock>=0)accents(clock,now)
        if(n===2&&!pinned&&e>=16.68&&e<17.9&&!anticipation){
          const d=18-e
          for(const p of [-1,1]){
            note(fx,645,now,.068,d*.81,d+.16,p*.86,'wind',105,0,p*.06)
            note(fx,146.83,now,.026,d*.86,d+.26,p*.6,body,146.83+p*9,0,0)
          }
          anticipation=1
        }else if(n===3&&e>=15.87&&e<16.9&&!anticipation){
          const d=17-e
          drawIn(now,d,.63)
          note(fx,329.63,now,.028,d*.92,d+.25,-.49,glint,311.13,0,.12)
          note(fx,440,now+d*.21,.022,d*.69,d+.1,.5,glint,415.3,0,.06)
          anticipation=1
        }else if(n===4&&e>=2.23&&e<3&&!selected&&!taps&&!menu&&!anticipation){
          drawIn(now,3.1-e,.49);anticipation=1
        }
      }
      const dragEnergy=drag?.body?clip(Math.hypot(flowX,flowY)*.68):0
      const turn=clip(Math.abs(spin)*.42+dragEnergy)
      const dip=(a,b,c)=>s<a||s>=c?1:s<b?1-.97*clip((s-a)/(b-a)):.03+.97*clip((s-b)/(c-b))
      const veil=showing?.46:clock>=0?dip(43.7,44.54,45.48)*dip(68.1,68.82,69.38):1
      const focus=selected?.41:1
      const strength=showing?.56:n===2?1:n===3?.81:n===4?.77:s<45?.97:s<93?.47:.72
      const pump=1-.28*Math.exp(-7*(s%1.5))
      for(let i=pulses.length-1;i>=0;i--)if(pulses[i]<now-.32)pulses.splice(i,1)
      const w=veil*focus*strength*(pulses.some(t=>t<now+.07)?.34:1)*pump
      const breath=1+.16*Math.sin(now*1.047)+.087*Math.sin(now*4.189)
      const tau=s>43.72&&s<45?.049:.13
      core.gain.setTargetAtTime(.132*w*breath,now,tau)
      colour.gain.setTargetAtTime(.057*w*breath*(1+.32*turn),now,tau)
      shade.frequency.setTargetAtTime((selected?115:196)+146*turn+34*Math.sin(now*.87)+(n===5?80:0),now,.16)
    }
    return {init,cancel,enter,step,interact,finaleHit}
  })()
