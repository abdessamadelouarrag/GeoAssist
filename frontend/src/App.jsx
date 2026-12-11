import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './pages/login.jsx';
import { Dashboard } from './pages/dashboard.jsx';
import { Sites } from "./pages/sites.jsx"
import { ClientLayout } from "./components/ClientLayout.jsx"
import { Reports } from "./pages/reports.jsx"
import { ReportDetail } from "./pages/reportDetail.jsx"
import { Statistics } from "./pages/statistics.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ClientLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/signalements" element={<Reports />} />
          <Route path="/signalements/:id" element={<ReportDetail />} />
          <Route path="/missions" element={<Reports missions />} />
          <Route path="/missions/:id" element={<ReportDetail missions />} />
          <Route path="/statistiques" element={<Statistics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
