import {parseBot} from './feed.js?v=8b762a8a22'
import {icons} from './icons.js?v=03aa4c2ec0'
import {latin,date,iso,shift,today,fa,number as num,amount,numeric,grades,title,age,delta,total,sample,matches,assess,csv,same} from './core.js?v=f927d5d936'
import {publicUrl,CHANNEL} from './post.js?v=65afa11895'
const $=s=>document.querySelector(s), pop=$('#pop'), app=$('#app')
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ico=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`
const btn=(a,t,i,cls='',id='',props='')=>`<button type="button" class="${cls}" data-act="${a}" data-id="${esc(id)}" ${props}>${i?ico(i):''}${t}</button>`
const ib=(a,t,i,id='',cls='')=>btn(a,'',i,'icon '+cls,id,`aria-label="${esc(t)}" title="${esc(t)}"`)
const url=v=>{try{let u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const link=(v,t)=>url(v)?`<a href="${esc(url(v))}" target="_blank" rel="noopener noreferrer">${esc(t)} ${ico('ExternalLink',16)}</a>`:''
const storeKey='shekar.mashhad.v1',saved=(k,f)=>{try{return JSON.parse(localStorage.getItem(storeKey+k))??f}catch{return f}}
let timeout
function toast(t){clearTimeout(timeout);let el=$('#toast');(pop.open?pop:document.body).append(el);el.hidden=false;el.textContent=t;timeout=setTimeout(()=>{el.hidden=true;document.body.append(el)},4000)}
function persist(k,v){try{localStorage.setItem(storeKey+k,JSON.stringify(v));return true}catch{toast('فضای مرورگر کافی نیست. حجم عکس را کم کنید یا از داده‌ها خروجی بگیرید.');return false}}
const privateSite='https://shekar-mashhad-garage.alirmzzz.chatgpt.site'
const hosted=location.origin===privateSite||document.documentElement.dataset.hosted==='1'
let mine=saved('mine',[]),demo=hosted||saved('showDemo',!mine.length),demos=hosted?[]:saved('divar20261220',sample()),mode=saved('mode','grid')
let boardStatus='در حال دریافت…',originTab='all',reading=false
const liveBoard=()=>hosted&&demo
async function reloadBoard(){
 if(!hosted||reading||document.hidden)return
 reading=true
 try{
  const res=await fetch('/api/board',{cache:'no-store',signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error()
  const {rows,pending}=await res.json()
  const books=new Set(saved('activeBooks',[]))
  demos=rows.map(a=>({...a,demo:true,book:books.has(a.token)}))
  boardStatus=num(rows.length)+' آگهی'+(pending?' • '+num(pending)+' در صف بررسی':'')
  if(demo){
   picked=picked.filter(lookup)
   measure()
   if($('#results'))results()
   if(page==='compare')compare()
   if($('#boardStatus'))$('#boardStatus').textContent=boardStatus
  }
 }catch{boardStatus='ارتباط قطع است';if($('#boardStatus'))$('#boardStatus').textContent=boardStatus}
 finally{reading=false}
}
let nightPanel=new URLSearchParams(location.search).get('open')==='debug'?'bot':''
function dashboard(){
 const tab=(id,t)=>btn('origin',t,null,originTab===id?'chosen':'',id,'aria-pressed="'+(originTab===id)+'"')
 return `<section class="dash" data-open="${nightPanel}">
 <div class="feedTabs">${liveBoard()?tab('all','همه')+tab('mcp','دیوار')+tab('bot','تلگرام'):(hosted?btn('switch','بازگشت به شکارها',null,'text','demo'):link(privateSite,'مشاهدهٔ شکارهای زنده'))}
 <span id="boardStatus">${liveBoard()?boardStatus:''}</span></div>
 <div id="fold-stats">${overview()}</div><section id="scanResults" hidden></section>
 <div id="fold-bot"><section id="bot-hunts"></section></div></section>`
}
function options(){
 dialog('ابزارها',`<div class="menu">
 ${btn('add','ثبت آگهی','Plus')+btn('library','آگهی‌های من و پشتیبان','Bookmark')+btn('export','خروجی CSV','Download')}
 ${btn('manage','جست‌وجوی تک‌مدل و مدیریت دیوار','SlidersHorizontal')+btn('expand','آمار آگهی‌ها','LayoutGrid','','stats')+btn('expand','گزارش ربات و خطایابی','Bot','','bot')+btn('page','اتصالات','Share2','','links')}</div>`)
}
let page='all',sort='new',q='',filters={},picked=[],quick='',visible=[],remoteRows=[],busy=false
const db=()=>demo?demos:mine
const lookup=id=>db().find(a=>a.id===id)
const update=(rows,isDemo=demo)=>{if(isDemo&&hosted){if(!persist('activeBooks',rows.filter(x=>x.book).map(x=>x.token)))return false;demos=rows;return true}if(!persist(isDemo?'divar20261220':'mine',rows))return false;if(isDemo)demos=rows;else mine=rows;return true}
const reports=new Map()
function measure(){reports.clear();const list=db(),now=today();list.forEach(a=>reports.set(a.id,assess(a,a.checked?[a]:list,now)))}
const stats=a=>reports.get(a.id)
const reset=()=>{filters={};q='';quick='';sort='new'}
function go(p){page=p;reset();render();window.scrollTo(0,0)}
function switchSet(d){demo=d;persist('showDemo',d);picked=[];go('all')}
function close(){if($('#toast'))document.body.append($('#toast'));pop.close()}
function dialog(t,body,wide=false){
 if($('#toast'))document.body.append($('#toast'))
 pop.innerHTML=`<div class="dh"><h2 id="popTitle">${esc(t)}</h2>${ib('close','بستن','X')}</div><div class="inner">${body}</div>`
 pop.className=wide?'wide':''
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
pop.addEventListener('cancel',e=>{e.preventDefault();close()})
pop.addEventListener('click',e=>{if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left)close()})
const categories=['در حال بررسی','برای خرید','برای فروش','در حال مذاکره','بایگانی']
const bodyList=['بی‌رنگ','خط و خش جزئی','یک لکه رنگ','چند لکه رنگ','تعویض قطعه','تمام رنگ','آسیب شاسی']
const boxes=['دستی','اتوماتیک','نیمه‌اتوماتیک']
const palettes={'سفید':'#fff','مشکی':'#202324','خاکستری':'#71757b','نقره‌ای':'#c5c8cb','قرمز':'#c13533','آبی':'#2769ae','نوک مدادی':'#535963'}
const show=v=>v==null||v===''?'تأیید نشده':esc(v)
const asking=a=>a.listedPrice??a.price
const cost=a=>`<span class="cost">${asking(a)?num(asking(a))+' <small>تومان'+'</small>':'تأیید نشده'}</span>`
const trend=a=>{let d=delta(a);return d?`<span class="change ${d<0?'up':''}" title="قیمت قبلی ${amount(a.previous)}">${ico(d>0?'ArrowDown':'ArrowUp',17)}<bdi>${num(Math.abs(d*100/a.previous))}٪</bdi></span>`:''}
const badge=a=>`<span class="badge c${stats(a).grade}">${ico(['CircleCheck','Clock3','CircleAlert'][stats(a).grade],18)}${grades[stats(a).grade]}</span>`
const book=a=>ib('book',a.book?'حذف نشان':'نشان کردن','Bookmark',a.id,a.book?'marked':'')
function selection(a){return `<label class="compare"><input type="checkbox" data-compare="${esc(a.id)}" ${picked.includes(a.id)?'checked':''}>مقایسه</label>`}
const approvedImage=v=>/^https:\/\/[\w.-]+\.(?:divarcdn\.com|cdn-telegram\.org)\//i.test(v)?url(v):''
function img(a){
 let src=a.photo?.startsWith('data:image/jpeg;base64,')||(a.token&&a.photo==='assets/'+a.token+'.webp'&&publicUrl(a))?a.photo:approvedImage(a.photos?.[0])
 return `<span aria-hidden="true" class="fallback">${ico('CarFront',50)}بدون تصویر</span>${src?`<img loading="lazy" src="${esc(src)}" alt="${esc(title(a))}">`:''}`
}
document.addEventListener('error',e=>{if(e.target.matches?.('.visual img'))e.target.remove()},true)
function nav(){
 $('#nav').innerHTML=[['all','آگهی‌ها','LayoutGrid'],['compare','مقایسه','ArrowLeftRight'],['saved','نشان‌شده‌ها','Bookmark'],['links','اتصالات','Share2']].map(([p,t,i])=>btn('page',t+(p==='compare'&&picked.length?`<b>${num(picked.length)}</b>`:''),i,p===page?'active':'',p)).join('')
 let count=db().filter(a=>stats(a).alerts.length||delta(a)>0).length
 $('#account').innerHTML=`<span class="location">${ico('MapPin')}مشهد</span>${ib('alerts','هشدارها'+(count?' ('+num(count)+')':''),'Bell','',count?'dot':'')}<i></i>${btn('library',ico('UserRound',21),'','avatar','','aria-label="داده‌های من و پشتیبان‌گیری"')}`
}
function spark(arr,idx){
 let week=Array.from({length:16},(_,k)=>shift(k-15))
 let raw=week.map(day=>arr.filter(a=>(!demo&&idx===2?a.changed:a.posted)===day).length)
 let vals=raw.slice(2).map((v,i)=>(v*3+raw[i+1]*2+raw[i])/6)
 let max=Math.max(1,...vals), points=vals.map((n,k)=>[k*10,49-40*n/max])
 let d='M'+points[0].join(' '); for(let j=1;j<points.length;j++){let [x,y]=points[j],py=points[j-1][1];d+=` C${x-6} ${py} ${x-4} ${y} ${x} ${y}`}
 return `<svg class="spark" viewBox="0 0 130 56" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="l${idx}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs><path d="${d} L130 56 H0Z" fill="url(#l${idx})"/><path d="${d}" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`
}
const metrics=[
 ['تعداد آگهی‌ها','CarFront',()=>true,'#009b8a'],
 ['ارزش بررسی','CircleCheck',a=>stats(a).grade===0,'#39930b'],
 ['کاهش قیمت','TrendingDown',a=>delta(a)>0,'#ed8300'],
 ['بررسی بیشتر','FileCheck2',a=>stats(a).grade===1,'#8051d6']]
