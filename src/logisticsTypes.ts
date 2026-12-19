import type { Language } from './wedding'

export type Translation = Partial<Record<Language, string>>
export interface Venue {
  name?: Translation
  address?: Translation
  city?: Translation
  state?: Translation
  pin?: string
  country?: Translation
  mapsVerificationPending?: boolean
  mapsUrl?: string
  embedUrl?: string
  placeId?: string
  coordinates?: { lat: number; lng: number }
  landmark?: Translation
  parking?: Translation
  arrival?: Translation
  accommodation?: Translation
  instructions?: Translation
  contactIds?: string[]
}
export interface Contact {
  name?: Translation
  role: 'brideFamily' | 'groomFamily' | 'coordinator' | 'stayCoordinator' | 'baraatCoordinator' | 'travelCoordinator'
  approved: boolean
  phone?: string
  whatsapp?: string
}
export interface Family {
  father?: Translation
  mother?: Translation
  grandparents?: Translation[]
  members?: Translation[]
  hometown?: Translation
}
export interface Procession {
  assemblyVenueId?: string
  destinationVenueId?: string
  assemblyTime?: string
  departureTime?: string
  arrivalTime?: string
  waypoints?: Translation[]
  instructions?: Translation
  parking?: Translation
  contactIds?: string[]
}
export interface GuestGuide {
  stay?: {venueId?: string; checkIn?: Translation; checkOut?: Translation; booking?: Translation; contactIds?: string[]}
  travel?: {station?: Translation; airport?: Translation; transport?: Translation; pickup?: Translation; contactIds?: string[]}
  parking?: {venueId?: string; availability?: Translation; entry?: Translation}
  contactIds?: string[]
}
