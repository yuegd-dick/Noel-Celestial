const languages=['中文','English','日本語','Français'], langCodes=['zh-CN','en','ja','fr']
const greetings={
 0:[
 ['每一片雪，都记得它从哪一颗星出发。','Every snowflake remembers the star it came from.','雪のひとひらも、生まれた星を覚えている。','Chaque flocon se souvient de son étoile.'],
 ['愿第一场雪落下时，你正好有空抬头。','May you have time to look up when the first snow falls.','初雪の日、ふと空を見上げる余裕がありますように。','Que la première neige te laisse le temps de lever les yeux.'],
 ['愿你遇见一个人，肯陪你绕远路去踩新雪。','May someone take the long way home with you, just to walk in fresh snow.','新雪を踏むために、一緒に遠回りしてくれる人に出会えますように。','Que quelqu’un fasse un détour avec toi, juste pour marcher dans la neige fraîche.'],
 ['今天不赶路。听一听雪落在围巾上的声音。','No rush today. Listen to the snow landing on your scarf.','今日は急がずに。マフラーに雪が降る音を聞いてみよう。','Rien ne presse. Écoute la neige se poser sur ton écharpe.']],
 1:[
 ['愿今夜的月光，也落在你想念的人窗前。','May tonight’s moonlight reach the window of the one you miss.','今夜の月明かりが、会いたい人の窓辺にも届きますように。','Que la lune éclaire aussi la fenêtre de la personne qui te manque.'],
 ['如果夜很长，就让星星陪你把话说完。','If the night runs long, the stars will stay for the rest of your story.','長い夜には、星たちが最後まで話を聞いてくれるよ。','Si la nuit se prolonge, les étoiles resteront pour écouter la fin de ton histoire.'],
 ['愿今晚合上眼睛，梦里就有一片海。','Close your eyes tonight. May the sea find you in your dreams.','今夜、目を閉じたら夢の中に海が広がりますように。','Ferme les yeux ce soir. Que la mer te rejoigne en rêve.'],
 ['送你一弯月亮，挂在睡不着的窗边。','Here’s a crescent moon for your window on sleepless nights.','眠れない夜の窓辺に、三日月をひとつ贈ります。','Voici un croissant de lune à suspendre à ta fenêtre les nuits sans sommeil.']],
 3:[
 ['把这一年的辛苦留在雪地里。明天醒来，路又是新的。','Leave the weight of the year in the snow. A fresh path awaits you tomorrow.','一年の疲れを雪に預けよう。明日はまた新しい道。','Laisse dans la neige le poids de cette année. Demain, le chemin sera neuf.'],
 ['愿新的一年，你有勇气说出真正想要的生活。','May the new year give you the courage to say what you really want from life.','新しい年、自分の望む暮らしを言葉にする勇気が持てますように。','Que la nouvelle année te donne le courage de dire quelle vie tu désires.'],
 ['今年没做完的事，留一点给春天也好。','It’s all right to save some unfinished things for spring.','今年できなかったことは、少し春に残してもいい。','Tu peux garder pour le printemps ce que tu n’as pas eu le temps de finir.'],
 ['圣诞快乐。谢谢你走了这么远，来到这里。','Merry Christmas. Thank you for coming all this way.','メリークリスマス。ここまで来てくれてありがとう。','Joyeux Noël. Merci d’avoir fait tout ce chemin.']],
 4:[
 ['世界再大，也愿有一盏灯知道你回来的方向。','However far you travel, may a light always guide you home.','どんなに遠くへ行っても、帰り道を照らす灯りがありますように。','Où que tu ailles, qu’une lumière te guide vers la maison.'],
 ['愿回家时，锅里有热汤，桌边有你的座位。','May you come home to soup on the stove and a place at the table.','帰ったら、温かいスープとあなたの席がありますように。','Qu’à ton retour, une soupe chaude et une place à table t’attendent.'],
 ['愿你爱的人，都赶得上今晚的末班车。','May everyone you love catch the last train tonight.','大切な人がみんな、今夜の終電に間に合いますように。','Que tous ceux que tu aimes attrapent le dernier train ce soir.'],
 ['愿平常的一顿晚饭，也有节日的笑声。','May an ordinary supper be filled with holiday laughter.','いつもの食卓にも、お祝いの日の笑い声が響きますように。','Que les rires de fête résonnent même aux dîners ordinaires.']]
}
let language=0,custom={}
const pages={0:0,1:0,3:0,4:0}
try{language=clamp(parseInt(localStorage.getItem('noel.lang'))||0,0,3);const edits=JSON.parse(localStorage.getItem('noel.edits'));if(edits&&typeof edits==='object'&&!Array.isArray(edits))custom=edits}catch{}
function persist(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}


