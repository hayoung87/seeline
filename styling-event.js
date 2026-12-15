
(()=>{
 const banner=document.getElementById('styling-event')
 const end=Date.parse('2026-12-22T00:00:00+09:00')
 if(!banner||Date.now()>=end||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return
 const tags={instagram:'instagram',ig:'instagram',insta:'instagram',threads:'threads',naver:'naver',naver_blog:'blog',blog:'blog',naver_cafe:'cafe',cafe:'cafe',kakao:'kakao',kakaotalk:'kakao',youtube:'youtube',facebook:'facebook',fb:'facebook',tiktok:'tiktok',google:'google'}
 let tag=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase()
 let src=Object.hasOwn(tags,tag)?tags[tag]:tag?'other':''
 let host=''
 try{host=new URL(document.referrer).hostname}catch{}
 if(!src&&host&&host!==location.hostname){
  const domains={'instagram.com':'instagram','threads.com':'threads','threads.net':'threads','blog.naver.com':'blog','cafe.naver.com':'cafe','naver.com':'naver','naver.me':'naver','kakao.com':'kakao','kakao.link':'kakao','youtube.com':'youtube','youtu.be':'youtube','facebook.com':'facebook','tiktok.com':'tiktok','google.com':'google','google.co.kr':'google'}
  const match=Object.keys(domains).find(h=>host===h||host.endsWith('.'+h))
  src=match?domains[match]:'other'
 }
 try{
  if(!src&&host===location.hostname)src=sessionStorage.getItem('styling26-source')
  sessionStorage.setItem('styling26-source',src||'direct')
 }catch{}
 const random=()=>crypto.randomUUID().replaceAll('-','')
 let user
 function track(e){
  if(!e.isTrusted||Date.now()>=end||banner.style.display==='none'||(e.type==='auxclick'&&e.button!==1))return
  if(!user){
   user=random()
   try{
    const old=document.cookie.match(/(?:^|; )ss26=([a-f0-9]{32})(?:;|$)/)
    if(old)user=old[1]
    else document.cookie='ss26='+user+'; Path=/; Expires='+new Date(end).toUTCString()+'; Secure; SameSite=Lax'
   }catch{}
  }
  fetch('/api/styling',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'click',src:src||'direct',user,id:random()})}).catch(()=>{})
 }
 banner.addEventListener('click',track)
 banner.addEventListener('auxclick',track)
})()