const observedMetrics=[metrics[0],['زیر ۵۰ هزار کیلومتر','Gauge',a=>a.km!=null&&a.km<50000,'#39930b'],['دنده دستی','Settings2',a=>a.gear==='دستی','#ed8300'],metrics[3]]
function measures(){return demo?observedMetrics:metrics}
function overview(){return `<div class="metrics">${measures().map(([t,i,fn,col],j)=>{let r=db().filter(fn);return `<button data-act="metric" data-id="${j}" class="metric ${quick===String(j)?'on':''}" style="--col:${col}" title="تعداد کل و روند ۱۴ روزه بر اساس میانگین وزنی ۳ روزه"><span>${ico(i,24)}${t}</span><strong>${num(r.length)}</strong>${spark(r,j)}</button>`}).join('')}</div>`}
function card(a){
 let s=stats(a)
 return `<article class="card">
 <div class="visual"><button class="photo" data-act="detail" data-id="${esc(a.id)}" aria-label="بررسی ${esc(title(a))} ${esc(a.area)}">${img(a)}</button>${badge(a)}${book(a)}</div>
 <div class="cardbody">
 ${a.checked?`<div class="feedMeta"><span>${a.receipt?(a.mcp?'دیوار و تلگرام':'تلگرام'):'دیوار'}</span><span>${a.uncertain?'نیازمند بازبینی':'بررسی '+new Date(a.checked).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></div>`:''}
 <div class="row heading"><button data-act="detail" data-id="${esc(a.id)}" class="carname"><bdi>${esc(title(a))}</bdi> <span>${fa(a.year)}</span></button>${ib('options','گزینه‌های آگهی','Ellipsis',a.id)}</div>
 <div class="spec"><span>${ico('Gauge',17)}${a.km!=null?num(a.km)+' کیلومتر':'نامشخص'}</span><i></i><span>${ico('Settings2',17)}${esc(a.gear||'نامشخص')}</span><i></i><span><b style="background:${Object.hasOwn(palettes,a.color)?palettes[a.color]:'#ddd'}"></b>${esc(a.color||'نامشخص')}</span></div>
 <div class="row price">${cost(a)}${trend(a)}</div>
 ${s.alerts.length?`<div class="tags">${s.alerts.map(x=>`<small>${esc(x)}</small>`).join('')}</div>`:''}
 <div class="cardfoot row"><span>${ico('MapPin',16)}${esc(a.area||'مشهد')}<i></i>${esc(when(a))}</span>${selection(a)}</div>
 </div></article>`
}
function table(rows){return `<div class="table"><table><thead><tr>${['مقایسه','خودرو','سال','کارکرد','قیمت (تومان)','تغییر','انتشار','منبع','ارزیابی','هشدار',''].map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>`<tr><td>${selection(a)}</td><td>${btn('detail',esc(title(a)),null,'text',a.id)}</td><td>${fa(a.year)}</td><td>${num(a.km)}</td><td>${num(asking(a))}${a.price||!a.listedPrice?'':' • آگهی'}</td><td>${trend(a)||'—'}</td><td>${esc(when(a))}</td><td>${show(a.source)}</td><td>${badge(a)}</td><td>${esc(stats(a).alerts.join('، ')||'—')}</td><td>${book(a)}${ib('options','گزینه‌ها','Ellipsis',a.id)}</td></tr>`).join('')}</tbody></table></div>`}
function selected(a){
 let f=filters,s=stats(a)
 return (page!=='saved'||a.book)&&(page!=='alerts'||s.alerts.length||delta(a)>0)&&(!quick||measures()[+quick][2](a))&&matches(a,s,q)&&(!f.min||asking(a)&&asking(a)>=f.min)&&(!f.max||asking(a)&&asking(a)<=f.max)&&(!f.km||a.km!=null&&a.km<=f.km)&&(!f.grade||grades[s.grade]===f.grade)&&['model','year','source','gear','body','area'].every(k=>!f[k]||f[k]===String(a[k]))&&(!f.flag||({'قدیمی':s.days>=14,'بازنشر':s.repeat,'کاهش قیمت':delta(a)>0,'تمدید':!!a.renewed})[f.flag])
}
const newest=a=>a.found?new Date(a.found).toISOString():a.renewed||a.posted||''
const orders={new:(a,b)=>newest(b).localeCompare(newest(a)),low:(a,b)=>(asking(a)||Infinity)-(asking(b)||Infinity),high:(a,b)=>asking(b)-asking(a),km:(a,b)=>(a.km??Infinity)-(b.km??Infinity),drop:(a,b)=>delta(b)-delta(a),best:(a,b)=>stats(a).grade-stats(b).grade||(stats(a).pct??999)-(stats(b).pct??999)}
const empty=(t,i,action)=>`<div class="empty">${ico(i,38)}<h3>${t}</h3>${action}</div>`
function results(){
 visible=db().filter(a=>!liveBoard()||page!=='all'||originTab==='all'||(originTab==='bot'?a.receipt:a.mcp)).filter(selected).sort(orders[sort])
 const filtered=q||quick||Object.values(filters).some(Boolean)
 $('#results').innerHTML=(filtered?`<div class="row summary">${num(visible.length)} آگهی ${btn('reset','پاک کردن فیلترها','X','text')}</div>`:'')+
 (visible.length?mode==='grid'?`<section class="cards">${visible.map(card).join('')}</section>`:table(visible):empty(filtered?'آگهی مطابق جست‌وجو پیدا نشد':page==='saved'?'هنوز آگهی نشان نکرده‌اید':page==='alerts'?'هشداری ثبت نشده':liveBoard()?'فعلاً شکار فعالی در این بخش نیست':'اولین آگهی خودرو را ثبت کنید','CarFront',filtered?btn('reset','پاک کردن فیلترها','RotateCcw','btn'):page==='all'&&liveBoard()?btn('refreshBoard','به‌روزرسانی','RefreshCw','btn'):page==='all'?btn('add','ثبت آگهی','Plus','btn primary'):btn('home','همهٔ آگهی‌ها',null,'btn')))
 dock()
}
function dock(){
 $('#dock')?.remove()
 if(picked.length&&['all','saved','alerts'].includes(page))$('#results').insertAdjacentHTML('beforebegin',`<aside id="dock">${ib('unpick','لغو انتخاب','X')}${num(picked.length)} خودرو ${btn('page','مقایسه','ArrowLeftRight','btn primary','compare')}</aside>`)
}
function render(){
 measure();nav()
 if(page==='hunter')return huntPanel()
 if(page==='links')return connections()
 if(page==='compare')return compare()
 let count=Object.values(filters).filter(Boolean).length
 app.innerHTML=`<div class="feedTop"><h1>${page==='saved'?'نشان‌شده‌ها':page==='alerts'?'هشدارها':liveBoard()?'شکارهای مشهد':demo?'آرشیو دیوار':'آگهی‌های من'}</h1>
 ${page==='all'?btn('scan','پایش مشهد','Search','btn primary'):''}${ib('more','ابزارها','Ellipsis')}</div>
 ${page==='all'?dashboard():''}
 <section class="tools">
 <label class="search">${ico('Search',22)}<input id="q" type="search" aria-label="جست‌وجو" placeholder="جست‌وجوی خودرو، مدل، سال و ..." value="${esc(q)}">${btn('live','دیوار','Search','text live')}</label>
 ${btn('filter','فیلترها'+(count?' ('+num(count)+')':''),'SlidersHorizontal','btn filter'+(count?' on':''))}
 <label class="order">${ico('ArrowDownUp',19)}<select id="sort" aria-label="مرتب‌سازی">${Object.entries({new:'جدیدترین',low:'ارزان‌ترین',high:'گران‌ترین',km:'کم‌کارترین',drop:'بیشترین کاهش',best:'اولویت بررسی'}).map(([v,t])=>`<option value="${v}" ${sort===v?'selected':''}>${t}</option>`).join('')}</select></label>
 <div class="views">${ib('mode','نمای کارتی','LayoutGrid','grid',mode==='grid'?'active':'')+ib('mode','نمای جدول','List','table',mode==='table'?'active':'')}</div></section>
 <div id="results"></div>
 <footer>${liveBoard()?"بررسی دوره‌ای دیوار • زمان آخرین بررسی روی هر کارت":demo?'عکس و مبلغ از همان آگهی در دیوار • رصد ۲۹ آذر ۱۴۰۵':'اطلاعات در همین مرورگر ذخیره می‌شود.'} ${btn('library',demo?'ورود به داده‌های من':'مدیریت داده‌ها',null,'text')}</footer>`
 results()
 if(page==='all'&&scanState)drawScan()
 $('#q').oninput=e=>{q=e.target.value;results()}
 $('#sort').onchange=e=>{sort=e.target.value;results()}
}

function field(k,t,val='',opt=''){
 return `<label class="field">${t}<input name="${k}" value="${esc(val)}" ${opt}></label>`
}
const nf=(k,t,v,req=false)=>field(k,t,v==null?'':num(v),`inputmode="numeric" data-number ${req?'required':''} maxlength="21"`)
function choice(k,t,vals,v='',blank='همه'){
 const set=[...new Set([...(v?[v]:[]),...vals].filter(Boolean).map(String))]
 return `<label class="field">${t}<select name="${k}">${blank?`<option value="">${blank}</option>`:''}${set.map(x=>`<option ${String(v)===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
}
const check=(k,t,v)=>`<label class="check"><input type="checkbox" name="${k}" ${v?'checked':''}>${t}</label>`
const submit=(t,i='Check')=>`<button class="btn primary" type="submit">${ico(i)}${t}</button>`
function filter(){
 let choiceFor=(k,t,list=db().map(a=>a[k]))=>choice(k,t,list,filters[k])
 let f=filters
 dialog('فیلتر آگهی‌ها',`<form id="filters"><div class="fields">
 ${choiceFor('model','خودرو')+choiceFor('year','سال ساخت')+choiceFor('area','محله')+choiceFor('grade','ارزیابی',grades)+choiceFor('flag','هشدار',['بازنشر','قدیمی','کاهش قیمت','تمدید'])+choiceFor('source','منبع')+choiceFor('gear','گیربکس')+choiceFor('body','بدنه')+nf('min','از قیمت (تومان)',f.min)+nf('max','تا قیمت (تومان)',f.max)+nf('km','حداکثر کارکرد',f.km)}
 </div><div class="end">${submit('اعمال فیلتر')+btn('reset','پاک کردن فیلترها',null,'btn')}</div></form>`)
 $('#filters').onsubmit=e=>{
   e.preventDefault();let data=Object.fromEntries(new FormData(e.target))
   for(let k of ['min','max','km']){data[k]=numeric(data[k]);if(Number.isNaN(data[k]))return toast('مقدار عددی نامعتبر است.')}
   if(data.max&&data.min>data.max)return toast('سقف قیمت کمتر از حداقل است.')
   filters=data;close();render()
 }
}
function compress(file){
 return new Promise((resolve,reject)=>{
  const src=URL.createObjectURL(file),im=new Image()
  im.onload=()=>{URL.revokeObjectURL(src);let cv=document.createElement('canvas'),s=Math.min(1,850/Math.max(im.width,im.height));cv.width=im.width*s;cv.height=im.height*s;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);resolve(cv.toDataURL('image/jpeg',.74))}
  im.onerror=()=>{URL.revokeObjectURL(src);reject(Error('تصویر خوانا نیست.'))};im.src=src
 })
}
const note=(k,t,v)=>`<label class="field full">${t}<textarea name="${k}" maxlength="5000" rows="2">${esc(v)}</textarea></label>`
function edit(row={},importing=false){
 const a={...row,price:asking(row)},existing=!!a.id&&!importing
 const dayField=(k,t)=>field(k,t,date(a[k]),`placeholder="${date(today())}" inputmode="text" maxlength="10" dir="ltr"`)
 let photo=a.photo
 const info=importing?'ذخیره در آگهی‌های من':!existing&&demo?'آگهی جدید در «داده‌های من» ثبت می‌شود.':'ذخیره در همین مرورگر'
 dialog(existing?'ویرایش آگهی':'ثبت آگهی',`<form id="entry"><p class="hint">${info} مبالغ به تومان‌اند.</p>${gallery(a)}
 <div class="fields">
 ${field('model','نام خودرو *',a.model||a.title,'required maxlength="75" placeholder="پژو ۲۰۷" list="models"')}<datalist id="models">${[...new Set(['پژو ۲۰۷','دنا پلاس','کی‌ام‌سی','کوییک',...mine.map(x=>x.model)])].map(m=>`<option value="${esc(m)}"></option>`).join('')}</datalist>
 ${field('trim','تیپ',a.trim,'maxlength="55" placeholder="پانوراما"')+field('year','سال ساخت *',fa(a.year),'required maxlength="4" inputmode="numeric"')+nf('km','کارکرد (کیلومتر)',a.km)+field('area','محلهٔ مشهد',a.area,'maxlength="45"')+field('color','رنگ',a.color,'maxlength="28"')+choice('gear','گیربکس',boxes,a.gear,'تأیید نشده')}
 </div><h3>قیمت و تاریخ آگهی</h3><div class="fields">
 ${nf('price','مبلغ آگهی',a.price,true)}<details class="full"><summary>سابقهٔ قیمت و تغییرات</summary>${nf('previous','قیمت قبلی',a.previous)+dayField('renewed','تمدید')+dayField('changed','تغییر قیمت')+check('repost','بازنشر شده',a.repost)}</details>

 <div class="hint full" id="previewDelta"></div>
 ${dayField('posted','تاریخ انتشار شمسی')+choice('source','منبع',['دستی','دیوار','باما','کانال','ربات','سایر'],a.source||'دستی',null)}
 <div class="full">${field('url','لینک آگهی',a.url,'type="url" dir="ltr" placeholder="https://" maxlength="1200"')}</div>
 </div><h3>مشخصات خودرو</h3><div class="fields">
 ${choice('body','بدنه',bodyList,a.body,'انتخاب کنید')+choice('tech','وضعیت فنی',['سالم','نیازمند تعمیر','ایراد اساسی'],a.tech,'انتخاب کنید')+field('saleType','نوع فروش',a.saleType||(!a.imported?'نقدی':''))+note('description','توضیحات آگهی',a.description)}

 <label class="field full">عکس روی کارت<input type="file" id="image" accept="image/*"></label>
 ${note('notes','یادداشت خصوصی',cleanNotes(a))}
</div>
 <div class="end">${submit('ذخیرهٔ آگهی','Save')+btn('close','انصراف',null,'btn')}</div></form>`,true)
 let form=$('#entry'),el=form.elements
 function vals(){return Object.fromEntries([...form.querySelectorAll('[data-number],[name=year]')].map(e=>[e.name,numeric(e.value)]))}
 function calc(){

 let v=vals()

 let old=(existing&&a.price!==v.price&&(a.previous??null)===v.previous)?a.price:v.previous
 $('#previewDelta').textContent=old&&v.price?'تغییر نسبت به '+amount(old)+' • '+(old>=v.price?'کاهش ':'افزایش ')+amount(Math.abs(old-v.price)):''

 }
 form.oninput=calc;calc()
 form.onsubmit=async e=>{
 e.preventDefault();let f=Object.fromEntries(new FormData(form)),v=vals()

 if(!f.model.trim()||!v.price||v.price>1e14||!v.year||!(v.year>=1250&&v.year<=+dateYear()||v.year>=1900&&v.year<=Number(today().slice(0,4))+1)||Object.values(v).some(Number.isNaN))return toast('نام، سال ساخت چهاررقمی و قیمت صحیح را وارد کنید.')
 if((v.previous??0)>1e14||(v.km??0)>10000000)return toast('قیمت قبلی یا کارکرد را بررسی کنید.')

 for(let k of ['posted','renewed','changed']){
 f[k]=iso(f[k]);if(f[k]===false||f[k]>today())return toast('تاریخ معتبر تا امروز را به شکل '+date(today())+' وارد کنید.')
 }
 if(f.posted&&[f.changed,f.renewed].some(x=>x&&x<f.posted))return toast('تاریخ تغییر یا تمدید پیش از انتشار است.')
 if(f.url&&!url(f.url))return toast('لینک معتبر با https وارد کنید.')

 const isDemo=!!(existing&&a.demo),list=isDemo?demos:mine
 if(existing&&v.price&&a.price&&a.price!==v.price){if(v.previous===(a.previous??null))v.previous=a.price;if(f.changed===(a.changed??null))f.changed=today()}
 const id=existing?a.id:crypto.randomUUID()
 let obj={...a,...f,...v,id,model:f.model.trim(),trim:f.trim.trim(),repost:!!f.repost,terms:/اقساط|حواله|قسطی/.test(f.saleType)?true:/نقد/.test(f.saleType)?false:null,verified:false,listedPrice:v.price,demo:isDemo,token:publicUrl({url:f.url})?.split('/').pop()||'',book:!!a.book}
 if(list.some(x=>x.id!==id&&same(x,obj)))return toast('این لینک ثبت شده است. قیمت آگهی قبلی را ویرایش کنید.')
 if(!obj.previous||!obj.price)obj.changed=null
 if(obj.previous&&v.price&&existing&&v.price!==a.price&&!obj.changed)obj.changed=today()
 if(obj.url!==a.url){delete obj.imported;delete obj.receipt;delete obj.peers;delete obj.photos;delete obj.boosted;photo=''}
 const file=$('#image').files[0]
 if(file){try{photo=await compress(file)}catch(err){return toast(err.message)}}
 obj.photo=photo
 if(!update(existing?list.map(x=>x.id===id?obj:x):[obj,...list],isDemo))return
 close();if(demo!==isDemo)switchSet(isDemo);else go('all');toast('آگهی در این مرورگر ذخیره شد.')
 }
}
function dateYear(){return numeric(date(today()).split('/')[0])+1}
document.addEventListener('focusin',e=>{if(e.target.hasAttribute('data-number'))e.target.value=e.target.value.replace(/[٬,]/g,'')})
document.addEventListener('focusout',e=>{if(e.target.hasAttribute('data-number')){let n=numeric(e.target.value);if(Number.isFinite(n))e.target.value=num(n)}})
const kv=(p)=>`<dl>${p.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${show(v)}</dd></div>`).join('')}</dl>`
const peerNote='همتاها از نظر تیپ، سال، گیربکس و بدنه یکسان‌اند و حداکثر ۱۰ هزار کیلومتر اختلاف دارند. کارکرد تا ۲۰۰ کیلومتر جدا از خودروهای کارکرده سنجیده می‌شود. نمونه‌های نزدیک در قیمت‌گذاری دخالت ندارند.'
const cleanNotes=a=>/^شاسی‌ها |^قیمت پایه|^قیمت روی کارت/.test(a.notes)?'':a.notes
function when(a){return a.posted?[date(a.posted),fa(a.postedTime)].filter(Boolean).join(' • '):a.timeText|| (a.ageHint!=null?'حدود '+num(a.ageHint)+' روز پیش':'')}
const fieldsOf=a=>[['مبلغ آگهی',asking(a)?amount(asking(a)):''],['سال ساخت',fa(a.year)],['کارکرد',a.km==null?'':num(a.km)+' کیلومتر'],['رنگ',a.color],['گیربکس',a.gear],['بدنه',a.body],['موتور',a.tech],['شاسی',a.chassis||a.notes?.match(/^شاسی‌ها ([^•]+)/)?.[1]],['نوع فروش',a.saleType||(a.terms===false?'نقدی':'')],['محله',a.area],['منبع',a.source],[a.posted?'انتشار':'زمان درج‌شده در دیوار',when(a)],['آخرین به‌روزرسانی',a.updatedText],['تمدید',date(a.renewed)],['نردبان',date(a.boosted)],['قیمت قبلی',delta(a)?amount(a.previous):''],['کاهش قیمت',delta(a)>0?amount(delta(a)):''],['تغییر قیمت',date(a.changed)]]

function gallery(a){
 let photos=(a.photos||[]).map(approvedImage).filter(Boolean)
 if(!a.photo&&!photos.length)return ''
 return `<div class="gallery"><div class="visual">${img(a)}</div>${photos.slice(1).map(src=>`<div class="visual"><img loading="lazy" alt="عکس دیگر همین خودرو" src="${esc(src)}"></div>`).join('')}</div>`
}
function detail(a,review=null,warning=''){
 const s=assess(a,a.checked||review?[a]:db())
 const peers=(rows,label)=>rows.length?`<details><summary>${label} (${num(rows.length)})</summary>${rows.map(b=>`<div class="peer"><span>${link(b.url,title(b))||esc(title(b))} • ${fa(b.year)} • ${num(b.km)} کیلومتر</span><b>${amount(asking(b))}</b></div>`).join('')}</details>`:''
 const local=lookup(a.id)
 dialog(title(a)+' '+fa(a.year),`<div class="row"><strong class="cost">${amount(asking(a))}</strong>${local?book(a):''}</div>
 ${gallery(a)}
 ${warning?`<p class="hint">${esc(warning)}</p>`:''}
 <div class="row wraplinks">${link(a.url,'اصل آگهی')}${!hosted&&publicUrl(a)?link(privateSite+'/?open=car&q='+publicUrl(a).split('/').pop(),'جزئیات زنده'):''}<b>امتیاز اولیه ${num(s.points)} از ۱۰۰</b></div>
 <p><strong>${esc(s.grade===2?'نامناسب':s.grade===0?s.label:'بررسی بیشتر')}</strong> • ${esc(s.reason)}</p>
 ${s.median?kv([['قیمت میانی همتاها',amount(s.median)]]):''}
 ${s.negotiate?'<p>'+esc(s.negotiate)+'</p>':''}
 <div class="tags">${s.alerts.map(x=>'<small>'+esc(x)+'</small>').join('')}</div>
 ${peers(s.peers,'همتاهای مستقیم')}${peers(s.near,'نمونه‌های نزدیک • خارج از محاسبه')}
 <details><summary>امتیاز چطور محاسبه شد؟</summary>${kv(Object.entries(s.parts).map(([k,v],i)=>[k,num(v)+' از '+num([35,20,15,15,10,5][i])]))}
 <p class="hint">${peerNote} قیمت میانی آگهی‌ها جایگزین تقریبی ارزش فروش سریع است. نقدشوندگی براساس تعداد همتا، کارکرد نسبت به همتاها و سایر امتیازها از مشخصات آگهی برآورد می‌شوند. کمتر از ۴ همتا برای نتیجه‌گیری کافی نیست. امتیاز قیمت و کارکرد بدون مقایسه منظور نمی‌شود.</p></details>
 <h3>مشخصات خودرو</h3>${kv(fieldsOf(a).slice(1).filter(([,v])=>v))}
 ${a.description?'<h3>توضیحات آگهی</h3><p dir="auto" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(a.description)+'</p>':''}
 ${cleanNotes(a)?'<p>'+esc(cleanNotes(a))+'</p>':''}
 ${link(a.receipt,'پیام کانال')}
 <div class="end">${publicUrl(a)&&!a.receipt?'<button class="btn primary" id="reviewPost">انتشار در کانال</button>':''}<button class="btn" id="storeCar">${local&&!a.demo?'ویرایش':'ثبت در آگهی‌های من'}</button>${local&&!liveBoard()?ib('delete','حذف آگهی','Trash2',a.id,'danger'):''}</div>`,true)
 $('#storeCar').onclick=()=>local&&!a.demo?edit(a):take({...a,demo:false})
 if($('#reviewPost'))$('#reviewPost').onclick=()=>review?preview(review):inspect(a,true)
}

function compare(){
 const list=picked.map(lookup).filter(Boolean)
 app.innerHTML=`<div class="top row"><div class="title"><h1>مقایسهٔ خودروها</h1><span class="sample">${demo?'رصد دیوار':'شخصی'}</span></div><div class="actions">${btn('home','انتخاب خودرو','Plus','btn primary')+btn('export','خروجی CSV','Download','btn')}</div></div>`+
 (list.length?`<p class="hint">${list.length<2?'برای مقایسه یک خودروی دیگر انتخاب کنید. ':''}${peerNote}</p><div class="table cmp"><table><thead><tr><th>شاخص</th>${list.map(a=>`<th>${btn('detail',esc(title(a)),null,'text',a.id)}${ib('remove','حذف از مقایسه','X',a.id)}</th>`).join('')}</tr></thead><tbody>
 ${[['جمع‌بندی',a=>badge(a)],['دلیل',a=>esc(stats(a).reason)],['امتیاز اولیه',a=>num(stats(a).points)+' از ۱۰۰'],['قیمت میانی همتاها',a=>stats(a).median?amount(stats(a).median):'—'],['فرصت مذاکره',a=>esc(stats(a).negotiate)],['هشدار',a=>esc(stats(a).alerts.join('، ')||'—')],...fieldsOf(list[0]).filter(([,v],i)=>list.some(a=>fieldsOf(a)[i][1])).map(([k])=>[k,a=>esc(new Map(fieldsOf(a)).get(k)||'—')])].map(([k,fn])=>`<tr><th>${k}</th>${list.map(a=>`<td>${fn(a)}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div>`:empty('تا چهار خودرو را برای مقایسه انتخاب کنید','ArrowLeftRight',btn('home','انتخاب از آگهی‌ها',null,'btn')))
}

let access=null,connection=null,sourceName='',busyPost=false
const huntDefaults={query:'کی ام سی J7',maxAge:7,minDiscount:2,minPeers:4,kmTolerance:10000}
let huntFilters={...huntDefaults,...saved('hunt',{})}
const scanModels=[['207','۲۰۷'],['dena','دنا'],['j7','J7'],['quick','کوییک']]
huntFilters.minPeers=Math.max(4,huntFilters.minPeers);huntFilters.kmTolerance=Math.min(10000,huntFilters.kmTolerance)
let scanState=null
const scanPolicy='برای هر مدل تا ۳۰ نتیجهٔ فعلی دیوار و موارد باقی‌مانده از قبل بررسی می‌شود. در هر بازهٔ ۱۵ دقیقه‌ای حداکثر ۱۶ درخواست جزئیات برای هر مدل ارسال می‌شود. اطلاعات معتبر ذخیره‌شده دوباره استفاده می‌شود.'
function scanCoverage(records){
 const known=records.filter(r=>!r.error)
 const counters=[['cards','آگهی پیدا شد'],['scanned','بررسی موفق'],['cached','از حافظهٔ موقت'],['fetched','درخواست جزئیات'],['remaining','بررسی‌نشده']]
 return counters.filter(([k])=>known.length&&known.every(r=>Number.isInteger(r[k]))).map(([k,label])=>num(known.reduce((a,r)=>a+r[k],0))+' '+label).join(' • ')
}
function scanPause(until){
 const at=Date.parse(until)
 return at>Date.now()?'درخواست‌های دیوار تا '+new Date(at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' به وقت تهران متوقف شده‌اند.':''
}
function drawScan(){
 const box=$('#scanResults'),button=$('[data-act="scan"]')
 if(!box||!button||!scanState)return
 const {busy,checks,error,rows,time}=scanState
 const partial=error||checks.some(r=>r.remaining>0)
 const duplicates=checks.reduce((n,r)=>n+r.duplicates,0)
 button.disabled=busy
 box.hidden=false
 const status=busy?'در حال بررسی '+scanModels[checks.length]?.[1]+' • '+num(checks.length)+' از ۴ مدل':(partial?'پایش ناقص':'نتیجهٔ پایش')+' • '+time
 const stats=scanCoverage(checks)
 box.innerHTML=`<div class="panel">
 <h3 role="status" aria-live="polite">${status}</h3>
 ${busy?`<progress max="4" value="${checks.length}" aria-label="تعداد مدل‌های بررسی‌شده"></progress>`:''}
 ${stats?`<p class="huntdiff">${num(rows.length)} گزینهٔ ارزنده • ${num(duplicates)} تکراری</p><p class="hint">${stats}</p>`:''}
 ${error?`<p class="huntwarn">${esc(error)}</p>`:''}
 ${!busy&&!error&&!rows.length?'<p>بین آگهی‌های بررسی‌شده گزینهٔ تازه‌ای با معیارهای ارزندگی پیدا نشد.</p>':''}
 <p class="hint">غربال پایش • حداقل ۲٪ زیر میانگین ۴ مشابه یا بیشتر هم‌مدل، هم‌سال و هم‌گیربکس • اختلاف کارکرد تا ۱۰ هزار کیلومتر</p>
 <details><summary>جزئیات بررسی هر مدل</summary><p class="hint">${scanPolicy} بازهٔ آگهی‌ها برای ۲۰۷ و دنا ۱۴ روز و برای J7 و کوییک ۶ روز است.</p>
 ${kv(scanModels.map(([,label],i)=>{
   const r=checks[i]
   return [label,r?r.error||scanCoverage([r])+' • '+num(r.eligible)+' قابل مقایسه • '+num(r.found)+' پیشنهاد':busy?'در انتظار نتیجه':'بررسی نشد']
 }))}</details>
 </div>${rows.map(huntCard).join('')}`
 bindHuntCards(box,rows)
}
async function scanFleet(){
 if(!hosted)return openPrivate('scan')
 if(!demo){switchSet(true)}
 if(originTab!=='all'){originTab='all';render()}
 if(scanState?.busy)return
 const state=scanState={busy:true,checks:[],rows:[],error:'',time:''}
 drawScan()
 $('#scanResults')?.scrollIntoView({block:'start'})
 for(const [model,label] of scanModels){
  try{
   const r=await mcp('shekar_preview',{model})
   if(!Array.isArray(r.listings)||!Number.isInteger(r.scanned)||!Number.isInteger(r.eligible))throw Error('نتیجهٔ پایش معتبر نیست.')
   const before=state.rows.length
   for(const a of r.listings)if(a.token&&!state.rows.some(x=>x.token===a.token))state.rows.push(a)
   state.rows.sort((a,b)=>b.discount-a.discount)
   const {scanned,cards,cached,fetched,remaining,eligible}=r
   state.checks.push({label,scanned,cards,cached,fetched,remaining,eligible,duplicates:r.duplicates||0,found:state.rows.length-before})
   const pause=scanPause(r.cooldownUntil)
   if(pause){state.error=pause;break}
  }catch(err){
   const msg=err.message||'خطا در دریافت اطلاعات'
   state.checks.push({label,scanned:0,duplicates:0,error:msg})
   state.error=label+' • '+msg
   if(/429|محدودیت|فاصلهٔ درخواست|کمی صبر|rate limit/i.test(msg))break
  }
  if(state.checks.length<scanModels.length)drawScan()
 }
 reloadBoard()
 state.busy=false
 state.time=new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'})+' تهران'
 drawScan()
}
function bindHuntCards(box,rows){
 box.querySelectorAll('[data-hunt-index]').forEach(b=>b.onclick=()=>{
  inspect(rows[+b.dataset.huntIndex])

 })
}
function startHunt(run){
 if(!hosted)return openPrivate(run?'hunt':'manage')
 go('hunter')
 if(run)$('#huntForm').requestSubmit()
}
function huntPanel(){
 const f=huntFilters
 app.innerHTML=`<div class="top row"><h1>مدیریت شکار با MCP دیوار</h1>${btn('home','بازگشت به آگهی‌ها','LayoutGrid','btn')}</div>
 <section class="panel"><form id="huntForm">
 <div class="actions">${['کی ام سی J7','پژو ۲۰۷','دنا پلاس','کوییک'].map(x=>btn('huntModel',x,'','sample',x)).join('')}</div>
 <div class="fields">
 ${field('query','خودرو در مشهد',f.query,'required maxlength="70" dir="auto"')}
 ${nf('maxPrice','سقف مبلغ آگهی (تومان)',f.maxPrice)}
 ${nf('maxKm','سقف کارکرد (کیلومتر، ۰ یعنی بدون سقف)',f.maxKm)}
 ${nf('maxAge','حداکثر عمر آگهی (۱ تا ۳۰ روز)',f.maxAge,true)}
 ${field('minDiscount','حداقل درصد زیر میانگین (۰ تا ۳۰)',num(f.minDiscount),'inputmode="decimal" required maxlength="5"')}
 ${nf('minPeers','حداقل مشابه (۴ تا ۶)',f.minPeers,true)}
 ${nf('kmTolerance','اختلاف کارکرد (۱٬۰۰۰ تا ۱۰٬۰۰۰ کیلومتر)',f.kmTolerance,true)}
 ${submit('جست‌وجو در دیوار','Search')}
 </div>
 <p class="hint">آخرین معیارهای جست‌وجو در همین مرورگر برای جست‌وجوی تک‌مدل ذخیره می‌شوند. ${btn('huntReset','بازنشانی معیارها','','text')}</p>
 </form></section><div id="huntOutput" role="status" aria-live="polite"></div>`
 const form=$('#huntForm'),box=$('#huntOutput'),button=form.querySelector('[type=submit]')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(button.disabled)return
  const d=Object.fromEntries(new FormData(form)),args={query:d.query.trim()}
  if(!args.query)return toast('نام خودرو را بنویسید.')
  for(const [k,min,max] of [['maxPrice',1,Number.MAX_SAFE_INTEGER],['maxKm',0,Number.MAX_SAFE_INTEGER],['maxAge',1,30],['minPeers',4,6],['kmTolerance',1000,10000],['minDiscount',0,30]]){
   if(d[k]===''&&['maxPrice','maxKm'].includes(k))continue
   const v=k==='minDiscount'?Number(latin(d[k]).replace('٫','.')):numeric(d[k])
   if(!Number.isFinite(v)||v<min||v>max||!d[k].trim()){form.elements[k].focus();return toast('مقدار «'+form.elements[k].parentElement.textContent+'» را بررسی کنید.')}
   args[k]=v
  }
  huntFilters=args
  persist('hunt',args)
  for(const item of form.elements)item.disabled=true
  box.textContent='در حال بررسی آگهی‌های مشهد و مقایسه با خودروهای مشابه…'
  box.scrollIntoView({block:'nearest'})
  try{
   const result=await mcp('shekar_hunt',args)
   if(!box.isConnected)return
   const rows=result.listings,why=Object.entries(result.rejected||{}).filter(([,n])=>n>0)
   box.innerHTML=`<h2>${num(rows.length)} پیشنهاد از ${num(result.scanned)} آگهی • ${esc(args.query)}</h2>
   <p class="hint">${scanCoverage([result])}</p>
   <details><summary>روش بررسی</summary><p class="hint">${scanPolicy}</p></details>
   ${result.remaining>0||scanPause(result.cooldownUntil)?`<p class="huntwarn">پایش ناقص • ${scanPause(result.cooldownUntil)||'بخشی از آگهی‌ها بررسی نشد.'}</p>`:''}
   <p class="hint">${num(result.eligible)} آگهی واجد شرایط مقایسه</p>
   ${rows.length?rows.map(huntCard).join(''):'<p>بین موارد بررسی‌شده گزینه‌ای با این معیارها پیدا نشد.</p>'}
   ${why.length?`<details ${rows.length?'':'open'}><summary>دلایل کنار گذاشتن آگهی‌ها</summary>${kv(why.map(([reason,n])=>[reason,num(n)]))}</details>`:''}`
   bindHuntCards(box,rows)
   box.scrollIntoView({block:'start'})
  }catch(err){box.textContent=err.message}
  finally{for(const item of form.elements)item.disabled=false}
 }
}
function huntCard(a,i){
 return `<article class="panel huntcard"><div class="peer remote">
 <div class="visual">${img(a)}</div><div class="remoteinfo"><strong>${esc(a.title||title(a))}</strong>
 <p>${esc([a.area,a.color,fa(a.year),num(a.km)+' کیلومتر',date(a.posted)].filter(Boolean).join(' • '))}</p>
 <b>${amount(a.listedPrice)}</b>
 <p class="huntdiff">${a.valuation?num(a.valuation.points)+" از ۱۰۰ • ":""}${num(a.discount)}٪ زیر میانگین ${num(a.peers.length)} آگهی مشابه (${amount(Math.round(a.average))})</p></div>
 <div class="actions">${link(a.url,'اصل آگهی')}<button type="button" class="btn primary" data-hunt-index="${i}">جزئیات و انتشار</button></div></div>
 ${(a.warnings||[]).map(w=>`<p class="huntwarn">${esc(w)}</p>`).join('')}
 <details><summary>مشاهدهٔ آگهی‌های مشابه</summary>${a.peers.map(p=>`<div class="peer">${link(p.url,p.title||title(p))}<span>${num(p.km)} کیلومتر • ${date(p.posted)||'تاریخ نامشخص'}</span><b>${amount(asking(p))}</b></div>`).join('')}</details></article>`
}
let lastQuery=''
function openPrivate(type,query=''){
 const target=new URL(privateSite)
 target.searchParams.set('open',type)
 if(query)target.searchParams.set('q',query.slice(0,90))
 location.assign(target.href)
}
async function cloud(route,payload){
 let res
 try{res=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',redirect:'error',cache:'no-store',body:JSON.stringify(payload),signal:AbortSignal.timeout(55000)})}
 catch{throw Error('پاسخ سایت نرسید. ورود به حساب و اتصال شبکه را بررسی کنید.')}
 if(res.status===429)throw Error('محدودیت تعداد درخواست‌ها فعال است. بعداً امتحان کنید.')
 const json=await res.json().catch(()=>null)
 if(!res.ok||!json||json.error)throw Error(typeof json?.error==='string'?json.error:'دریافت از سرویس ناموفق بود. صفحه را دوباره باز کنید.')
 return json
}
async function mcp(name,args={}){
 const response=await cloud('rpc',{jsonrpc:'2.0',id:Date.now(),method:'tools/call',params:{name,arguments:args}})
 if(!response.result||response.result.isError)throw Error(response.result?.content?.[0]?.text||'پاسخ منبع معتبر نبود.')
 return response.result.structuredContent
}
async function botAction(action,data={}){
 if(!hosted)throw Error('اتصال ربات فقط در سایت خصوصی امکان دارد.')
 return cloud('telegram/'+action,data)
}
let checkingBot=null, statusError=''
function authorize(){
 if(!hosted||access)return
 if(checkingBot)return checkingBot
 statusError=''
 checkingBot=botAction('status').then(telegram=>{
  if(!access)connection={telegram}
  return telegram
 }).catch(e=>{if(!access){connection=null;statusError=e.message}}).finally(()=>{
  checkingBot=null
  if(page==='links'&&!access)renderBot()
 })
 return checkingBot
}
function renderBot(){
 const el=$('#serverBot')
 if(!el)return
 el.innerHTML=botPanel()
 const auth=$('#channelPermission')
 if(auth)auth.textContent=connection?.telegram?.canPost?'مجوز انتشار تأیید شد':checkingBot?'در حال بررسی مجوز':'مجوز انتشار تأیید نشده'
 if($('#inbox'))$('#inbox').onsubmit=e=>{e.preventDefault();if(!e.target.elements.idle.checked)return toast('ابتدا وضعیت صف را تأیید کنید.');feed('bot',{pollerIdle:true})}
}
window.addEventListener('pageshow',e=>{if(e.persisted&&!access&&hosted){connection=null;authorize()}})
function botPanel(){
 if(access)return connection?.telegram?.feed?'خروجی ربات به واسط متصل است.':'فایل خروجی ربات را انتخاب کنید.'
 if(!hosted)return `اتصال BotFather فقط در نسخهٔ خصوصی سایت انجام می‌شود.<br>${btn('privateBot','ورود به سایت خصوصی','Bot','btn')}`
 const tg=connection?.telegram
 return tg?`<div id="botState"><bdi>${esc(tg.bot)}</bdi><p class="hint">${tg.canPost?'مجوز انتشار بررسی و تأیید شد.':'مجوز انتشار تأیید نشد.'} ${tg.webhook?'وب‌هوک فعال است. دریافت پیام‌ها از مسیر فعلی ربات ادامه دارد.':''}</p></div>
 ${!tg.webhook?`<form id="inbox">${check('idle','هیچ برنامه‌ای در حال خواندن صف ربات نیست',false)}${submit('خواندن صف کانال','Download')}</form>`:''}
 ${btn('checkBot','بررسی دوباره','RefreshCw','text')}`:`<p id="botState" role="status">${esc(statusError||'در حال بررسی هویت ربات و مجوز انتشار از سرور خصوصی…')}</p>${statusError?btn('checkBot','تلاش دوباره','RefreshCw','btn'):''}`
}
const localURL='http://127.0.0.1:8787'
async function call(path,body={},auth=access){
 if(!auth){
  if(path==='search')return (await mcp('dv_search',{query:body.query||'',limit:16})).listings
  if(path==='detail')return (await mcp('dv_get_listing',{listing:body.token})).listing
  if(path==='feed'&&body.source==='channel')return (await mcp('shekar_channel')).listings
  if(path==='feed'&&body.source==='bot')return (await botAction('bot',{pollerIdle:body.pollerIdle===true})).listings
  if(path==='publish')return botAction('publish',body)
  throw Error('این درخواست در دسترس نیست.')
 }
 let res
 try{res=await fetch(auth.base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+auth.key},redirect:'error',credentials:'omit',cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(80000)})}catch{throw Error('پاسخ واسط نرسید. اجرا، نشانی و مجوز شبکه را بررسی کنید.'+(path==='publish'?' پیش از تلاش دوباره، پیام‌های کانال را بررسی کنید.':''))}
 let data=await res.json().catch(()=>({}))
 if(!res.ok||data.ok!==true)throw Error(data.error||'پاسخ واسط معتبر نیست.')
 return data.result
}
const sourceBlock=(icon,t,txt,body)=>`<section class="panel"><h3>${ico(icon,24)}${t}</h3><p class="hint">${txt}</p>${body}</section>`
function connections(){
 app.innerHTML=`<div class="top row"><h1>اتصالات</h1>${btn('home','آگهی‌ها','LayoutGrid','btn')}</div>
 <div class="sources">
 ${sourceBlock('Search','دیوار مشهد',access?'واسط شخصی و MCP لپ‌تاپ':hosted?'جست‌وجوی مستقیم با MCP سایت • بدون نیاز به لپ‌تاپ':'جست‌وجو در نسخهٔ خصوصی سایت باز می‌شود.',`<form id="dv"><input name="term" value="${esc(lastQuery)}" placeholder="مثلاً دنا پلاس" aria-label="جست‌وجوی دیوار" maxlength="90">${submit('جست‌وجو','Search')}</form>`)}
 ${sourceBlock('Send','کانال شکار خودرو',link('https://t.me/s/shekar_khodro_mashhad','مشاهدهٔ کانال')+' • '+'<span id="channelPermission"></span>',btn('feed','خواندن پیام‌های اخیر','Download','btn','channel'))}
 ${sourceBlock('Bot','ربات تلگرام','BotFather','<div id="serverBot">'+botPanel()+'</div>'+(access?btn('feed','خواندن خروجی ربات','Download','btn','bot'):'')+'<label class="field fromfile">انتخاب خروجی JSON ربات از دستگاه<input id="botjson" type="file" accept=".json,application/json"></label>')}
 </div><div id="remote" role="status"></div>
 <details class="extras" ${access?'open':''}><summary>اتصال اختیاری به واسط لپ‌تاپ</summary>
 <div class="panel setup"><h3>${ico('PlugZap')}واسط روی لپ‌تاپ ${access?' • متصل':' • متصل نیست'}</h3>
 ${access?`<p class="hint">اتصال تا بسته شدن یا بازخوانی صفحه فعال است. ${esc(connection.telegram?.error)}</p><div class="actions">${btn('disconnect','قطع اتصال','Unplug','btn')+btn('refresh','بررسی اتصال','RefreshCw','btn')}</div>`:`<form id="pair">${field('base','نشانی واسط',localURL,'required dir="ltr" type="url" autocomplete="off"')+field('key','کلید موقت واسط','','type="password" dir="ltr" required autocomplete="off" placeholder="کلید چاپ‌شده در پنجرهٔ اجرا"')}${submit('اتصال','Cable')}</form>
 <details><summary>راهنمای اتصال لپ‌تاپ و آیفون</summary><ol><li><a href="Shekar-Bridge.zip?v=7285f62c1c" download>دریافت واسط ویندوز ${ico('Download',16)}</a> • فایل را از حالت فشرده خارج کنید. در ویندوز دارای Node.js ۲۲ یا جدیدتر، Start.cmd را اجرا کنید.</li>
 <li>برای دیوار، واسط از نصب محلی MCP استفاده می‌کند. خواندن پیام‌های عمومی کانال به توکن نیاز ندارد. برای ربات، فایل یا نشانی خروجی فقط‌خواندنی را در تنظیمات خود واسط مشخص کنید.</li>
 <li>در همین لپ‌تاپ، نشانی پیش‌فرض و کلید موقت را وارد کنید. برای آیفون، نشانی HTTPS خصوصی میزبان واسط لازم است. کلید را فقط به میزبان خودتان بدهید.</li><li>توکن تلگرام فقط روی میزبان واسط وارد می‌شود. توکن ربات را در فرم واسط وارد نکنید.</li></ol></details>`}
 </div>
</details>`
 renderBot()
 if(hosted&&!access&&!connection&&!checkingBot&&!statusError)authorize()
 $('#botjson').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>3000000)throw Error('حجم فایل بیش از ۳ مگابایت است.')
 remoteRows=parseBot(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));sourceName='خروجی محلی ربات';showRemote()
 }catch(err){toast(err.message.startsWith('این گزارش')?'این گزارش آگهی قابل ورود ندارد.':'فایل معتبر خروجی ربات را انتخاب کنید.')}
 }
 if($('#pair'))$('#pair').onsubmit=async e=>{
 e.preventDefault();let f=Object.fromEntries(new FormData(e.target)),u=new URL(f.base)
 if((u.protocol!=='https:'&&u.origin!==localURL)||u.username||u.password||u.search||u.hash||u.pathname!=='/'||f.key.includes(':'))return toast('نشانی واسط یا کلید موقت معتبر نیست. توکن ربات را وارد نکنید.')
 await connect({base:u.origin,key:f.key.trim()})
 }
 $('#dv').onsubmit=e=>{e.preventDefault();feed('search',{query:e.target.elements.term.value})}
 showRemote()
}
async function connect(auth){
 if(busy)return;busy=true
 if($('#remote'))$('#remote').textContent='در حال بررسی واسط…'
 try{const response=await call('status',{},auth)
 if(response.service!=='shekar-v1')throw Error('هویت واسط تأیید نشد.')
 connection=response;access=auth;if(page==='links')connections();toast('اتصال واسط برقرار است.')}
 catch(err){access=null;connection=null;if(page==='links'){connections();$('#remote').textContent=err.message}}
 finally{busy=false}
}
function showRemote(){
 if(!sourceName||!$('#remote'))return
 $('#remote').innerHTML=`<h3>${esc(sourceName)} • ${num(remoteRows.length)} آگهی</h3><p class="hint">مبالغ به تومان‌اند.</p>`+remoteRows.map((a,j)=>`<div class="peer remote"><div class="visual">${img(a)}</div><div class="remoteinfo"><strong>${esc(a.title||title(a))}</strong><p>${esc(fa(a.year))} • ${esc(a.area)} • ${amount(asking(a))}</p>${link(a.url,'اصل آگهی')} ${link(a.channelUrl!==a.url?a.channelUrl:'','پیام کانال')}</div><div class="actions">${a.token&&publicUrl(a)?btn('fetchOne','مشخصات و عکس‌ها','Eye','btn',j):''}${btn('take',mine.some(x=>same(x,a))?'تطبیق با قبلی':'بررسی و ثبت','Plus','btn primary',j)}</div></div>`).join('')
}
async function feed(type,data={}){
 if(!access&&!hosted)return openPrivate(type,data.query)
 if(type==='search')lastQuery=data.query||''
 if(busy)return;busy=true
 const box=$('#remote')
 box.textContent='در حال دریافت اطلاعات…'
 try{
 const isTel=['channel','bot'].includes(type)
 let rows=await call(isTel?'feed':type,isTel?{source:type,...data}:data)
 if(type==='detail'){rows={...rows,imported:true,verified:false};if(page==='links'){showRemote();take(rows)}return}
 remoteRows=rows.map(a=>({terms:null,...a,imported:!isTel,verified:false}));sourceName=({bot:'ربات',channel:'کانال',search:'دیوار مشهد'})[type];showRemote()
 if(box.isConnected)box.scrollIntoView({block:'start',behavior:'smooth'})
 }catch(err){if($('#remote')){$('#remote').textContent=err.message+(remoteRows.length?' • نتایج قبلی به‌روز نیستند.':'');if(remoteRows.length)$('#remote').insertAdjacentHTML('beforeend',btn('previous','نمایش نتایج قبلی',null,'text'));$('#remote').scrollIntoView({block:'center'})}}finally{busy=false}
}
function take(r){
 let old=mine.find(a=>same(a,r))
 if(!old)return edit(r,true)
 dialog('آگهی قبلاً ثبت شده',`<h3>${esc(title(old))}</h3>${kv([['قیمت ذخیره‌شده',amount(asking(old))],['قیمت جدید',amount(asking(r))]])}<p class="hint">تغییر قیمت را در فرم بررسی و ذخیره کنید. </p><div class="end">${btn('sync','بازبینی تغییرات','Pencil','btn primary')+btn('close','انصراف',null,'btn')}</div>`)
 $('[data-act="sync"]').onclick=()=>edit({...old,...r,id:old.id,demo:false,notes:old.notes,previous:asking(r)&&asking(r)!==asking(old)?asking(old):old.previous,changed:asking(r)&&asking(r)!==asking(old)?today():old.changed,listedPrice:asking(r)||asking(old),book:old.book,receipt:old.receipt})
}
async function inspect(a,send=false){
 const token=publicUrl(a).split('/').pop()
 if(!token)return send?toast('لینک آگهی دیوار را وارد کنید.'):detail(a)
 if(!hosted){
  if(send)return openPrivate('review',token)
  return detail(a)
 }
 dialog('دریافت از دیوار','<p id="waiting">در حال بررسی مشخصات و همتاهای مشهد…</p>')
 const waiting=$('#waiting')
 try{
  const review=await botAction('inspect',{token})
  if(!waiting.isConnected||!pop.open)return
  const fresh=review.listing
  const updated={...a,...fresh,id:a.id||fresh.id,trim:'',photo:'',demo:a.demo,notes:cleanNotes(a),posted:fresh.posted||a.posted,renewed:fresh.renewed||a.renewed,boosted:fresh.boosted||a.boosted}
  if(asking(a)&&asking(fresh)&&asking(a)!==asking(fresh)){updated.previous=asking(a);updated.changed=fresh.changed||today()}
  if(send)return preview(review)
  detail(updated,review)
 }catch(e){
  if(waiting.isConnected&&pop.open){
   if(e.message.includes('دیگر در دیوار')){reloadBoard();dialog('پایان آگهی',esc(e.message));return}
   if(a.model&&!send)detail(a,null,'نسخهٔ ذخیره‌شده • '+e.message)
   else dialog('دریافت آگهی',esc(e.message)+' '+link(a.url,'اصل آگهی'))
  }
 }
}
function preview(review){
 const {listing,caption,photos,blocked}=review
 dialog('انتشار در کانال',`<bdi>${CHANNEL}</bdi>${gallery({photos})}<pre style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(caption)}</pre>
 ${blocked?'<p class="notice">'+esc(blocked)+'</p>':`<form id="publish"><label class="check"><input type="checkbox" required>عکس‌ها، متن و مقصد را بررسی کردم.</label><div class="end">${submit('تأیید و ارسال به کانال','Send')+btn('close','انصراف',null,'btn')}</div></form>`}
 ${btn('copy','کپی متن','Copy','text')}`,true)
 if(blocked)return
 $('#publish').onsubmit=async e=>{
  e.preventDefault()
  if(busyPost)return
  busyPost=true
  const button=e.target.querySelector('button')
  button.disabled=true;button.textContent='در حال ارسال…'
  try{
   const r=await botAction('confirm',{token:listing.token,caption,photos,confirmed:true})
   if(!r.message_id||!url(r.url))throw Error('رسید دریافت نشد. کانال را بررسی کنید.')
   if(mine.some(x=>same(x,listing)))update(mine.map(x=>same(x,listing)?{...x,receipt:r.url}:x),false)
   dialog('پیام منتشر شد',link(r.url,'مشاهدهٔ پیام در کانال')+'<p>'+esc(r.warning)+'</p>')
  }catch(err){toast(err.message);button.textContent='پیش از تلاش مجدد، کانال را بررسی کنید.'}
  finally{busyPost=false}
 }
}

function download(file,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function library(){
 dialog('داده‌های این مرورگر',`<p>آگهی‌های من • ${num(mine.length)} مورد</p><p class="hint">فهرست شخصی جدا از شکارهای سایت است. ذخیرهٔ این دستگاه با مرورگرهای دیگر همگام نمی‌شود.</p><div class="actions">${btn('switch','داده‌های من','CarFront','btn '+(!demo?'primary':''),'mine')+btn('switch','فهرست دیوار','Eye','btn '+(demo?'primary':''),'demo')}</div>
 <h3>انتقال آگهی‌های من</h3><p class="hint">نسخهٔ پشتیبان شامل یادداشت‌ها و عکس‌های ذخیره‌شده است. هنگام بازیابی، داده‌های فعلی حفظ می‌شوند و موارد تکراری رد می‌شوند.</p>
 ${btn('backup','پشتیبان JSON','Download','btn')}<label class="field">افزودن از فایل پشتیبان<input type="file" id="restore" accept="application/json,.json"></label>`)
 $('#restore').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file)return
 if(file.size>7000000)throw Error()
 const data=JSON.parse(await file.text())
 if(data.version!==1||!Array.isArray(data.rows)||data.rows.length>1500)throw Error()
 let merged=[...mine]
 for(let r of data.rows){
 if(!r||r.demo||['posted','changed','renewed'].some(k=>r[k]&&typeof r[k]!=='string')||r.url!=null&&typeof r.url!=='string'||r.posted&&iso(r.posted)!==r.posted||r.renewed&&iso(r.renewed)!==r.renewed||r.changed&&iso(r.changed)!==r.changed||typeof r.model!=='string'||r.price!=null&&(!Number.isSafeInteger(r.price)||r.price<=0)||!Number.isInteger(r.year)||!r.id||!/^[a-zA-Z0-9-]{1,60}$/.test(r.id)||Object.entries(r).some(([k,v])=>k==='photos'?!Array.isArray(v)||v.some(x=>typeof x!=='string'):v!=null&&!['boolean','string','number'].includes(typeof v)))throw Error()
 if(r.url&&!url(r.url))throw Error()
 for(let k of ['previous','down','count','interval','each','km','score'])if(r[k]!=null&&(!Number.isSafeInteger(r[k])||r[k]<0))throw Error()
 for(let k of ['color','gear','area','trim','token','title','notes','tech','body','docs','category','source'])if(r[k]!=null&&typeof r[k]!=='string')throw Error()
 if(!merged.some(x=>x.id===r.id||same(x,r)))merged.push({...r,photo:typeof r.photo==='string'?r.photo:'',verified:false,imported:false,demo:false})
 }
 const n=merged.length-mine.length
 if(update(merged,false)){close();switchSet(false);toast(num(n)+' آگهی با وضعیت «تأیید نشده» اضافه شد.')}
 }catch{toast('فایل پشتیبان نامعتبر یا بیش از حد بزرگ است.')}
 }
}
function pick(id){
 if(picked.includes(id))picked=picked.filter(k=>k!==id)
 else if(picked.length>=4){toast('حداکثر چهار خودرو قابل مقایسه است.');return false}
 else picked.push(id)
 nav();dock();return true
}
document.addEventListener('change',e=>{if(e.target.dataset.compare&&!pick(e.target.dataset.compare))e.target.checked=false})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const {act,id}=b.dataset,a=lookup(id)
 if(b.closest('.menu')&&pop.open)close()
 switch(act){
 case 'more':options();break
 case 'origin':originTab=id;render();reloadBoard();break
 case 'refreshBoard':await mcp('shekar_channel').catch(()=>toast('کانال در دسترس نیست'));await reloadBoard();break
 case 'close':close();break
 case 'home':close();go('all');break
 case 'page':close();go(id);break
 case 'library':library();break
 case 'switch':close();switchSet(id==='demo');break
 case 'alerts':go('alerts');break
 case 'expand':{
  nightPanel=nightPanel===id?'':id
  if(page!=='all')go('all');$('.dash').dataset.open=nightPanel
  document.querySelectorAll('.nightTabs button').forEach(el=>el.setAttribute('aria-expanded',String(el.dataset.id===nightPanel)))
  break
 }
 case 'metric':{let old=quick;reset();quick=id==='0'||old===id?'':id;render();break}
 case 'mode':mode=id;persist('mode',mode);render();break
 case 'filter':filter();break
 case 'reset':close();reset();render();break
 case 'add':edit();break
 case 'edit':if(a?.checked)inspect(a);else if(a)a.demo?take({...a,demo:false}):edit(a);break
 case 'detail':if(a)inspect(a);break
 case 'book':if(!a)break;if(update(db().map(x=>x.id===id?{...x,book:!x.book}:x))){render();if(pop.open){const x=pop.querySelector('[data-act="book"]');if(x)x.outerHTML=book(lookup(id))}}break
 case 'options':dialog(title(a),`<div class="menu">${btn('detail','جزئیات و مذاکره','Eye','',id)+btn('edit',a.demo?'ثبت در آگهی‌های من':'ویرایش آگهی','Pencil','',id)+btn('post','انتشار در کانال','Send','',id)+(liveBoard()?'':btn('delete','حذف آگهی','Trash2','danger',id))}</div>`);break
 case 'delete':dialog('حذف آگهی',`<p>«${esc(title(a))}» از این مرورگر حذف شود؟</p><div class="end">${btn('erase','حذف','Trash2','btn danger',id)+btn('close','انصراف',null,'btn')}</div>`);break
 case 'erase':if(update(db().filter(x=>x.id!==id))){picked=picked.filter(k=>k!==id);close();render();toast('آگهی حذف شد.')}break
 case 'remove':pick(id);compare();break
 case 'similar':picked=[id,...stats(a).peers.slice(0,3).map(x=>x.id)];close();go('compare');break
 case 'unpick':picked=[];render();break
 case 'export':{
 const rows=page==='compare'?picked.map(lookup):visible;if(!rows.length)return toast('آگهی برای خروجی نیست.')
 download('shekar-'+(demo?'divar-':'')+today()+'.csv',csv(rows,db()),'text/csv;charset=utf-8');break}
 case 'backup':download('shekar-'+today()+'.json',JSON.stringify({version:1,rows:mine}),'application/json');break
 case 'scan':scanFleet();break
 case 'hunt':startHunt(true);break
 case 'manage':startHunt(false);break
 case 'huntModel':$('#huntForm').elements.query.value=id;break
 case 'huntReset':huntFilters={...huntDefaults};persist('hunt',huntFilters);huntPanel();break
 case 'live':{let query=q;lastQuery=query;go('links');feed('search',{query});break}
 case 'checkBot':connection=null;authorize();renderBot();break
 case 'privateBot':openPrivate('bot');break
 case 'feed':feed(id);break
 case 'refresh':connect(access);break
 case 'disconnect':access=null;connection=null;remoteRows=[];sourceName='';connections();break
 case 'previous':showRemote();break
 case 'fetchOne':inspect(remoteRows[+id]);break
 case 'take':{let r=remoteRows[+id];if(publicUrl(r)&&hosted)inspect(r);else take(r);break}
 case 'post':inspect(a,true);break
 case 'copy':try{await navigator.clipboard.writeText($('pre').textContent);toast('متن کپی شد.')}catch{toast('متن را انتخاب و کپی کنید.')}break
 }
})
render()

const params=new URLSearchParams(location.search),route=params.get('open')
if(hosted&&['search','bot','channel','links'].includes(route)){
 lastQuery=(params.get('q')||'').slice(0,90)
 go('links')
 if(route==='search'||route==='channel')feed(route,{query:lastQuery})
 else if(route==='bot')$('#serverBot')?.scrollIntoView({block:'center'})
}
if(hosted&&['hunt','manage'].includes(route))startHunt(route==='hunt')
if(hosted&&route==='scan')scanFleet()
if(hosted&&['car','review'].includes(route)&&/^[a-zA-Z0-9_-]{6,16}$/.test(params.get('q')||''))inspect({url:'https://divar.ir/v/'+params.get('q')},route==='review')

if(hosted){
 reloadBoard()
 document.addEventListener('board-refresh',reloadBoard)
 document.addEventListener('visibilitychange',reloadBoard)
 setInterval(reloadBoard,90000)
}
