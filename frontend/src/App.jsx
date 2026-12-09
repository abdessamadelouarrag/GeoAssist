import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './pages/login.jsx';
import { Dashboard } from './pages/dashboard.jsx';
import { Sites } from "./pages/sites.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path='/dashboard' element={<Dashboard/>}/>
        <Route path="/sites" element={<Sites />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
