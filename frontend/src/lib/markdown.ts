import DOMPurify from 'dompurify'
import { marked } from 'marked'

marked.setOptions({ gfm: true, breaks: false })

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
}

/**
 * Renders GitHub-flavoured Markdown to sanitized HTML.
 * Relative links and images are rewritten to the GitHub repository,
 * external links open in a new tab, and headings receive anchor ids.
 */
export function renderRepoMarkdown(markdown: string, repoUrl: string, filePath: string): string {
  const rawHtml = marked.parse(markdown, { async: false }) as string
  const safeHtml = DOMPurify.sanitize(rawHtml, { USE_PROFILES: { html: true } })

  const template = document.createElement('template')
  template.innerHTML = safeHtml

  const baseDir = filePath.includes('/') ? filePath.slice(0, filePath.lastIndexOf('/') + 1) : ''
  const resolveRelative = (target: string, mode: 'blob' | 'raw') => {
    const resolved = new URL(target, `https://repo.local/${baseDir}`)
    const cleanPath = resolved.pathname.replace(/^\/+/, '')
    return `${repoUrl}/${mode}/main/${cleanPath}${resolved.search}${resolved.hash}`
  }
  const isAbsolute = (value: string) => /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)

  template.content.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') || ''
    if (href.startsWith('#')) return
    if (!isAbsolute(href)) {
      anchor.setAttribute('href', resolveRelative(href, 'blob'))
    }
    anchor.setAttribute('target', '_blank')
    anchor.setAttribute('rel', 'noopener noreferrer')
  })

  template.content.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src') || ''
    if (!isAbsolute(src)) {
      img.setAttribute('src', resolveRelative(src, 'raw'))
    }
    img.setAttribute('loading', 'lazy')
    img.setAttribute('decoding', 'async')
  })

  template.content.querySelectorAll('h1, h2, h3, h4').forEach((heading) => {
    if (!heading.id && heading.textContent) {
      heading.id = slugifyHeading(heading.textContent)
    }
  })

  template.content.querySelectorAll('table').forEach((table) => {
    const wrapper = document.createElement('div')
    wrapper.className = 'markdown-table-wrap'
    table.replaceWith(wrapper)
    wrapper.appendChild(table)
  })

  return template.innerHTML
}
