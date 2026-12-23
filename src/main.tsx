import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, useReducedMotion, MotionConfig, type Transition } from 'motion/react'
import '@fontsource/allura/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/lora/latin-400.css'
import '@fontsource/noto-serif-devanagari/devanagari-400.css'
import './style.css'
import { wedding, type Language } from './wedding'

import { Rsvp } from './Rsvp'
import { art, asset } from './assets'
import { googleFormLink, guestName, readInvitation, rsvpSettings } from './invitation'
import { Chambers } from './Chambers'
import { Farewell } from './Farewell'
import { Festivities } from './Festivities'
import { GuestChambers } from './Logistics'
import './pastel.css'

type Scene = 'closed' | 'opening' | 'courtyard'
type Screen = {page: 'invitation' | 'celebrations' | 'farewell'; anchor?: string; visitedCelebrations?: boolean}
const ease = [0.42, 0, 0.21, 1] as const

function Icon({ name }: { name: 'sound' | 'muted' | 'envelope' }) {
  const paths = {
    sound: <><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/></>,
    muted: <><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6"/></>,
    envelope: <><rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="m3 6 9 7 9-7"/></>
  }
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Palace({scene, reduced, onOpened}: {scene: Scene; reduced: boolean; onOpened: () => void}) {
  const opening = scene === 'opening'
  const dissolve: Transition = reduced
    ? {duration:.32,ease:'easeInOut'}
    : {duration:2.9,times:[0,.77,1],ease:['linear','easeInOut']}
  return <div className="palace" aria-hidden="true">
    <div className="camera">
      <div className="courtyard-surround"/>
      <img className="art-full courtyard-painting" src={art('palace-courtyard')} alt=""/>
      <div className="reveal-veil"/>
      {scene !== 'courtyard' && <div className="registration">
        <motion.div className="entrance-foreground" initial={false}
          animate={opening ? 'open' : 'closed'}
          variants={{closed:{opacity:1},open:{opacity:reduced ? 0 : [1,1,0],transition:dissolve}}}
          onAnimationComplete={variant=>{if(variant==='open' && opening)onOpened()}}>
          {(['left','right'] as const).map(side =>
            <motion.div key={side} className={'door '+side} initial={false}
              animate={{rotateY:opening && !reduced ? (side === 'left' ? 84 : -84) : 0}}
              transition={{duration:reduced?0:2.3,delay:reduced?0:.12,ease}}>
              <img src={art('door-'+side)} alt=""/>
              <motion.div initial={false} className="door-shade" style={{maskImage:'url('+art('door-'+side)+')'}}
                animate={{opacity:opening&&!reduced?.52:0}} transition={{duration:reduced?0:1.9}}/>
            </motion.div>)}
          <img className="art-full fixed-frame" src={art('palace-frame')} alt=""/>
          <i className="lantern l"/><i className="lantern r"/>
        </motion.div>
      </div>}
    </div>
  </div>
}

function Petals() {
  return <div className="petals pointer-events-none" aria-hidden="true">{Array.from({length:9},(_,i)=>
    <i key={i} style={{left:(5+i*11.1)+'%',animationDuration:(12+i%4*2.8)+'s',animationDelay:(-i*3.65)+'s'}}/>)}</div>
}
const guest = readInvitation(new URLSearchParams(window.location.search))

function Invitation() {
  const [lang, setLang] = useState<Language>(() => guest.language ??
    (navigator.language.startsWith('hi') ? 'hi' : 'en'))
  const [scene,setScene]=useState<Scene>('closed')
  const [ready,setReady]=useState<'loading'|'ready'|'error'>('loading')
  const [musicState,setMusicState]=useState<'off'|'on'|'error'>('off')
  const [musicInfo,setMusicInfo]=useState(false)
  const musicOptOut=useRef(false)
  const [iteration,setIteration]=useState(0)
  const [screen,setScreen]=useState<Screen>()
  const audio=useRef<HTMLAudioElement>(null)
  const openButton=useRef<HTMLButtonElement>(null)
  const reduced=!!useReducedMotion()
  const copy=wedding[lang]
  const recipient = guestName(guest,lang)
  const greeting = lang === 'en' ? 'Dear ' + (recipient || 'Friends & Family') : 'प्रिय ' + (recipient || 'मित्रों एवं परिवारजनों')
  const rsvpUrl = googleFormLink(rsvpSettings,guest,lang)
  const court=scene==='courtyard'
  useEffect(()=>{
    let alive=true
    Promise.all(['palace-frame','door-left','door-right','palace-courtyard'].map(name=>{
      const img=new Image();img.src=art(name);return img.decode()
    })).then(()=>{if(alive)setReady('ready')},()=>{if(alive)setReady('error')})
    return ()=>{alive=false}
  },[])
  useEffect(()=>{document.documentElement.lang=lang;document.title=wedding[lang].short.join(' '+wedding[lang].join+' ')+' · '+wedding[lang].title;},[lang])
  useEffect(() => {
    if (iteration === 0 || scene !== 'closed') return
    const hold = window.setTimeout(() => setScene('opening'), reduced ? 220 : 800)
    return () => window.clearTimeout(hold)
  }, [iteration, scene, reduced])
  useEffect(()=>{
    if(!court)return
    const hold=window.setTimeout(()=>{
      const anchor=window.location.hash.slice(1)
      const farewell=anchor==='farewell'||anchor==='courtyard-painting'
      const celebration=/^(festivities|celebrations|rsvp|wedding-venue|guest-assistance|ceremony-[a-z-]+)$/.test(anchor)
      setScreen(farewell ? {page:'farewell'} : celebration ? {page:'celebrations',anchor,visitedCelebrations:true} : {page:'invitation'})
    },reduced?0:620)
    return ()=>window.clearTimeout(hold)
  },[court,reduced])
  useEffect(()=>{
    if(!screen)return
    const frame=requestAnimationFrame(()=>{
      const page=document.getElementById(screen.page)
      const target=(screen.anchor && document.getElementById(screen.anchor)) || page
      if(screen.anchor==='rsvp'||screen.anchor==='wedding-venue'||screen.anchor==='guest-assistance')target?.querySelector('details')?.setAttribute('open','')
      if(target===page)window.scrollTo({top:0,behavior:'instant'})
      else target?.scrollIntoView({block:'start',behavior:'instant'})
      target?.focus({preventScroll:true})
    })
    return ()=>cancelAnimationFrame(frame)
  },[screen])
  useEffect(()=>{
    if(!musicInfo)return
    const dismiss=window.setTimeout(()=>setMusicInfo(false),4200)
    return ()=>clearTimeout(dismiss)
  },[musicInfo])
  function replay() {
    window.scrollTo({top:0,behavior:'instant'})
    const url=new URL(window.location.href)
    url.hash=''
    history.replaceState(history.state,'',url)
    setScreen(undefined)
    setScene('closed');setIteration(n=>n+1)
    requestAnimationFrame(()=>openButton.current?.focus({preventScroll:true}))
  }
  async function startMusic() {
    const player=audio.current
    if(!player || musicOptOut.current)return
    player.muted=false
    try {
      await player.play()
      if(!musicOptOut.current){setMusicState('on');setMusicInfo(false)}
    } catch {
      if(!musicOptOut.current){setMusicState('error');setMusicInfo(true)}
    }
  }
  function music() {
    const player=audio.current
    if(!player)return
    if(!player.paused&&!player.muted){
      musicOptOut.current=true
      player.muted=true
      setMusicState('off')
    }else{
      musicOptOut.current=false
      void startMusic()
    }
  }
  function openInvitation() {
    if(ready==='error'){window.location.reload();return}
    setScene('opening')
    if(wedding.music)void startMusic()
  }
  function soundControl() {
    if(!wedding.music)return null
    return <button className="sound grid place-items-center" type="button" onClick={music}
      aria-label={musicState==='on'?copy.on:copy.off} aria-pressed={musicState==='on'}>
      <Icon name={musicState==='on'?'sound':'muted'}/>
    </button>
  }
  function selectLanguage(language: Language) {
    setLang(language)
    const url = new URL(window.location.href)
    url.searchParams.set('lang',language)
    history.replaceState(history.state,'',url)
  }
  function navigate(page: Screen['page'], anchor?: 'rsvp') {
    const url=new URL(window.location.href)
    url.hash=anchor || page
    history.replaceState(history.state,'',url)
    setScreen(current=>({page,anchor,visitedCelebrations:page==='celebrations'||current?.visitedCelebrations}))
  }
  const languageControl = (
    <div className="language flex items-center" role="group" aria-label={lang==='en'?'Language':'भाषा'}>
      <button lang={lang} aria-pressed={lang==='en'} onClick={()=>selectLanguage('en')}>{copy.languageNames.en}</button>
      <button lang={lang} aria-pressed={lang==='hi'} onClick={()=>selectLanguage('hi')}>{copy.languageNames.hi}</button>
    </div>
  )
  const pageTools=(active: Screen['page'])=><nav className="chamber-tools" aria-label={copy.pageNavigation}>
    <div className="page-tabs">
      <button type="button" aria-current={active==='invitation'?'page':undefined} onClick={()=>navigate('invitation')}>{copy.invitationPage}</button>
      <button type="button" aria-current={active==='celebrations'?'page':undefined} onClick={()=>navigate('celebrations')}>{copy.celebrationsPage}</button>
      <button type="button" aria-current={active==='farewell'?'page':undefined} onClick={()=>navigate('farewell')}>{copy.farewellPage}</button>
    </div>
    <div className="page-utilities controls">{languageControl}{soundControl()}
      {musicInfo && musicState==='error' && <p role="status" className="music-note">{copy.failed}</p>}
    </div>
  </nav>
  return <main className={'invitation '+scene+' addressed'} data-scene={scene} data-page={screen?.page || 'entrance'}>
    {!screen && <section className="folio relative isolate" aria-label={copy.title}>
      <Palace key={iteration} scene={scene} reduced={reduced} onOpened={()=>setScene('courtyard')}/>
      <div className="vellum" aria-hidden="true"/>
      <div className="page-frame" aria-hidden="true">{['tl','tr','bl','br'].map(c=><i key={c} className={c}/>)}</div>
      <header className="topline flex items-center justify-between">
        <div className="wordmark flex items-center"><img src={art('lotus')} alt=""/><span>{copy.title}</span></div>
        <div className="controls flex items-center">
          {languageControl}
          {soundControl()}
          {musicInfo && musicState==='error' && <p role="status" className="music-note">{copy.failed}</p>}
        </div>
      </header>
      {!court && <div className="paper">
        <div className="inscription">
          <img className="monogram" src={art('monogram')} alt=""/>
          <p className="blessing" lang={lang}><i/>{copy.salutation}<i/></p>
          <div className="personal-greeting">{greeting}</div>
          <h1 className="names"><span>{copy.short[0]}</span><em>{copy.join}</em><span>{copy.short[1]}</span></h1>
          <div className="ornament" aria-hidden="true"><i/><b/><i/></div>
          <button ref={openButton} className="open-button inline-flex items-center" disabled={ready==='loading'||scene==='opening'} onClick={openInvitation}><Icon name="envelope"/><span>{ready==='loading'?copy.loading:ready==='error'?copy.retry:copy.open}</span></button>
        </div>
      </div>}
      <div className="folio-foot flex items-center justify-end">
        {!court && <div className="scene-marks" aria-hidden="true"><i/><i/><i/></div>}
      </div>
      <span className="sr-only" role="status">{scene==='opening'?copy.opening:''}</span>
    </section>}
    {screen && <section id="invitation" className="palace-chambers pastel-page" hidden={screen.page!=='invitation'}
      tabIndex={-1} aria-label={copy.invitationPage}>
      {pageTools('invitation')}
      <Chambers lang={lang} onCelebrations={()=>navigate('celebrations')}/>
    </section>}
    {screen?.visitedCelebrations && <section id="celebrations" className="palace-chambers pastel-page celebrations-page" hidden={screen.page!=='celebrations'}
      tabIndex={-1} aria-label={copy.celebrationsPage}>
      {pageTools('celebrations')}
      <Festivities lang={lang} events={wedding.ceremonies} initialId={screen.anchor?.startsWith('ceremony-')?screen.anchor.slice(9):undefined}
        onRsvp={rsvpUrl ? ()=>navigate('celebrations','rsvp') : undefined}/>
      <GuestChambers lang={lang}/>
      <Rsvp guest={guest} lang={lang} form={rsvpUrl}/>
      <div className="page-end"><button type="button" className="page-action farewell-next" onClick={()=>navigate('farewell')}>{copy.farewellNext} <span aria-hidden="true">→</span></button></div>
    </section>}
    {screen?.page==='farewell' && <section id="farewell" className="palace-chambers pastel-page farewell-page"
      tabIndex={-1} aria-label={copy.farewellPage}>
      {pageTools('farewell')}
      <Farewell lang={lang} replay={replay} music={<>{soundControl()}{musicInfo&&musicState==='error'&&<span role="status">{copy.failed}</span>}</>}/>
    </section>}
    {screen && <Petals/>}
    {wedding.music&&<audio ref={audio} src={asset(wedding.music)} loop preload="none" onError={()=>{setMusicState('error');setMusicInfo(true)}}/>}
  </main>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><MotionConfig reducedMotion="user"><Invitation/></MotionConfig></React.StrictMode>)
