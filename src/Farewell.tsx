import {art} from './assets'
import {useRef,type CSSProperties,type ReactNode} from 'react'
import {useInView} from 'motion/react'
import {wedding,weddingDate,type Language} from './wedding'
import './farewell.css'

const words = {
  en: {
    title:'Your presence is our greatest gift.',
    love:'With love,', replay:'Replay Invitation',
  },
  hi: {
    title:'आपका स्नेह और आशीर्वाद ही हमारा सबसे अनमोल उपहार है।',
    love:'सप्रेम,', replay:'आमंत्रण फिर देखें',
  },
}

export function Farewell({lang,replay,music,petals}:{
  lang:Language;replay:()=>void;music:ReactNode;petals:ReactNode
}) {
  const garden=useRef<HTMLElement>(null)
  const active=useInView(garden,{amount:.12})
  const arrived=useInView(garden,{amount:.24,once:true})
  const copy=words[lang]
  const names=wedding[lang].short.join(' '+wedding[lang].join+' ')

  return <section ref={garden} id="courtyard-painting" className="farewell"
    aria-labelledby="farewell-title" data-active={active} data-arrived={arrived}>
    <div className="farewell-scene" aria-hidden="true">
      <div className="farewell-art">
        <img src={art('farewell-garden')} srcSet={art('farewell-garden-small')+' 540w, '+art('farewell-garden')+' 900w'}
          sizes="(min-width: 901px) and (orientation: landscape) 100vw, (max-width: 679px) max(100vw, 56svh), 650px" alt="" loading="lazy" decoding="async" />
        <span className="farewell-water"/>
        <span className="farewell-diya left"/><span className="farewell-diya right"/>
      </div>
      <div className="farewell-motes">{Array.from({length:7},(_,i)=>
        <i key={i} style={{'--x':(9+i*13.7)+'%','--y':(32+i*19%54)+'%','--delay':(-i*1.73)+'s'} as CSSProperties}/>)}</div>
      {petals}
    </div>
    <div className="farewell-inscription">
      <img className="farewell-monogram" src={art('monogram')} width="118" height="98" alt="" loading="lazy"/>
      <div className="ornament" aria-hidden="true"><i/><b/><i/></div>
      <h2 id="farewell-title">{copy.title}</h2>
      <p className="farewell-love">{copy.love}</p>
      <p className="farewell-names">{names}</p>
      <time dateTime={wedding.date}>{weddingDate(lang)}</time>
    </div>
    <footer className="farewell-actions">
      <button className="garden-replay" onClick={replay}>{copy.replay}</button>
      {music}
    </footer>
  </section>
}
