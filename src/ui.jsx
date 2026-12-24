import {GlassActionButton} from './source/glass-action-button'
import React,{useState,useEffect} from 'react'
import {createPortal} from 'react-dom'
import {createRoot} from 'react-dom/client'
import {GlassButton} from './source/glass-button'
import {GlassSlideToConfirm} from './source/glass-slide-to-confirm'
import {RangeSlider} from './source/controls/RangeSlider'
import {Switch} from './source/controls/Switch'
import {GlassTabs} from './source/glass-tabs'
import {GlassSelect} from './source/glass-select'
import {GlassDropdownMenu,GlassDropdownMenuTrigger,GlassDropdownMenuContent,GlassDropdownMenuItem} from './source/glass-dropdown-menu'
import {DATE_REEL} from './source/glass-date-reel'
const card=createRoot($('#memory')),controls=createRoot($('#controls')),clockRoot=createRoot($('#brand'))
const openedAt=new Date(),entered=performance.now()
const pad=n=>String(n).padStart(2,'0')
function dateValues(d){
 const offset=-d.getTimezoneOffset()
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate()),pad(d.getHours()),pad(d.getMinutes()),pad(d.getSeconds()),'UTC'+(offset>=0?'+':'−')+pad(Math.floor(Math.abs(offset)/60))+':'+pad(Math.abs(offset)%60)]
}
const enteredValues=dateValues(openedAt),enteredZone=Intl.DateTimeFormat().resolvedOptions().timeZone
// A display-only version of Date Reel's drum. Calendar and time use separate ranges.
function TimeReel(){
 const [now,tick]=useState(()=>new Date()),[past,toggle]=useState(false)
 useEffect(()=>{
  let handle
  function step(){clearTimeout(handle);tick(new Date());handle=setTimeout(step,1005-Date.now()%1000)}
  step();document.addEventListener('visibilitychange',step)
  return ()=>{clearTimeout(handle);document.removeEventListener('visibilitychange',step)}
 },[])
 const fields=past?enteredValues:dateValues(now),elapsed=Math.floor((performance.now()-entered)/1000)
 const zone=past?enteredZone:Intl.DateTimeFormat().resolvedOptions().timeZone
 const d=past?openedAt:now,days=new Date(d.getFullYear(),d.getMonth()+1,0).getDate()
 const max=[0,12,days,24,60,60],angle=DATE_REEL.angle*180/Math.PI
 const neighbor=(i,val,dir)=>i===0?val+dir:pad((+val+dir-(i<3?1:0)+max[i])%max[i]+(i<3?1:0))
 return <button className="timeReel" onClick={()=>toggle(!past)} aria-label={tr(past?'打开时刻':'本地时间')+' '+fields.join(' ')+' '+zone} title={zone+' · '+tr(past?'当前时间':'进入时间')}>
  <span className="timeLabel">NOËL <i>✧</i> {past?tr('进入时刻'):'CELESTIAL'}</span>
  <span className="drums" style={{'--drum-angle':angle+'deg','--drum-depth':DATE_REEL.depth*DATE_REEL.radius+'em'}}>{fields.map((v,i)=>i===6?<small key={i}>{v}</small>:<span key={i} className={'unit n'+i}><span className="wheel" key={v}><span>{neighbor(i,v,-1)}</span><b>{v}</b><span>{neighbor(i,v,1)}</span></span></span>)}</span>
  {past&&<span className="timeElapsed">{zone}　{tr('停留')} {pad(Math.floor(elapsed/3600))}:{pad(Math.floor(elapsed/60)%60)}:{pad(elapsed%60)}</span>}
 </button>
}
function Letter({i}){
 const personal=i===2||i===5,[row]=useState(()=>personal?null:drawLetter(i))
 const [editing,edit]=useState(i===2),[error,err]=useState('')
 const [value,set]=useState(personal?memories[5][2]:pairOf(row)[0])
 const meaning=personal?'':pairOf(row)[1]===row.zh?tr(row.zh):pairOf(row)[1]
 const [zh,translate]=useState(meaning)
 async function save(first=false){
  const clean=value.trim(),owner=selected
  if(!clean||!personal&&!zh.trim()){err(tr(personal?'请先写下心愿':'请填写祝福与中文释义'));throw Error('empty')}
  const ok=personal?persist('noel.star.1',clean):saveLetter(i,row,clean,zh.trim()===tr(row.zh)?row.zh:zh.trim())
  if(!ok){err(tr('保存失败，请重试'));throw Error('storage')}
  if(personal)memories[5][2]=clean
  if(first){wishComplete();return}
  const b=$('#memory .saveAction').getBoundingClientRect()
  const form=$('#memory form')
  form.inert=true
  await new Promise(done=>setTimeout(done,180))
  setTimeout(()=>{
   if(selected!==owner||!form.isConnected)return
   saveWave={start:t,x:b.left+b.width*.68,y:b.top+b.height/2}
   score.cue('star')
   setTimeout(()=>{if(selected===owner&&form.isConnected)personal?wishComplete():closeBall()},330)
  },340)
 }
 return <><button autoFocus className="close" aria-label={tr('关闭')} onClick={closeBall}>×</button>
 <div className="star">{personal?'♡':'✧'}</div>
 {personal&&<h2>{locale==='ja'?(editing?'願いを書く':'あなたの願い'):(editing?'Make a wish':'Your wish')}</h2>}
 {editing?<form onSubmit={ev=>ev.preventDefault()}>
 <textarea aria-label={tr(personal?'写下心愿':'修改祝福')} placeholder={tr('这个冬天，我希望…')} maxLength={personal?120:240} value={value} onChange={ev=>{set(ev.target.value);err('')}}/>
 {!personal&&<textarea className="translation" aria-label={tr('中文释义')} placeholder={tr('中文释义')} maxLength={240} value={zh} onChange={ev=>{translate(ev.target.value);err('')}}/>}
 <small aria-live="polite" className={error?'error':''}>{error||tr(personal?'仅本机保存 · 随时可再编辑':'保存后固定在此气泡 · 恢复原文后继续随机')}</small>
 {personal&&!memories[5][2]?<GlassSlideToConfirm fillClassName="wishFill" onConfirm={()=>save(true)} errorLabel={tr('写下心愿后再试')}>{tr('滑动许愿')}</GlassSlideToConfirm>:<div className="actions">
 <button type="button" onClick={()=>{if(i===2)closeBall();else{edit(false);err('')}}}>{tr('取消')}</button>
 {!personal&&<button type="button" onClick={()=>{set(row.text);translate(tr(row.zh))}}>{tr('恢复原文')}</button>}
 <GlassActionButton className="saveAction" size="sm" material="tinted" pendingLabel={tr('正在保存')} successLabel={tr('已保存')} errorLabel={tr('重试')} onAction={()=>save()}>{tr('保存修改')}</GlassActionButton></div>}
 </form>:<>
 <button className="quill" aria-label={tr(personal?'编辑心愿':'修改祝福')} title={tr(personal?'编辑心愿':'修改祝福')} onClick={()=>{err('');if(!personal){set(pairOf(row)[0]);translate(meaning)}edit(true)}}>
 <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M3 21 16 8M7 17C6 8 14 4 21 3c-.6 3-1 5-2 7l-5 2h3c-2 3-5 5-10 5Z"/></svg></button>
 <p className={personal?'wishText':settings.latin==='auto'?'poem script':'poem'} lang={personal?'zh-CN':row.lang}>{personal?memories[5][2]:<span>{pairOf(row)[0]}</span>}</p>
 {error&&<small>{error}</small>}
 {!personal&&<small className="meaning">{meaning}</small>}
 </>}
 </>
}
const api={}
const subjects=['氛围','光学','物理','声音','界面语言']
const names=['星云','圣树','许愿','极光','调节']
const opts=labels=>labels.map(label=>({value:label,label:tr(label)}))
const quick={界面语言:[],氛围:['snow','light','aurora'],光学:['bend','scatter','shine'],物理:['physics','bounce'],声音:['volume','droneLevel','impactLevel','transitionLevel','sfx']}
const faces={mi:'MiSans, sans-serif',zhuque:'NoelZhu, FangSong, serif',song:'NoelSong, SimSun, serif',kai:'NoelKai, KaiTi, serif',sans:'"Microsoft Yahei",sans-serif'}
const foreign={classic:'italic 1em Georgia,serif',pen:'1.32em "Pinyon Script",Georgia,serif',roman:'1em "Times New Roman",serif',modern:'300 .95em "Segoe UI",sans-serif'}
function applyStyle(){
 const s=settings,d=document.documentElement.style;liquid.style(s)
 for(const [name,val] of Object.entries({
  face:faces[s.uiFace],han:faces[s.han],foreign:foreign[s.latin]||foreign.classic,ink:s.ink,tracking:s.spacing/100+'em',
  type:s.typeSize+'px',paper:s.paper/100,frost:s.frost+'px',shade:s.shade/100,card:s.cardWidth+'px',
  barWidth:s.barWidth+'px',barHeight:s.barHeight+'px',barRadius:s.barRadius+'px',barOpacity:s.barOpacity/100
 }))d.setProperty('--'+name,val)
 $('#chapter').hidden=!s.chapterVisible;$('#brand').hidden=!s.clockVisible
 if(!s.stars)shots.length=0
 if(!gl)canvas.style.filter='brightness('+s.brightness+'%)'
}
applyStyle()
const themeList=[]
try{
 for(const [name,value] of JSON.parse(localStorage.getItem(savedKey)||localStorage.getItem('noel.celestial2.themes')||'[]'))themeList.push([name,readStyle(value)])
}catch{}
const locked=new Set()
function randomValue([,v,lo,hi,,step=1]){
 const u=Math.random()
 if(typeof v==='boolean')return v
 if(typeof v==='string'){
  if(!lo)return '#'+[0,2,4].map(i=>Math.round(parseInt(v.slice(i+1,i+3),16)*(.75+Math.random()*.25)).toString(16).padStart(2,'0')).join('')
  const keys=Object.keys(lo)
  return keys[Math.floor(u*keys.length)]
 }
 const a=Math.round((v-lo)/step),b=Math.round((hi-v)/step)
 return v+step*Math.round((u<.5?-a:b)*Math.abs(2*u-1)*.68)
}
function Studio({close,alter,startLab}){
 const [section,pick]=useState(startLab?'玻璃':act===2?'星云':'圣诞树'),[msg,report]=useState(''),[name,type]=useState(''),[,update]=useState(0)
 const group=sections[section]
 useEffect(()=>{
  const active=document.querySelector('.studio .rail button[aria-pressed=true]')
  if(active)active.scrollIntoView({block:'nearest',inline:'center'})
 },[section])
 useEffect(()=>{const handle=setTimeout(()=>report(''),3500);return ()=>clearTimeout(handle)},[msg])
 function preview(part){
  if(inShow()){secretTime=-100;finalStage=0;universe.recall();score.act(7)}
  if(part==='星云'){if(act!==2)go(2);holdCloud(true)}
  else if(part==='扫荡'||part==='极光'){go(5)}
  else if(['圣诞树','主星','气泡','物理','流星','信笺'].includes(part)&&act!==6)go(6)
  if(part==='物理')universe.burst(false)
  if(part==='圣诞树'&&universe.broken)universe.recall()
  if(part==='气泡')scatter()
  if(part==='流星')meteor(3)
 }
 function choose(part){
  pick(part);report('')
  if(part==='星云')preview(part)
  else if(act<4&&['圣诞树','主星','气泡','物理','流星','极光','信笺','扫荡'].includes(part))preview('圣诞树')
 }
 function randomize(page){
  const patch={}
  for(const [k,row] of Object.entries(page||paramsByKey)){
   if(locked.has(k)||(!page&&(k in sections.声音||k in sections.界面||k in sections.信笺)))continue
   if(['cloudCore','nebulaColor','cloudEdge'].includes(k))continue
   patch[k]=randomValue(row)
  }
  if(cloudColors[patch.cloudPalette]){
    const keys=['cloudCore','nebulaColor','cloudEdge'];keys.forEach((k,i)=>{if(!locked.has(k))patch[k]=cloudColors[patch.cloudPalette][i]})
   }
   alter(patch);report('已随机搭配，锁定项保持不变')
 }
 function save(){
  const title=name.trim()
  if(!title)return report('请先给方案取名')
  if(themeList.some(([n])=>n===title))return report('已有同名方案，请换个名字')
  const next=[...themeList,[title,{...settings}]]
  if(!persist(savedKey,JSON.stringify(next)))return report('浏览器未允许保存，请导出备份')
  themeList.push(next.at(-1));type('');report('已保存在此浏览器')
 }
 async function loadFile(file){
  if(!file)return
  try{
   if(file.size>65536)throw Error()
   const style=readStyle(JSON.parse(await file.text()))
   alter(style);report('已应用导入的方案')
  }catch{report('无法读取这份方案，原有设置未变')}
 }
 function exportFile(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}))
  a.download='Noel-Celestial-V4.0.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 function item(k){
  const [label,v,lo,hi,unit='%',step=1]=paramsByKey[k],x=settings[k],pin=locked.has(k)
  const bind={value:x,'aria-label':tr(label),onChange:ev=>alter({[k]:ev.target.value})}
  return <div className="setting" data-param={k} key={k}>
   <button className="pin" aria-pressed={pin} title={tr(pin?'允许随机改变':'锁定，随机时保留')} aria-label={tr('锁定')+tr(label)} onClick={()=>{if(pin)locked.delete(k);else locked.add(k);update(n=>n+1)}}>
    <svg width="14" height="16" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.35"><rect x="3" y="8" width="10" height="8" rx="2"/><path d={pin?'M5 8V5a3 3 0 0 1 6 0v3':'M5 8V5a3 3 0 0 1 6 0'}/></svg>
   </button>
   <label><span>{tr(label)}</span>
   {typeof v==='boolean'?<input aria-label={tr(label)} type="checkbox" checked={x} onChange={ev=>alter({[k]:ev.target.checked})}/>:
    typeof v==='number'?<><input type="range" {...bind} onChange={ev=>alter({[k]:+ev.target.value})} min={lo} max={hi} step={step} style={{'--fill':(x-lo)/(hi-lo)*100+'%'}}/><output>{x}{locale!=='zh'&&/[一-龥]/.test(unit)?unit.includes('秒')?' s':'':unit}</output></>:
    lo?<select {...bind}>{Object.entries(lo).map(([value,text])=><option key={value} value={value}>{tr(text)}</option>)}</select>:
    <><input className="hex" key={x} aria-label={tr(label)+tr('色值')} defaultValue={x} maxLength={7} onKeyDown={ev=>{if(ev.key==='Enter')ev.target.blur()}} onBlur={ev=>{const str=ev.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(str))alter({[k]:'#'+str.replace('#','').toLowerCase()});else ev.target.value=x}}/><input type="color" {...bind}/></>}
   </label>
   <button className="reset" disabled={v===x} title={tr('恢复此项')} aria-label={tr('恢复')+tr(label)} onClick={()=>alter({[k]:v})}>↺</button>
  </div>
 }
 return createPortal(<aside className="studio" aria-label={tr('高级定制')}>
  <header><div><small>NOËL　/　MY UNIVERSE</small><h2>{tr('定制自己的圣诞树')}</h2></div>
   <button className="finish" onClick={close}>{tr('完成')}</button></header>
  <div className="workbench">
   <div className="rail">{[...Object.keys(sections),'我的方案'].map(n=><button key={n} aria-pressed={section===n} onClick={()=>choose(n)}>{tr(n)}</button>)}</div>
   <div className={'fields'+(section==='星云'?' cloudFields':'')} key={section}>
    {group?<><div className="groupName"><strong>{tr(section==='玻璃'?'液态玻璃实验室':section)}</strong>
     {section==='玻璃'&&<button onClick={()=>alter(liquid.defaults)}>{tr('恢复材质')}</button>}
     {['星云','扫荡','极光','物理','气泡','流星','圣诞树'].includes(section)&&<button onClick={()=>{
      if(section==='星云')alter({seed:1+Math.floor(Math.random()*99999)})
      preview(section)
     }}>{tr(({星云:'重新生成',扫荡:'播放扫荡',极光:'播放极光',物理:'预览解体',气泡:'重新分布',流星:'召唤流星',圣诞树:'查看圣树'})[section])}</button>}
    </div>
    {section==='玻璃'&&<div className="materialShelf" role="group" aria-label={tr('玻璃')}>
     {Object.entries(liquid.finishes).map(([name,patch],i)=><button key={name} aria-pressed={Object.keys(patch).every(k=>settings[k]===patch[k])}
      onClick={()=>{alter(patch);report(tr(name))}}><i aria-hidden="true" className={'sampleLens lens'+i}/>{name==='极光玻璃'&&locale==='zh'?'极光':tr(name)}</button>)}
    </div>}
    {section==='信笺'&&<div className="sample"><em>Under the stars</em>{tr('愿你的每个梦都有星光。')}</div>}
    {section==='星云'?<div className="cloudGrid">{['nebula','cloudPalette','nebulaDensity','nebulaSize','nebulaSpeed','arms','tilt','thickness','gas','core','fluidity','disturb','returnRate','gravity','seed','cloudCore','nebulaColor','cloudEdge'].map(item)}</div>:section==='雪花'?<>
     {Object.keys(group).slice(0,10).map(item)}
     <div className="groupName"><strong>{tr('窗景与积雪')}</strong></div>
     {Object.keys(group).slice(10).map(item)}
     <div className="rowActions"><button onClick={()=>fillSnow(0)}>{tr('清除积雪')}</button>
      <button onClick={()=>{alter({windowSnow:true,bank:settings.bank||100});fillSnow(1)}}>{tr('立即堆满')}</button></div>
    </>:Object.keys(group).map(item)}
    <div className="rowActions"><button onClick={()=>randomize(group)}>{tr('随机本页')}</button>
     <button onClick={()=>alter(Object.fromEntries(Object.keys(group).map(k=>[k,baseStyle[k]])))}>{tr('恢复本页默认')}</button></div>
    </>:<div className="presets">
     <strong>{tr('我的方案')}</strong><p>{tr('只保存外观、动画和声音设置。心愿和祝福单独保留在浏览器中。')}</p>
     <form onSubmit={ev=>{ev.preventDefault();save()}}><input value={name} maxLength={36} onChange={ev=>type(ev.target.value)} placeholder={tr('为这片星空取名')} aria-label={tr('方案名称')}/><button>{tr('保存')}</button></form>
     {themeList.map(([title,value])=><button className="pickTheme" key={title} onClick={()=>{alter(value);report(tr('已应用')+'「'+title+'」')}}>{title}<span>{tr('应用')}</span></button>)}
     <div className="rowActions"><button onClick={exportFile}>{tr('导出当前方案')}</button>
      <button onClick={()=>$('#themeFile').click()}>{tr('导入方案')}</button><input id="themeFile" type="file" hidden accept=".json" onChange={ev=>{loadFile(ev.target.files[0]);ev.target.value=''}}/></div>
     <button onClick={()=>{alter(baseStyle);report('当前参数已全部重置')}}>{tr('恢复全部默认')}</button>
    </div>}
   </div>
  </div>
  <footer><span role="status">{tr(msg||'锁定单项，随机时保持不变')}</span><button onClick={()=>randomize()}>{tr('✧　随机宇宙')}</button></footer>
 </aside>,document.body)
}
function Tools(){
 const [opened,change]=useState(false),[tab,pick]=useState('氛围'),[,refresh]=useState(0)
 const [advanced,setAdvanced]=useState(false),[startLab,setLab]=useState(false)
 function alter(patch){
  if(Object.values(patch).some(x=>x==null))return
  if(Object.keys(patch).length===1&&!('theme' in patch)&&('sceneTop' in patch||'sceneMid' in patch||'sceneBottom' in patch))patch.theme='custom'
  if(Object.keys(patch).length===1&&!('palette' in patch)&&('auroraLow' in patch||'auroraMid' in patch||'auroraHigh' in patch))patch.palette='custom'
  if(Object.keys(patch).length===1){
   if(cloudColors[patch.cloudPalette])[patch.cloudCore,patch.nebulaColor,patch.cloudEdge]=cloudColors[patch.cloudPalette]
   if('cloudCore' in patch||'nebulaColor' in patch||'cloudEdge' in patch)patch.cloudPalette??='custom'
   if(patch.nebula==='multi')patch.arms=5
   if(patch.nebula==='spiral')patch.arms=2
   if('arms' in patch&& !patch.nebula&&['multi','spiral'].includes(settings.nebula))patch.nebula=patch.arms===2?'spiral':'multi'
  }else if(['cloudCore','nebulaColor','cloudEdge'].some(k=>k in patch)&&!patch.cloudPalette)patch.cloudPalette='custom'
  Object.assign(settings,patch);applyStyle();refresh(x=>x+1)
  if(!persist(styleKey,JSON.stringify(settings)))tell('浏览器未允许保存 · 设置仅本次有效')
 }
 function expand(v,animate=true){
   menu=v
   liquid.dismiss(!v&&opened&&animate,()=>{change(v);setAdvanced(false)})
 }
 function customize(lab=false){
  setLab(lab===true)
  if(act===1){score.unlock();go(6)}
  if(act===2)holdCloud(true)
  setAdvanced(true)
 }
 function hideAll(){expand(false);document.body.classList.add('quiet-screen')}
 api.lab=()=>{expand(true);customize(true)};api.studio=()=>{expand(true);customize()};api.optics=()=>{pick('光学');expand(true)};api.hide=()=>expand(false)
 api.sound=()=>score.mute()
 api.refresh=()=>refresh(x=>x+1)
 function route(label){
  if(act===1&&label!=='调节')score.unlock()
  if(label==='调节'){expand(!opened);return}
  if(inShow()){secretTime=-100;finalStage=0;universe.recall();noticeUntil=0;score.act(7)}
  expand(false,false)
  if(label==='星云'){go(2);holdCloud(true);return}
  if(act<4){soft.clear();born=t-2}
  if(label==='许愿'){if(act<4)go(6);openBall(balls[2])}
  if(label==='圣树'){if(universe.broken)universe.recall();go(6)}
  if(label==='极光')go(5)
 }
 const scene=act===2?'星云':act===5?'极光':act>=3?'圣树':null
 const choices=tab==='氛围'?['theme','palette','nebula','cloudPalette']:tab==='光学'?['star']:[]
 return <>{opened&&advanced&&<Studio startLab={startLab} close={()=>expand(false)} alter={alter}/>}{opened&&!advanced&&<div className="panel">
 <GlassTabs aria-label={tr('控制中心')} size="md" className="categories" highlightClassName="navLens" options={opts(subjects)} value={tab} onValueChange={pick}/>
 {tab==='界面语言'&&<div className="language">{[['zh','简体中文'],['ja','日本語'],['en','English']].map(([id,name])=><button key={id} aria-pressed={locale===id} onClick={()=>{locale=id;persist('noel.v3.locale',id);localizeScene();refresh(n=>n+1);clockRoot.render(<TimeReel/>)}}>{name}</button>)}</div>}
 {choices.map(k=><GlassSelect key={k} className="option-select" label={tr(paramsByKey[k][0])} options={Object.entries(paramsByKey[k][2]).map(([value,label])=>({value,label:tr(label)}))} value={settings[k]} onValueChange={v=>{
   alter({[k]:v})
   if(v&&(k==='nebula'||k==='cloudPalette')){if(act===1)score.unlock();if(act!==2)go(2);holdCloud(true)}
  }}/>)}
 {quick[tab].map(k=><RangeSlider key={k} theme="dark" label={tr(paramsByKey[k][0])} min={0} max={paramsByKey[k][3]} value={settings[k]} onChange={v=>alter({[k]:v})} color="#accfda" restFrost={.47+settings.glassFrost*.0024} refraction={.37*settings.bend} magnification={.0015*settings.glassDepth} lensScale={.76+.0015*settings.glassPress} motionStretch={reduced.matches?0:4.2*settings.glassStretch/100} pressBounce={reduced.matches?0:.31*settings.bounce/100} dispersion={.138*settings.glassSplit/100} rimIntensity={.374*settings.glassEdge/100}/>)}
 {tab==='物理'&&[['flow','流体透镜'],['stars','流星'],['rotate','自动旋转']].map(([k,label])=><Switch color="#94c9c1" key={k} theme="dark" label={tr(label)} checked={settings[k]} onChange={v=>alter({[k]:v})}/>)}
 {tab==='光学'&&<button className="labDoor" onClick={()=>customize(true)}><i aria-hidden="true" className="sampleLens lens4"/>{tr('液态玻璃实验室')}<span aria-hidden="true">›</span></button>}
 {tab==='声音'&&<div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'center'}}>
    <span className="soundPreview"><GlassButton size="sm" onClick={()=>{score.unlock();score.cue('preview')}}>{tr('试听转场')}</GlassButton></span>
    <GlassButton size="sm" onClick={api.sound}>{tr('静音 / 恢复　M')}</GlassButton>
  </div>}
 <div className="actions"><GlassDropdownMenu>
 <GlassDropdownMenuTrigger>{tr('更多操作 ﹀')}</GlassDropdownMenuTrigger><GlassDropdownMenuContent side="top">
 <GlassDropdownMenuItem onSelect={()=>{expand(false);go(1)}}>{tr('重播')}</GlassDropdownMenuItem>
 <GlassDropdownMenuItem onSelect={()=>{alter(baseStyle);tell('已恢复默认参数')}}>{tr('恢复默认')}</GlassDropdownMenuItem>
 <GlassDropdownMenuItem onSelect={()=>{expand(false);shareNoel()}}>{tr('分享圣诞树')}</GlassDropdownMenuItem>
 <GlassDropdownMenuItem onSelect={fullscreen}>{tr('切换全屏')}</GlassDropdownMenuItem>
 <GlassDropdownMenuItem onSelect={hideAll}>{tr('隐藏界面')}</GlassDropdownMenuItem>
 </GlassDropdownMenuContent></GlassDropdownMenu>
 <button className="customize" onClick={customize}>{tr('高级定制')}</button>
 <button className="done" onClick={()=>expand(false)}>{tr('完成')}</button></div>
 </div>}
 <nav aria-label={tr('场景菜单')} onClickCapture={ev=>{const b=ev.target.closest("button");if(!b||b.textContent!==tr(opened?"调节":scene))return;if(act===2&&!pinned&&!opened)holdCloud(true);if((act===3||universe.broken)&&!opened)route("圣树");if(opened&&b.textContent===tr("调节")){ev.preventDefault();ev.stopPropagation();expand(false)}}}><GlassTabs aria-label={tr('场景')} size="lg" className="sceneBar" highlightClassName="navLens" options={opts(names)} value={opened?'调节':scene} onValueChange={route}/></nav></>
}
function wakeInterface(){document.body.classList.remove('quiet-screen')}
document.addEventListener('pointerdown',ev=>{if(document.body.classList.contains('quiet-screen')){ev.preventDefault();ev.stopPropagation();wakeInterface()}},true)
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')wakeInterface()},true)
clockRoot.render(<TimeReel/>)
controls.render(<Tools/>)
let opening=0
window.ui={lab:()=>api.lab?.(),studio:()=>api.studio?.(),refresh:()=>api.refresh?.(),optics:()=>api.optics?.(),card:i=>card.render(i<0?null:<Letter key={++opening} i={i}/>),hide:()=>api.hide?.(),sound:()=>api.sound?.()}


