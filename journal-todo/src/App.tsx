import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from './components/shell/AppShell.tsx'
import JournalProvider from './journal/JournalProvider.tsx'
import EntryDetailPage from './pages/journal/EntryDetailPage.tsx'
import EntryEditorPage from './pages/journal/EntryEditorPage.tsx'
import JournalListPage from './pages/journal/JournalListPage.tsx'
import TodoPage from './pages/todo/TodoPage.tsx'
import TodoProvider from './todo/TodoProvider.tsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  // Braces matter: newer browsers return a value from scrollTo, and React would treat it as a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <JournalProvider>
      <TodoProvider>
        <ScrollToTop />
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/journal" replace />} />
            <Route path="/journal" element={<JournalListPage />} />
            <Route path="/journal/new" element={<EntryEditorPage />} />
            <Route path="/journal/:id" element={<EntryDetailPage />} />
            <Route path="/journal/:id/edit" element={<EntryEditorPage />} />
            <Route path="/todo" element={<TodoPage />} />
            <Route path="*" element={<Navigate to="/journal" replace />} />
          </Routes>
        </AppShell>
      </TodoProvider>
    </JournalProvider>
  )
}
