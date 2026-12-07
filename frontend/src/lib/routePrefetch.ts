const prefetched = new Set<string>()

const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  '/': () => import('../pages/HomePage'),
  '/project': () => import('../pages/ProjectPage'),
  '/project/dc24h.eu-high-starter': () => import('../pages/ProjectRepositoryPage'),
  '/project/dc24h.eu-www': () => import('../pages/ProjectRepositoryPage'),
  '/forum': () => import('../pages/ForumPage'),
  '/download': () => import('../pages/DownloadPage'),
  '/contact': () => import('../pages/ContactPage'),
}

/** Preloads a lazy route chunk on hover/focus so navigation feels instant. */
export function prefetchRoute(path: string) {
  if (prefetched.has(path)) return
  const loader = ROUTE_LOADERS[path]
  if (!loader) return
  prefetched.add(path)
  void loader().catch(() => {
    prefetched.delete(path)
  })
}
