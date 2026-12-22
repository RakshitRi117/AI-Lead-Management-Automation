import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const port=Number(process.env.PORT||4187)
createServer((req,res)=>{
  if(!['/','/index.html'].includes(req.url.split('?')[0]))return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(readFileSync(new URL('../docs/index.html',import.meta.url)))
}).listen(port,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:'+port+'/'))

