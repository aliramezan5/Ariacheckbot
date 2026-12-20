// Only published posts are mirrored. No bot polling, webhook or Telegram credentials.
const site='https://shekar-mashhad-garage.alirmzzz.chatgpt.site'
const live=location.origin===site||document.documentElement.dataset.hosted==='1'
const channel='https://t.me/shekar_khodro_mashhad/'
const snapshot=[
 [202,'کی‌ام‌سی J7 اتوماتیک مدل ۱۴۰۴','۶٬۷۸۹٬۰۰۰٬۰۰۰ تومان','۲۹ آذر ۱۴۰۵','assets/post202.webp'],
 [201,'کی‌ام‌سی J7 اتوماتیک مدل ۱۴۰۳','۵٬۵۵۰٬۰۰۰٬۰۰۰ تومان','۲۸ آذر ۱۴۰۵'],
 [200,'پژو ۲۰۷ پانوراما دنده‌ای رینگ‌دار مدل ۱۴۰۰','۲٫۶۰۰ میلیارد تومان','۲۸ آذر ۱۴۰۵'],
 [199,'پژو ۲۰۷ پانوراما دنده‌ای رینگ‌دار مدل ۱۴۰۱','۲٫۵۹۰ میلیارد تومان','۲۸ آذر ۱۴۰۵']
]
const getPanel=()=>document.querySelector('#bot-hunts,#botHunts')
const stamp=new Intl.DateTimeFormat('fa-IR',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Tehran'})
function extract(entries){
 const seen=new Set(),out=[]
 for(const row of entries){
  const id=Number(row.channelUrl?.match(/^https:\/\/t\.me\/shekar_khodro_mashhad\/(\d+)$/)?.[1])
  if(!id||!row.token||seen.has(row.token))continue
  const text=String(row.notes||'').replace(/[\u202a-\u202e\u2066-\u2069]/g,'')
  const title=(text.match(/🚗[ \t]*(?:رتبه[^|\n]*\|[ \t]*)?([^\n]+)/)?.[1]||row.title||'آگهی خودرو').slice(0,86)
  const price=text.match(/💰[ \t]*([\d۰-۹٠-٩٬,٫.]+\s*(?:میلیارد|میلیون)?\s*تومان)/)?.[1]||'قیمت در پست'
  const date=Date.parse(row.channelDate)
  const photo=row.photos?.find(url=>/^https:\/\/[a-zA-Z0-9.-]+\.cdn-telegram\.org\//.test(url))
  out.push([id,title,price,Number.isFinite(date)?stamp.format(date):'',photo])
  seen.add(row.token)
  if(out.length===6)break
 }
 return out
}
let active,updated=0,rows=live?snapshot.slice(0,1):snapshot,busy=false,failed=false
function add(parent,tag,label=''){
 const el=document.createElement(tag)
 el.textContent=label
 parent.append(el)
 return el
}
function link(parent,url,label){
 const a=add(parent,'a',label)
 a.href=url
 a.target='_blank'
 a.rel='noopener noreferrer'
 return a
}
function draw(){
 const host=getPanel()
 if(!host)return
 active=host
 host.classList.add('bot-stream')
 host.replaceChildren()
 const head=add(host,'div')
 add(head,'strong','شکارهای ربات')
 const state=busy?'دریافت از کانال…':failed?(rows.length?'آخرین دریافت • ارتباط قطع است':'کانال در دسترس نیست'):!live?'نمونهٔ ذخیره‌شده':rows.length?'پست‌های کانال':'پستی پیدا نشد'
 add(head,'span',state+' • تأیید نشده').setAttribute('role','status')
 if(live){
  const b=add(head,'button','تازه‌سازی')
  b.type='button'
  b.disabled=busy
  b.onclick=refresh
 }else link(head,site+'/?open=channel','دریافت زنده')
 link(head,'https://t.me/s/shekar_khodro_mashhad','کل کانال ↗')
 if(!rows.length)return
 const rail=add(host,'div')
 rail.className='bot-rail'
 for(const [id,title,price,date,photo] of rows){
  const tile=link(rail,channel+id,'')
  if(photo){
   const im=add(tile,'img')
   im.alt=''
   im.loading='lazy'
   im.referrerPolicy='no-referrer'
   im.onerror=()=>im.remove()
   im.src=photo
  }
  const body=add(tile,'div')
  add(body,'b',title)
  add(body,'span',price)
  add(body,'small',date)
  tile.title=title+' • مشاهدهٔ پست کانال'
 }
}
async function refresh(){
 if(!live||busy||!getPanel()||document.hidden)return
 busy=true
 draw()
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),20000)
 try{
  const receipts=await fetch('/api/receipts',{cache:'no-store',signal:control.signal}).then(r=>r.ok?r.json():[]).catch(()=>[])
  if(receipts.length)rows=receipts
  const res=await fetch('/api/rpc',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',signal:control.signal,body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/call',params:{name:'shekar_channel',arguments:{}}})})
  if(!res.ok)throw Error()
  const data=(await res.json()).result?.structuredContent?.listings
  if(!Array.isArray(data))throw Error()
  const merged=new Map(extract(data).map(x=>[x[0],x]))
  for(const row of receipts) merged.set(row[0],row)
  if(Math.max(0,...merged.keys())<=207) merged.set(202,snapshot[0])
  rows=[...merged.values()].sort((a,b)=>b[0]-a[0]).slice(0,6)
  failed=false
 }catch{failed=true}
 finally{clearTimeout(timer);busy=false;updated=Date.now();draw()}
}
function mount(){
 const panel=getPanel()
 if(!panel)return
 if(panel!==active)draw()
 if(live&&Date.now()-updated>=300000)refresh()
}
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true})
if(live){
 document.addEventListener('visibilitychange',mount)
 setInterval(mount,30000)
}
mount()
