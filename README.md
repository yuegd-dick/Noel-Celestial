# NOËL · 夜光

一棵会唱歌的交互式圣诞树。轻触水滴，拖动星云，松开后看粒子汇成树冠。极光升起时可以拆开玻璃球里的短笺，也可以把自己的心愿挂到树上。

[体验 V8.1](https://luminoel.pages.dev/) · [直达圣树](https://luminoel.pages.dev/#tree) · [玻璃实验室](https://luminoel.pages.dev/#lab) · [版本更新记录](CHANGELOG.md)

<img src="tree.jpg" width="320" alt="极光下的金色粒子圣诞树与心愿卡片">

## 本地运行

使用 Node.js 24 和 npm，在仓库根目录运行

~~~sh
npm ci
npm run build
npm start
~~~

浏览器打开 http://127.0.0.1:4173/ 。初次体验等《夜光》加载完成后点水滴，浏览器需要用户操作来启用声音。进入极光可重听主段，轻敲树顶主星三次可触发隐藏盛典。M 切换静音，F 切换全屏。心愿和自定义祝福保存在当前浏览器，分享页面不会附带这些内容。

## 代码导览

|位置|职责|
|---|---|
|src/tree.js、field.js、paint.js|粒子分布、星云形变、拖拽回弹与逐帧更新|
|src/render.js、glass.js、optics.glsl、panes.glsl|WebGL 点精灵、玻璃折射与渲染降级|
|src/story.js、celestial.js|分幕时间线、场景切换与隐藏盛典|
|src/audio.js、transport.js、resonance.js|三段预加载、循环衔接、实时交互音效|
|src/ui.jsx、locale.js、letters.js|控制面板、界面语言、祝福与心愿|
|source/|React 玻璃组件与独立渲染引擎|
|media/|网页使用的字体与三段成品音乐|

## 部署与复测

构建后将 site 目录的内容作为静态站点根目录发布，保留 media 相对路径。建议通过 HTTP 测试，直接双击 HTML 可能触发本地文件访问限制。使用全新浏览器会话依次检查首页、#tree、#wish、#lab 和 #finale。完整预载后断开网络再点极光，确认已解码的乐段仍能启动。刷新页面会重新请求资源。

本仓库保存 V8.1 的可构建源码和更新历史。离线原版、录音分轨、内部对话与托管账户资料由项目持有人另行保管。组件研究另见 [Glass Atlas](https://github.com/yuegd-dick/Noel-Glass-Atlas)。

## 署名

玻璃控件采用 [Liquid Glass](https://github.com/bilalgursen/liquid-glass) 的实现，参阅 [第三方许可](licenses.txt)、[组件许可](source/LICENSE) 及 [字体许可文件](src/OFL.txt)。各素材适用各自授权，未对整个项目或音乐、字体授予统一开源许可。
