import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';

const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.woff':'font/woff'};
const port=Number(process.env.PORT||4179);
http.createServer(async (req,res)=>{
 const path=req.url==='/'?'/index.html':req.url;
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)||!/^\/(index\.html|editor\.js|resume\.js|style\.css|assets\/[a-z]+\.(jpg|png|woff))$/.test(path)){
  res.writeHead(404).end();return;
 }
 try{
  const data=await readFile(new URL('.'+path,import.meta.url));
  res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store','X-Frame-Options':'DENY','Cross-Origin-Resource-Policy':'same-origin'}).end(data);
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
