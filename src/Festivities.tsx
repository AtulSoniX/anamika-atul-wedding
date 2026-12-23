import {art,asset} from './assets'
import {useId,useRef,useState,type CSSProperties,type PointerEvent} from 'react'
import {animate,motion,useInView,useMotionValue,useReducedMotion} from 'motion/react'
import { wedding, type Ceremony, type CeremonyEffect, type Language } from './wedding'
import { ceremonyDate, downloadCeremony, googleCalendar, eventTime, orderedCeremonies } from './ceremonySchedule'
import { BaraatDetails, Contacts, LocationDetails } from './Logistics'
import { ceremonyVenue } from './locations'
import './festivities.css'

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

function CeremonyPainting({event,performing,direction,reduced}:{
  event:Ceremony;performing:boolean;direction:number;reduced:boolean
}) {
  return <motion.div className="hall-painting"
    initial={reduced?false:{x:direction*48,opacity:.35}}
    animate={{x:0,opacity:1}} transition={{duration:reduced?0:.38,ease:'easeOut'}}>
    <picture>
      <source media="(max-width: 600px)" srcSet={art('ceremonies/'+event.id+'-phone')}/>
      <img src={asset(event.art)} loading="lazy" decoding="async" alt="" draggable={false}/>
    </picture>
    {performing && (event.effect==='fire'||event.effect==='marigold'||event.effect==='procession') && <PetalFall rose={event.effect!=='marigold'}/>}
    {performing && event.effect==='procession' && <div className="procession-lights" aria-hidden="true"><i/><i/><i/></div>}
  </motion.div>
}

function EventDetails({event,lang}: {event: Ceremony;lang: Language}) {
  const copy=wedding[lang]
  const date=ceremonyDate(event,lang)
  const venue=ceremonyVenue(event)
  const calendar=googleCalendar(event,lang)
  return <div className="hall-script">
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
}

export function Festivities({lang,events,initialId,onRsvp}: {
  lang:Language;events:readonly Ceremony[];initialId?:string;onRsvp?:()=>void
}) {
  const sequence=orderedCeremonies(events)
  const [selection,setSelection]=useState(()=>({index:Math.max(0,sequence.findIndex(e=>e.id===initialId)),direction:1}))
  const index=Math.min(selection.index,sequence.length-1)
  const event=sequence[index]
  const frame=useRef<HTMLDivElement>(null)
  const start=useRef<{id:number;x:number;y:number}|null>(null)
  const offset=useMotionValue(0)
  const visible=useInView(frame)
  const reduced=!!useReducedMotion()
  const copy=wedding[lang]
  const formatIndex=new Intl.NumberFormat(lang==='hi'?'hi-IN-u-nu-deva':'en-IN')
  if(!event)return null

  function select(next:number) {
    if(next<0||next>=sequence.length||next===index)return false
    offset.jump(0)
    setSelection({index:next,direction:Math.sign(next-index)})
    return true
  }
  function resetSwipe() {
    start.current=null
    if(reduced)offset.jump(0)
    else void animate(offset,0,{duration:.2,ease:'easeOut'})
  }
  function drag(event:PointerEvent<HTMLDivElement>) {
    const from=start.current
    if(!from||from.id!==event.pointerId||reduced)return
    const x=event.clientX-from.x, y=event.clientY-from.y
    if(Math.abs(x)>Math.abs(y)*1.2)offset.jump(Math.max(-64,Math.min(64,x*.35)))
  }
  function release(event:PointerEvent<HTMLDivElement>) {
    const from=start.current
    if(!from||from.id!==event.pointerId)return
    const x=event.clientX-from.x, y=event.clientY-from.y
    start.current=null
    if(Math.abs(x)>40 && Math.abs(x)>Math.abs(y)*1.35 && select(index-Math.sign(x)))return
    resetSwipe()
  }

  return <section id="festivities" tabIndex={-1} className="fest-carousel" aria-labelledby="fest-title">
    <header className="fest-header">
      <img src={art('lotus')} loading="lazy" alt=""/>
      <h2 id="fest-title">{copy.festivities}</h2>
      <p>{copy.swipeCeremonies}</p>
      {onRsvp && <a className="page-action fest-rsvp" href="#rsvp" onClick={e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
        e.preventDefault()
        onRsvp()
      }}>{copy.rsvpShortcut}</a>}
    </header>
    <div id={'ceremony-'+event.id} tabIndex={-1}
      className={'event-hall'+(visible&&!reduced?' performing':'')}
      style={{'--ceremony-accent':event.accent} as CSSProperties}>
      <div className="carousel-stage">
        <div className="jharokha" ref={frame} tabIndex={0} aria-label={copy.chooseCeremony}
            onKeyDown={e=>{
              if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
                e.preventDefault()
                select(index+(e.key==='ArrowRight'?1:-1))
              }
            }}
            onPointerDown={e=>{
              if(!e.isPrimary||e.button!==0)return
              offset.jump(0)
              start.current={id:e.pointerId,x:e.clientX,y:e.clientY}
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={drag} onPointerUp={release}
            onPointerCancel={resetSwipe} onLostPointerCapture={()=>{if(start.current)resetSwipe()}}>
          <div className="jharokha-aperture">
            <motion.div className="jharokha-track" style={{x:offset}}>
              <CeremonyPainting key={event.id} event={event} performing={visible&&!reduced} direction={selection.direction} reduced={reduced}/>
            </motion.div>
          </div>
          <img className="jharokha-frame" src={art('shrine-frame')} width="800" height="800"
            loading="lazy" decoding="async" alt="" draggable={false}/>
        </div>
        <div className="carousel-navigation">
          <button type="button" className="carousel-arrow" aria-label={copy.previousCeremony} onClick={()=>select(index-1)} disabled={index===0}>‹</button>
          <div className="slide-name" aria-live="polite" aria-atomic="true">
            <h3>{event.title[lang]}</h3>
            <span>{formatIndex.format(index+1)} / {formatIndex.format(sequence.length)}</span>
          </div>
          <button type="button" className="carousel-arrow" aria-label={copy.nextCeremony} onClick={()=>select(index+1)} disabled={index===sequence.length-1}>›</button>
        </div>
        <div className="carousel-pagination" role="group" aria-label={copy.chooseCeremony}>
          {sequence.map((ceremony,i)=><button type="button" key={ceremony.id} aria-label={ceremony.title[lang]} title={ceremony.title[lang]}
            aria-current={i===index?'true':undefined} onClick={()=>select(i)}><span/></button>)}
        </div>
      </div>
      <div className="carousel-details">
        <CeremonyEmblem key={event.id} effect={event.effect}/>
        <EventDetails key={event.id+lang} event={event} lang={lang}/>
      </div>
    </div>
  </section>
}
