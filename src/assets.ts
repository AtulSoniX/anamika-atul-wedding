export const siteBase = import.meta.env?.BASE_URL || '/'

export function asset(path: string) {
  return siteBase + path.replace(/^\//,'')
}

export const art = (name: string) => asset('art/' + name + '.webp')
