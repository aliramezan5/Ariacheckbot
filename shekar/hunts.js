// Only published posts are mirrored. No bot polling, webhook or Telegram credentials.
const site='https://shekar-mashhad-garage.alirmzzz.chatgpt.site'
const live=location.origin===site||document.documentElement.dataset.hosted==='1'
const channel='https://t.me/shekar_khodro_mashhad/'
const snapshot=[
 [202,'کی‌ام‌سی J7 اتوماتیک مدل ۱۴۰۴','۶٬۷۸۹٬۰۰۰٬۰۰۰ تومان','۲۹ آذر ۱۴۰۵','assets/post202.webp'],
 [201,'کی‌ام‌سی J7 اتوماتیک مدل ۱۴۰۳','۵٬۵۵۰٬۰۰۰٬۰۰۰ تومان','۲۸ آذر ۱۴۰۵'],
 [200,'پژو ۲۰۷ پانوراما دنده‌ای رینگ‌دار مدل ۱۴۰۰','۲٫۶۰۰ میلیارد تومان','۲۸ آذر ۱۴۰۵'],
 [199,'پژو ۲۰۷ پانوراما دنده‌ای رینگ‌دار مدل ۱۴۰۱','۲٫۵۹۰ میلیارد تومان','۲۸ آذر ۱۴۰۵'],
 [198,'پژو ۲۰۷ پانوراما دنده‌ای رینگ‌دار مدل ۱۴۰۱','۲٫۶۵۰ میلیارد تومان','۲۸ آذر ۱۴۰۵'],
 [190,'سهند صفر کیلومتر مدل ۱۴۰۵','۲٬۱۶۰٬۰۰۰٬۰۰۰ تومان','۲۸ آذر ۱۴۰۵']
]
const originals={202:'wanUIGyP',201:'wamgXNa_',200:'waaYVMKC',199:'wamwnDHy',198:'waDQNXC1',190:'wac0flfe'}
for(const row of snapshot)row[4]='assets/post'+row[0]+'.webp'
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
  const photo=originals[id]===row.token?'assets/post'+id+'.webp':row.photos?.find(url=>/^https:\/\/[a-zA-Z0-9.-]+\.cdn-telegram\.org\//.test(url))
  out.push([id,title,price,Number.isFinite(date)?stamp.format(date):'',photo,null,row.token])
  seen.add(row.token)
  if(out.length===6)break
 }
 return out
}
let patrols=[],active,updated=0,rows=snapshot,busy=false,failed=false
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
const modelLabels={'207':'پژو ۲۰۷',dena:'دنا',quick:'کوییک',j7:'J7'}
const stageLabels={interrupted:'اجرای ناتمام',running:'در حال بررسی',ok:'موفق',check_detail:'جزئیات نامعتبر',check_index:'ثبت آگهی',check_journal:'ثبت گزارش',check_search:'دریافت از دیوار',check_channel:'خواندن کانال',check_revalidation:'استعلام مجدد',check_photo:'دریافت عکس',check_permission:'مجوز ربات',check_claim:'کنترل تکرار',check_stage:'ذخیرهٔ تصویر',check_telegram:'رسید تلگرام نامشخص',check_site:'ثبت در سایت',check_receipt:'ثبت رسید',sending:'در انتظار تأیید تلگرام',sent:'منتشر شده'}
const clock=t=>new Date(t).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'})
const count=n=>Number(n||0).toLocaleString('fa-IR')
let debugData,debugOpen=new URLSearchParams(location.search).get('open')==='debug',scrolled=false
function debugPanel(host){
 if(!live)return
 const box=add(host,'details')
 box.className='diagnostic'
 box.id='diagnostics'
 box.open=debugOpen
 box.ontoggle=()=>{if(box.isConnected)debugOpen=box.open}
 const d=debugData
 const total=d?.queues?.reduce((n,q)=>n+q.count,0)
 const sum=add(box,'summary','صف و خطایابی')
 add(sum,'span',!d?(busy?'دریافت گزارش…':'گزارش در دسترس نیست'):count(total)+' آگهی در صف')
 if(!d)return
 const body=add(box,'div')
 const strip=add(body,'div')
 strip.className='queue-items'
 for(const q of d.queues){
  const item=add(strip,'div')
  add(item,'b',modelLabels[q.model])
  add(item,'strong',count(q.count))
  add(item,'small',q.count?(Date.parse(q.due)>Date.now()?'از ساعت '+clock(q.due):'آمادهٔ بررسی'):'صف خالی')
 }
 add(body,'p','زمان تهران • بازبینی صف هر دقیقه • نوبت بعدی هر مدل پس از ۱۵ دقیقه و با رعایت محدودیت دیوار')
 if(d.cooldown)add(body,'p','توقف درخواست‌ها تا '+clock(d.cooldown)).className='huntwarn'
 else if(d.busy)add(body,'p','پایش در حال اجراست.')
 add(body,'p','پایگاه دادهٔ سایت • '+count(d.db.total)+' شناسهٔ یکتا • '+count(d.db.checked)+' بررسی‌شده')
 const title=add(body,'h3','گزارش اجراها')
 if(!d.runs.length)add(body,'p','هنوز اجرایی در دفتر گزارش جدید ثبت نشده است.')
 for(const r of d.runs){
  const line=add(body,'details')
  const hour=new Date(r.started).toLocaleString('fa-IR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'})
  const label=r.origin==='queue'?'تکمیل صف':r.origin==='timer'?'دوساعته':r.origin==='manual'?'دستی':'ربات'
  const summary=add(line,'summary',modelLabels[r.model]+' • '+label+' • '+hour)
  const tag=add(summary,'span',stageLabels[r.state]||'نیازمند بررسی')
  if(!['ok','running'].includes(r.state))tag.className='huntwarn'
  add(line,'p',count(r.fetched)+' درخواست جزئیات • '+count(r.cached)+' از حافظه • '+count(r.expired)+' حذف‌شده • '+count(r.failed)+' ناموفق • '+count(r.remaining)+' در صف')
  add(line,'p',count(r.candidates)+' نامزد • '+count(r.duplicates)+' تکراری • '+count(r.skipped)+' رد در بازبینی • '+count(r.published?.length)+' انتشار')
  for(const [reason,n] of Object.entries(r.rejected||{}))add(line,'div',reason+' • '+count(n))
  for(const p of r.published||[])if(/^https:\/\/t\.me\/shekar_khodro_mashhad\/\d+$/.test(p.url))link(line,p.url,'پست تلگرام ↗')
 }
 if(d.posts.length)add(body,'h3','رسیدهای ربات')
 for(const p of d.posts){
  const line=add(body,'p',p.token+' • '+(stageLabels[p.state]||'نامشخص')+' ')
  if(p.message_id)link(line,channel+p.message_id,'مشاهده در کانال ↗')
 }
 if(debugOpen&&!scrolled){scrolled=true;box.scrollIntoView({block:'start'})}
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
 if(live)debugPanel(host)
 else link(head,site+'/?open=debug','صف و خطایابی')
 if(live&&patrols.length){
  const line=add(host,'details')
  add(line,'summary','آخرین پایش خودکار مشهد • هر ۲ ساعت')
  add(line,'p','هر مدل تا ۳۰ نتیجهٔ فعلی و موارد باقی‌مانده از قبل • حداکثر ۱۶ درخواست جزئیات در هر ۱۵ دقیقه برای هر مدل، به‌علاوهٔ اطلاعات معتبر ذخیره‌شده')
  for(const r of patrols){
   const model=({'207':'۲۰۷',j7:'J7',dena:'دنا',quick:'کوییک'})[r.model]
   const stamp=new Date(r.started).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
   const counts=[['cards','آگهی پیدا شد'],['scanned','بررسی موفق'],['cached','از حافظهٔ موقت'],['fetched','درخواست جزئیات'],['remaining','بررسی‌نشده'],['duplicates','تکراری']]
   const summary=counts.filter(([key])=>Number.isInteger(r[key])).map(([key,label])=>r[key].toLocaleString('fa-IR')+' '+label)
   if(Array.isArray(r.published))summary.push(r.published.length.toLocaleString('fa-IR')+' انتشار')
   if(r.state!=='ok'||r.remaining>0)summary.push('پایش ناقص')
   if(Date.parse(r.cooldownUntil)>Date.now())summary.push('توقف تا '+new Date(r.cooldownUntil).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+' تهران')
   const report=add(line,'p')
   add(report,'b',model+' • '+stamp)
   add(report,'br')
   add(report,'span',summary.join(' • '))
  }
 }
 if(!rows.length)return
 const rail=add(host,'div')
 rail.className='bot-rail'
 for(const [id,title,price,date,photo,caption,token] of rows){
  const tile=link(rail,channel+id,'')
  const sources=[...new Set([photo,live&&token&&/^[a-zA-Z0-9_-]{6,16}$/.test(token)&&'/api/channel-photo/'+id+'/'+token].filter(Boolean))]
  const im=add(tile,'img')
  im.alt=title
  im.referrerPolicy='no-referrer'
  function nextPhoto(){
   if(sources.length){im.src=sources.shift();return}
   im.remove()
   const missing=add(tile,'small','عکس در دسترس نیست')
   missing.className='no-photo'
  }
  im.onerror=nextPhoto
  nextPhoto()
  const body=add(tile,'div')
  add(body,'b',title)
  add(body,'span',price)
  add(body,'small',date)
  tile.title=title+' • مشاهدهٔ پست کانال'
  if(caption){
   const details=add(host,'details')
   details.onclick=e=>{e.stopPropagation()}
   add(details,'summary','متن پست • '+title)
   add(details,'p',caption)
  }
 }
}
async function refresh(){
 if(!live||busy||!getPanel()||document.hidden)return
 busy=true
 draw()
 const control=new AbortController(),timer=setTimeout(()=>control.abort(),20000)
 try{
  debugOpen=document.getElementById("diagnostics")?.open??debugOpen
  debugData=await fetch("/api/debug",{signal:control.signal}).then(r=>r.ok?r.json():null).then(d=>d?.queues&&d?.db&&d?.runs&&d?.posts?d:null).catch(()=>null)
  patrols=await fetch('/api/patrol',{signal:control.signal}).then(r=>r.json()).then(x=>x.reports||[]).catch(()=>[])
  const receipts=await fetch('/api/receipts',{cache:'no-store',signal:control.signal}).then(r=>r.ok?r.json():[]).catch(()=>[])
  if(receipts.length)rows=[...new Map([...rows,...receipts].map(x=>[x[0],x])).values()].sort((a,b)=>b[0]-a[0]).slice(0,6)
  const res=await fetch('/api/rpc',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',signal:control.signal,body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method:'tools/call',params:{name:'shekar_channel',arguments:{}}})})
  if(!res.ok)throw Error()
  const data=(await res.json()).result?.structuredContent?.listings
  if(!Array.isArray(data))throw Error()
  const merged=new Map(extract(data).map(x=>[x[0],x]))
  for(const row of receipts){
   const current=merged.get(row[0])
   row[4] ||= current?.[4]
   row[6] ||= current?.[6]
   merged.set(row[0],row)
  }
  if(!merged.has(202)&&Math.max(0,...merged.keys())<=207)merged.set(202,snapshot[0])
  rows=[...merged.values()].sort((a,b)=>b[0]-a[0]).slice(0,6)
  failed=false
 }catch{failed=true}
 finally{clearTimeout(timer);busy=false;updated=Date.now();draw()}
}
function mount(){
 const panel=getPanel()
 if(!panel)return
 if(panel!==active)draw()
 if(live&&Date.now()-updated>=(debugOpen?60000:300000))refresh()
}
new MutationObserver(mount).observe(document.getElementById('app'),{childList:true})
if(live){
 document.addEventListener('visibilitychange',mount)
 setInterval(mount,30000)
}
mount()
