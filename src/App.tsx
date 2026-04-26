import { Routes, Route } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import TopicPage from './pages/TopicPage'
import ProgressPage from './pages/ProgressPage'
import FormulaSheetPage from './pages/FormulaSheetPage'

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/topic/:topicId" element={<TopicPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/formulas" element={<FormulaSheetPage />} />
        </Routes>
      </Layout>
    </AppProvider>
  )
}
