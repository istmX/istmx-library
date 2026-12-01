import { UI_LIBRARY_URL } from '@/app/portfolio-components/site'

/**
 * Maps a legacy istmX path to its new home on ui.istmx.xyz.
 * Index routes keep their path; unknown paths fall back to the root.
 */
export function migratedUrl(pathname: string): string {
  if (pathname === '/library' || pathname.startsWith('/library/')) {
    return `${UI_LIBRARY_URL}${pathname}`
  }
  if (pathname === '/blocks' || pathname.startsWith('/blocks/')) {
    return `${UI_LIBRARY_URL}${pathname}`
  }
  return UI_LIBRARY_URL
}
