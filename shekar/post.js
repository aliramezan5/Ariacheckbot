// Shared by the visual preview and the bridge. Only these public fields leave the device.
export const CHANNEL = '@shekar_khodro_mashhad'
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])
const digits = n => fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'))
const unknown = 'تأیید نشده'
const clean = v => String(v ?? '').normalize('NFKC')
  .replace(/[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, ' ')
  .replace(/(?:https?:\/\/|www\.|@)\S+|\S+\.[a-z]{2,}(?:\/\S*)?/giu, '')
  .replace(/(?:\p{Nd}[ +-]*){7,}/gu, '')
  .replace(/[^\p{L}\p{M}\p{Nd}\s\u200c+()٪٬٫،.\-]/gu, ' ')
  .replace(/\s+/gu, ' ').trim()
export function publicUrl(listing) {
  const match = /^https:\/\/(?:www\.)?divar\.ir\/v\/(?:[^/?#\s\\]+\/)*([A-Za-z0-9_-]{6,16})\/?(?:[?#][^\s\\]*)?$/.exec(listing.url || '')
  if (!match || (listing.token && listing.token !== match[1])) return ''
  return 'https://divar.ir/v/' + match[1]
}
export function formatPost(a = {}) {
  const district = clean(a.area).slice(0, 40)
  const place = district && !district.includes('مشهد') ? 'مشهد، ' + district : district || 'مشهد'
  const model = clean(a.model || a.title)
  const trim = clean(a.trim)
  const name = [model, trim && !model.includes(trim) ? trim : ''].filter(Boolean).join(' ').slice(0, 80)
  const km = !Number.isSafeInteger(a.km) || a.km < 0 ? 'کارکرد ' + unknown
    : !a.km ? 'صفر کیلومتر' : a.km % 1000 === 0 ? digits(a.km / 1000) + ' هزار کار' : digits(a.km) + ' کیلومتر کار'
  const amount = Number.isSafeInteger(a.price) && a.price > 0 ? digits(a.price) + ' تومان' : unknown
  const body = clean(a.body) || unknown
  const tech = clean(a.tech) || unknown
  const condition = /خط[‌ ]*و?[‌ ]*خش/.test(body) && /جزئی/.test(body)
    ? 'بدنه‌ با خط‌وخش جزئی به‌گفتهٔ فروشنده. محل و وضعیت رنگ هنگام کارشناسی بررسی شود.'
    : body.slice(0, 65) + ' و فنی ' + tech.replace(/^فنی /, '').slice(0, 58) + ' به‌گفتهٔ فروشنده.'
  const grade = Number.isInteger(a.score) && a.score >= 0 && a.score <= 11 ? fa(a.score) + ' از ۱۱' : unknown
  const reason = fa(clean(a.reason).slice(0, 190)) || 'شواهد مقایسه کامل نیست.'
  const ranked = /(?:ج[یي]‌?\s*(?:سون|۷|7)|j\s*[7۷]|کو[یي]ی?ک|quik)/iu.test(name)
  const option = 'گزینهٔ مصرفی به‌شرط کارشناسی.'
  const lines = [
    '🚗 ' + (fa(name) || unknown) + ' مدل ' + fa(a.year || unknown) + ' | ' + fa(place),
    [fa(clean(a.color)).slice(0, 25), km].filter(Boolean).join('، ') + ' | قیمت آگهی ' + amount,
    condition,
    ranked ? option : reason + ' ' + option,
    'درجهٔ ارزندگی: ' + grade,
    ranked ? 'دلیل انتخاب: ' + reason : '',
    publicUrl(a)
  ]
  if (a.verified !== true) lines.unshift('پیش‌نویس • تأیید نشده')
  return lines.filter(Boolean).join('\n')
}
