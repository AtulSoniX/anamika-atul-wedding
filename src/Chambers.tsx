import {art,asset} from './assets'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { wedding, weddingDate, weddingInstant, type Language } from './wedding'
import { Festivities } from './Festivities'
import { GuestChambers } from './Logistics'
import { DateSeal } from './DateSeal'
import { orderedCeremonies } from './ceremonySchedule'
import './chambers.css'

const silkEase = [0.22, 0.72, 0.2, 1] as const

function Reveal({children, className}: {children: ReactNode; className?: string}) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={reduced ? false : {opacity: 0, y: 14}}
    whileInView={{opacity: 1, y: 0}} viewport={{once: true, amount: 0.12}}
    transition={{duration: reduced ? 0 : 0.8, ease: silkEase}}>{children}</motion.div>
}

function Prayer({lang, prayerRef, petals}: {
  lang: Language; prayerRef: RefObject<HTMLElement | null>; petals: ReactNode
}) {
  const reduced = useReducedMotion()
  const {scrollYProgress} = useScroll({target: prayerRef, offset: ['start end', 'end start']})
  const drift = useTransform(scrollYProgress, [0, 1], [12, -12])
  const visible = useInView(prayerRef)
  const {image, invocation, verse} = wedding.prayer
  const copy = wedding[lang]
  return <section id="vandana" ref={prayerRef} tabIndex={-1} className={'chamber prayer-chamber'+(visible ? ' lit' : '')} aria-labelledby="prayer-heading">
    {petals}
    <div className="prayer-layout">
      <motion.div className="shrine" style={{y: reduced ? 0 : drift}}>
        <img className="shrine-image" loading="lazy" decoding="async" src={asset(image.src)}
          width={image.width} height={image.height} alt={image.alt[lang]}/>
        <div className="shrine-lights" aria-hidden="true"><i/><i/><i/></div>
      </motion.div>
      <Reveal className="prayer-words">
        <h2 id="prayer-heading" className="chamber-heading">{copy.vandana}</h2>
        <div className="gilt-rule" aria-hidden="true"/>
        <p className="invocation" lang="sa-Deva">{invocation}</p>
        <p className="shloka" lang="sa-Deva">{verse.map(line => <span key={line}>{line}</span>)}</p>
        <div className="prayer-translation" lang={lang}>
          <h3>{copy.meaningLabel}</h3>
          <p>{copy.prayerMeaning}</p>
        </div>
        <p className="prayer-blessing">{copy.blessing}</p>
      </Reveal>
    </div>
  </section>
}

function parentsOf(person: 'bride' | 'groom', lang: Language) {
  const family = wedding.families[person]
  return [family.father?.[lang],family.mother?.[lang]].filter(Boolean).join(' ' + wedding[lang].logistics.and + ' ')
}

function MonogramReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref,{once:true,amount:.45})
  const reduced = useReducedMotion()
  return <div ref={ref} className={'monogram-union' + (visible || reduced ? ' illuminated' : '')}>
    <div className="union-emblem" aria-hidden="true">
      <span className="union-petals"><b/><b/><b/></span>
      <img className="union-lotus" src={art('lotus')} loading="lazy" alt=""/>
      <i/><img className="union-initials" src={art('monogram')} loading="lazy" alt=""/><i/>
      <img className="union-lotus" src={art('lotus')} loading="lazy" alt=""/>
    </div>
  </div>
}

function GalleryName({person, lang}: {person: 'bride' | 'groom'; lang: Language}) {
  const parents = parentsOf(person,lang)
  return <div>
    <p>{wedding[lang][person]}</p>
    {parents && <p className="gallery-parentage">{wedding[lang].parentage[person].replace('{parents}', parents)}</p>}
  </div>
}

function Gallery({lang}: {lang: Language}) {
  return <section className="chamber gallery-chamber" aria-labelledby="gallery-heading">
    <ScrollSheet>
      <div className="gallery-spread">
        <div className="gallery-inscription">
          <MonogramReveal/>
          <h2 id="gallery-heading" className="gallery-heading">{wedding[lang].gallery}</h2>
          <div className={lang === 'en' ? 'pair-english' : 'pair-hindi'} lang={lang}>
            <GalleryName person="bride" lang={lang}/>
            <span>{wedding[lang].galleryJoin}</span>
            <GalleryName person="groom" lang={lang}/>
          </div>
          <div className="gilt-rule" aria-hidden="true"/>

        </div>
      </div>
    </ScrollSheet>
  </section>
}

