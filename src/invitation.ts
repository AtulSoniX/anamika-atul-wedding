import type {Language} from './wedding.ts'

export interface InvitationDetails {
  name: string
  nameHi: string
  language?: Language
  guestId: string
}

export function readInvitation(params: URLSearchParams): InvitationDetails {
  const name = (key: string) => {
    const value = (params.get(key) ?? '').replace(/\s+/g,' ').trim()
    return Array.from(value).slice(0,120).join('')
  }
  const language = params.get('lang')
  const guestId = params.get('guestId') ?? ''
  return {
    name: name('name'),
    nameHi: name('nameHi'),
    language: language === 'en' || language === 'hi' ? language : undefined,
    guestId: /^[A-Za-z0-9_-]{1,64}$/.test(guestId) ? guestId : '',
  }
}

export function guestName(guest: InvitationDetails, lang: Language) {
  return lang === 'hi' ? guest.nameHi || guest.name : guest.name || guest.nameHi
}

export interface RsvpSettings {
  url?: string
  nameEntry?: string
  guestIdEntry?: string
}

export function googleFormLink(settings: RsvpSettings, guest: InvitationDetails, lang: Language): string {
  let url: URL
  try { url = new URL(settings.url || '') } catch { return '' }
  if (url.origin !== 'https://docs.google.com' || url.username || url.password ||
      !/^\/forms\/d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform\/?$/.test(url.pathname) ||
      !/^entry\.\d+$/.test(settings.nameEntry || '')) return ''
  // Accept a copied prefill link without carrying its example answers forward.
  url.search = ''
  url.hash = ''
  url.searchParams.set('usp','pp_url')
  const name = guestName(guest,lang)
  if (name && settings.nameEntry) url.searchParams.set(settings.nameEntry,name)
  if (guest.guestId && settings.guestIdEntry && /^entry\.\d+$/.test(settings.guestIdEntry) &&
      settings.guestIdEntry !== settings.nameEntry) url.searchParams.set(settings.guestIdEntry,guest.guestId)
  return url.href
}

export const rsvpSettings: RsvpSettings = {
  url: import.meta.env?.VITE_RSVP_FORM_URL,
  nameEntry: import.meta.env?.VITE_RSVP_NAME_ENTRY,
  guestIdEntry: import.meta.env?.VITE_RSVP_GUEST_ID_ENTRY,
}
