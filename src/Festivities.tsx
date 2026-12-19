import {art,asset} from './assets'
import { Fragment, useId, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { wedding, type Ceremony, type CeremonyEffect, type Language } from './wedding'
import { ceremonyDate, ceremonyDay, downloadCeremony, googleCalendar, eventTime, orderedCeremonies } from './ceremonySchedule'
import { BaraatDetails, Contacts, GuestLinks, LocationDetails } from './Logistics'
import { ceremonyVenue } from './locations'
import './festivities.css'

function goTo(event: MouseEvent<HTMLAnchorElement>, reduced: boolean) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const section = document.getElementById(event.currentTarget.hash.slice(1))
  if (!section) return
  event.preventDefault()
  section.focus({preventScroll: true})
  section.scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'})
}

function CeremonyEmblem({effect}: {effect?: CeremonyEffect}) {
  const gradient = useId()
  const gold = 'url(#' + gradient + ')'
  const flame = <path className="waving-flame" d="M48 44c-10-7-2-15 1-25 1 8 12 18-1 25Z" fill={gold}/>
  return <svg className="ceremony-emblem" aria-hidden="true" viewBox="0 0 96 72" fill="none" stroke={gold} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <defs><linearGradient id={gradient} x1="0%" y1="0%" x2="90%" y2="100%">
      <stop stopColor="#fff1cd"/><stop offset=".48" stopColor="#dfb577"/><stop offset="1" stopColor="var(--ceremony-accent)"/>
    </linearGradient></defs>
    {effect==='rings' && <>
      <g className="ring-a"><circle cx="38" cy="41" r="17"/><circle cx="38" cy="41" r="14"/></g>
      <g className="ring-b"><circle cx="58" cy="39" r="17"/><circle cx="58" cy="39" r="14"/><path d="m51 20 3-6h8l3 6-7 5Z"/></g>
      <path className="glint" d="m72 10 1.3 4.7L78 16l-4.7 1.3L72 22l-1.3-4.7L66 16l4.7-1.3Z" fill={gold}/>
    </>}
    {effect==='lamp' && <>{flame}<path d="M19 46q29 9 58 0-8 18-29 18T19 46ZM25 48q23 15 46 0M40 66h16"/></>}
    {effect==='henna' && <g className="henna-vine"><path pathLength="1" className="henna-line" d="M23 61q17-17 20-34C46 9 64 8 71 15c-13 2-12 13-8 20 6 14-3 24-16 22-9-1-13-11-7-18 6-6 16-2 15 4-1 6-8 7-9 2"/>
      <path d="M32 50q-13-1-12-12 12 1 12 12Zm5-12q-9-5-6-14 9 4 6 14Zm5-12q-4-9 3-14 6 8-3 14Zm23 20q8-8 12-5-2 10-12 10"/></g>}
    {(effect==='lights'||effect==='chandelier') && <g className={effect==='lights'?'music-lights':'chandelier'}>
      {effect==='lights'?<><path d="M12 17q37 21 72 0M18 31q30 16 60 0"/>{[22,35,48,61,74].map((x,i)=><g key={x} className="bulb" style={{animationDelay:i*-.39+'s'}}><path d={'M'+x+' '+(23+4*Math.sin(i*Math.PI/4))+'v9'}/><circle cx={x} cy={35+4*Math.sin(i*Math.PI/4)} r="2.7" fill={gold}/></g>)}<path d="M40 52v9m0-9 13-4v10"/><ellipse cx="36" cy="62" rx="4" ry="2.5"/><ellipse cx="49" cy="59" rx="4" ry="2.5"/></>:<>
      <path d="M48 6v11m-6 4 6-6 6 6M48 20v32m-25-20c0 20 17 4 25 19 8-15 25 1 25-19M31 26c0 16 10 4 17 19 7-15 17-3 17-19M24 32l-2-5-2 5Zm49 0-2-5-2 5ZM34 43v9m28-9v9"/><path d="m48 52 4 5-4 8-4-8Zm-14 0 2 3-2 4-2-4Zm28 0 2 3-2 4-2-4Z" fill={gold}/></>}
    </g>}
    {effect==='marigold' && <g>{Array.from({length:10},(_,i)=><ellipse key={i} cx="48" cy="26" rx="8" ry="13" transform={'rotate('+36*i+' 48 36)'}/>)}<circle cx="48" cy="36" r="8" fill={gold}/></g>}
    {effect==='procession' && <g className="procession"><path d="M16 36q9-19 32-22 23 3 32 22-8-5-16 1-9-6-16 0-8-6-16 0-8-6-16-1ZM48 10v5m0 23v25m-5 1h10M26 36v8m12-8v9m20-9v9m12-9v8M30 33q6-13 17-18m18 18q-4-14-16-18"/></g>}
    {effect==='fire' && <><g className="waving-flame"><path d="M48 48c-14 0-22-10-17-21 1 5 5 6 7 7-2-10 7-16 10-26 2 10 10 14 8 24 4-1 7-8 7-11 9 17-1 27-15 27Z"/><path d="M48 45q-9-5 0-19 8 13 0 19Z" fill={gold}/></g><path d="m20 52 28 6 28-6-7 9-21 5-21-5Zm0 0 20-4m16 0 20 4"/></>}
    {!effect && <path d="m48 15 15 21-15 21-15-21Z"/>}
  </svg>
}

