import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './pages/login.jsx';
import { Dashboard } from './pages/dashboard.jsx';
import { Sites } from "./pages/sites.jsx"
import { ClientLayout } from "./components/ClientLayout.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ClientLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/sites" element={<Sites />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
