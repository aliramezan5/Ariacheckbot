export const fa=v=>String(v??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])
export const latin=v=>String(v??'').replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15)
export const norm=v=>latin(v).toLowerCase().replace(/ك/g,'ک').replace(/[يى]/g,'ی').replace(/پژو\s*/g,'پژو ').replace(/کی[\s‌]*ام[\s‌]*سی/g,'kmc').replace(/جی\s*(سون|7)/g,'j7').replace(/کوییک/g,'کوئیک').replace(/[\s‌ـ،.,\-_\u064b-\u065f]/g,'')
export const number=v=>v==null||v===''?'—':Number(v).toLocaleString('fa-IR',{maximumFractionDigits:2})
export const amount=v=>v==null||v===''?'تأیید نشده':number(v)+' تومان'
export const numeric=v=>{let s=latin(v).replace(/[٬,،\s]/g,'');return !s?null:/^\d+$/.test(s)&&Number.isSafeInteger(+s)?+s:NaN}
const cal=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'})
const readable=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date())
export const date=(iso,verbose=false)=>iso&&Number.isFinite(Date.parse(iso))?(verbose?readable:cal).format(new Date(iso)):''
export const shift=(n,day=today())=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10)
export function iso(s){
 if(!s?.trim())return null
 const [y,m,d,...rest]=latin(s).trim().split(/[.\/-]/).map(Number)
 if(rest.length||!d||!m||y<1300||y>2100||m>12||d>31||!y)return false
 const pad=n=>String(n).padStart(2,'0'), want=y+'/'+pad(m)+'/'+pad(d)
 if(y>1800){const value=want.replaceAll('/','-');return Number.isFinite(Date.parse(value))&&shift(0,value)===value?value:false}
 let mid=Date.UTC(y+621,2,21)+((m-1)*30+Math.min(m-1,6)+d-1)*86400000
 for(let k=-2;k<=2;k++){const a=new Date(mid+k*86400000);if(latin(cal.format(a))===want)return a.toISOString().slice(0,10)}
 return false
}
export const grades=['ارزش بررسی','نیازمند مدرک','نامناسب']
export const title=a=>[a.model,a.trim].filter(Boolean).join(' ')||a.title
export function nameId(a){return norm(a.model)+'|'+norm(a.trim)+'|'+norm(a.gear)}
export function code(a){const u=String(a.url||'').split(/[?#]/)[0].replace(/\/$/,'');return /^https:\/\/(?:www\.)?divar\.ir\/v\//.test(u)?'divar/'+u.split('/').pop():u||a.token||''}
export function same(a,b){
 return !!((code(a)&&code(a)===code(b))||(a.url&&b.url&&a.url.split(/[?#]/)[0]===b.url.split(/[?#]/)[0]))
}
export const age=(a,now=today())=>a.posted?Math.floor((Date.parse(now)-Date.parse(a.posted))/86400000):null
export const delta=a=>a.previous&&a.price?a.previous-a.price:0
const clear=a=>a.verified===true&&a.docs==='کامل'&&a.tech==='سالم'&&!!a.body&&a.body!=='آسیب شاسی'&&a.km!=null&&a.price>0&&a.year&&a.gear&&a.model
export const total=a=>a.terms&&a.down!=null&&a.count&&a.each?a.down+a.count*a.each:null
export function assess(a,all,now=today()){
 const group=all.filter(b=>a.id!==b.id&&!!b.demo===!!a.demo)
 const repeat=!!a.repost||group.some(b=>same(a,b)||a.km>0&&a.km===b.km&&a.year===b.year&&a.color&&a.color===b.color&&a.area&&a.area===b.area&&nameId(a)===nameId(b))
 const days=age(a,now)
 const alerts=[days>=14&&'قدیمی • '+number(days)+' روز',repeat&&(a.repost?'بازنشرشده':'احتمال بازنشر'),a.renewed&&'تمدید '+date(a.renewed),!a.verified&&'تأیید نشده',!a.posted&&'تاریخ نامشخص'].filter(Boolean)
 const ident=nameId(a),peers=group.filter(b=>a.model&&a.year&&a.km!=null&&a.gear&&a.body&&clear(b)&&!same(a,b)&&!b.repost&&b.category!=='بایگانی'&&Math.abs(+a.year-b.year)<=1&&Math.abs(a.km-b.km)<=30000&&a.body===b.body&&b.posted&&age(b,now)>=0&&age(b,now)<=30&&ident===nameId(b))
 .filter((b,i,rows)=>!rows.slice(0,i).some(c=>same(b,c)||(b.km>0&&b.km===c.km&&b.color===c.color&&b.year===c.year&&b.area===c.area)))
 .sort((x,y)=>x.price-y.price)
 const n=peers.length,median=n<2?null:(peers[Math.floor(n/2)].price+peers[Math.floor((n-1)/2)].price)/2
 const diff=median&&a.price?a.price-median:null
 const pct=diff==null?null:diff*100/median
 const critical=a.tech==='ایراد اساسی'||a.docs==='دارای مغایرت'||a.body==='آسیب شاسی'
 let grade=1,reason='وضعیت فنی، بدنه، مشخصات یا مدارک کامل نیست.'
 if(!a.verified)reason='اطلاعات فروشنده هنوز تأیید نشده است.'
 else if(critical){grade=2;reason='ایراد اساسی فنی، آسیب شاسی یا مغایرت مدارک ثبت شده است.'}
 else if(clear(a)){
   if(a.category==='بایگانی')reason='آگهی بایگانی شده است. موجودی دوباره بررسی شود.'
   else if(median&&pct>10){grade=2;reason='قیمت بیش از ۱۰٪ بالاتر از میانهٔ موارد مشابه است.'}
   else if(!median)reason='برای ارزیابی قیمت، حداقل دو آگهی مشابهِ تأییدشده لازم است.'
   else if(!a.posted||days>=14||repeat)reason='موجودی و قیمت روز را دوباره از فروشنده بپرسید.'
   else if(a.terms&&!total(a))reason='شرایط اقساط ناقص است.'
   else {grade=0;reason=(diff===0?'هم‌قیمت با میانه':number(Math.abs(pct))+'٪ '+(diff<0?'پایین‌تر':'بالاتر')+' از میانه')+' بر اساس '+number(n)+' آگهی مشابه با مدارک کامل.'}
 }
 let negotiate=[]
 if(diff>0)negotiate.push('فاصله تا میانه '+amount(diff)+' است. برای مذاکره قیمت نمونه‌های مشابه را نشان دهید.')
 if(delta(a)>0)negotiate.push('قیمت '+amount(delta(a))+' کم شده است. آخرین قیمت نقدی را بپرسید.')
 if(!negotiate.length)negotiate.push(median?'اختلاف مثبت با میانه ثبت نشده است. هزینه‌های کارشناسی را بررسی کنید.':'برای پیشنهاد قیمت، شواهد کافی ندارید.')
 if(days>=14||repeat)negotiate.push('ماندگاری یا بازنشر به‌تنهایی نشانهٔ ضعف تقاضا نیست.')
 return {peers,median,diff,pct,alerts,grade,reason,repeat,days,negotiate:negotiate.join(' ')}
}
export function matches(a,s,q){
 let hay=norm([a.title,title(a),a.year,a.color,a.area,'مشهد',a.gear,a.source,a.body,a.tech,a.docs,a.notes,a.terms?'اقساطی قسطی':'نقدی',a.category,grades[s.grade],...s.alerts,a.price,a.km,a.url].join(' '))
 const query=latin(q).replace(/(زیر|تا|بالای|بیشتر از|کمتر از)\s*([\d.,٫٬]+)\s*(میلیارد|میلیون|تومان)?/g,(_,op,raw,unit)=>{
 let p=Number(raw.replace(/[,٬]/g,'').replace('٫','.'))*(unit==='میلیارد'?1e9:unit==='میلیون'?1e6:1)
 return a.price&&(op==='تا'?a.price<=p:op==='بالای'||op==='بیشتر از'?a.price>p:a.price<p)?' ':'!نامطابق!'
 })
 return query.replace(/کی[\s‌]*ام[\s‌]*سی/gi,'kmc').trim().split(/\s+/).every(t=>hay.includes(norm(t)))
}
export function sample(){
 const arr=[
 ['پژو ۲۰۷','اتوماتیک',1403,28000,'سفید',2380,2450,'سجاد',0],
 ['کی‌ام‌سی','J7',1404,17000,'مشکی',6670,6890,'الهیه',1],
 ['دنا پلاس','توربو',1403,34000,'نقره‌ای',2790,2840,'احمدآباد',2],
 ['کوییک','S',1403,42000,'سفید',935,0,'قاسم‌آباد',4],
 ['پژو ۲۰۷','اتوماتیک',1403,24000,'خاکستری',2490,2470,'بلوار وکیل‌آباد',4],
 ['کی‌ام‌سی','J7',1404,11000,'سفید',6820,0,'رضاشهر',6],
 ['پژو ۲۰۷','اتوماتیک',1403,31000,'نقره‌ای',2460,2510,'هاشمیه',8],
 ['دنا پلاس','توربو',1403,31000,'سفید',2410,0,'ملک‌آباد',9],
 ['کی‌ام‌سی','J7',1404,25000,'خاکستری',6750,0,'فرهنگ',11],
 ['دنا پلاس','توربو',1403,37000,'مشکی',2490,2520,'امامت',12],
 ['پژو ۲۰۷','اتوماتیک',1402,35000,'قرمز',2270,0,'آزادشهر',16],
 ['کوییک','S',1402,55000,'خاکستری',897,0,'معلم',18]]
 return arr.map(([model,trim,year,km,color,p,prev,area,ago],i)=>({
 id:'demo'+i,demo:true,model,trim,year,km,color,price:p*1e6,previous:prev?prev*1e6:null,area,posted:shift(-ago),renewed:i===10?shift(-2):null,repost:i===11,verified:i!==1&&i!==3,source:i%3===2?'باما':'دیوار',gear:['دنا پلاس','کوییک'].includes(model)?'دستی':'اتوماتیک',body:'بی‌رنگ',docs:i===1?'ناقص':'کامل',tech:'سالم',photo:'assets/auto-'+i+'.webp',category:'در حال بررسی',terms:i===0||i===5,down:i===0?1200000000:i===5?3500000000:null,count:i===0?8:i===5?10:null,each:i===0?210000000:i===5?490000000:null,interval:1,changed:prev?shift(-Math.max(0,ago-2)):null}))
}
export function csv(rows,all){
 const fields=['نوع داده','خودرو','سال','محله','دسته','منبع','کارکرد','گیربکس','رنگ','قیمت تومان','قیمت قبلی','کاهش تومان','تاریخ تغییر','تاریخ انتشار','تمدید','بدنه','فنی','مدارک','نوع فروش','پیش‌پرداخت','تعداد اقساط','مبلغ هر قسط','فاصله ماه','جمع اقساط و پیش','شرایط','اعتبار','ارزیابی','دلیل','تعداد مشابه','میانه تومان','فرصت مذاکره','هشدارها','لینک','یادداشت']
 const out=rows.map(a=>{let s=assess(a,all);return [a.demo?'نمونه':'شخصی',title(a),a.year,a.area,a.category,a.source,a.km,a.gear,a.color,a.price,a.previous,Math.max(0,delta(a)),date(a.changed),date(a.posted),date(a.renewed),a.body,a.tech,a.docs,a.terms?'اقساطی':'نقدی',a.down,a.count,a.each,a.terms?a.interval:null,total(a),a.conditions,a.verified?'تأییدشده':'تأیید نشده',grades[s.grade],s.reason,s.peers.length,s.median,s.negotiate,s.alerts.join('، '),a.url,a.notes]})
 const cell=v=>{let t=String(v??'');return '"'+(/^[\s\u200e\u200f]*[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'}
 return '\ufeff'+[fields,...out].map(r=>r.map(cell).join(',')).join('\r\n')
}