function PetalFall({rose}: {rose: boolean}) {
  return <div className={'festival-petals '+(rose?'rose':'marigold')} aria-hidden="true">
    {[0,1,2,3,4,5].map(i=><i key={i} style={{left:(9+i*16)+'%',animationDelay:(-i*1.8)+'s'}}/>)}
  </div>
}

function EventChamber({event, next, lang}: {event: Ceremony; next?: Ceremony; lang: Language}) {
  const section=useRef<HTMLElement>(null)
  const visible=useInView(section,{amount:"some"})
  const reduced=!!useReducedMotion()
  const copy=wedding[lang]
  const date=ceremonyDate(event,lang)
  const venue=ceremonyVenue(event)
  const calendar=googleCalendar(event,lang)
  return <section id={'ceremony-'+event.id} ref={section} tabIndex={-1}
    aria-labelledby={'heading-'+event.id} className={'event-hall'+(visible&&!reduced?' performing':'')}
    style={{'--ceremony-accent':event.accent} as CSSProperties}>
    <div className="hall-painting"><picture>
      <source media="(max-width: 600px)" srcSet={art('ceremonies/'+event.id+'-phone')}/>
      <img src={asset(event.art)} loading="lazy" decoding="async" alt=""/>
    </picture>
      {visible && !reduced && (event.effect==='fire'||event.effect==='marigold'||event.effect==='procession') && <PetalFall rose={event.effect!=='marigold'}/>}
      {visible && !reduced && event.effect==='procession' && <div className="procession-lights" aria-hidden="true"><i/><i/><i/></div>}
    </div>
    <div className="hall-script">
      <CeremonyEmblem effect={event.effect}/>
      <h3 id={'heading-'+event.id}>{event.title[lang]}</h3>
      <div className="gilt-rule" aria-hidden="true"/>
      {date && <time dateTime={event.date ? event.date+(eventTime(event)?'T'+eventTime(event)+wedding.utcOffset:'') : eventTime(event) || undefined}>{date}</time>}
      {event.description?.[lang] && <p className="event-message">{event.description[lang]}</p>}
      {event.message?.[lang] && <p className="event-message">{event.message[lang]}</p>}
      {event.dressCode?.[lang] && <p>{copy.attire} · {event.dressCode[lang]}</p>}
      {event.instructions?.[lang] && <p>{event.instructions[lang]}</p>}
      {event.id === 'baraat' ? <BaraatDetails event={event} lang={lang} key={lang}/> :
        <LocationDetails venue={venue} lang={lang} legacy={event.mapsDestination} key={lang}/>}
      <Contacts ids={event.contactIds} lang={lang}/>
      {calendar && <div className="location-actions">
        <button onClick={()=>downloadCeremony(event,lang)}>{copy.calendar}</button>
        <a href={calendar} target="_blank" rel="noreferrer">{copy.logistics.googleCalendar}</a>
      </div>}

    </div>
    <nav className="hall-nav" aria-label={event.title[lang]}>
      <a href="#festivities" onClick={e=>goTo(e,reduced)}>{copy.allCeremonies}</a>
      {next && <a href={'#ceremony-'+next.id} onClick={e=>goTo(e,reduced)}>{copy.nextCeremony} · {next.title[lang]}</a>}
    </nav>
  </section>
}

/** A future authorized event list can feed both the timeline and its target sections. */
export function Festivities({lang, events}: {lang: Language; events: readonly Ceremony[]}) {
  const sequence=orderedCeremonies(events)
  const [previewId,setPreviewId]=useState<string>()
  const preview=sequence.find(e=>e.id===previewId) || sequence[0]
  const reduced=!!useReducedMotion()
  if (!preview) return null
  return <>
    <section id="festivities" tabIndex={-1} className="fest-index" aria-labelledby="fest-title">
      <div className="fest-preview" aria-hidden="true">
        <img src={asset(preview.art)} loading="lazy" alt=""/>
        <div className="preview-caption">{preview.title[lang]}</div>
      </div>
      <div className="timeline-page">
        <img className="timeline-lotus" src={art('lotus')} loading="lazy" alt=""/>
        <h2 id="fest-title">{wedding[lang].festivities}</h2>
        <nav aria-labelledby="fest-title"><ol className="fest-timeline">
          {sequence.map((event,i)=><Fragment key={event.id}>
            {event.date&&event.date!==sequence[i-1]?.date&&<li className="fest-day"><time dateTime={event.date}>{ceremonyDay(event.date,lang)}</time></li>}
            <li>
            <a href={'#ceremony-'+event.id} onPointerEnter={()=>setPreviewId(event.id)}
              onFocus={()=>setPreviewId(event.id)} onClick={e=>goTo(e,reduced)}>
              <img src={asset(event.thumbnail || event.art)} loading="lazy" width="40" height="48" alt=""/>
              <span>{event.title[lang]}<small>{[ceremonyDate(event,lang,false),ceremonyVenue(event).name?.[lang]].filter(Boolean).join(' · ')}</small></span>
            </a>
          </li></Fragment>)}
        </ol></nav>
        <GuestLinks lang={lang}/>
      </div>
    </section>
    {sequence.map((event,i)=><EventChamber key={event.id} event={event} next={sequence[i+1]} lang={lang}/>)}
  </>
}
