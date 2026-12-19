import {art} from './assets'
import { useEffect, useState, type ReactNode } from 'react'
import { wedding, type Ceremony, type Language } from './wedding'
import { ceremonyVenue, contactNumbers, hasVenue, postalAddress, processionRoute, venueLinks } from './locations'
import { ceremonyDate, clockText, orderedCeremonies } from './ceremonySchedule'
import type { Venue } from './logisticsTypes'
import './logistics.css'

function External({url,children,primary}: {url:string;children:ReactNode;primary?:boolean}) {
  return <a className={primary ? 'directions-button' : undefined} href={url} target="_blank" rel="noopener noreferrer">{children}</a>
}

function approvedIds(ids?: string[]) {
  return [...new Set(ids)].filter(id=>{
    const {phone,whatsapp} = contactNumbers(wedding.contacts[id])
    return phone || whatsapp
  })
}

export function Contacts({ids,lang}: {ids?:string[];lang:Language}) {
  const copy = wedding[lang].logistics
  return approvedIds(ids).map(id=>{
    const c = wedding.contacts[id], numbers = contactNumbers(c)
    const who = [copy[c.role],c.name?.[lang]].filter(Boolean).join(' · ')
    return <div className="location-actions" key={id}>
      {numbers.phone && <a href={'tel:'+numbers.phone}>{copy.call} · {who}</a>}
      {numbers.whatsapp && <External url={'https://wa.me/'+numbers.whatsapp.slice(1)}>{copy.chat} · {who}</External>}
    </div>
  })
}

