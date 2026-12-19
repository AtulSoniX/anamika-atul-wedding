import {confirmedSlots,padma,skysun} from './confirmed-itinerary.ts'
import type {Ceremony, CeremonyEffect} from './wedding.ts'
import type {Venue, Contact, Procession, GuestGuide} from './logisticsTypes.ts'

// The public ceremony itinerary and approved venue details.
function chamber(id: string, en: string, hi: string, accent: string, effect: CeremonyEffect): Ceremony {
  return {id, title: {en, hi}, accent, effect,
    art: '/art/ceremonies/' + id + '.webp', thumbnail: '/art/ceremonies/' + id + '-mini.webp'}
}

const decorations: Ceremony[] = [
    {...chamber('engagement', 'Engagement', 'सगाई', '#ebc38b', 'rings'), description: {"en": "Two families gather to celebrate a promise of forever.", "hi": "जीवनभर के एक वचन का उत्सव मनाने दो परिवार साथ आते हैं।"}},
    {...chamber('tilak', 'Tilak', 'तिलक समारोह', '#f0aa7b', 'lamp'), description: {"en": "A tilak and the blessings of our elders welcome the groom.", "hi": "तिलक और बड़ों के आशीर्वाद के साथ वर का स्वागत है।"}},
    {...chamber('mehendi', 'Mehendi', 'मेहंदी', '#c1d88e', 'henna'), description: {"en": "Henna blooms in intricate patterns as the celebrations unfold.", "hi": "मेहंदी की लहराती बेलों के संग उत्सव के रंग खिलते हैं।"}},
    {...chamber('sangeet', 'Sangeet', 'संगीत संध्या', '#d3b6f0', 'lights'), description: {"en": "An evening of song and dance with those we love.", "hi": "अपनों के संग गीत और नृत्य की एक मधुर संध्या।"}},
    {...chamber('haldi', 'Haldi', 'हल्दी', '#ffd07b', 'marigold'), description: {"en": "Turmeric, laughter and blessings colour the day in gold.", "hi": "हल्दी, हँसी और आशीष से सजा एक सुनहरा दिन।"}},
    {...chamber('baraat', 'The Royal Baraat', 'भव्य बारात आगमन', '#efb18c', 'procession'), description: {en: 'A royal procession of joy, music and celebration.', hi: 'हर्षोल्लास और मंगल धुनों के संग वर का भव्य आगमन।'}},
    {...chamber('wedding', 'Wedding', 'शुभ विवाह', '#efa49d', 'fire'), description: {"en": "Before the sacred fire, we begin our life together.", "hi": "अग्नि को साक्षी मानकर हम अपने साझा जीवन का आरंभ करते हैं।"}},
    {...chamber('reception', 'Reception', 'स्वागत समारोह', '#eccfa2', 'chandelier'), description: {"en": "Join our families in welcoming the newlyweds.", "hi": "नवविवाहित जोड़े के स्वागत में हमारे परिवारों के साथ शामिल हों।"}},
    {...chamber('jaimala','Jaimala','जयमाला','#ebbe9d','rings'),description:{en:'The couple exchange garlands.',hi:'वर और वधू एक-दूसरे को वरमाला पहनाते हैं।'}},
    {...chamber('vidaai','Vidaai','विदाई','#edc99c','lamp'),description:{en:'The families give the couple their blessings as they depart.',hi:'विदाई के समय दोनों परिवार नवदंपती को आशीर्वाद देते हैं।'}},
]
export const catalog = {
  ceremonies: confirmedSlots.map(slot=>({...decorations.find(e=>e.id===slot.id)!,...slot})) as Ceremony[],
  venues: {skysun,padma} as Record<string, Venue>,
  contacts: {} as Record<string, Contact>,
  weddingVenueId: '',
  baraat: {} as Procession,
  guestGuide: {} as GuestGuide,
  localTime: null as string | null,
}
