import { useEffect } from 'react'

const SITE_NAME = 'DC24H.EU Direct Connect'
const DEFAULT_DESCRIPTION =
  'DC24H.EU Direct Connect — 24/7 European Direct Connect (ADC / ADCS / NMDC) hub network, real-time telemetry, community forum, open-source projects, and verified clients.'

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

/** Updates document title, description and Open Graph tags for the current route. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    const fullTitle = title ? `${title} • ${SITE_NAME}` : SITE_NAME
    const desc = description || DEFAULT_DESCRIPTION
    document.title = fullTitle
    setMeta('meta[name="description"]', 'name', 'description', desc)
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc)
    setMeta('meta[property="og:url"]', 'property', 'og:url', window.location.href)
  }, [title, description])
}
