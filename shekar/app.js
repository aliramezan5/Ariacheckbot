import {parseBot} from './feed.js?v=8b762a8a22'
import {icons} from './icons.js?v=03aa4c2ec0'
import {date,iso,shift,today,fa,number as num,amount,numeric,grades,title,age,delta,total,sample,matches,assess,csv,same} from './core.js?v=75b1645fc0'
import {publicUrl,formatPost,CHANNEL} from './post.js?v=bb8275a172'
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
let mine=saved('mine',[]),demo=saved('showDemo',!mine.length),demos=saved('demo',sample()),mode=saved('mode','grid')
let page='all',sort='new',q='',filters={},picked=[],quick='',visible=[],remoteRows=[],busy=false
const db=()=>demo?demos:mine
const lookup=id=>db().find(a=>a.id===id)
const update=(rows,isDemo=demo)=>{if(!persist(isDemo?'demo':'mine',rows))return false;if(isDemo)demos=rows;else mine=rows;return true}
const reports=new Map()
function measure(){reports.clear();const list=db(),now=today();list.forEach(a=>reports.set(a.id,assess(a,list,now)))}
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
const cost=a=>`<span class="cost">${a.price?num(a.price)+' <small>تومان</small>':'تأیید نشده'}</span>`
const trend=a=>{let d=delta(a);return d?`<span class="change ${d<0?'up':''}" title="قیمت قبلی ${amount(a.previous)}">${ico(d>0?'ArrowDown':'ArrowUp',17)}<bdi>${num(Math.abs(d*100/a.previous))}٪</bdi></span>`:''}
const badge=a=>`<span class="badge c${stats(a).grade}">${ico(['CircleCheck','Clock3','CircleAlert'][stats(a).grade],18)}${grades[stats(a).grade]}</span>`
const book=a=>ib('book',a.book?'حذف نشان':'نشان کردن','Bookmark',a.id,a.book?'marked':'')
function selection(a){return `<label class="compare"><input type="checkbox" data-compare="${esc(a.id)}" ${picked.includes(a.id)?'checked':''}>مقایسه</label>`}
function img(a){
 let src=a.photo?.startsWith('data:image/jpeg;base64,')||a.demo&&/^assets\/auto-\d+\.webp$/.test(a.photo)?a.photo:url(a.photos?.[0])
 return `<span class="fallback">${ico('CarFront',50)}بدون تصویر</span>${src?`<img loading="lazy" src="${esc(src)}" alt="${esc(title(a))}">`:''}`
}
document.addEventListener('error',e=>{if(e.target.matches?.('.visual img'))e.target.remove()},true)
function nav(){
 $('#nav').innerHTML=[['all','آگهی‌ها','LayoutGrid'],['compare','مقایسه','ArrowLeftRight'],['saved','نشان‌شده‌ها','Bookmark'],['links','اتصالات','Share2']].map(([p,t,i])=>btn('page',t+(p==='compare'&&picked.length?`<b>${num(picked.length)}</b>`:''),i,p===page?'active':'',p)).join('')
 let count=db().filter(a=>stats(a).alerts.length||delta(a)>0).length
 $('#account').innerHTML=`<span class="location">${ico('MapPin')}مشهد</span>${ib('alerts','هشدارها'+(count?' ('+num(count)+')':''),'Bell','',count?'dot':'')}<i></i>${btn('library',ico('UserRound',21),'','avatar','','aria-label="داده‌های من و پشتیبان‌گیری"')}`
}
function spark(arr,idx){
 let week=Array.from({length:16},(_,k)=>shift(k-15))
 let raw=week.map(day=>arr.filter(a=>(idx===2?a.changed:a.posted)===day).length)
 let vals=raw.slice(2).map((v,i)=>(v*3+raw[i+1]*2+raw[i])/6)
 let max=Math.max(1,...vals), points=vals.map((n,k)=>[k*10,49-40*n/max])
 let d='M'+points[0].join(' '); for(let j=1;j<points.length;j++){let [x,y]=points[j],py=points[j-1][1];d+=` C${x-6} ${py} ${x-4} ${y} ${x} ${y}`}
 return `<svg class="spark" viewBox="0 0 130 56" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="l${idx}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs><path d="${d} L130 56 H0Z" fill="url(#l${idx})"/><path d="${d}" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`
}
const measures=[
 ['تعداد آگهی‌ها','CarFront',()=>true,'#009b8a'],
 ['ارزش بررسی','CircleCheck',a=>stats(a).grade===0,'#39930b'],
 ['کاهش قیمت','TrendingDown',a=>delta(a)>0,'#ed8300'],
 ['نیازمند مدرک','FileCheck2',a=>stats(a).grade===1,'#8051d6']]
