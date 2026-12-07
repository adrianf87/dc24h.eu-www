import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/ToastContext'
import { LanguageProvider } from './i18n/LanguageContext'
import { ThemeProvider } from './theme/ThemeContext'

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
)
const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage }))
)
const HighStarterPage = lazy(() =>
  import('./pages/HighStarterPage').then((m) => ({ default: m.HighStarterPage }))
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
            <ToastProvider>
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<Layout />}>
                      <Route index element={<HomePage />} />
                      <Route path="project" element={<ProjectPage />} />
                      <Route
                        path="project/dc24h.eu-high-starter"
                        element={<HighStarterPage />}
                      />
                      <Route path="forum" element={<ForumPage />} />
                      <Route path="forum/:id" element={<ForumThreadPage />} />
                      <Route path="download" element={<DownloadPage />} />
                      <Route path="contact" element={<ContactPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default App
