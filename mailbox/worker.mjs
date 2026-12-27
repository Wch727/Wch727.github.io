const encoder = new TextEncoder()
export async function visitorId(secret, ip, now = Date.now()) {
  if (!secret || !ip) throw new Error('Visitor identification unavailable')
  const day = new Date(now + 8 * 3600000).toISOString().slice(0, 10)
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret),
    {name:'HMAC',hash:'SHA-256'},false,['sign'])
  const mac = await crypto.subtle.sign('HMAC',key,encoder.encode(day+'|'+ip))
  return [...new Uint8Array(mac,0,8)].map(n=>n.toString(16).padStart(2,'0')).join('')
}

export function clientInfo(ua='',country=''){
 const device=/iPad|Tablet/i.test(ua)?'tablet':/Mobile|Android|iPhone/i.test(ua)?'mobile':ua?'desktop/other':'unknown'
 const browser=/MicroMessenger/i.test(ua)?'WeChat':/Edg/i.test(ua)?'Edge':/Firefox|FxiOS/i.test(ua)?'Firefox':/Chrome|CriOS/i.test(ua)?'Chrome-like':/Safari/i.test(ua)?'Safari':'other'
 return {device,browser,country:/^[A-Z]{2}$/.test(country)?country:null}
}
export default {
 async fetch(req,env) {
  const origin = 'https://wch727.github.io'
  const headers = {
   'Access-Control-Allow-Origin':origin,
   'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
   'Access-Control-Allow-Headers':'Content-Type',
   'Cache-Control':'no-store'
  }
  const reply = status => Response.json({ok: status===201},{status,headers})
  if(new URL(req.url).pathname!=='/api/letters/')return reply(404)
  if(req.headers.get('Origin')!==origin)return reply(403)
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(req.method==='GET'){
   try{
    const {total}=await env.DB.prepare('SELECT COUNT(*) AS total FROM letters').first()
    return Response.json({total},{headers:{...headers,'Cache-Control':'public,max-age=60'}})
   }catch{return reply(503)}
  }
  if(req.method!=='POST')return reply(405)
  if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return reply(415)
  if(!req.body || Number(req.headers.get('Content-Length'))>8192)return reply(413)
  try {
   const now=Date.now()
   const id=await visitorId(env.VISITOR_KEY,req.headers.get('CF-Connecting-IP'),now)
   if(!(await env.LIMITER.limit({key:id})).success)return reply(429)
   let size=0,raw=''
   const decoder=new TextDecoder()
   for await (const chunk of req.body){
    size+=chunk.byteLength
    if(size>8192)return reply(413)
    raw+=decoder.decode(chunk,{stream:true})
   }
   const {nickname='',message,_gotcha}=JSON.parse(raw+decoder.decode())??{}
   if(_gotcha||typeof nickname!=='string'||nickname.length>40||typeof message!=='string'||!message.trim()||message.length>1000)return reply(400)
   const {device,browser,country}=clientInfo(req.headers.get('User-Agent')||'',req.cf?.country)
   const ray=req.headers.get('cf-ray')
   const result=await env.DB.prepare('INSERT INTO letters (received_at,visitor_id,nickname,message,device,browser,country,ray_id) VALUES (?,?,?,?,?,?,?,?)')
    .bind(new Date(now).toISOString(),id,nickname.trim(),message.trim(),device,browser,country,ray && /^[a-f0-9]{16,32}(-[A-Z]{3})?$/i.test(ray)?ray:null).run()
   return reply(!result.success?503:result.meta.changes===1?201:429)
  } catch(e) {return reply(e instanceof SyntaxError?400:503)}
 }
}
