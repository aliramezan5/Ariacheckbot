import {valueScore,matchCars} from './value.js?v=86d324a192'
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
export const grades=['ارزش بررسی','بررسی بیشتر','نامناسب']
export const title=a=>[a.model,a.trim].filter(Boolean).join(' ')||a.title
export function nameId(a){return norm(a.model)+'|'+norm(a.trim)+'|'+norm(a.gear)}
export function code(a){const u=String(a.url||'').split(/[?#]/)[0].replace(/\/$/,'');return /^https:\/\/(?:www\.)?divar\.ir\/v\//.test(u)?'divar/'+u.split('/').pop():u||a.token||''}
export function same(a,b){
 return !!((code(a)&&code(a)===code(b))||(a.url&&b.url&&a.url.split(/[?#]/)[0]===b.url.split(/[?#]/)[0]))
}
export const age=(a,now=today())=>a.posted?Math.floor((Date.parse(now)-Date.parse(a.posted))/86400000):null
export const delta=a=>a.previous&&(a.listedPrice||a.price)?a.previous-(a.listedPrice||a.price):0
export const total=a=>a.terms&&a.down!=null&&a.count&&a.each?a.down+a.count*a.each:null
export function assess(a,all,now=today()){
 const group=all.filter(b=>a.id!==b.id&&!!b.demo===!!a.demo)
 const repeat=!!a.repost||group.some(b=>same(a,b)||a.km>0&&a.km===b.km&&a.year===b.year&&a.color&&a.color===b.color&&a.area&&a.area===b.area&&nameId(a)===nameId(b))
 const days=age(a,now)
 const alerts=[days>=14&&'قدیمی • '+number(days)+' روز',repeat&&(a.repost?'بازنشرشده':'احتمال بازنشر'),a.boosted&&'نردبان '+date(a.boosted),a.renewed&&'تمدید '+date(a.renewed),...(a.flags||[])].filter(Boolean)
 const {exact:peers,near}=matchCars(a,[...(a.peers||[]),...group],now)
 const prices=peers.map(x=>x.listedPrice||x.price).sort((a,b)=>a-b),n=prices.length
 const median=n>=2?(prices[n>>1]+prices[(n-1)>>1])/2:null
 const price=a.listedPrice||a.price,diff=median&&price?price-median:null
 const valuation=valueScore(a,peers,median),pct=diff==null?null:-valuation.gap
 const critical=a.tech==='ایراد اساسی'||a.docs==='دارای مغایرت'||a.body==='آسیب شاسی'||a.terms===true||/اقساط|حواله|قسطی/.test(a.saleType)
 const grade=critical||pct>10||valuation.label==='رد'?2:!price||!a.posted&&a.ageHint==null||days>=14||repeat||a.flags?.length||a.category==='بایگانی'||n<4||valuation.gap>=13||a.tech!=='سالم'?1:0
 let reason=diff!=null?(diff===0?'هم‌قیمت':number(Math.abs(pct))+'٪ '+(diff<0?'پایین‌تر':'بالاتر'))+' از قیمت میانی '+number(n)+' خودروی هم‌تیپ و هم‌سال':n?'فقط یک همتای مستقیم پیدا شد.':'برای قیمت‌گذاری به نمونه‌های هم‌تیپ و هم‌سال بیشتری نیاز است.'
 if(diff===0)reason='برابر با قیمت میانی '+number(n)+' خودروی هم‌تیپ و هم‌سال'
 if(critical)reason='خارج از معیار خرید نقدی یا دارای ایراد جدی'
 if(n>=4&&valuation.gap>=13)reason=valuation.label+' • '+reason
 const negotiate=[diff>0&&'فاصله تا قیمت میانی '+amount(diff),delta(a)>0&&'کاهش ثبت‌شده '+amount(delta(a))].filter(Boolean).join(' • ')
 return {peers,near,median,diff,pct,alerts,grade,reason,repeat,days,negotiate,...valuation}
}
export function matches(a,s,q){
 const price=a.listedPrice??a.price
 let hay=norm([a.title,title(a),a.year,a.color,a.area,'مشهد',a.gear,a.source,a.body,a.tech,a.description,a.notes,a.terms==null?'تأیید نشده':a.terms?'اقساطی قسطی':'نقدی',a.category,grades[s.grade],...s.alerts,price,a.km,a.url].join(' '))
 const query=latin(q).replace(/(زیر|تا|بالای|بیشتر از|کمتر از)\s*([\d.,٫٬]+)\s*(میلیارد|میلیون|تومان)?/g,(_,op,raw,unit)=>{
 let p=Number(raw.replace(/[,٬]/g,'').replace('٫','.'))*(unit==='میلیارد'?1e9:unit==='میلیون'?1e6:1)
 return price&&(op==='تا'?price<=p:op==='بالای'||op==='بیشتر از'?price>p:price<p)?' ':'!نامطابق!'
 })
 return query.replace(/کی[\s‌]*ام[\s‌]*سی/gi,'kmc').trim().split(/\s+/).every(t=>t==='نقدی'?a.terms===false:/^(قسطی|اقساطی)$/.test(t)?a.terms===true:hay.includes(norm(t)))
}
export function sample(){return [
 {
  "token": "wancbRjj",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/3ZnrI1cV2zmD2xg2dpMTmg/62560671-7d62-420c-8b18-c436c3b26340.webp"
  ],
  "model": "پژو ۲۰۷",
  "trim": "دنده‌ای TU5",
  "year": 1402,
  "gear": "دستی",
  "color": "سفید",
  "area": "الهیه",
  "km": 28000,
  "listedPrice": 2700000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wancbRjj",
  "verified": false
 },
 {
  "token": "wankpesU",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/axFzCmnnK-sKrv2zOtjX2Q/ff58104c-5861-48ed-a5f4-09151712bc88.webp"
  ],
  "model": "کی‌ام‌سی",
  "trim": "J7",
  "year": 1402,
  "gear": "اتوماتیک",
  "color": "مشکی",
  "area": "فلسطین",
  "km": 40000,
  "listedPrice": 5380000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wankpesU",
  "verified": false
 },
 {
  "token": "wanI6lRv",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/qyQWuSsr28AvYjPYPvy7xw/faed55fb-7094-405b-a9a0-a953b667f2f8.webp"
  ],
  "model": "دنا پلاس",
  "trim": "6 دنده معمولی",
  "year": 1404,
  "gear": "دستی",
  "color": "مشکی",
  "area": "هدایت",
  "km": 34000,
  "listedPrice": 3220000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wanI6lRv",
  "verified": false
 },
 {
  "token": "wancLIo1",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/5SSK-mjQh3thlcLGD8WyAw/7c326015-ae17-4833-901b-ca0a60b62a07.webp"
  ],
  "model": "کوییک",
  "trim": "دنده‌ای R",
  "year": 1402,
  "gear": "دستی",
  "color": "سفید",
  "area": "سرافرازان",
  "km": 51000,
  "listedPrice": 1655000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wancLIo1",
  "verified": false
 },
 {
  "token": "wan0b4H_",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/8fskbn9ED1CmMFoX9IY-VA/6391a1c4-83de-43c0-9835-059c4dcce356.webp"
  ],
  "model": "پژو ۲۰۶",
  "trim": "تیپ ۲",
  "year": 1391,
  "gear": "دستی",
  "color": "خاکستری",
  "area": "امام رضا (ع)",
  "km": 200000,
  "listedPrice": 1425000000,
  "body": "رنگ‌شدگی در ۱ ناحیه",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wan0b4H_",
  "verified": false
 },
 {
  "token": "wan46CCH",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/YVs64Sdr5g_OBs4aHsyQVw/1b8c0a42-4584-4a38-a425-95345ea81e26.webp"
  ],
  "model": "کی‌ام‌سی",
  "trim": "J7",
  "year": 1403,
  "gear": "اتوماتیک",
  "color": "سفید",
  "area": "هفت تیر (حافظ)",
  "km": 54000,
  "listedPrice": 6380000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wan46CCH",
  "verified": false
 },
 {
  "token": "waWg8S1-",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/iGgIMLxZXHChTeKLzy4Hxg/ddcec9ec-1890-4fcf-9e0e-48892012ebe3.webp"
  ],
  "model": "پژو ۲۰۷",
  "trim": "دنده‌ای TU5",
  "year": 1399,
  "gear": "دستی",
  "color": "مشکی",
  "area": "جاهد شهر",
  "km": 130000,
  "listedPrice": 2090000000,
  "body": "رنگ‌شدگی در ۱ ناحیه",
  "tech": "سالم",
  "posted": "2026-12-07",
  "boosted": "2026-12-20",
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/waWg8S1-",
  "verified": false
 },
 {
  "token": "wanoowv-",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/LGAYCe5jhA0ItL0CV1SJEw/60095c2f-32c6-49bf-ad96-476f5bace127.webp"
  ],
  "model": "کوییک",
  "trim": "GX تیپ L",
  "year": 1401,
  "gear": "دستی",
  "color": "سفید",
  "area": "جوادیه",
  "km": 100000,
  "listedPrice": 1610000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wanoowv-",
  "verified": false
 },
 {
  "token": "wan47Pp7",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/-jWQI1dB-HKJlE09XIGbRA/b3527b89-3403-4998-afb5-f2490108d766.webp"
  ],
  "model": "پژو ۲۰۶",
  "trim": "تیپ ۲",
  "year": 1398,
  "gear": "دستی",
  "color": "مشکی",
  "area": "نوفل لوشاتو",
  "km": 83000,
  "listedPrice": 1956000000,
  "body": "سالم و بی‌خط و خش",
  "tech": "سالم",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wan47Pp7",
  "verified": false
 },
 {
  "token": "wan0rxTU",
  "photos": [
   "https://s100.divarcdn.com/static/photo/neda/webp_post/VaRR_t-SYZGNuJZgdQ9CGQ/49f44ab0-f152-4eb9-b637-ad6dfa06b929.webp"
  ],
  "model": "پراید",
  "trim": "Saba GLXI",
  "year": 1388,
  "gear": "دستی",
  "color": "نقره‌ای",
  "area": "جاهد شهر",
  "km": 318000,
  "listedPrice": 795000000,
  "body": "خط و خش جزیی",
  "tech": "تعیین‌نشده",
  "posted": "2026-12-20",
  "boosted": null,
  "observed": "2026-12-20",
  "source": "دیوار",
  "url": "https://divar.ir/v/wan0rxTU",
  "verified": false
 }
].map(r=>({...r,photo:'assets/'+r.token+'.webp',id:'divar-'+r.token,price:null,terms:null,category:'در حال بررسی',demo:true,imported:true,verified:false,notes:''}))}
export function csv(rows,all){
 const fields=['مجموعه','خودرو','سال','محله','منبع','کارکرد','گیربکس','رنگ','مبلغ آگهی (تومان)','قیمت قبلی','کاهش','بدنه','فنی','نوع فروش','انتشار','تمدید','آخرین تغییر','ارزیابی','امتیاز اولیه از ۱۰۰','دلیل','همتا','قیمت میانی','مذاکره','هشدار','نشانی','توضیحات','یادداشت']
 const out=rows.map(a=>{let s=assess(a,all);return [a.demo?'رصد دیوار':'شخصی',title(a),a.year,a.area,a.source,a.km,a.gear,a.color,a.listedPrice||a.price,a.previous,delta(a)>0?delta(a):'',a.body,a.tech,a.saleType,date(a.posted)||a.timeText,date(a.renewed),date(a.changed),grades[s.grade],s.points,s.reason,s.peers.length,s.median,s.negotiate,s.alerts.join('، '),a.url,a.description,a.notes]})
 const cell=v=>{let t=String(v??'');return '"'+(/^[\s\u200e\u200f]*[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'}
 return '\ufeff'+[fields,...out].map(r=>r.map(cell).join(',')).join('\r\n')
}
