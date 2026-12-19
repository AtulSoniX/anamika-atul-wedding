import type { Family, Venue, Translation } from './logisticsTypes'
import { catalog } from './catalog.ts'
import { logisticsCopy } from './logisticsCopy.ts'

export type Language = 'en' | 'hi'

type Localized = Record<Language, string>
export type CeremonyEffect = 'rings' | 'lamp' | 'henna' | 'lights' | 'marigold' | 'procession' | 'fire' | 'chandelier'
export type Ceremony = {
  enabled?: boolean
  visible?: boolean
  invitationGroup?: string
  venueId?: string
  venueOverride?: Venue
  description?: Translation
  endTime?: string
  endDate?: string
  instructions?: Translation
  contactIds?: string[]
  id: string
  title: Localized
  art: string
  thumbnail?: string
  accent: string
  effect?: CeremonyEffect
  date?: string
  time?: string
  venue?: Localized
  address?: Localized
  mapsDestination?: string
  dressCode?: Localized
  message?: Localized
}

const weddingDay = '2027-01-31'
export const wedding = {
  date: weddingDay,
  ...catalog,
  timeZone: 'Asia/Kolkata',
  utcOffset: '+05:30',
  music: null as string | null,
  families: {
    bride: { father: {en: 'Rajeev Tiwari', hi: 'राजीव तिवारी'}, mother: {en: 'Sunita Tiwari', hi: 'सुनीता तिवारी'} },
    groom: { father: {en: 'Rakesh Kumar Soni', hi: 'राकेश कुमार सोनी'}, mother: {en: 'Sarita Soni', hi: 'सरिता सोनी'} },
  } as Record<'bride' | 'groom', Family>,
  features: { venue: true, guestAssistance: true, mapPreviews: true },
  prayer: {
    image: {src:'/art/ganesha-shrine.webp', width:680, height:768,
      alt:{en:'Lord Ganesha seated on a golden lotus in a lamp-lit shrine', hi:'दीपों से प्रकाशित मंदिर में स्वर्ण कमल पर विराजमान श्री गणेश'}},
    invocation:'॥ श्री गणेशाय नमः ॥',
    verse:['वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।', 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'],
  },
  en: {
    logistics: logisticsCopy.en, motto: 'Two hearts. Two families. One beautiful beginning.',
    festivities: 'The wedding festivities', nextCeremony: 'Next ceremony', allCeremonies: 'All festivities',
    directions: 'Get Directions', calendar: 'Add to calendar', saveDate: 'Save the date', attire: 'Dress code',
    salutation: 'You Are Cordially Invited',
    short: ['Anamika', 'Atul'], bride: 'Dr. Anamika Tiwari', groom: 'Dr. Atul Kumar Soni',
    join: '&', title: 'The Wedding Invitation', open: 'Open Invitation', family: 'Together with our families',
    invite: 'We cordially invite you to celebrate the wedding of', explore: 'Scroll to explore',
    courtyard: 'The palace courtyard', opening: 'The doors are opening',
    music: 'Music', on: 'Music on', off: 'Music off', silent: 'Music will be available when a soundtrack is added.',
    failed: 'The soundtrack could not be played.', loading: 'Preparing invitation', retry: 'Reload invitation',
    vandana: 'A Prayer to Lord Ganesha',
    meaningLabel: 'Meaning',
    prayerMeaning: 'O Lord Ganesha, with your curved trunk and mighty form, radiant as ten million suns, please keep all my undertakings free of obstacles, always.',
    languageNames: { en: 'English', hi: 'Hindi' }, galleryJoin: '&',
    blessing: 'With the blessings of Lord Ganesha, we begin our beautiful journey of togetherness.',
    parentage: { bride: 'Beloved daughter of {parents}', groom: 'Beloved son of {parents}' },
    gallery: 'The Wedding', letter: 'A wedding invitation',
    invitation: 'With the blessings of the Almighty and our beloved elders, we request the honour of your gracious presence as our families come together to celebrate the sacred union of {bride} and {groom}.',
    closing: 'Your presence, love and blessings will make this joyous occasion even more memorable.',
    brideParents: 'Parents of the bride', groomParents: 'Parents of the groom',
    countdown: 'Our forever begins', scratchDate: 'Scratch the gold to uncover our wedding date.', revealDate: 'Reveal date', units: ['Days', 'Hours', 'Minutes', 'Seconds'],
    midnight: 'Countdown to midnight, India Standard Time', timed: 'India Standard Time',
    arrived: 'Our wedding day has arrived',
  },
  hi: {
    logistics: logisticsCopy.hi, motto: 'दो दिल, दो परिवार, एक सुंदर शुरुआत।',
    festivities: 'विवाह के उत्सव', nextCeremony: 'अगला समारोह', allCeremonies: 'सभी उत्सव',
    directions: 'मार्ग देखें', calendar: 'कैलेंडर में जोड़ें', saveDate: 'तिथि सहेजें', attire: 'परिधान',
    salutation: 'सप्रेम आमंत्रण',
    short: ['अनामिका', 'अतुल'], bride: 'डॉ. अनामिका तिवारी', groom: 'डॉ. अतुल कुमार सोनी',
    join: 'एवं', title: 'शुभ विवाह निमंत्रण', open: 'निमंत्रण खोलें', family: 'सपरिवार सादर आमंत्रण',
    invite: '', explore: 'आगे देखने के लिए स्क्रॉल करें',
    courtyard: 'महल का प्रांगण', opening: 'द्वार खुल रहे हैं',
    music: 'संगीत', on: 'संगीत चालू', off: 'संगीत बंद', silent: 'धुन जुड़ने पर यहाँ संगीत उपलब्ध होगा।',
    failed: 'संगीत चलाया नहीं जा सका।', loading: 'निमंत्रण तैयार हो रहा है', retry: 'निमंत्रण पुनः लोड करें',
    vandana: 'गणेश वंदना',
    meaningLabel: 'अर्थ',
    prayerMeaning: 'हे वक्र सूँड़ और विशाल देह वाले गणेश, आप करोड़ों सूर्यों के समान तेजस्वी हैं। कृपा करें कि मेरे सभी कार्य सदा निर्विघ्न पूरे हों।',
    languageNames: { en: 'अंग्रेज़ी', hi: 'हिंदी' }, galleryJoin: 'संग',
    blessing: 'श्री गणेश के आशीर्वाद से हम अपने जीवन की इस सुंदर साझा यात्रा का शुभारंभ करते हैं।',
    parentage: { bride: '{parents} की सुपुत्री', groom: '{parents} के सुपुत्र' },
    gallery: 'शुभ विवाह', letter: 'सप्रेम आमंत्रण',
    invitation: 'ईश्वर की असीम कृपा एवं पूज्यजनों के आशीर्वाद से {bride} एवं {groom} के शुभ विवाह के मंगल अवसर पर आप सपरिवार सादर आमंत्रित हैं।',
    closing: 'आपकी गरिमामयी उपस्थिति एवं स्नेहपूर्ण आशीर्वाद हमारे इस आनंदमय अवसर को और भी विशेष बनाएंगे।',
    brideParents: 'वधू के माता-पिता', groomParents: 'वर के माता-पिता',
    countdown: 'हमारे जीवनभर के साथ की शुरुआत', scratchDate: 'विवाह की तिथि जानने के लिए सुनहरी परत को खुरचें।', revealDate: 'तिथि देखें', units: ['दिन', 'घंटे', 'मिनट', 'सेकंड'],
    midnight: 'भारतीय मानक समय के अनुसार मध्यरात्रि तक', timed: 'भारतीय मानक समय',
    arrived: 'हमारे शुभ विवाह का दिन आ गया है',
  },
}

export function weddingInstant() {
  return Date.parse(wedding.date + 'T' + (wedding.localTime || '00:00') + ':00' + wedding.utcOffset)
}

export function weddingDate(lang: Language, weekday = false) {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'hi-IN-u-nu-latn', {
    timeZone: wedding.timeZone, weekday: weekday ? 'long' : undefined,
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(weddingInstant())
}
