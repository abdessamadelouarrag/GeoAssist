import { lazy, Suspense, useContext } from "react"
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"
import { AuthContext } from "./contexts/AuthContext.jsx"
import { Login } from "./pages/login.jsx"
import { Register } from "./pages/register.jsx"
import { ShowUsers } from "./pages/page.jsx"

const Workspace = lazy(() => import("./Workspace.jsx"))

function PrivateWorkspace() {
    const { user } = useContext(AuthContext)
    const location = useLocation()
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
    return <Suspense fallback={<p className="waiting" role="status">Chargement de votre espace…</p>}>
        <Workspace />
    </Suspense>
}

export default function App() {
    return <BrowserRouter>
        <Routes>
            <Route path="/allUsers/:id?" element={<ShowUsers />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/*" element={<PrivateWorkspace />} />
        </Routes>
    </BrowserRouter>
}
