import { wedding, type Ceremony, type Language } from './wedding.ts'
import { ceremonyVenue, postalAddress, venueLinks } from './locations.ts'

export function validTime(value?: string | null) {
  return !!value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function validDate(value?: string): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+date) && date.toISOString().startsWith(value)
}

export function eventTime(event: Ceremony) {
  const time = event.time ?? (event.id === 'wedding' ? wedding.localTime : event.id === 'baraat' ? wedding.baraat.departureTime : null)
  return validTime(time) ? time : null
}

export function orderedCeremonies(events: readonly Ceremony[], groups: readonly string[] = []) {
  const visible = events.filter(event => event.enabled !== false && event.visible !== false && (!event.invitationGroup || groups.includes(event.invitationGroup)))
  const dated = visible.filter(event => validDate(event.date)).sort((a,b) =>
    (a.date + (eventTime(a) || '24:00')).localeCompare(b.date + (eventTime(b) || '24:00')))
  let next = 0
  return visible.map(event => validDate(event.date) ? dated[next++] : event)
}

function localInstant(day: string, time: string) { return new Date(day + 'T' + time + ':00' + wedding.utcOffset) }

export function clockText(time: string | undefined, lang: Language) {
  if (!time || !validTime(time)) return ''
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-GB', {timeZone:wedding.timeZone,hour:'numeric',minute:'2-digit',hour12:lang === 'en'})
    .format(localInstant(wedding.date,time))
}

export function ceremonyDay(day: string|undefined, lang:Language) {
  if(!validDate(day))return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'hi-IN', {
    timeZone:wedding.timeZone, weekday:'long', day:'numeric', month:'long', year:'numeric',
  }).format(localInstant(day,'12:00'))
}

export function ceremonyDate(event: Ceremony, lang: Language, includeDay=true) {
  if (!validDate(event.date)) return event.date ? '' : clockText(eventTime(event) || undefined,lang)
  const date = includeDay ? ceremonyDay(event.date,lang) : ''
  const time = eventTime(event)
  const range = calendarTimes(event)
  const end = range?.end ? new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'hi-IN', {
    timeZone:wedding.timeZone, ...(event.endDate && event.endDate !== event.date ? {month:'short',day:'numeric'} as const : {}),
    hour:'numeric', minute:'2-digit', hour12:lang === 'en'
  }).format(range.end) : ''
  return [date, time && clockText(time,lang)].filter(Boolean).join(' · ') + (end ? ' – ' + end : '')
}

function calendarTimes(event: Ceremony) {
  if (event.enabled === false) return null
  const time = eventTime(event)
  if (!validDate(event.date) || !time) return null
  const start = localInstant(event.date,time)
  const endDay = event.endDate ?? event.date
  const end = validDate(endDay) && validTime(event.endTime) ? localInstant(endDay,event.endTime!) : null
  return {start,end:end && end > start ? end : null}
}

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, c => '\\' + c)
}

function foldLine(line: string) {
  const encoder = new TextEncoder()
  let result = '', bytes = 0
  for (const character of line) {
    const size = encoder.encode(character).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += character
    bytes += size
  }
  return result
}

function utcStamp(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

export function calendarFile(event: Ceremony, lang: Language) {
  const times = calendarTimes(event)
  if (!times) return null
  const {location, description, maps, summary} = calendarDetails(event,lang)
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Anamika and Atul//Invitation//EN',
    'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:' + escapeText(event.id) + '@anamika-atul.invitation',
    'DTSTAMP:' + utcStamp(new Date()), 'DTSTART:' + utcStamp(times.start), 'SUMMARY:' + escapeText(summary)]
  if (times.end) lines.push('DTEND:' + utcStamp(times.end))
  if (location) lines.push('LOCATION:' + escapeText(location))
  if (description) lines.push('DESCRIPTION:' + escapeText(description))
  if (maps) lines.push('URL:' + maps)
  lines.push('END:VEVENT', 'END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

function calendarDetails(event: Ceremony, lang: Language) {
  const v = ceremonyVenue(event)
  const location = [v.name?.[lang], postalAddress(v,lang)].filter(Boolean).join(', ')
  const maps = venueLinks(v,lang,event.mapsDestination).open
  const summary = wedding[lang].short.join(' ' + wedding[lang].join + ' ') + ' — ' + event.title[lang]
  const description = [event.description?.[lang],event.message?.[lang],maps].filter(Boolean).join('\n')
  return {location, maps, summary, description}
}

export function googleCalendar(event: Ceremony, lang: Language) {
  const times = calendarTimes(event)
  if (!times) return ''
  const {location,description,summary} = calendarDetails(event,lang)
  const params = new URLSearchParams({action:'TEMPLATE',text:summary,ctz:wedding.timeZone,
    dates:utcStamp(times.start)+'/'+utcStamp(times.end || times.start),location,details:description})
  return 'https://calendar.google.com/calendar/render?' + params
}

export function downloadCeremony(event: Ceremony, lang: Language) {
  const contents = calendarFile(event, lang)
  if (!contents) return
  const url = URL.createObjectURL(new Blob([contents], {type: 'text/calendar;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'anamika-atul-' + event.id + '.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
