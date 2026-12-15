const {createHash, timingSafeEqual} = require('node:crypto')
const prefix='seeline/styling-202612/'
const channels='instagram threads naver blog cafe kakao youtube facebook tiktok google other direct'.split(' ')
const hash=s=>createHash('sha256').update(s).digest()
const end=Date.parse('2026-12-22T00:00:00+09:00')
function aggregate(paths){
 const all=new Set(), by=new Map()
 for (const path of paths){
  const [src,user,id]=path.slice(prefix.length).split('/')
  if(!channels.includes(src)||!user||!id)continue
  if(!by.has(src))by.set(src,{users:new Set(),clicks:0})
  const row=by.get(src)
  row.users.add(user);row.clicks++;all.add(user)
 }
 const rows=Array.from(by,([src,v])=>({src,users:v.users.size,clicks:v.clicks})).sort((a,b)=>b.users-a.users)
 return {users:all.size,clicks:rows.reduce((s,r)=>s+r.clicks,0),rows}
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 const stop=code=>res.status(code).end()
 if(req.method!=='POST')return stop(405)
 if(req.headers.origin!=='https://seeline-rho.vercel.app'||req.headers['content-type']!=='application/json')return stop(403)
 const {action,src,user,id}=req.body||{}
 const key=process.env.STYLING_REPORT_KEY
 if(action==='report'){
  if(!key||key.length<16)return stop(503)
  if(!timingSafeEqual(hash(req.headers.authorization||''),hash('Bearer '+key)))return stop(401)
 }else{
  if(action!=='click'||!channels.includes(src)||![user,id].every(x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x)))return stop(400)
  if(Date.now()>=end||Date.now()<Date.parse('2026-12-15T00:00:00+09:00'))return stop(410)
 }
 if(!process.env.BLOB_READ_WRITE_TOKEN)return stop(503)
 try{
  const {put,list}=await import('@vercel/blob')
  if(action==='report'){
   const paths=[]
   let cursor
   do{
    const page=await list({prefix,cursor,limit:1000})
    for(const blob of page.blobs)paths.push(blob.pathname)
    cursor=page.hasMore?page.cursor:null
   }while(cursor)
   return res.json(aggregate(paths))
  }
  const token=hash(prefix+user).toString('hex').slice(0,32)
  await put(prefix+src+'/'+token+'/'+id,'1',{access:'private',addRandomSuffix:false,allowOverwrite:true})
  return stop(204)
 }catch{return stop(503)}
}