function overview(){return `<div class="metrics">${measures.map(([t,i,fn,col],j)=>{let r=db().filter(fn);return `<button data-act="metric" data-id="${j}" class="metric ${quick===String(j)?'on':''}" style="--col:${col}" title="تعداد کل و روند ۱۴ روزه بر اساس میانگین وزنی ۳ روزه"><span>${ico(i,24)}${t}</span><strong>${num(r.length)}</strong>${spark(r,j)}</button>`}).join('')}</div>`}
function card(a){
 let s=stats(a)
 return `<article class="card">
 <div class="visual"><button class="photo" data-act="detail" data-id="${esc(a.id)}" aria-label="بررسی ${esc(title(a))}">${img(a)}</button>${badge(a)}${book(a)}</div>
 <div class="cardbody">
 <div class="row heading"><button data-act="detail" data-id="${esc(a.id)}" class="carname"><bdi>${esc(title(a))}</bdi> <span>${fa(a.year)}</span></button>${ib('options','گزینه‌های آگهی','Ellipsis',a.id)}</div>
 <div class="spec"><span>${ico('Gauge',17)}${a.km!=null?num(a.km)+' کیلومتر':'نامشخص'}</span><i></i><span>${ico('Settings2',17)}${esc(a.gear||'نامشخص')}</span><i></i><span><b style="background:${Object.hasOwn(palettes,a.color)?palettes[a.color]:'#ddd'}"></b>${esc(a.color||'نامشخص')}</span></div>
 <div class="row price">${cost(a)}${trend(a)}</div>
 ${s.alerts.length?`<div class="tags">${s.alerts.map(x=>`<small>${esc(x)}</small>`).join('')}</div>`:''}
 <div class="cardfoot row"><span>${ico('MapPin',16)}${esc(a.area||'مشهد')}<i></i>${date(a.renewed||a.posted,true)||'بدون تاریخ'}</span>${selection(a)}</div>
 </div></article>`
}
function table(rows){return `<div class="table"><table><thead><tr>${['مقایسه','خودرو','سال','کارکرد','قیمت (تومان)','تغییر','شرایط','انتشار','منبع','ارزیابی','اعتبار','هشدار',''].map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${rows.map(a=>`<tr><td>${selection(a)}</td><td>${btn('detail',esc(title(a)),null,'text',a.id)}</td><td>${fa(a.year)}</td><td>${num(a.km)}</td><td>${num(a.price)}</td><td>${trend(a)||'—'}</td><td>${a.terms?'اقساطی':'نقدی'}</td><td>${date(a.posted)||'—'}</td><td>${show(a.source)}</td><td>${badge(a)}</td><td>${a.verified?'تأییدشده':'تأیید نشده'}</td><td>${esc(stats(a).alerts.join('، ')||'—')}</td><td>${book(a)}${ib('options','گزینه‌ها','Ellipsis',a.id)}</td></tr>`).join('')}</tbody></table></div>`}
function selected(a){
 let f=filters,s=stats(a)
 return (page!=='saved'||a.book)&&(page!=='alerts'||s.alerts.length||delta(a)>0)&&(!quick||measures[+quick][2](a))&&matches(a,s,q)&&(!f.min||a.price&&a.price>=f.min)&&(!f.max||a.price&&a.price<=f.max)&&(!f.km||a.km!=null&&a.km<=f.km)&&(!f.down||a.terms&&a.down!=null&&a.down<=f.down)&&(!f.each||a.terms&&a.each&&a.each<=f.each)&&(!f.grade||grades[s.grade]===f.grade)&&(!f.terms||f.terms===(a.terms?'اقساطی':'نقدی'))&&(!f.valid||f.valid===(a.verified?'تأییدشده':'تأیید نشده'))&&['model','year','source','gear','body','category','area'].every(k=>!f[k]||f[k]===String(a[k]))&&(!f.flag||({'قدیمی':s.days>=14,'بازنشر':s.repeat,'کاهش قیمت':delta(a)>0,'تمدید':!!a.renewed})[f.flag])
}
const newest=a=>a.renewed||a.posted||''
const orders={new:(a,b)=>newest(b).localeCompare(newest(a)),low:(a,b)=>(a.price||Infinity)-(b.price||Infinity),high:(a,b)=>b.price-a.price,km:(a,b)=>(a.km??Infinity)-(b.km??Infinity),drop:(a,b)=>delta(b)-delta(a),best:(a,b)=>stats(a).grade-stats(b).grade||(stats(a).pct??999)-(stats(b).pct??999)}
const empty=(t,i,action)=>`<div class="empty">${ico(i,38)}<h3>${t}</h3>${action}</div>`
function results(){
 visible=db().filter(selected).sort(orders[sort])
 const filtered=q||quick||Object.values(filters).some(Boolean)
 $('#results').innerHTML=(filtered?`<div class="row summary">${num(visible.length)} آگهی ${btn('reset','پاک کردن فیلترها','X','text')}</div>`:'')+
 (visible.length?mode==='grid'?`<section class="cards">${visible.map(card).join('')}</section>`:table(visible):empty(filtered?'آگهی مطابق جست‌وجو پیدا نشد':page==='saved'?'هنوز آگهی نشان نکرده‌اید':page==='alerts'?'هشداری ثبت نشده':'اولین آگهی خودرو را ثبت کنید','CarFront',filtered?btn('reset','پاک کردن فیلترها','RotateCcw','btn'):page==='all'?btn('add','ثبت آگهی','Plus','btn primary'):btn('home','همهٔ آگهی‌ها',null,'btn')))
 dock()
}
function dock(){
 $('#dock')?.remove()
 if(picked.length&&['all','saved','alerts'].includes(page))app.insertAdjacentHTML('beforeend',`<aside id="dock">${ib('unpick','لغو انتخاب','X')}${num(picked.length)} خودرو ${btn('page','مقایسه','ArrowLeftRight','btn primary','compare')}</aside>`)
}
function render(){
 measure();nav()
 if(page==='links')return connections()
 if(page==='compare')return compare()
 let count=Object.values(filters).filter(Boolean).length
 app.innerHTML=`<div class="top row"><div class="title"><h1>${page==='saved'?'نشان‌شده‌ها':page==='alerts'?'هشدارهای آگهی': 'آگهی‌های خودرو'}</h1>${btn('library',demo?'داده‌های نمونه':'داده‌های من',null,'sample')}</div><div class="actions">${btn('add','ثبت آگهی','Plus','btn primary')+btn('export','خروجی CSV','Download','btn')}</div></div>
 ${page==='all'?overview():''}
 <section class="tools">
 <label class="search">${ico('Search',22)}<input id="q" type="search" aria-label="جست‌وجو" placeholder="جست‌وجوی خودرو، مدل، سال و ..." value="${esc(q)}"></label>
 ${btn('filter','فیلترها'+(count?' ('+num(count)+')':''),'SlidersHorizontal','btn filter'+(count?' on':''))}
 <label class="order">${ico('ArrowDownUp',19)}<select id="sort" aria-label="مرتب‌سازی">${Object.entries({new:'جدیدترین',low:'ارزان‌ترین',high:'گران‌ترین',km:'کم‌کارترین',drop:'بیشترین کاهش',best:'اولویت بررسی'}).map(([v,t])=>`<option value="${v}" ${sort===v?'selected':''}>${t}</option>`).join('')}</select></label>
 <div class="views">${ib('mode','نمای کارتی','LayoutGrid','grid',mode==='grid'?'active':'')+ib('mode','نمای جدول','List','table',mode==='table'?'active':'')}</div></section>
 <div id="results"></div>
 <footer>${demo?'عکس‌ها و قیمت‌ها نمایشی‌اند و در ارزیابی آگهی‌های شما وارد نمی‌شوند.':'اطلاعات در همین مرورگر ذخیره می‌شود.'} ${btn('library',demo?'ورود به داده‌های من':'مدیریت داده‌ها',null,'text')}</footer>`
 results()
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
 ${choiceFor('model','خودرو')+choiceFor('year','سال ساخت')+choiceFor('area','محله')+choiceFor('category','دسته',categories)+choiceFor('grade','ارزیابی',grades)+choiceFor('valid','اعتبار',['تأییدشده','تأیید نشده'])+choiceFor('flag','هشدار',['بازنشر','قدیمی','کاهش قیمت','تمدید'])+choiceFor('source','منبع')+choiceFor('gear','گیربکس')+choiceFor('body','بدنه')+nf('min','از قیمت (تومان)',f.min)+nf('max','تا قیمت (تومان)',f.max)+nf('km','حداکثر کارکرد',f.km)+choiceFor('terms','فروش',['اقساطی','نقدی'])+nf('down','سقف پیش‌پرداخت (تومان)',f.down)+nf('each','سقف هر قسط (تومان)',f.each)}
 </div><div class="end">${submit('اعمال فیلتر')+btn('reset','پاک کردن فیلترها',null,'btn')}</div></form>`)
 $('#filters').onsubmit=e=>{
   e.preventDefault();let data=Object.fromEntries(new FormData(e.target))
   for(let k of ['min','max','km','down','each']){data[k]=numeric(data[k]);if(Number.isNaN(data[k]))return toast('مقدار عددی نامعتبر است.')}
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
const note=(k,t,v)=>`<label class="field full">${t}<textarea name="${k}" maxlength="1600" rows="2">${esc(v)}</textarea></label>`
function edit(row={},importing=false){
 const a={...row},existing=!!a.id&&!importing
 const dayField=(k,t)=>field(k,t,date(a[k]),`placeholder="${date(today())}" inputmode="text" maxlength="10" dir="ltr"`)
 let photo=a.photo
 const info=importing?'ورودی جدید تا بررسی شما تأیید نشده می‌ماند.':existing&&a.demo?'ویرایش فقط در بخش نمونه ذخیره می‌شود.':!existing&&demo?'آگهی جدید در «داده‌های من» ثبت می‌شود.':'ذخیره در همین مرورگر'
 dialog(existing?'ویرایش آگهی':'ثبت آگهی',`<form id="entry"><p class="hint">${info} مبالغ به تومان‌اند.</p>
 <div class="fields">
 ${field('model','نام خودرو *',a.model||a.title,'required maxlength="75" placeholder="پژو ۲۰۷" list="models"')}<datalist id="models">${[...new Set(['پژو ۲۰۷','دنا پلاس','کی‌ام‌سی','کوییک',...mine.map(x=>x.model)])].map(m=>`<option value="${esc(m)}"></option>`).join('')}</datalist>
 ${field('trim','تیپ',a.trim,'maxlength="55" placeholder="پانوراما"')+field('year','سال ساخت *',fa(a.year),'required maxlength="4" inputmode="numeric"')+nf('km','کارکرد (کیلومتر)',a.km)+field('area','محلهٔ مشهد',a.area,'maxlength="45"')+field('color','رنگ',a.color,'maxlength="28"')+choice('gear','گیربکس',boxes,a.gear,'تأیید نشده')+choice('category','دسته',categories,a.category||categories[0],null)}
 </div><h3>قیمت و تاریخ آگهی</h3><div class="fields">
 ${nf('price','قیمت نقدی',a.price,true)+nf('previous','قیمت قبلی',a.previous)}
 <div class="full">${check('unknown','قیمت نقدی تأیید نشده است',importing&&!a.price||existing&&!a.price)}</div>
 <div class="hint full" id="previewDelta"></div>
 ${dayField('posted','تاریخ انتشار شمسی')+dayField('renewed','آخرین تمدید یا نردبان')+dayField('changed','تاریخ تغییر قیمت')+choice('source','منبع',['دستی','دیوار','باما','کانال','ربات','سایر'],a.source||'دستی',null)}
 <div class="full">${field('url','لینک آگهی',a.url,'type="url" dir="ltr" placeholder="https://" maxlength="1200"')}</div>
 ${check('repost','بازنشر شده',a.repost)+check('terms','فروش اقساطی',a.terms)}
 </div>
 <div class="fields finance" id="finance" hidden>
 ${nf('down','پیش‌پرداخت',a.down)+nf('each','مبلغ هر قسط',a.each)+nf('count','تعداد اقساط',a.count)+nf('interval','فاصلهٔ اقساط (ماه)',a.interval||1)+note('conditions','شرایط چک و ضمانت',a.conditions)}
 <div id="previewTotal" class="full hint"></div></div>
 <h3>وضعیت و مدارک</h3><div class="fields">
 ${choice('body','بدنه',bodyList,a.body,'تأیید نشده')+choice('tech','وضعیت فنی',['سالم','نیازمند تعمیر','ایراد اساسی'],a.tech,'تأیید نشده')+choice('docs','مدارک',['کامل','ناقص','دارای مغایرت'],a.docs,'تأیید نشده')+nf('score','امتیاز کانال از ۱۱ (اختیاری)',a.score)}
 <label class="field full">عکس روی کارت<input type="file" id="image" accept="image/*"></label>
 ${note('notes','یادداشت خصوصی',a.notes)}
 <div class="full">${importing?'ورودی جدید با برچسب «تأیید نشده» ذخیره می‌شود. پس از بررسی، آگهی را ویرایش کنید.':check('verified','اطلاعات و مدارک را بررسی و تأیید کردم',a.verified)}</div></div>
 <div class="end">${submit('ذخیرهٔ آگهی','Save')+btn('close','انصراف',null,'btn')}</div></form>`,true)
 let form=$('#entry'),el=form.elements
 function vals(){return Object.fromEntries([...form.querySelectorAll('[data-number],[name=year]')].map(e=>[e.name,numeric(e.value)]))}
 function calc(){
 el.price.required=!el.unknown.checked
 el.price.disabled=el.unknown.checked
 let v=vals()
 if(el.unknown.checked)v.price=null
 $('#finance').hidden=!el.terms.checked
 let old=(existing&&a.price!==v.price&&(a.previous??null)===v.previous)?a.price:v.previous
 $('#previewDelta').textContent=old&&v.price?'تغییر نسبت به '+amount(old)+' • '+(old>=v.price?'کاهش ':'افزایش ')+amount(Math.abs(old-v.price)):''
 let t=total({...v,terms:true});$('#previewTotal').textContent=t?'جمع پرداخت '+amount(t)+(v.price?' • اختلاف با نقد '+amount(t-v.price):''):'برای محاسبهٔ جمع، پیش‌پرداخت، تعداد و مبلغ هر قسط را وارد کنید.'
 }
 form.oninput=calc;calc()
 form.onsubmit=async e=>{
 e.preventDefault();let f=Object.fromEntries(new FormData(form)),v=vals()
 if(f.unknown){v.price=null;f.verified=false}
 if(!f.model.trim()||(!v.price&&!f.unknown)||v.price>1e14||!v.year||!(v.year>=1250&&v.year<=+dateYear()||v.year>=1900&&v.year<=Number(today().slice(0,4))+1)||Object.values(v).some(Number.isNaN))return toast('نام، سال ساخت چهاررقمی و قیمت صحیح را وارد کنید.')
 if((v.previous??0)>1e14||(v.km??0)>10000000)return toast('قیمت قبلی یا کارکرد را بررسی کنید.')
 if(v.score>11)return toast('امتیاز کانال بین صفر و ۱۱ است.')
 for(let k of ['posted','renewed','changed']){
 f[k]=iso(f[k]);if(f[k]===false||f[k]>today())return toast('تاریخ معتبر تا امروز را به شکل '+date(today())+' وارد کنید.')
 }
 if(f.posted&&[f.changed,f.renewed].some(x=>x&&x<f.posted))return toast('تاریخ تغییر یا تمدید پیش از انتشار است.')
 if(f.url&&!url(f.url))return toast('لینک معتبر با https وارد کنید.')
 if(f.terms){
 if(v.each===0||v.count===0||!v.interval||v.interval>120||v.count>600||(v.price&&v.down>v.price)||v.each>1e14||total({...v,terms:true})>Number.MAX_SAFE_INTEGER)return toast('مبالغ، تعداد و فاصلهٔ اقساط را بررسی کنید.')
 }else{v.each=v.down=v.count=v.interval=null;f.conditions=''}
 if(importing)f.verified=false
 const isDemo=!!(existing&&a.demo),list=isDemo?demos:mine
 if(existing&&v.price&&a.price&&a.price!==v.price){if(v.previous===(a.previous??null))v.previous=a.price;if(f.changed===(a.changed??null))f.changed=today()}
 const id=existing?a.id:crypto.randomUUID()
 let obj={...a,...f,...v,id,model:f.model.trim(),trim:f.trim.trim(),repost:!!f.repost,terms:!!f.terms,verified:!!f.verified,demo:isDemo,token:publicUrl({url:f.url})?.split('/').pop()||'',book:!!a.book}
 if(list.some(x=>x.id!==id&&same(x,obj)))return toast('این لینک ثبت شده است. قیمت آگهی قبلی را ویرایش کنید.')
 if(!obj.previous||!obj.price)obj.changed=null
 if(obj.previous&&v.price&&existing&&v.price!==a.price&&!obj.changed)obj.changed=today()
 if(obj.url!==a.url){delete obj.imported;delete obj.receipt}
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
const peerNote='مبنای مقایسه، حداقل دو آگهی تأییدشدهٔ ۳۰ روز اخیر با مدل، تیپ، گیربکس و بدنهٔ یکسان، حداکثر یک سال و ۳۰ هزار کیلومتر اختلاف است. قیمت بیش از ۱۰٪ بالاتر از میانه، نامناسب و عمر ۱۴ روز به بالا، قدیمی محسوب می‌شود. این معیارها برای غربال اولیه‌اند.'
const fieldsOf=a=>[['سال ساخت',fa(a.year)],['قیمت نقدی',amount(a.price)],['قیمت قبلی',a.previous?amount(a.previous):'—'],['کاهش قیمت',delta(a)>0?amount(delta(a)):'—'],['کارکرد',a.km==null?null:num(a.km)+' کیلومتر'],['رنگ',a.color],['گیربکس',a.gear],['بدنه',a.body],['فنی',a.tech],['مدارک',a.docs],['اعتبار',a.verified?'تأییدشده':'تأیید نشده'],['نوع فروش',a.terms?'اقساطی':'نقدی'],['پیش‌پرداخت',a.terms?amount(a.down):'—'],['مبلغ هر قسط',a.terms?amount(a.each):'—'],['تعداد اقساط',a.terms?num(a.count):'—'],['فاصلهٔ اقساط',a.terms?num(a.interval)+' ماه':'—'],['جمع پرداخت',a.terms?amount(total(a)):amount(a.price)],['اختلاف با نقد',total(a)&&a.price?amount(total(a)-a.price):'—'],['شرایط',a.conditions||'—'],['محله',a.area],['منبع',a.source],['دسته',a.category],['انتشار',date(a.posted)],['تمدید',date(a.renewed)||'—'],['تغییر قیمت',date(a.changed)||'—']]
function detail(a){
 const s=stats(a)
 dialog(title(a)+'  '+fa(a.year),`<div class="row"><div>${badge(a)} ${a.demo?' • نمونه':''} ${a.verified?'':' • تأیید نشده'}</div>${book(a)}</div>
 <p>${esc(s.reason)}</p><div class="tags">${s.alerts.map(x=>`<small>${esc(x)}</small>`).join('')}</div>
 <h3>قیمت و فرصت مذاکره</h3>
 ${kv([['قیمت نقدی',amount(a.price)],['میانهٔ مشابه‌ها',s.median?amount(s.median):'دادهٔ ناکافی']])}
 <p class="hint">${esc(s.negotiate)}</p>
 <details open><summary>خودروهای مشابه (${num(s.peers.length)})</summary><p class="hint">${peerNote}</p>
 ${s.peers.map(b=>btn('detail',`<span>${esc(title(b))} • ${fa(b.year)} • ${num(b.km)} کیلومتر</span><strong>${amount(b.price)}</strong>`,null,'peer',b.id)).join('')}
 ${s.peers.length?btn('similar','مقایسه با مشابه‌ها','ArrowLeftRight','text',a.id):''}</details>
 <details><summary>مشخصات، مدارک و شرایط فروش</summary>${kv(fieldsOf(a))}<p class="hint">${esc(a.notes)}</p></details>
 ${link(a.url,'مشاهدهٔ آگهی اصلی')} ${link(a.receipt,'پیام کانال')}
 <div class="end">${btn('edit','ویرایش','Pencil','btn primary',a.id)+btn('post','پیش‌نمایش کانال','Send','btn',a.id)+ib('delete','حذف آگهی','Trash2',a.id,'danger')}</div>`,true)
}
function compare(){
 const list=picked.map(lookup).filter(Boolean)
 app.innerHTML=`<div class="top row"><div class="title"><h1>مقایسهٔ خودروها</h1><span class="sample">${demo?'نمونه':'شخصی'}</span></div><div class="actions">${btn('home','انتخاب خودرو','Plus','btn primary')+btn('export','خروجی CSV','Download','btn')}</div></div>`+
 (list.length?`<p class="hint">${list.length<2?'برای مقایسه یک خودروی دیگر انتخاب کنید. ':''}${peerNote}</p><div class="table cmp"><table><thead><tr><th>شاخص</th>${list.map(a=>`<th>${btn('detail',esc(title(a)),null,'text',a.id)}${ib('remove','حذف از مقایسه','X',a.id)}</th>`).join('')}</tr></thead><tbody>
 ${[['جمع‌بندی',a=>badge(a)],['دلیل',a=>esc(stats(a).reason)],['میانهٔ مشابه',a=>stats(a).median?amount(stats(a).median):'دادهٔ ناکافی'],['فرصت مذاکره',a=>esc(stats(a).negotiate)],['هشدار',a=>esc(stats(a).alerts.join('، ')||'—')],...fieldsOf(list[0]).map(([k],i)=>[k,a=>show(fieldsOf(a)[i][1])])].map(([k,fn])=>`<tr><th>${k}</th>${list.map(a=>`<td>${fn(a)}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div>`:empty('تا چهار خودرو را برای مقایسه انتخاب کنید','ArrowLeftRight',btn('home','انتخاب از آگهی‌ها',null,'btn')))
}


let access=null,connection=null,sourceName='',collage='',busyPost=false
const localURL='http://127.0.0.1:8787'
async function call(path,body={},auth=access){
 if(!auth)throw Error('ابتدا از «اتصالات» به واسط وصل شوید.')
 let res
 try{res=await fetch(auth.base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+auth.key},redirect:'error',credentials:'omit',cache:'no-store',body:JSON.stringify(body),signal:AbortSignal.timeout(80000)})}catch{throw Error('پاسخ واسط نرسید. اجرا، نشانی و مجوز شبکه را بررسی کنید.'+(path==='publish'?' پیش از تلاش دوباره، پیام‌های کانال را بررسی کنید.':''))}
 let data=await res.json().catch(()=>({}))
 if(!res.ok||data.ok!==true)throw Error(data.error||'پاسخ واسط معتبر نیست.')
 return data.result
}
const sourceBlock=(icon,t,txt,body)=>`<section class="panel"><h3>${ico(icon,24)}${t}</h3><p class="hint">${txt}</p>${body}</section>`
function connections(){
 app.innerHTML=`<div class="top row"><h1>اتصالات</h1>${btn('home','آگهی‌ها','LayoutGrid','btn')}</div>
 <div class="panel setup"><h3>${ico('PlugZap')}واسط امن ${access?' • متصل':' • متصل نیست'}</h3>
 ${access?`<p class="hint">اتصال تا بسته شدن یا بازخوانی صفحه فعال است. ${esc(connection.telegram?.error)}</p><div class="actions">${btn('disconnect','قطع اتصال','Unplug','btn')+btn('refresh','بررسی اتصال','RefreshCw','btn')}</div>`:`<form id="pair">${field('base','نشانی واسط',localURL,'required dir="ltr" type="url" autocomplete="off"')+field('key','کلید موقت واسط','','type="password" dir="ltr" required autocomplete="off" placeholder="کلید چاپ‌شده در پنجرهٔ اجرا"')}${submit('اتصال','Cable')}</form>
 <details><summary>راهنمای اتصال لپ‌تاپ و آیفون</summary><ol><li><a href="Shekar-Bridge.zip?v=7285f62c1c" download>دریافت واسط ویندوز ${ico('Download',16)}</a> • فایل را از حالت فشرده خارج کنید. در ویندوز دارای Node.js ۲۲ یا جدیدتر، Start.cmd را اجرا کنید.</li>
 <li>برای دیوار، واسط از نصب محلی MCP استفاده می‌کند. خواندن پیام‌های عمومی کانال به توکن نیاز ندارد. برای ربات، فایل یا نشانی خروجی فقط‌خواندنی را در تنظیمات خود واسط مشخص کنید.</li>
 <li>در همین لپ‌تاپ، نشانی پیش‌فرض و کلید موقت را وارد کنید. برای آیفون، نشانی HTTPS خصوصی میزبان واسط لازم است. کلید را فقط به میزبان خودتان بدهید.</li><li>توکن تلگرام فقط روی میزبان واسط وارد می‌شود. هیچ توکنی را در فرم سایت وارد نکنید.</li></ol></details>`}
 </div>
 <div class="sources">
 ${sourceBlock('Search','دیوار مشهد',connection?.divar?'MCP روی میزبان شناسایی شد.':'جست‌وجو در آگهی‌های سواری با MCP دیوار',`<form id="dv"><input name="term" placeholder="مثلاً دنا پلاس" aria-label="جست‌وجوی دیوار" maxlength="128" required>${submit('جست‌وجو','Search')}</form>`)}
 ${sourceBlock('Send','کانال شکار خودرو',link('https://t.me/s/shekar_khodro_mashhad','مشاهدهٔ کانال')+' • '+(connection?.telegram?.canPost?'مجوز ارسال تأیید شد':'انتشار تأیید نشده'),btn('feed','خواندن پیام‌های اخیر','Download','btn','channel'))}
 ${sourceBlock('Bot','ربات تلگرام',connection?.telegram?.feed?'مسیر خروجی ربات تنظیم شده است.':'دریافت فهرست از خروجی فقط‌خواندنی ربات',btn('feed','خواندن خروجی ربات','Download','btn','bot')+'<label class="field fromfile">یا انتخاب خروجی JSON از دستگاه<input id="botjson" type="file" accept=".json,application/json"></label>')}
 </div><div id="remote" role="status"></div>`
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
 $('#remote').innerHTML=`<h3>${esc(sourceName)} • ${num(remoteRows.length)} آگهی</h3><p class="hint">همهٔ ورودی‌ها تأیید نشده‌اند. برای ثبت، مشخصات را بررسی کنید.</p>`+remoteRows.map((a,j)=>`<div class="peer remote"><div><strong>${esc(a.title||title(a))}</strong><p>${fa(a.year)} • ${esc(a.area)} • ${amount(a.price)}</p>${link(a.url,'اصل آگهی')}</div><div class="actions">${a.imported?btn('fetchOne','جزئیات دیوار','Eye','btn',j):''}${btn('take',mine.some(x=>same(x,a))?'تطبیق با قبلی':'بررسی و ثبت','Plus','btn primary',j)}</div></div>`).join('')
}
async function feed(type,data={}){
 if(!access)return toast('ابتدا واسط را از بالای صفحه متصل کنید.')
 if(busy)return;busy=true
 $('#remote').textContent='در حال دریافت اطلاعات…'
 try{
 const isTel=['channel','bot'].includes(type)
 let rows=await call(isTel?'feed':type,isTel?{source:type}:data)
 if(!access)return
 if(type==='detail'){rows={...rows,imported:true,verified:false};if(page==='links'){showRemote();take(rows)}return}
 remoteRows=rows.map(a=>({...a,imported:!isTel,verified:false}));sourceName=({bot:'ربات',channel:'کانال',search:'دیوار'})[type];showRemote()
 }catch(err){if($('#remote')){$('#remote').textContent=err.message+(remoteRows.length?' • نتایج قبلی به‌روز نیستند.':'');if(remoteRows.length)$('#remote').insertAdjacentHTML('beforeend',btn('previous','نمایش نتایج قبلی',null,'text'))}}finally{busy=false}
}
function take(r){
 let old=mine.find(a=>same(a,r))
 if(!old)return edit(r,true)
 dialog('آگهی قبلاً ثبت شده',`<h3>${esc(title(old))}</h3>${kv([['قیمت ذخیره‌شده',amount(old.price)],['قیمت جدید',amount(r.price)]])}<p class="hint">تغییر قیمت را در فرم بررسی و ذخیره کنید. تأیید مجدد لازم است.</p><div class="end">${btn('sync','بازبینی تغییرات','Pencil','btn primary')+btn('close','انصراف',null,'btn')}</div>`)
 $('[data-act="sync"]').onclick=()=>edit({...old,verified:false,imported:r.imported||old.imported,source:r.imported?'دیوار':old.source,previous:r.price&&r.price!==old.price?old.price:old.previous,price:r.price||old.price,changed:r.price&&r.price!==old.price?today():old.changed,renewed:r.renewed||old.renewed,photos:r.photos?.length?r.photos:old.photos})
}
async function montage(files){
 if(files.length!==4||new Set(files.map(x=>x.name+x.size+x.lastModified)).size!==4)throw Error('چهار عکس متفاوت از همان خودرو انتخاب کنید.')
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
 cv.width=1200;cv.height=900;ctx.fillStyle='#fff';ctx.fillRect(0,0,1200,900)
 for(let [i,f] of files.entries()){
 const im=new Image();im.src=await compress(f);await im.decode()
 const scale=Math.min(594/im.width,444/im.height),w=im.width*scale,h=im.height*scale
 ctx.drawImage(im,(i%2)*600+(600-w)/2,Math.floor(i/2)*450+(450-h)/2,w,h)
 }
 return cv.toDataURL('image/jpeg',.86)
}
function post(a){
 collage=''
 const s=stats(a),can=!a.demo&&a.imported&&a.source==='دیوار'&&publicUrl(a)&&s.grade===0&&a.verified&&!a.receipt
 const listing=Object.fromEntries(['token','url','model','trim','year','km','color','area','price','body','tech','docs','verified','score','posted','repost','imported','source'].map(k=>[k,a[k]]))
 listing.reason=s.reason;listing.verdict=grades[s.grade]
 const caption=(a.demo?'نمونهٔ نمایشی • غیرقابل انتشار\n':!can?'پیش‌نویس • غیرقابل انتشار\n':'')+formatPost(listing)
 dialog('پیش‌نمایش کانال',`<p>شکار خودرو مشهد • <bdi>${CHANNEL}</bdi></p>
 <pre>${esc(caption)}</pre>
 ${!can?`<p class="notice">${a.receipt?'این آگهی قبلاً منتشر شده است.':'انتشار فقط برای آگهی تأییدشدهٔ ورودی MCP دیوار با نتیجهٔ «ارزش بررسی» فعال است.'}</p>`:!connection?.telegram?.canPost?`<p class="notice">مجوز انتشار ربات تأیید نشده است.</p>${btn('page','بررسی اتصالات','Cable','btn','links')}`:`<form id="publish"><label class="field">چهار عکس با پلاک پوشیده از روبه‌رو، پهلو، پشت و زاویهٔ سه‌ربع<input type="file" id="collage" accept="image/*" required multiple></label><img id="proof" hidden alt="قاب چهار عکس"><label class="check"><input type="checkbox" required>متن، مقصد، یکسان بودن خودرو و پوشاندن پلاک‌ها را بررسی کردم و انتشار همین آگهی را تأیید می‌کنم.</label><div class="end">${submit('انتشار در کانال','Send')+btn('close','انصراف',null,'btn')}</div></form>`}
 ${can?btn('copy','کپی متن','Copy','text'):''}`,true)
 if(!$('#publish'))return
 const proof=$('#proof')
 let seq=0
 $('#collage').onchange=async e=>{
 let n=++seq;proof.hidden=true;collage=''
 try{let blob=await montage([...e.target.files]);if(seq!==n||!proof.isConnected)return;collage=blob;proof.src=collage;proof.hidden=false}
 catch(err){toast(err.message)}
 }
 $('#publish').onsubmit=async e=>{
 e.preventDefault()
 if(busyPost||!collage)return toast('تا آماده شدن قاب چهار عکس صبر کنید.')
 busyPost=true;let b=e.target.querySelector('button');b.disabled=true;b.textContent='در حال ارسال…'
 try{
 const receipt=await call('publish',{listing,caption,collage,confirmed:true})
 if(!receipt?.message_id||!url(receipt.url))throw Error('رسید معتبر دریافت نشد. کانال را بررسی کنید.')
 update(mine.map(x=>x.id===a.id?{...x,receipt:receipt.url}:x),false);dialog('پیام منتشر شد',link(receipt.url,'مشاهدهٔ پیام')+`<p>${esc(receipt.warning)}</p>`)
 }catch(err){toast(err.message);b.textContent='پیش از تلاش مجدد، کانال را بررسی کنید.'}
 finally{busyPost=false}
 }
}
function download(file,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function library(){
 dialog('داده‌های این مرورگر',`<p>آگهی‌های من • ${num(mine.length)} مورد</p><p class="hint">نمونه‌ها ساختگی‌اند و جدا از آگهی‌های شما نگهداری می‌شوند. ذخیرهٔ این دستگاه با مرورگرهای دیگر همگام نمی‌شود.</p><div class="actions">${btn('switch','داده‌های من','CarFront','btn '+(!demo?'primary':''),'mine')+btn('switch','داده‌های نمونه','Eye','btn '+(demo?'primary':''),'demo')}</div>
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
 switch(act){
 case 'close':close();break
 case 'home':close();go('all');break
 case 'page':close();go(id);break
 case 'library':library();break
 case 'switch':close();switchSet(id==='demo');break
 case 'alerts':go('alerts');break
 case 'metric':{let old=quick;reset();quick=id==='0'||old===id?'':id;render();break}
 case 'mode':mode=id;persist('mode',mode);render();break
 case 'filter':filter();break
 case 'reset':close();reset();render();break
 case 'add':edit();break
 case 'edit':edit(a);break
 case 'detail':detail(a);break
 case 'book':if(update(db().map(x=>x.id===id?{...x,book:!x.book}:x))){render();if(pop.open)detail(lookup(id))}break
 case 'options':dialog(title(a),`<div class="menu">${btn('detail','جزئیات و مذاکره','Eye','',id)+btn('edit','ویرایش آگهی','Pencil','',id)+btn('post','پیش‌نمایش کانال','Send','',id)+btn('delete','حذف آگهی','Trash2','danger',id)}</div>`);break
 case 'delete':dialog('حذف آگهی',`<p>«${esc(title(a))}» از این مرورگر حذف شود؟</p><div class="end">${btn('erase','حذف','Trash2','btn danger',id)+btn('close','انصراف',null,'btn')}</div>`);break
 case 'erase':if(update(db().filter(x=>x.id!==id))){picked=picked.filter(k=>k!==id);close();render();toast('آگهی حذف شد.')}break
 case 'remove':pick(id);compare();break
 case 'similar':picked=[id,...stats(a).peers.slice(0,3).map(x=>x.id)];close();go('compare');break
 case 'unpick':picked=[];render();break
 case 'export':{
 const rows=page==='compare'?picked.map(lookup):visible;if(!rows.length)return toast('آگهی برای خروجی نیست.')
 download('shekar-'+(demo?'demo-':'')+today()+'.csv',csv(rows,db()),'text/csv;charset=utf-8');break}
 case 'backup':download('shekar-'+today()+'.json',JSON.stringify({version:1,rows:mine}),'application/json');break
 case 'feed':feed(id);break
 case 'refresh':connect(access);break
 case 'disconnect':access=null;connection=null;remoteRows=[];sourceName='';connections();break
 case 'previous':showRemote();break
 case 'fetchOne':feed('detail',{token:remoteRows[+id].token});break
 case 'take':take(remoteRows[+id]);break
 case 'post':post(a);break
 case 'copy':try{await navigator.clipboard.writeText($('pre').textContent);toast('متن کپی شد.')}catch{toast('متن را انتخاب و کپی کنید.')}break
 }
})
render()

