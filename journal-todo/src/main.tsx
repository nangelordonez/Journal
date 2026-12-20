import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/google-sans-flex'
import './styles/tokens.css'
import './styles/base.css'
import './styles/shell.css'
import './styles/journal.css'
import './styles/todo.css'
import App from './App.tsx'
import ErrorBoundary from './components/ErrorBoundary.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {/* Matches Vite's `base`, so routes work under /Journal/ on GitHub Pages. */}
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
