let locale='zh'
try{locale=localStorage.getItem('noel.v3.locale')||'zh'}catch{}
const copyMap=new Map()
function words(list){
 for(const row of list.trim().split('\n')){
  const [zh,en,ja]=row.split('|')
  copyMap.set(zh,{en,ja})
 }
}
function tr(s){return copyMap.get(s)?.[locale]??s}
words(`
液态玻璃实验室|Liquid Glass Lab|液体ガラス実験室
水晶|Crystal|水晶
液态|Liquid|液体
冰霜|Frost|霜
黑曜石|Obsidian|黒曜石
极光玻璃|Aurora|オーロラ
透镜厚度|Lens depth|レンズの厚さ
边缘色散|Dispersion|色分散
环境反射|Reflections|環境反射
投影浓度|Shadow|影の濃さ
面板磨砂|Panel frost|すりガラス
极光染色|Aurora tint|極光の色
弹性拉伸|Stretch|伸縮
按压形变|Pressure|押し込み
拖拽跟随|Drag follow|追従
恢复材质|Reset glass|初期化
氛围|Mood|雰囲気
光学|Optics|光学
物理|Physics|物理
声音|Sound|サウンド
界面语言|Language|表示言語
圣树|Tree|ツリー
许愿|Wish|願い
调节|Settings|設定
高级定制|Customize|詳細設定
完成|Done|完了
更多操作 ﹀|More ﹀|その他 ﹀
静音 / 恢复　M|Mute / unmute · M|消音 / 解除 · M
分享圣诞树|Share tree|ツリーを共有
链接已复制|Link copied|リンクをコピーしました
复制网址|Copy link|リンクをコピー
重播|Replay|再生し直す
恢复默认|Reset|初期化
切换全屏|Fullscreen|全画面
隐藏界面|Hide controls|画面を隠す
我的方案|My styles|マイ設定
定制自己的圣诞树|Design your Christmas tree|自分だけのクリスマスツリー
重新生成|Regenerate|再生成
播放扫荡|Send wave|波を再生
播放极光|Preview aurora|オーロラを再生
预览解体|Scatter|分解
重新分布|Shuffle|再配置
召唤流星|Call a meteor|流れ星を呼ぶ
查看圣树|Show tree|ツリーを見る
愿你的每个梦都有星光。|May starlight fill your dreams.|夢に星の光が届きますように。
随机本页|Shuffle page|このページをランダムに
恢复本页默认|Reset page|このページをリセット
只保存外观、动画和声音设置。心愿和祝福单独保留在浏览器中。|Styles include visuals, motion and audio. Wishes and letters stay in your browser.|外観・動き・音のみ保存します。願いと手紙はブラウザに残ります。
为这片星空取名|Name this sky|この星空に名前を付ける
方案名称|Style name|設定名
保存|Save|保存
应用|Apply|適用
导出当前方案|Export style|書き出す
导入方案|Import style|読み込む
恢复全部默认|Reset all|すべて初期化
锁定单项，随机时保持不变|Locked settings stay fixed on shuffle|ロックした項目は変わりません
✧　随机宇宙|✧ Shuffle universe|✧ ランダム宇宙
已随机搭配，锁定项保持不变|Shuffled unlocked settings|ロック以外を変更しました
请先给方案取名|Enter a name first|名前を入力してください
已有同名方案，请换个名字|Name already taken|別の名前を入力してください
浏览器未允许保存，请导出备份|Storage blocked. Export a backup.|保存できません。書き出してください
已保存在此浏览器|Saved in this browser|ブラウザに保存しました
已应用导入的方案|Imported style applied|設定を読み込みました
无法读取这份方案，原有设置未变|Import failed. Settings unchanged.|読み込めません。設定は変更されていません
当前参数已全部重置|All settings reset|初期化しました
已恢复默认参数|Defaults restored|初期値に戻しました
已应用|Applied|適用しました
允许随机改变|Allow shuffle|ロック解除
锁定，随机时保留|Lock on shuffle|ロック
锁定|Lock |ロック
恢复|Reset |リセット
恢复此项|Reset setting|初期値に戻す
色值| hex|色値
控制中心|Controls|コントロール
场景菜单|Scenes|シーン一覧
请先写下心愿|Write a wish first|願いを書いてください
请填写祝福与中文释义|Enter a greeting and its meaning|祝福と訳を入力してください
关闭|Close|閉じる
写下心愿|Write a wish|願いを書く
修改祝福|Edit greeting|祝福を編集
这个冬天，我希望…|This winter, I wish…|この冬、私の願いは…
中文释义|Translation|訳文
仅本机保存 · 随时可再编辑|Saved locally · Edit anytime|この端末に保存 · いつでも編集可能
保存后固定在此气泡 · 恢复原文后继续随机|Save to pin here · Restore to shuffle again|保存で固定 · 原文に戻すと再びランダム
写下心愿后再试|Write your wish first|願いを書いてください
滑动许愿|Slide to wish|スライドして願う
取消|Cancel|キャンセル
恢复原文|Restore|原文に戻す
保存修改|Save edits|変更を保存
正在保存|Saving|保存中
已保存|Saved|保存しました
重试|Retry|再試行
保存失败，请重试|Could not save. Try again.|保存できませんでした
编辑心愿|Edit wish|願いを編集
初雪|First Snow|初雪
生长|Genesis|芽吹き
心愿|A Wish|願い
永恒|Eternity|永遠
让星云成树 →|Grow the tree →|ツリーに変える →
停留观赏|Stay here|ここに留まる
触碰这一滴雪，唤醒冬夜|Touch the drop to wake the winter night|雪のしずくに触れて冬の夜を起こそう
建议佩戴耳机|Headphones recommended|ヘッドホン推奨
界面风格可在「调节」中自由定制|Personalize the scene in Settings|「設定」で画面をカスタマイズできます
拖动星云，或停留在这片星海|Drag the nebula or linger among the stars|星雲をドラッグして、星の海を眺めよう
星光正沿枝头攀升|Starlight climbs the branches|星明かりが枝をのぼる
轻触 ＋ 写下心愿，或打开一颗玻璃球|Tap + to wish or open a glass orb|＋で願いを書くか、ガラス玉を開こう
树顶的星光，正在唤醒极光|The star awakens the aurora|頂の星がオーロラを呼び覚ます
拖动旋转 · 点球读信 · 双击夜空召唤流星|Drag to spin · Tap an orb · Double-click for meteors|ドラッグで回転 · 玉で手紙 · ダブルクリックで流れ星
你的心愿，已经挂上枝头|Your wish is on the tree|願いを枝に飾りました
当前浏览器不支持全屏|Fullscreen unavailable|全画面にできません
进入时刻|Entry time|入場時刻
停留|Elapsed|滞在
本地时间|Local time|現地時刻
打开时刻|Opened|開始時刻
当前时间|Current time|現在時刻
进入时间|Entry time|開始時刻
朱雀仿宋|Zhuque|朱雀仿宋
思源宋体|Source Han Serif|源ノ明朝
霞鹜文楷|LXGW WenKai|霞鶩文楷
现代黑体|Sans serif|ゴシック
场景|Scene|シーン
场景主题|Scene theme|テーマ
午夜蓝|Midnight|夜更けの青
星云紫|Nebula violet|星雲の紫
冰川银|Glacier silver|氷河の銀
深海幽蓝|Deep ocean|深海
玫瑰星尘|Rose dust|薔薇の星屑
黑金圣夜|Black & gold|黒と金の聖夜
森林墨绿|Evergreen|深緑
暮色酒红|Burgundy|夕暮れの赤
纯黑深空|Deep black|漆黒の宇宙
自定义渐变|Custom gradient|グラデーション
天顶颜色|Zenith|天頂の色
夜空中间色|Mid sky|中間色
地平线颜色|Horizon|地平線
整体亮度|Brightness|明るさ
边缘暗角|Vignette|周辺減光
星空密度|Star density|星の密度
星点亮度|Starlight|星の明るさ
景深对比|Depth contrast|奥行き
圣诞树|Tree|ツリー
自动旋转|Auto spin|自動回転
转动速度|Spin speed|回転速度
旋转方向|Direction|回転方向
正向|Forward|正転
反向|Reverse|逆転
粒子密度|Particle density|粒子密度
树高|Tree height|木の高さ
树冠宽度|Tree width|木の幅
枝叶层数|Branch tiers|枝の段数
灯带数量|Light strands|ライトの本数
灯光颜色|Light color|照明の色
灯光亮度|Light intensity|照明の明るさ
闪烁幅度|Twinkle depth|きらめきの強さ
闪烁速度|Twinkle speed|きらめきの速さ
地面倒影|Reflection|反射
主星|Crown star|頂の星
星冠形态|Star shape|星の形
流动星光|Flowing light|流れる光
北极星|Polaris|北極星
伯利恒八芒|Bethlehem star|ベツレヘムの星
冰晶|Ice crystal|氷晶
新星|Nova|新星
光环|Halo|光輪
星光颜色|Star color|星の色
主星大小|Star size|星の大きさ
核心亮度|Core brightness|中心の明るさ
星芒长度|Ray length|光芒の長さ
呼吸速度|Pulse rate|脈動速度
运动拖影|Motion trail|残像
运动惯性|Inertia|慣性
星云|Nebula|星雲
星云形态|Nebula shape|星雲の形
双臂旋涡|Twin spiral|二本腕の渦巻
多臂旋涡|Multi-arm spiral|多腕渦巻
棒旋星系|Barred spiral|棒渦巻銀河
椭圆星系|Elliptical|楕円銀河
黑洞吸积盘|Accretion disk|降着円盤
猎户星云|Orion|オリオン星雲
玫瑰星云|Rosette|ばら星雲
星之瞳|Stellar eye|星の瞳
蝴蝶星云|Butterfly|蝶星雲
引力漩涡|Vortex|重力渦
星海|Star sea|星の海
随机宇宙|Random universe|ランダム宇宙
星云色系|Nebula palette|星雲の配色
创世|Genesis|創世
神谕|Oracle|神託
北境|Northern sky|北の空
蔷薇|Rose|薔薇
日冕|Corona|日冕
月蚀|Eclipse|月食
深渊|Abyss|深淵
自定义|Custom|カスタム
核心颜色|Core color|中心の色
边缘颜色|Edge color|外縁の色
空间厚度|Thickness|厚み
流体强度|Fluid strength|流体の強さ
扰动强度|Turbulence|乱れ
恢复速度|Recovery|復元速度
星云种子|Seed|シード
星尘颜色|Dust color|星屑の色
扩散范围|Spread|広がり
气体浓度|Gas density|ガス密度
旋转速度|Spin ±|回転速度 ±
旋臂数量|Arms|腕の数
倾斜角度|Tilt|傾斜角
局部引力|Attraction|局所引力
雪花|Snow|雪
窗边积雪|Window snow|窓辺の雪
积雪厚度|Snow depth|積雪量
积雪蓬松度|Fluffiness|ふんわり感
积雪速度|Buildup rate|積雪速度
雪晶闪烁|Sparkle|雪のきらめき
环境反光|Reflected light|環境光
玻璃冰霜|Frost|窓の霜
扫雪力度|Brush strength|払う強さ
窗景与积雪|Window snow|窓辺の雪景色
清除积雪|Clear snow|雪を払う
立即堆满|Fill snow|雪を積もらせる
落雪密度|Snow density|雪の密度
雪阵频率|Flurry rate|降雪頻度
雪花亮度|Snow light|雪の明るさ
大小|Size|大きさ
雪丝长度|Streak length|軌跡の長さ
长条占比|Streak ratio|軌跡の割合
下落速度|Fall speed|落下速度
风向 · 左右|Crosswind|横風
摇摆幅度|Sway|揺れ幅
失焦程度|Blur|ぼかし
流星|Meteors|流れ星
开启流星|Enable meteors|流れ星を表示
流星密度|Meteor density|流星密度
出现频率|Frequency|出現頻度
流星亮度|Meteor light|流星の明るさ
星体大小|Head size|流星の大きさ
尾迹长度|Tail length|尾の長さ
飞行速度|Speed|速度
飞行方向|Direction|方向
随机|Random|ランダム
左下|Lower left|左下
右下|Lower right|右下
垂直|Vertical|垂直
流星颜色|Meteor color|流星の色
碎裂概率|Split chance|分裂率
极光|Aurora|オーロラ
极光色系|Aurora palette|オーロラの配色
丁香|Lilac|ライラック
翡翠|Jade|翡翠
冰川蓝|Glacier|氷河
玫瑰粉|Rose pink|ローズ
香槟金|Champagne|シャンパン
极地彩虹|Polar rainbow|極地の虹
月光银|Moon silver|月光
梦幻蓝紫|Violet|青紫
光幕底色|Lower color|下の色
光幕中间色|Middle color|中間色
光幕顶色|Upper color|上の色
极光亮度|Aurora light|光の明るさ
光幕层数|Layers|層数
高度|Height|高さ
漂移速度|Drift speed|移動速度
波动幅度|Wave height|波の高さ
气泡|Orbs|ガラス玉
祝福数量|Greetings|祝福の数
气泡大小|Orb size|玉の大きさ
不透明度|Opacity|不透明度
分布范围|Spread|分布
漂浮速度|Float speed|浮遊速度
浮动范围|Travel|移動幅
扭动幅度|Wobble|揺らぎ
远近差异|Depth|遠近感
信笺|Letters|手紙
中文字体|Chinese font|中国語書体
外文字体|Letter font|外国語書体
八语花体|Multilingual|八言語の装飾体
古典衬线|Classic serif|セリフ
花体手书|Script|筆記体
罗马正体|Roman|ローマン
现代无衬线|Sans serif|ゴシック
文字颜色|Ink|文字色
正文字号|Text size|文字サイズ
字间距|Tracking|字間
信笺宽度|Card width|手紙の幅
背景虚化|Backdrop blur|背景ぼかし
背景暗度|Dimming|背景の暗さ
信笺底色浓度|Paper opacity|紙の濃さ
解体灵敏度|Sensitivity|分解感度
星团数量|Clusters|星団数
弹性|Elasticity|弾性
阻尼|Damping|減衰
甩动惯性|Momentum|慣性
自动归位|Auto return|自動復帰
归位方式|Return mode|復帰方法
引力回归|Gravity|重力
螺旋回归|Spiral|螺旋
星雨回归|Star shower|星の雨
时光逆流|Rewind|巻き戻し
随机回归|Random|ランダム
扫荡|Sweep|波紋
波源位置|Origin|起点
画面中央|Center|中央
上方|Top|上
下方|Bottom|下
左侧|Left|左
右侧|Right|右
持续时间|Duration|持続時間
传播速度|Wave speed|伝播速度
牵引强度|Pull|引力
空间扭曲|Distortion|歪み
回弹力度|Rebound|反動
波纹数量|Waves|波の数
玻璃|Glass|ガラス
流体透镜|Liquid lens|流体レンズ
折射|Refraction|屈折
散射|Scattering|散乱
高光|Highlights|ハイライト
回弹|Bounce|弾み
玻璃浓度|Tint|濃度
边缘厚度|Rim depth|縁の厚み
融合距离|Fusion range|融合距離
界面|Interface|表示
界面字体|UI font|画面書体
状态栏长度|Bar width|バーの幅
状态栏高度|Bar height|バーの高さ
状态栏圆角|Corners|角丸
常驻不透明度|Idle opacity|待機時の濃さ
时间滚轮|Clock|時計
中英章节|Chapter|章表示
背景音乐|Music|音楽
交互音效|Effects|効果音
试听转场|Preview transition|転換音を試聴
持续低鸣|Bass drone|低音ドローン
低频冲击|Bass impact|低音の衝撃
场景转场|Transitions|場面転換
风雪声|Wind|風雪
钟声|Bells|鐘
空间混响|Reverb|残響
`)

