import {art} from './assets'
import type {Language} from './wedding'
import {guestName,type InvitationDetails} from './invitation'
import './rsvp.css'
import {useState} from 'react'

const text = {
  en: {
    heading: 'Kindly Grace the Occasion',
    message: 'Your presence, love and blessings will make our celebration even more special.',
    action: 'Open RSVP Form',
    formTitle: 'Wedding RSVP form',
    fallback: 'If the form does not load below, open it directly.',
    unavailable: 'The RSVP form will be available soon.',
  },
  hi: {
    heading: 'आपकी उपस्थिति सादर प्रार्थनीय है',
    message: 'आपकी उपस्थिति, स्नेह एवं आशीर्वाद हमारे इस मंगल अवसर को और भी विशेष बनाएंगे।',
    action: 'आरएसवीपी फ़ॉर्म खोलें',
    formTitle: 'विवाह में उपस्थिति की पुष्टि का फ़ॉर्म',
    fallback: 'यदि नीचे फ़ॉर्म न खुले, तो उसे सीधे खोलें।',
    unavailable: 'उपस्थिति की पुष्टि के लिए फ़ॉर्म शीघ्र उपलब्ध होगा।',
  },
}

export function Rsvp({guest,lang,form}:{guest:InvitationDetails;lang:Language;form:string}) {
  const copy = text[lang]
  const name = guestName(guest,lang)
  const [opened,setOpened]=useState(false)
  const embed = form ? new URL(form) : null
  embed?.searchParams.set('embedded','true')
  return <section className="reply-hall" id="rsvp" tabIndex={-1} aria-labelledby="reply-title">
    <div className="reply-parchment">
      <img className="reply-lotus" src={art('lotus')} loading="lazy" alt=""/>
      {embed
        ? <details onToggle={event=>{if(event.currentTarget.open)setOpened(true)}}>
            <summary><h2 id="reply-title">{copy.heading}</h2><span aria-hidden="true">+</span></summary>
            {name && <p className="reply-recipient">{name}</p>}
            <p>{copy.message}</p>
            <div className="reply-form-fallback">
              <p>{copy.fallback}</p>
              <a className="reply-action" href={form} referrerPolicy="no-referrer">{copy.action}</a>
            </div>
            {opened && <iframe className="reply-frame" src={embed.href} title={copy.formTitle}
              loading="lazy" referrerPolicy="no-referrer" />}
          </details>
        : <><h2 id="reply-title">{copy.heading}</h2><p>{copy.unavailable}</p></>}
    </div>
  </section>
}