// A pair remains together when a reader writes their own translation.
// Legacy key order is preserved so the original edits survive a rebuild.
const nightLetters=Object.entries(greetings).flatMap(([i,rows])=>rows.flatMap((row,n)=>row.slice(1).map((text,j)=>({
  key:i+'.'+n+'.'+(j+1),zhKey:i+'.'+n+'.0',lang:langCodes[j+1],text,zh:row[0]
}))))
const additionalLetters=[
 ['it','Che ogni fiocco di neve ti porti una buona notizia.','愿每一片雪花都为你捎来好消息。'],
 ['it','Ti auguro un Natale con le mani calde e il cuore leggero.','愿你的圣诞节，手心温暖，心里轻盈。'],
 ['it','Lascia un posto a tavola per la meraviglia.','给惊喜也留一个餐桌上的位置。'],
 ['it','Anche la notte più lunga finisce con un’alba.','最长的夜，也会迎来黎明。'],
 ['it','Che il vento ti riporti una voce cara.','愿风把熟悉的声音带回你身旁。'],
 ['it','Una piccola luce basta per ritrovare il sentiero.','一点微光，就足以让你重新找到小径。'],
 ['de','Ich wünsche dir einen Abend, der nach Zimt duftet.','愿你的夜晚有肉桂的香气。'],
 ['de','Möge dein Fenster heute voller Sterne sein.','愿今夜繁星落满你的窗。'],
 ['de','Ich wünsche dir Zeit für alles, was dir am Herzen liegt.','愿你有时间，去做一切在乎的事。'],
 ['de','Möge dich ein Lied aus deiner Kindheit nach Hause begleiten.','愿一首儿时的歌陪你回家。'],
 ['de','Manchmal beginnt das Glück mit einem leisen Klopfen.','有时幸福始于一阵轻轻的敲门声。'],
 ['de','Der Schnee macht die Welt für einen Augenblick still.','雪让整个世界安静了片刻。'],
 ['es','Que tengas mil razones para volver a sonreír.','愿你有一千个重新微笑的理由。'],
 ['es','Que la noche te regale un cielo sin nubes.','愿夜晚赠你一片无云的天空。'],
 ['es','Ojalá te abracen antes de que sientas frío.','愿你还没觉得冷，就有人拥抱你。'],
 ['es','Guarda una estrella para los días de lluvia.','留一颗星，给往后的雨天。'],
 ['es','Que tu casa se llene de risas y olor a pan.','愿你家里满是笑声和面包香。'],
 ['es','Brindemos por los lugares que todavía no conocemos.','为我们还没去过的地方，干杯。'],
 ['ko','오늘 밤은 걱정도 잠시 쉬어 가길.','愿今夜，连烦恼也歇一歇。'],
 ['ko','함께 웃을 수 있는 겨울이 되기를 바라요.','愿这个冬天，我们能一起欢笑。'],
 ['ko','두 손에 따뜻한 차 한 잔을 건네요.','把一杯热茶递到你手心。'],
 ['ko','새해에는 더 자주 하늘을 올려다봐요.','新的一年，我们多抬头看看天空吧。'],
 ['ko','눈 내린 골목 끝에서 반가운 얼굴을 만나길.','愿你在落雪的小巷尽头，遇见想见的面孔。'],
 ['ko','당신의 작은 용기가 봄에 꽃피기를.','愿你小小的勇气，在春天开花。'],
 ['pt','Que a manhã chegue devagar no dia de Natal.','愿圣诞节的清晨来得慢一点。'],
 ['pt','Que nunca te falte uma canção para dançar.','愿你总有一首歌可以随之起舞。'],
 ['pt','Há um pouco de verão em cada abraço.','每一个拥抱都藏着一点夏天。'],
 ['pt','Que os teus sonhos encontrem asas nesta noite.','愿你的梦想今夜长出翅膀。'],
 ['pt','Que cada despedida traga a promessa de um reencontro.','愿每一次告别都带着重逢的约定。'],
 ['pt','Que a primeira luz do ano encontre paz no teu coração.','愿新年的第一束光照见你心中的安宁。']
]
additionalLetters.forEach(([lang,text,zh],i)=>nightLetters.push({lang,text,zh,key:'letter-'+i}))
let recentLetters=[],lastLang=''
function drawLetter(orb){
 const pinned=nightLetters.find(item=>item.key===custom['saved-'+orb])
 if(pinned)return pinned
 const options=nightLetters.filter(item=>!recentLetters.includes(item.zh)&&item.lang!==lastLang)
 const languages=[...new Set(options.map(item=>item.lang))]
 lastLang=languages[Math.floor(Math.random()*languages.length)]
 const choices=options.filter(item=>item.lang===lastLang)
 const picked=choices[Math.floor(Math.random()*choices.length)]||nightLetters[0]
 recentLetters=[...recentLetters.slice(-10),picked.zh]
 return picked
}
function pairOf(row){
 return [custom[row.key]||row.text,custom['translation-'+row.key]||custom[row.zhKey]||row.zh]
}
function saveLetter(orb,row,text,zh){
 const before={...custom}
 if(text===row.text&&zh===row.zh){
   delete custom[row.key];delete custom['saved-'+orb]
   if(custom[row.zhKey])custom['translation-'+row.key]=row.zh
   else delete custom['translation-'+row.key]
 }else{
   custom[row.key]=text;custom['translation-'+row.key]=zh;custom['saved-'+orb]=row.key
 }
 if(persist('noel.edits',JSON.stringify(custom)))return true
 custom=before;return false
}
