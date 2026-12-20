// Notion calculator thresholds. Asking-price median is a proxy, not a completed sale.
export function valueScore(a,peers,reference){
 const n=peers.length, p=a.listedPrice||a.price
 const gap=reference&&p?(reference-p)*100/reference:null
 const price=gap==null||gap>20?0:gap>=13?25:gap>=5?35:gap>=0?15:0
 const body=/^سالم|^بی‌رنگ/.test(a.body)?15:/خط و خش/.test(a.body)?10:0
 const motor=a.tech==='سالم'?15:0
 const liquidity=Math.min(20,n*4)
 const kms=peers.map(x=>x.km).sort((x,y)=>x-y)
 const usage=n&&a.km!=null?Math.max(0,10-Math.ceil(Math.max(0,a.km-kms[(n-1)>>1])/5000)):0
 const clarity=[a.color,a.area,a.description||a.descriptionAvailable,a.posted||a.ageHint!=null,a.photos?.length||a.photo].filter(Boolean).length
 const points=price+body+motor+liquidity+usage+clarity
 const label=n<4||gap==null?'بررسی بیشتر':gap>20?'هشدار طعمه':gap>=13?'احتمال نقص پنهان':points>=85&&gap>=5&&gap<=12?'شکار طلایی':points>=70?'ارزنده با مذاکره':'رد'
 return {gap,points,label,parts:{قیمت:price,نقدشوندگی:liquidity,بدنه:body,فنی:motor,کارکرد:usage,شفافیت:clarity}}
}
export function sameUsage(a,b){
 // Keep delivery mileage out of the used-car reference price.
 return (a.km<=200)===(b.km<=200)
}
export function matchCars(a,pool,today){
 const norm=s=>String(s||'').toLowerCase().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌\s،.-]/g,'').replace(/کیامسی/g,'kmc').replace(/کو[یئ]یک|کویک/g,'کوییک').replace(/جیایکس/g,'gx').replace(/دندهای/g,'دستی')
 const key=x=>norm([x.model,x.trim].join(' ')).replace(/دستی|اتوماتیک/g,'')
 const state=x=>/^سالم و بی|^بی‌رنگ/.test(x.body)?'clean':norm(x.body)
 const cost=x=>x.listedPrice||x.price
 const seen=new Set(),near=[],exact=[]
 if(!a.year||a.km==null||!a.gear||!a.body||!a.model)return {near,exact}
 for(const b of pool){
  if(!b||b===a||a.id&&b.id===a.id||a.token&&a.token===b.token||a.url&&a.url===b.url||!b.year||!cost(b)||b.km==null||b.flags?.length||b.repost||b.category==='بایگانی'||b.terms===true||/اقساط|قسطی|حواله/.test(b.saleType))continue
  const days=b.posted?(Date.parse(today)-Date.parse(b.posted))/86400000:b.ageHint==null?NaN:b.ageHint+(Date.parse(today)-Date.parse(b.observed))/86400000
  if(!(days>=0&&days<=30)||key(a)!==key(b)||norm(a.gear)!==norm(b.gear)||state(a)!==state(b)||b.tech!=='سالم')continue
  const km=Math.abs(a.km-b.km),y=Math.abs(a.year-b.year)
  if(y>1||km>30000)continue
  const id=b.token||b.url||b.id,sig=[b.year,b.km,b.color,b.area,cost(b)].join('/')
  if(seen.has(id)||seen.has(sig)||a.km===b.km&&a.year===b.year&&a.color===b.color&&a.area===b.area&&cost(a)===cost(b))continue
  seen.add(id);seen.add(sig)
  ;(!y&&km<=10000&&sameUsage(a,b)?exact:near).push(b)
 }
 const byDistance=(x,y)=>Math.abs(a.year-x.year)-Math.abs(a.year-y.year)||Math.abs(x.km-a.km)-Math.abs(y.km-a.km)
 return {exact:exact.sort(byDistance),near:near.sort(byDistance).slice(0,6)}
}