type Rows = [string,string | undefined][]
function Details({rows}: {rows:Rows}) {
  const present = rows.filter(([,v])=>v?.trim())
  return present.length ? <dl className="guest-facts">{present.map(([label,value])=>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : null
}

function MapPreview({url,lang,hasLink}: {url:string;lang:Language;hasLink:boolean}) {
  const copy = wedding[lang].logistics
  const [state,setState] = useState<'closed'|'loading'|'loaded'|'error'>('closed')
  useEffect(()=>{
    if (state !== 'loading') return
    const timer = window.setTimeout(()=>setState('error'),12000)
    return ()=>clearTimeout(timer)
  },[state])
  if (state === 'closed') return <div className="location-actions"><button onClick={()=>setState('loading')}>{copy.previewMap}</button></div>
  if (state === 'error') return <p role="status">{hasLink ? copy.mapError : copy.mapUnavailable}</p>
  return <iframe className="venue-map" title={copy.previewMap} src={url} loading="lazy"
    referrerPolicy="no-referrer" onLoad={()=>setState('loaded')} onError={()=>setState('error')}/>
}

export function LocationDetails({venue,lang,directionLabel,legacy}: {
  venue:Venue;lang:Language;directionLabel?:string;legacy?:string
}) {
  const copy = wedding[lang].logistics
  const [notice,setNotice] = useState(''), [fallback,setFallback] = useState(false)
  const address = postalAddress(venue,lang)
  const {open,directions,embed} = venueLinks(venue,lang,legacy)
  async function copyValue(value:string) {
    try {
      if (!navigator.clipboard) throw new Error()
      await navigator.clipboard.writeText(value)
      setNotice(copy.copied)
    } catch { setNotice(copy.copyFailed) }
  }
  async function share() {
    setNotice('')
    if (navigator.share) {
      try { await navigator.share({title:venue.name?.[lang],url:open}); return }
      catch (error) { if (error instanceof Error && error.name === 'AbortError') return }
    }
    setFallback(true)
    await copyValue(open)
  }
  if (!hasVenue(venue,lang) && !open) return null
  return <div className="location-details">
    {venue.name?.[lang] && <p className="venue-name">{venue.name[lang]}</p>}
    {address && <address>{address}</address>}
    <Details rows={[[copy.landmark,venue.landmark?.[lang]],[copy.parking,venue.parking?.[lang]],
      [copy.entry,venue.arrival?.[lang]],[copy.stay,venue.accommodation?.[lang]],[copy.guests,venue.instructions?.[lang]]]}/>
    {embed && wedding.features.mapPreviews && <MapPreview url={embed} lang={lang} hasLink={!!open}/>}
    <div className="location-actions">
      {directions && <External primary url={directions}>{directionLabel || wedding[lang].directions}</External>}
      {open && <External url={open}>{!directions && directionLabel ? directionLabel : copy.openMap}</External>}
      {address && <button onClick={()=>copyValue(address)}>{copy.copyAddress}</button>}
      {open && <button onClick={share}>{copy.share}</button>}
      {fallback && <External url={'https://wa.me/?text='+encodeURIComponent(open)}>{copy.whatsapp}</External>}
    </div>
    {open && venue.mapsVerificationPending && <small className="map-verification">{copy.mapPending}</small>}
    {notice && <p role="status">{notice}</p>}
    <Contacts ids={venue.contactIds} lang={lang}/>
  </div>
}

export function BaraatDetails({event,lang}: {event:Ceremony;lang:Language}) {
  const b = wedding.baraat, copy = wedding[lang].logistics
  const start = wedding.venues[b.assemblyVenueId || ''] || {}, end = ceremonyVenue(event)
  const waypoints = (b.waypoints || []).flatMap(w=>w[lang]?.trim() ? [w[lang]!] : [])
  const route = processionRoute(start,end,lang,waypoints)
  return <div className="baraat-details">
    <Details rows={[[copy.assemblyTime,clockText(b.assemblyTime,lang)],[copy.departureTime,clockText(b.departureTime,lang)],
      [copy.arrivalTime,clockText(b.arrivalTime,lang)],[copy.waypoints,waypoints.join(' · ')],
      [copy.guests,b.instructions?.[lang]],[copy.parking,b.parking?.[lang]]]}/>
    {hasVenue(start,lang) && <><h4>{copy.assembly}</h4><LocationDetails venue={start} lang={lang} directionLabel={copy.toAssembly}/></>}
    {(hasVenue(end,lang) || event.mapsDestination) && <><h4>{copy.destination}</h4><LocationDetails venue={end} lang={lang} directionLabel={copy.toDestination} legacy={event.mapsDestination}/></>}
    {route && <div className="location-actions"><External url={route}>{copy.route}</External></div>}
    <Contacts ids={b.contactIds} lang={lang}/>
  </div>
}

function Chamber({id,title,children}: {id:string;title:string;children:ReactNode}) {
  return <section id={id} tabIndex={-1} aria-labelledby={id+'-title'} className="guest-chamber">
    <img className="guest-architecture" src={art('palace-courtyard')} loading="lazy" decoding="async" alt=""/>
    <div className="guest-parchment">
      {id === 'wedding-venue' ? <svg className="venue-symbol" viewBox="0 0 48 52" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M24 47S8 32 8 20a16 16 0 1 1 32 0c0 12-16 27-16 27Z"/><path d="M14 23c2-5 5-4 6-8l4-5 4 5c1 4 4 3 6 8m-17 1h14m-12 0v6h10v-6"/></svg> :
        <img className="guest-lotus" src={art('lotus')} loading="lazy" alt=""/>}
      <h2 id={id+'-title'}>{title}</h2><div className="gilt-rule" aria-hidden="true"/>{children}
    </div>
  </section>
}

function guideGroups(lang: Language) {
  const g = wedding.guestGuide, c = wedding[lang].logistics
  const stay = g.stay, travel = g.travel, parking = g.parking
  const hotel = wedding.venues[stay?.venueId || ''] || {}, carPark = wedding.venues[parking?.venueId || ''] || {}
  const groups: {title:string;rows:Rows;venue?:Venue;ids?:string[]}[] = [
    {title:c.stay, venue:hotel, ids:stay?.contactIds, rows:[[c.checkIn,stay?.checkIn?.[lang]],[c.checkOut,stay?.checkOut?.[lang]],[c.booking,stay?.booking?.[lang]]]},
    {title:c.travel, ids:travel?.contactIds, rows:[[c.station,travel?.station?.[lang]],[c.airport,travel?.airport?.[lang]],[c.transport,travel?.transport?.[lang]],[c.pickup,travel?.pickup?.[lang]]]},
    {title:c.parking, venue:carPark, rows:[[c.parking,parking?.availability?.[lang]],[c.entry,parking?.entry?.[lang]]]},
  ]
  const groupsWithInfo = groups.filter(g=>g.rows.some(([,v])=>v?.trim()) || approvedIds(g.ids).length || (g.venue && hasVenue(g.venue,lang)))
  return groupsWithInfo
}

function GuestAssistance({lang}: {lang:Language}) {
  const c = wedding[lang].logistics, g = wedding.guestGuide
  const groupsWithInfo = guideGroups(lang)
  if (!groupsWithInfo.length && !approvedIds(g.contactIds).length) return null
  return <Chamber id="guest-assistance" title={c.guestTitle}>
    {groupsWithInfo.map(group=><div className="guest-group" key={group.title}><h3>{group.title}</h3>
      {group.venue && <LocationDetails venue={group.venue} lang={lang}/>}<Details rows={group.rows}/>
      <Contacts ids={group.ids} lang={lang}/></div>)}
    <Contacts ids={g.contactIds} lang={lang}/>
  </Chamber>
}

function publicWeddingVenue() {
  const event = orderedCeremonies(wedding.ceremonies).find(e=>e.id === 'wedding')
  const venue = event ? ceremonyVenue(event) : wedding.venues[wedding.weddingVenueId] || {}
  return {event,venue}
}

export function GuestLinks({lang}: {lang:Language}) {
  const c = wedding[lang].logistics
  return <div className="guest-links">
    {wedding.features.venue && hasVenue(publicWeddingVenue().venue,lang) && <a href="#wedding-venue">{c.venueTitle}</a>}
    {wedding.features.guestAssistance && (guideGroups(lang).length > 0 || approvedIds(wedding.guestGuide.contactIds).length > 0) && <a href="#guest-assistance">{c.guestTitle}</a>}
  </div>
}

export function GuestChambers({lang}: {lang:Language}) {
  const {event,venue} = publicWeddingVenue()
  return <>
    {wedding.features.venue && hasVenue(venue,lang) && <Chamber id="wedding-venue" title={wedding[lang].logistics.venueTitle}>
      {event && <time dateTime={event.date}>{ceremonyDate(event,lang)}</time>}
      <LocationDetails venue={venue} lang={lang} legacy={event?.mapsDestination}/>
    </Chamber>}
    {wedding.features.guestAssistance && <GuestAssistance lang={lang}/>}
  </>
}

