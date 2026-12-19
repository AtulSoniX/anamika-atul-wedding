import { wedding, type Ceremony, type Language } from './wedding.ts'
import type { Venue, Contact } from './logisticsTypes'

export function ceremonyVenue(event: Ceremony): Venue {
  const id = event.venueId || (event.id === 'wedding' ? wedding.weddingVenueId :
    event.id === 'baraat' ? wedding.baraat.destinationVenueId : undefined)
  const shared = (id && wedding.venues[id]) || {}
  const overrides = {...(event.venue && {name:event.venue}), ...(event.address && {address:event.address}), ...event.venueOverride}
  const venue = {...shared, ...overrides}
  for (const field of ['name','address','city','state','country','landmark','parking','arrival','accommodation','instructions'] as const) {
    if (overrides[field]) venue[field] = {...shared[field], ...overrides[field]}
  }
  return venue
}

export function postalAddress(venue: Venue, lang: Language) {
  const street = venue.address?.[lang]?.trim()
  if (!street && !(venue.name?.[lang] && venue.city?.[lang])) return ''
  return [street, venue.city?.[lang], venue.state?.[lang], /^\d{6}$/.test(venue.pin || '') ? venue.pin : '', venue.country?.[lang]]
    .map(part => part?.trim()).filter(Boolean).join(', ')
}

export function safeMapUrl(value?: string, embed = false) {
  if (!value) return ''
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.searchParams.has('key')) return ''
    const host = url.hostname
    const path = url.pathname
    if (embed) return host === 'www.google.com' && path === '/maps/embed' && url.searchParams.get('pb')?.trim() ? url.href : ''
    if (host === 'maps.app.goo.gl' && /^\/[A-Za-z0-9_-]+\/?$/.test(path)) return url.href
    if (host === 'goo.gl' && /^\/maps\/[A-Za-z0-9_-]+\/?$/.test(path)) return url.href
    if (!/^(?:(?:www|maps)\.)?google\.(?:com|co\.in)$/.test(host)) return ''
    return (/^\/maps(?:\/|$)/.test(path) && !/(?:embed|redirect)/i.test(path) ||
      host.startsWith('maps.') && path === '/' && url.searchParams.has('q')) ? url.href : ''
  } catch { return '' }
}

function destination(venue: Venue, lang: Language, legacy?: string) {
  const point = venue.coordinates
  if (point && Number.isFinite(point.lat) && Math.abs(point.lat) <= 90 && Number.isFinite(point.lng) && Math.abs(point.lng) <= 180)
    return point.lat + ',' + point.lng
  const address=postalAddress(venue,lang)
  if(address&&!venue.address?.[lang]?.trim())return venue.name?.[lang]+', '+address
  return address || legacy?.trim() || (validPlace(venue.placeId) ? venue.name?.[lang]?.trim() || venue.placeId : '') || ''
}
function validPlace(id?: string) { return !!id && /^[\w-]+$/.test(id) }
function mapsLink(path: string, params: URLSearchParams) { return 'https://www.google.com/maps/'+path+'/?'+params }

export function venueLinks(venue: Venue, lang: Language, legacy?: string) {
  const target = destination(venue, lang, legacy)
  const search = new URLSearchParams({api:'1',query:target})
  const dir = new URLSearchParams({api:'1',destination:target})
  if (validPlace(venue.placeId)) {
    search.set('query_place_id',venue.placeId!)
    dir.set('destination_place_id',venue.placeId!)
  }
  const open = safeMapUrl(venue.mapsUrl) || (target ? mapsLink('search',search) : '')
  return {open, directions:target ? mapsLink('dir',dir) : '', embed:safeMapUrl(venue.embedUrl,true)}
}

export function processionRoute(start: Venue, end: Venue, lang: Language, waypoints: string[]) {
  const origin = destination(start,lang), dest = destination(end,lang)
  if (!origin || !dest) return ''
  const params = new URLSearchParams({api:'1',origin,destination:dest})
  if (validPlace(start.placeId)) params.set('origin_place_id',start.placeId!)
  if (validPlace(end.placeId)) params.set('destination_place_id',end.placeId!)
  if (waypoints.length) params.set('waypoints',waypoints.join('|'))
  return mapsLink('dir',params)
}

export function contactNumbers(contact?: Contact) {
  const number = (s?: string) => {
    const n = s?.replace(/[ ()-]/g,'') || ''
    return /^\+[1-9]\d{6,14}$/.test(n) ? n : ''
  }
  return {phone:contact?.approved ? number(contact.phone) : '', whatsapp:contact?.approved ? number(contact.whatsapp) : ''}
}

export function hasVenue(v: Venue, lang: Language) {
  const links = venueLinks(v,lang)
  return !!(v.name?.[lang]?.trim() || postalAddress(v,lang) || links.open || (wedding.features.mapPreviews && links.embed) ||
    [v.arrival,v.instructions,v.parking,v.accommodation,v.landmark].some(field=>field?.[lang]?.trim()) ||
    v.contactIds?.some(id=>{const n=contactNumbers(wedding.contacts[id]); return n.phone || n.whatsapp}))
}