words(`
浏览器未允许保存 · 设置仅本次有效|Storage blocked · Session only|保存できません · 今回のみ有効
午夜已至，愿新的这一天温柔待你。|Midnight. May the new day be gentle with you.|午前零時。新しい一日が優しくありますように。
在漫天星辰之中，很庆幸我们找到了彼此。|Of all the stars in the universe, I’m glad we found each other.|満天の星の中で、君に出会えてよかった。
The star remembers.　再轻敲一次，听听回声。|The star remembers. Tap again to hear the echo.|星は覚えている。もう一度触れて、こだまを聞こう。
Something is coming.　最后一次，唤醒星海。|One last tap to wake the stars.|あと一度、星の海を呼び覚まそう。
轻敲树顶主星三次，每次都等一等。|Tap the crown star three times, pausing between taps.|少し間を空けて頂の星を三度タップ。
点一下夜空，开始星辰盛典。|Tap the sky to begin the finale.|夜空に触れて星の祭典を始めよう。
触碰水滴，开始|Touch to start|触れて始める
轻敲树顶星星|Tap the star|星をタップ
下一幕|Next scene|次のシーン
星愿卡片|Wish card|願いのカード
拖动旋转圣诞树，双击夜空召来流星|Drag to spin, double-click for meteors|ドラッグで回転、ダブルクリックで流れ星
`)
for(const rows of Object.values(greetings))for(const [zh,en,ja] of rows)copyMap.set(zh,{en,ja})
const translations=`May each snowflake bring good news.|雪のひとひらが、うれしい知らせを運んでくれますように。
Warm hands and a light heart this Christmas.|クリスマスには手にぬくもりを、心に軽やかさを。
Leave a seat at the table for surprises.|食卓には驚きのための席もひとつ。
Even the longest night ends in dawn.|どんなに長い夜にも朝は来る。
May the wind carry familiar voices back to you.|風が懐かしい声を届けてくれますように。
A little light is enough to find the path again.|小さな光があれば、また道を見つけられる。
May your evening smell of cinnamon.|シナモンが香る夜になりますように。
May stars fill your window tonight.|今夜、窓いっぱいに星が輝きますように。
May you have time for all you love.|大切なことに時間を使えますように。
May a childhood song guide you home.|幼い日の歌が家まで導いてくれますように。
Sometimes happiness begins with a quiet knock.|幸せは小さなノックから始まることもある。
Snow hushed the world for a moment.|雪が世界をひととき静めた。
May you find a thousand reasons to smile again.|また笑える理由が千も見つかりますように。
May the night give you a cloudless sky.|雲ひとつない夜空が届きますように。
May someone hug you before you feel the cold.|寒さを感じる前に誰かが抱きしめてくれますように。
Save a star for a rainy day.|雨の日のために星をひとつ取っておこう。
May laughter and the scent of bread fill your home.|笑い声とパンの香りが家に満ちますように。
To all the places we have yet to go.|まだ行ったことのない場所に乾杯。
May even your worries rest tonight.|今夜は心配事もひと休みできますように。
May we laugh together this winter.|この冬、一緒に笑えますように。
Here is a cup of tea to warm your hands.|両手に温かいお茶をどうぞ。
Let’s look up more often in the new year.|新しい年はもっと空を見上げよう。
May you meet a dear face on a snowy lane.|雪の路地で会いたい人に会えますように。
May your little act of courage blossom in spring.|小さな勇気が春に花開きますように。
May Christmas morning come slowly.|クリスマスの朝がゆっくり訪れますように。
May you always have a song to dance to.|いつも踊りたくなる歌がありますように。
Every hug holds a little summer.|抱きしめるたびに少し夏のぬくもり。
May your dreams grow wings tonight.|今夜、夢に翼が生えますように。
May every goodbye promise a reunion.|どの別れにも再会の約束がありますように。
May the first light of the year find peace in your heart.|初日の光が心の安らぎを照らしますように。`.split('\n')
additionalLetters.forEach(([,text,zh],i)=>{const [en,ja]=translations[i].split('|');copyMap.set(zh,{en,ja})})
function hintText(n){
 if(!universe.broken&&!universe.recovering&&locale==='en')return 'Swipe to scatter · Double-tap to restore'
 if(!universe.broken&&!universe.recovering&&locale==='ja')return 'スワイプで星を散らし、ダブルタップで元に戻す'
 if(locale==='en')return universe.recovering?'Reforming · Drag to pull again':(universe.broken?'':'Drag fast to scatter · ')+'Double-click or wait '+n+'s to restore'
 if(locale==='ja')return universe.recovering?'復元中 · ドラッグで再び動かせます':(universe.broken?'':'素早くドラッグで分解 · ')+'ダブルクリックまたは'+n+'秒で復元'
}
function localizeScene(){
 document.documentElement.lang=locale==='zh'?'zh-CN':locale
 $('#start p').textContent=tr('触碰这一滴雪，唤醒冬夜')
 $('#start small').firstChild.nodeValue=tr('建议佩戴耳机')
 $('#start small span').textContent=tr('界面风格可在「调节」中自由定制')
 for(const el of document.querySelectorAll('#night,#drop,#crown,#skip,#memory')){
  el.dataset.label??=el.getAttribute('aria-label')
  el.setAttribute('aria-label',tr(el.dataset.label))
 }
 if(!act)return
 const name=tr(titles[act])
 $('#chapter').innerHTML='<span>0'+act+'　/　'+name+'</span>'+(locale==='en'?'':'<small>'+['','First Snow','Nebula','Genesis','A Wish','Aurora','Eternity'][act]+'</small>')
 $('#caption').innerHTML=act>1?'<em>'+lines[act][0]+'</em>'+tr(lines[act][1]):''
 holdCloud(pinned)
}

