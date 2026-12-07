import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { LanguageProvider } from './i18n/LanguageContext'
import { ThemeProvider } from './theme/ThemeContext'
import { ContactPage } from './pages/ContactPage'
import { DownloadPage } from './pages/DownloadPage'
import { ForumPage } from './pages/ForumPage'
import { HomePage } from './pages/HomePage'
import { ProjectPage } from './pages/ProjectPage'

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="project" element={<ProjectPage />} />
              <Route path="forum" element={<ForumPage />} />
              <Route path="download" element={<DownloadPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  )
}

export default App
