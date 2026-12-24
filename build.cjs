const fs=require('fs'),path=require('path'),base=__dirname,modules=path.resolve(process.env.NOEL_MODULES||'node_modules')
const esbuild=require(modules+'/esbuild')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const dest='site/'
fs.mkdirSync(dest+'media',{recursive:true})
const assets=fs.readdirSync('media').filter(f=>/^[a-z0-9]+\.(woff2|mp3)$/i.test(f))
const sizes=Object.fromEntries(assets.filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),fs.statSync('media/'+f).size]))
for(const f of assets)fs.copyFileSync('media/'+f,dest+'media/'+f)
fs.copyFileSync(base+'/licenses.txt',dest+'licenses.txt')
const bundle=esbuild.buildSync({stdin:{contents:read('src/ui.jsx'),resolveDir:base,loader:'jsx'},nodePaths:[modules],metafile:true,bundle:true,write:false,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
const ui=bundle.outputFiles[0].text
fs.writeFileSync('bundle-analysis.txt',esbuild.analyzeMetafileSync(bundle.metafile))
let code='field options audio elastic glass render tree sky motion story letters physics atmosphere celestial locale winter liquid ui paint web'.split(' ').map(s=>s==='ui'?ui:read('src/'+s+'.js')).join('\n;\n')
for(const [label,file] of Object.entries({PANES:'panes.glsl',OPTICAL_STAGE:'optics.glsl',RESONANCE_ENGINE:'resonance.js',AFTERGLOW_TRANSPORT:'transport.js'}))code=code.replace('// '+label,()=>read('src/'+file))
code=code.replace("/*TRACK_BYTES*/null",JSON.stringify(sizes))
const js=esbuild.transformSync(code,{minify:true,target:'es2020',legalComments:'none'}).code
// Scan only the local components that made it into this build.
const components=Object.keys(bundle.metafile.inputs).filter(f=>f.startsWith('source/')||f.includes('/source/'))
if(!components.length)throw Error('Missing UI source list')
const tw=['@import "' + path.relative(base,modules).replaceAll('\\','/') + '/tailwindcss/index.css" source(none);',
  '@custom-variant dark (&:where(.dark, .dark *));',
  ...['src/ui.jsx', ...components].map(f=>'@source "'+f+'";')].join('\n')
fs.writeFileSync('tw.css',tw)
require('child_process').execFileSync(process.execPath,[modules+'/@tailwindcss/cli/dist/index.mjs','-i','tw.css','-o','out.css','--minify'])
const css=esbuild.transformSync(['faces.css','out.css','src/style.css','src/winter.css','src/liquid.css','src/web.css'].map(read).join('\n'),{loader:'css',minify:true,target:['safari15','chrome100']}).code
const hash=s=>require('crypto').createHash('sha256').update(s).digest('hex').slice(0,10)
fs.writeFileSync(dest+'media/noel.js','/*! See ../licenses.txt */\n'+js)
fs.writeFileSync(dest+'media/noel.css',css)
fs.writeFileSync(dest+'index.html',read('src/index.html').replace('CSSVERSION',hash(css)).replace('JSVERSION',hash(js)))
fs.copyFileSync('src/star.svg',dest+'star.svg')
console.log('JS',Buffer.byteLength(js),'CSS',Buffer.byteLength(css))

