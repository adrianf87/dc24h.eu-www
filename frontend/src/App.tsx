import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/ToastContext'
import { TelemetryProvider } from './hooks/TelemetryContext'
import { LanguageProvider } from './i18n/LanguageContext'
import { ThemeProvider } from './theme/ThemeContext'

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
)
const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage }))
)
const ProjectRepositoryPage = lazy(() =>
  import('./pages/ProjectRepositoryPage').then((m) => ({ default: m.ProjectRepositoryPage }))
)
const ForumPage = lazy(() =>
  import('./pages/ForumPage').then((m) => ({ default: m.ForumPage }))
)
const ForumThreadPage = lazy(() =>
  import('./pages/ForumThreadPage').then((m) => ({ default: m.ForumThreadPage }))
)
const DownloadPage = lazy(() =>
  import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage }))
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function PageLoader() {
  return (
    <div className="container page-loader" role="status" aria-label="Loading">
      <div className="loader-spinner" />
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LanguageProvider>
            <TelemetryProvider>
              <ToastProvider>
                <BrowserRouter>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/" element={<Layout />}>
                        <Route index element={<HomePage />} />
                        <Route path="project" element={<ProjectPage />} />
                        <Route path="project/:slug" element={<ProjectRepositoryPage />} />
                        <Route path="forum" element={<ForumPage />} />
                        <Route path="forum/:id" element={<ForumThreadPage />} />
                        <Route path="download" element={<DownloadPage />} />
                        <Route path="contact" element={<ContactPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </ToastProvider>
            </TelemetryProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
