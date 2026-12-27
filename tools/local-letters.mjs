import { appendFile, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { visitorId, clientInfo } from '../mailbox/worker.mjs'
import { randomBytes } from 'node:crypto'

// Vite denies .env.* files and the repository ignores them. Never use public/.
export const inbox = resolve('.env.letters.jsonl')
export function receiver(file=inbox){
 const recent=new Map()
 const secret=randomBytes(32).toString('hex')
 return async (req,res)=>{
  const respond=code=>{
   res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify({ok:code===201}))
  }
  if(req.method==='GET'){
   const text=await readFile(file,'utf8').catch(()=>'')
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
   return res.end(JSON.stringify({total:text.split('\n').filter(Boolean).length}))
  }
  if(req.method!=='POST')return respond(405)
  if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return respond(403)
  const ip=await visitorId(secret,req.socket.remoteAddress)
  if(Date.now()-(recent.get(ip)||0)<5000)return respond(429)
  let text=''
  try{
   req.setEncoding('utf8')
   for await(const chunk of req){
    text+=chunk
    if(text.length>8192)return respond(413)
   }
   const {nickname='',message,_gotcha}=JSON.parse(text)
   if(_gotcha||typeof message!=='string'||!message.trim()||message.length>1000||typeof nickname!=='string'||nickname.length>40)return respond(400)
   recent.set(ip,Date.now())
   const line=JSON.stringify({at:new Date(),visitor_id:ip,...clientInfo(req.headers['user-agent']),nickname:nickname.trim(),message:message.trim()})
   await appendFile(file,line+'\n',{mode:0o600})
   respond(201)
  }catch(e){respond(e instanceof SyntaxError?400:500)}
 }
}
export default {
 name:'local-visitor-letters',
 hooks:{
  'astro:server:setup':({server})=>{
   server.middlewares.use('/api/letters',receiver())
  }
 }
}