function Letter({lang}: {lang: Language}) {
  return <div className="letter-language" lang={lang}>
    <h3>{wedding[lang].letter}</h3>
    <p>{wedding[lang].invitation.replace('{bride}', wedding[lang].bride).replace('{groom}',wedding[lang].groom)}</p>
    <p>{wedding[lang].closing}</p>
    <div className="letter-families">{(['bride','groom'] as const).map(side=>{
      const f = wedding.families[side], labels = wedding[lang].logistics
      const rows = [[side === 'bride' ? wedding[lang].brideParents : wedding[lang].groomParents,parentsOf(side,lang)],
        [labels.grandparents,f.grandparents?.map(n=>n[lang]).filter(Boolean).join(', ')],
        [labels.members,f.members?.map(n=>n[lang]).filter(Boolean).join(', ')],[labels.hometown,f.hometown?.[lang]]].filter(([,v])=>v)
      return rows.length > 0 && <div key={side}><h4>{side === 'bride' ? labels.brideFamily : labels.groomFamily}</h4>
        <dl>{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
    })}</div>
    <p className="signature">{wedding[lang].short.join(lang === 'en' ? ' & ' : ' एवं ')}</p>
  </div>
}

function ScrollSheet({children}: {children: ReactNode}) {
  const roll = useRef<HTMLDivElement>(null)
  const visible = useInView(roll, {once: true, amount: 0.12})
  const reduced = useReducedMotion()
  const open = visible || reduced
  const transition = {duration: reduced ? 0 : 1.32, ease: silkEase}
  return <div className={open ? 'royal-scroll unrolled' : 'royal-scroll'} ref={roll}>
      <div className="scroll-rod top-rod" aria-hidden="true"/>
      <motion.div className="parchment" initial={false}
        animate={{clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)'}} transition={transition}>
        {children}
      </motion.div>
      <motion.div className="scroll-rod bottom-rod" aria-hidden="true" initial={false}
        animate={{top: open ? '100%' : '0%'}} transition={transition}/>
  </div>
}

function RoyalScroll({lang}: {lang: Language}) {
  return <section className="chamber scroll-chamber" aria-label={wedding[lang].letter}>
    <ScrollSheet>
      <img loading="lazy" className="scroll-lotus" src={art('lotus')} alt=""/>
      <Letter lang={lang}/>
      <div className="parchment-seal" aria-hidden="true"><img loading="lazy" src={art('monogram')} alt=""/></div>
    </ScrollSheet>
  </section>
}

function LiveCountdown({lang}: {lang: Language}) {
  const target = weddingInstant()
  const remaining = () => Math.max(0, Math.ceil((target - Date.now()) / 1000))
  const [seconds, setSeconds] = useState(remaining)
  const timer = useRef<HTMLDivElement>(null)
  const nearby = useInView(timer, {margin: '200px 0px'})
  useEffect(() => {
    if (!nearby) return
    let timeout: number
    const update = () => {
      const delta = target - Date.now()
      setSeconds(Math.max(0, Math.ceil(delta / 1000)))
      if (delta > 0) timeout = window.setTimeout(update, delta % 1000 || 1000)
    }
    update()
    return () => window.clearTimeout(timeout)
  }, [nearby, target])
  const copy = wedding[lang]
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60, seconds % 60]
  const format = new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'hi-IN-u-nu-deva', {minimumIntegerDigits: 2})
  return <div className="countdown-result" ref={timer}>
      <div className="clock" role="timer" aria-live="off" aria-label={copy.countdown}>
        {values.map((value, i) => <div key={i}><strong>{format.format(value)}</strong><span>{copy.units[i]}</span></div>)}
      </div>
      <p className="clock-zone">{seconds === 0 ? copy.arrived : wedding.localTime ? copy.timed : copy.midnight}</p>
  </div>
}

function Countdown({lang}: {lang: Language}) {
  const [revealed, setRevealed] = useState(false)
  const date = useRef<HTMLTimeElement>(null)
  const copy = wedding[lang]
  useLayoutEffect(() => {
    if (revealed) date.current?.focus({preventScroll:true})
  },[revealed])
  function revealDate() { setRevealed(true) }

  return <section className="chamber countdown-chamber" aria-labelledby="countdown-heading">
    <img className="countdown-palace" loading="lazy" src={art('palace-courtyard')} alt=""/>
    <ScrollSheet>
      <div className="countdown-content">
        <img className="countdown-lotus" loading="lazy" src={art('lotus')} alt=""/>
        <h2 className="chamber-heading" id="countdown-heading">{copy.countdown}</h2>
        <div className="gilt-rule" aria-hidden="true"/>
        <div className="date-seal">
          <time ref={date} dateTime={wedding.date} aria-hidden={!revealed} tabIndex={-1}>{weddingDate(lang, true)}</time>
          {!revealed && <DateSeal onReveal={revealDate}/>}
        </div>
        <div className="reveal-space">
          {revealed ? <LiveCountdown lang={lang}/> : <div className="scratch-prompt">
            <p>{copy.scratchDate}</p>
            <button type="button" className="reveal-date" onClick={revealDate}>{copy.revealDate}</button>
          </div>}
        </div>
        {orderedCeremonies(wedding.ceremonies).length > 0 && <a className="festivities-link" href="#festivities">{copy.festivities}</a>}
      </div>
    </ScrollSheet>
  </section>
}

export function Chambers({lang, prayerRef, petals, languageControl,response}: {
  lang: Language; prayerRef: RefObject<HTMLElement | null>; petals: ReactNode; languageControl: ReactNode; response: ReactNode
}) {
  return <div className="palace-chambers">
    <div className="chamber-tools">{languageControl}</div>
    <Prayer lang={lang} prayerRef={prayerRef} petals={petals}/>
    <Gallery lang={lang}/>
    <RoyalScroll lang={lang}/>
    <Countdown lang={lang}/>
    <Festivities lang={lang} events={wedding.ceremonies}/>
    <GuestChambers key={lang} lang={lang}/>{response}
  </div>
}
