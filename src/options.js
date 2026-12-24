// 同一张参数表用于面板、重置和导入校验。数字依次为默认值、下限、上限、单位、步长。
const hanFonts={mi:'MiSans',zhuque:'朱雀仿宋',song:'思源宋体',kai:'霞鹜文楷',sans:'现代黑体'}
const sections={
 场景:{
  theme:['场景主题','black',{midnight:'午夜蓝',violet:'星云紫',frost:'冰川银',ocean:'深海幽蓝',rose:'玫瑰星尘',gold:'黑金圣夜',forest:'森林墨绿',wine:'暮色酒红',black:'纯黑深空',custom:'自定义渐变'}],
  sceneTop:['天顶颜色','#0a1429'],sceneMid:['夜空中间色','#0a1120'],sceneBottom:['地平线颜色','#040711'],brightness:['整体亮度',100,20,180],vignette:['边缘暗角',18,0,100],
  skyDensity:['星空密度',100,0,240],skyLight:['星点亮度',100,0,250],depth:['景深对比',100,0,170]
 },
 圣诞树:{
  rotate:['自动旋转',true],turnRate:['转动速度',68,0,400],turnSign:['旋转方向','forward',{forward:'正向',back:'反向'}],
  treeDensity:['粒子密度',115,20,150],treeScale:['树高',103,60,119],treeWidth:['树冠宽度',100,60,145],
  tiers:['枝叶层数',10,5,18,' 层'],ribbons:['灯带数量',3,0,6,' 条'],lampColor:['灯光颜色','#ffcf83'],light:['灯光亮度',124,0,160],
  spark:['闪烁幅度',85,0,150],twinkle:['闪烁速度',78,0,200],reflection:['地面倒影',100,0,180]
 },
 主星:{
  star:['星冠形态','bethlehem',{living:'流动星光',polaris:'北极星',bethlehem:'伯利恒八芒',crystal:'冰晶',nova:'新星',halo:'光环'}],
  starColor:['星光颜色','#ffdfad'],starSize:['主星大小',155,40,180],starLight:['核心亮度',56,0,220],starRay:['星芒长度',195,20,220],
  starPulse:['呼吸速度',200,0,230],starTrail:['运动拖影',240,0,240],starInertia:['运动惯性',117,0,200]
 },
 星云:{
  nebula:['星云形态','spiral',{spiral:'双臂旋涡',multi:'多臂旋涡',bar:'棒旋星系',ellipse:'椭圆星系',disk:'黑洞吸积盘',orion:'猎户星云',rose:'玫瑰星云',eye:'星之瞳',butterfly:'蝴蝶星云',vortex:'引力漩涡',ocean:'星海',random:'随机宇宙'}],
  cloudPalette:['星云色系','sea',{sea:'星海',genesis:'创世',oracle:'神谕',north:'北境',rose:'蔷薇',sun:'日冕',moon:'月蚀',abyss:'深渊',custom:'自定义'}],
  cloudCore:['核心颜色','#fff7ec'],cloudEdge:['边缘颜色','#5869da'],thickness:['空间厚度',100,10,200],fluidity:['流体强度',100,0,200],disturb:['扰动强度',100,0,200],returnRate:['恢复速度',100,30,220],
  seed:['星云种子',1,1,99999,''],nebulaColor:['星尘颜色','#91c9ff'],nebulaDensity:['粒子密度',110,20,150],nebulaSize:['扩散范围',100,60,145],
  gas:['气体浓度',100,0,180],core:['核心亮度',100,0,180],nebulaSpeed:['旋转速度',45,-200,200],arms:['旋臂数量',2,2,8,' 条'],tilt:['倾斜角度',25,0,85,'°'],gravity:['局部引力',100,0,200]
 },
 雪花:{
  snow:['落雪密度',150,0,150],snowRate:['雪阵频率',100,0,250],snowLight:['雪花亮度',118,0,250],snowSize:['大小',145,30,220],
  snowLength:['雪丝长度',85,0,250],snowStreak:['长条占比',16,0,100],snowSpeed:['下落速度',88,0,250],wind:['风向 · 左右',10,-100,100],
  sway:['摇摆幅度',135,0,200],snowBlur:['失焦程度',125,0,200],
  windowSnow:['窗边积雪',true],bank:['积雪厚度',100,0,180],fluff:['积雪蓬松度',100,15,180],deposit:['积雪速度',100,0,250],glints:['雪晶闪烁',65,0,150],bounceLight:['环境反光',85,0,180],rime:['玻璃冰霜',55,0,160],brush:['扫雪力度',100,0,200]
 },
 流星:{
  stars:['开启流星',true],meteorDensity:['流星密度',100,0,300],meteorRate:['出现频率',100,0,300],meteorLight:['流星亮度',100,0,250],
  meteorSize:['星体大小',100,30,250],meteorLength:['尾迹长度',100,10,250],meteorSpeed:['飞行速度',100,25,250],
  meteorDirection:['飞行方向','left',{random:'随机',left:'左下',right:'右下',down:'垂直'}],meteorColor:['流星颜色','#ffefd4'],meteorSplit:['碎裂概率',26,0,100]
 },
 极光:{
  palette:['极光色系','borealis',{borealis:'北境',lilac:'丁香',jade:'翡翠',ice:'冰川蓝',pink:'玫瑰粉',gold:'香槟金',rainbow:'极地彩虹',silver:'月光银',violet:'梦幻蓝紫',custom:'自定义渐变'}],
  auroraLow:['光幕底色','#139173'],auroraMid:['光幕中间色','#3387ac'],auroraHigh:['光幕顶色','#543397'],aurora:['极光亮度',122,0,160],auroraLayers:['光幕层数',2,1,3,' 层'],
  auroraHeight:['高度',100,40,160],auroraSpeed:['漂移速度',100,0,250],auroraDrift:['风向 · 左右',0,-100,100],auroraWave:['波动幅度',100,0,200]
 },
 气泡:{
  orbs:['祝福数量',9,1,10,' 颗'],orbSize:['气泡大小',95,60,160],orbOpacity:['不透明度',90,20,100],orbSpread:['分布范围',100,45,100],
  orbSpeed:['漂浮速度',75,0,220],orbMove:['浮动范围',100,0,200],orbWobble:['扭动幅度',100,0,200],orbDepth:['远近差异',100,0,150]
 },
 信笺:{
  han:['中文字体','mi',hanFonts],latin:['外文字体','auto',{auto:'八语花体',classic:'古典衬线',pen:'花体手书',roman:'罗马正体',modern:'现代无衬线'}],
  ink:['文字颜色','#fff3de'],typeSize:['正文字号',26,16,38,' px'],spacing:['字间距',1,0,12,''],cardWidth:['信笺宽度',446,350,660,' px'],
  frost:['背景虚化',9,0,30,' px'],shade:['背景暗度',36,0,85],paper:['信笺底色浓度',76,20,100]
 },
 物理:{
  physics:['解体灵敏度',88,0,100],clusters:['星团数量',15,7,25,' 簇',2],elasticity:['弹性',100,40,180],damping:['阻尼',100,40,180],
  inertia:['甩动惯性',112,30,180],recallDelay:['自动归位',10,3,30,' 秒'],recallMode:['归位方式','gravity',{gravity:'引力回归',spiral:'螺旋回归',rain:'星雨回归',reverse:'时光逆流',random:'随机回归'}]
 },
 扫荡:{
  sweepFrom:['波源位置','star',{star:'主星',center:'画面中央',top:'上方',bottom:'下方',left:'左侧',right:'右侧'}],
  sweepSeconds:['持续时间',7,4,12,' 秒'],sweepSpeed:['传播速度',100,60,180],sweepPower:['牵引强度',100,0,180],sweepWarp:['空间扭曲',100,0,180],
  sweepBounce:['回弹力度',100,0,200],sweepCount:['波纹数量',2,1,3,' 道']
 },
 玻璃:{
  flow:['流体透镜',true],bend:['折射',100,0,180],scatter:['散射',115,0,180],shine:['高光',68,0,180],bounce:['回弹',100,0,100],
  glassOpacity:['玻璃浓度',100,20,100],glassEdge:['边缘厚度',100,30,200],glassFusion:['融合距离',100,0,200],
  glassDepth:['透镜厚度',105,0,200],glassSplit:['边缘色散',85,0,200],glassReflect:['环境反射',88,0,180],glassShadow:['投影浓度',90,0,160],
  glassFrost:['面板磨砂',85,0,180],glassTone:['极光染色',42,0,150],glassStretch:['弹性拉伸',100,0,160],glassPress:['按压形变',100,0,160],glassPull:['拖拽跟随',100,0,160]
 },
 界面:{
  uiFace:['界面字体','mi',hanFonts],barWidth:['状态栏长度',568,400,860,' px'],barHeight:['状态栏高度',54,44,76,' px'],
  barRadius:['状态栏圆角',30,8,38,' px'],barOpacity:['常驻不透明度',78,30,100],clockVisible:['时间滚轮',true],chapterVisible:['中英章节',true]
 },
 声音:{
  volume:['背景音乐',60,0,100],sfx:['交互音效',65,0,100],droneLevel:['持续低鸣',62,0,100],impactLevel:['低频冲击',72,0,100],transitionLevel:['场景转场',68,0,100],
  windVolume:['风雪声',55,0,100],bellVolume:['钟声',75,0,100],reverb:['空间混响',60,0,100]
 }
}
const cloudColors={sea:['#fff7ec','#91c9ff','#5869da'],genesis:['#fff4fc','#be88ff','#e055ad'],oracle:['#fffbed','#ffcf84','#a57139'],north:['#eafffc','#63ebc5','#4893ff'],rose:['#ffe6e1','#ff95ab','#a23961'],sun:['#fff7c4','#ffae47','#e35134'],moon:['#ffffff','#bdcde1','#546da5'],abyss:['#d3caff','#6658df','#512982']}
const paramsByKey=Object.assign({},...Object.values(sections))
const baseStyle=Object.fromEntries(Object.entries(paramsByKey).map(([key,row])=>[key,row[1]]))
const styleKey='noel.celestial31.style',savedKey='noel.celestial3.themes'
function readStyle(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('格式错误')
 const clean={}
 for(const [key,[,value,lo,hi,,step=1]] of Object.entries(paramsByKey)){
  if(!Object.hasOwn(obj,key))continue
  const x=obj[key]
  if(typeof x!==typeof value|| (typeof value==='number'&&(!Number.isInteger(x)||x<lo||x>hi||(x-lo)%step))||
    (typeof value==='string'&&!(lo?Object.hasOwn(lo,x):/^#[0-9a-f]{6}$/i.test(x))))throw Error('参数无效')
  clean[key]=x
 }
 if(!Object.keys(clean).length)throw Error('没有可用的样式')
 return {...baseStyle,...clean}
}
const settings={...baseStyle,seed:1+Math.floor(Math.random()*99999)}
try{Object.assign(settings,readStyle(JSON.parse(localStorage.getItem(styleKey))))}catch{}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)}
