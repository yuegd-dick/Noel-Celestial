const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve(__dirname,'site')
if(!fs.existsSync(path.join(root,'index.html'))) throw Error('Run npm run build first')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain'}
http.createServer((req,res)=>{
 const name=req.url.split('?')[0]
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
