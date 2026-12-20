// Parse the operator's local JSON export. No network calls.
const validId = n => Number.isInteger(n) && n > 0 && n < 2 ** 31
const fail = (message) => { throw new Error(message) }
const norm = v => String(v ?? '').replace(/[۰-۹٠-٩]/g, c => String(c.codePointAt(0) & 15)).replace(/[٬,]/g,'')
const integer = n => /^\d+$/.test(norm(n)) && Number.isSafeInteger(+norm(n)) ? +norm(n) : null
const text = v => typeof v === 'string' ? v.replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, ' ').trim().slice(0, 100) : ''
const cleanUrl = s => /^(?:https:\/\/(?:www\.)?divar\.ir\/v\/(?:[^/?#\s\\]+\/)*[a-zA-Z0-9_-]{6,16}|https:\/\/(?:www\.)?bama\.ir\/car\/detail-[a-zA-Z0-9]{6,12}(?:-[^/?#\s\\]+)?)\/?(?:[?#][^\s\\]*)?$/.test(s) ? s.split(/[?#]/)[0] : ''

const hash=()=>crypto.randomUUID()
const fromToken = (source, token) => source === 'divar' ? 'https://divar.ir/v/'+token : 'https://bama.ir/car/detail-'+token
function tokenOf(url) {
  const match = /(?:\/v\/(?:[^/]+\/)*([A-Za-z0-9_-]{6,16})\/?$|\/detail-([a-zA-Z0-9]{6,12}))/.exec(url)
  return match?.[1] || match?.[2] || ''
}
function parseCaption(caption, url, mid, at, source) {
  const s = norm(caption)
  const model = text(s.match(/(?:^|\n)(?:🚗\s*)?([^|\n]+?)\s+مدل\s+\d{4}/)?.[1])
  const year = integer(s.match(/مدل\s+(\d{4})/)?.[1])
  const area = text(s.match(/\|[ \t]*مشهد[ \t]*[،,]?[ \t]*([^|\n]*)/)?.[1])
  const raw = s.match(/(\d+|صفر)\s*(هزار|کیلومتر)\s*(?:کار)?/)
  const km = raw ? (raw[1] === 'صفر' ? 0 : integer(raw[1]) * (raw[2] === 'هزار' ? 1000 : 1)) : null
  const price = integer(s.match(/قیمت\s*آگهی\s*[:：]?\s*(\d+)\s*تومان/)?.[1])
  const color = text(s.match(/\n([^|\n،]{1,25})،\s*(?:صفر|\d+)\s*(?:هزار|کیلومتر)/)?.[1])
  const token = tokenOf(url)
  const id = 'tg-' + source + '-' + (mid || hash(url).slice(0,16))
  const channelUrl = source === 'channel' && validId(mid) ? 'https://t.me/' + CHANNEL_NAME + '/' + mid : ''
  return { id, source: source === 'bot' ? 'ربات' : 'کانال', title:model || 'آگهی تلگرام', model, year, km, price,
    area, color, token, url: url || channelUrl, channelUrl, channelDate:at || null, posted:null, verified:false,
    notes: caption.slice(0,1024), photos:[] }
}
// BotFather Serverless auditRead exports, carMonitor read_followup, or a read-only listing feed.
// Never treat the bot's run clock, message timestamp, or recency in a queue as a listing date.
export function parseBot(data) {
  const root = data?.result ?? data
  const archive = root?.details ?? root?.bama?.details
  const reviewed = archive && typeof archive === 'object' ? Object.values(archive).filter(r=>r && r.ok!==false && r.active_page!==false && (!r.actual_city||r.actual_city==='مشهد') && (!r.loc||String(r.loc).includes('مشهد'))).map(r=>{
    const yr=norm(r.year??r.yr??r.model).match(/^(?:1[34]\d{2}|20\d{2})(?=\s|$)/)?.[0]
    const area=text(r.area||r.loc||r.listed_location).replace(/^.*?مشهد[، ]*(?:خراسان رضوی[، ]*)?/u,'')
    const gear=text(r.gearbox||r.transmission)
    return {url:r.url,model:r.trim||r.title||r.source_title,year:yr,km:r.km??r.kilometers,area,color:r.col||r.color,body:r.body,
      tech:r.engine,gear:(/دنده|دستی/u.test(gear)?'دستی':/اتومات/u.test(gear)?'اتوماتیک':gear),
      price_toman:integer(r.cash_total_toman),posted:r.published_at_source}
  }) : undefined
  const rows = Array.isArray(root) ? root : root?.rows ?? root?.listings ?? root?.rechecked ?? root?.items ?? root?.messages ?? reviewed
  if (!Array.isArray(rows)) fail('خروجی ربات حاوی فهرست آگهی نیست.')
  const out = new Map()
  const labels = {j7:'کی‌ام‌سی J7',kmcj7:'کی‌ام‌سی J7',quik:'کوییک',peugeot207:'پژو ۲۰۷',dena:'دنا'}
  const flat = rows.slice(0,500).flatMap(r => Array.isArray(r?.bodyEvidence?.rows) ? r.bodyEvidence.rows : [r])
  for (const entry of flat.slice(0,500)) {
    if (!entry || typeof entry !== 'object') continue
    const row = Array.isArray(entry) ? {listingId:entry[0],source:entry[1],model:entry[2]} : entry.car || entry
    const key = /^(divar|bama)\/([A-Za-z0-9_-]{6,16})$/.exec(row.listingId || row.id || '')
    const caption = typeof row.caption === 'string' ? row.caption : typeof row.text === 'string' ? row.text : ''
    const url = cleanUrl(row.url || '') || (key ? cleanUrl(fromToken(key[1],key[2])) : '')
      || (caption.match(/https:\/\/[^\s]+/g)||[]).map(cleanUrl).find(Boolean)
    if (!url || (key && key[2] !== tokenOf(url))) continue
    const a = parseCaption(caption,url,null,null,'bot')
    const label = text(row.model || row.model_label || (/^j7_/.test(root?.run) ? 'j7' : ''))
    a.model = (Object.hasOwn(labels,label) ? labels[label] : label) || a.model
    a.trim = text(row.trim || row.trim_key)
    a.title = text(row.title) || a.model || a.trim || 'آگهی ربات'
    a.area = text(row.area || row.district) || a.area
    a.color = text(row.color) || a.color
    a.km = integer(row.km ?? row.mileage_km) ?? a.km
    a.year = integer(row.year) ?? a.year
    a.gear = text(row.gear || row.gearbox)
    a.price = (Object.hasOwn(row,'cash_total_toman') ? integer(row.cash_total_toman) : (row.down_payment_toman || row.base_price_toman) ? null : integer(row.price_toman ?? row.price) ?? a.price)
    if (!a.price) a.price=null
    a.body = text(row.body_label || row.body)
    a.tech = text(row.tech || row.technical)
    a.posted = /^\d{4}-\d{2}-\d{2}$/.test(row.posted) ? row.posted : null
    if (!out.has(url)) out.set(url, a)
  }
  if (rows.length && !out.size) fail('این گزارش تنها آمار اجرا دارد. خروجی ربات با شناسهٔ آگهی لازم است.')
  return [...out.values()]
}
