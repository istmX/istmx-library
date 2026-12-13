import { UI_LIBRARY_URL } from '@/components/site'


export function migratedUrl(pathname: string): string {
  if (pathname === '/library' || pathname.startsWith('/library/')) {
    return `${UI_LIBRARY_URL}${pathname}`
  }
  if (pathname === '/blocks' || pathname.startsWith('/blocks/')) {
    return `${UI_LIBRARY_URL}${pathname}`
  }
  return UI_LIBRARY_URL
}
