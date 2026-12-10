import { useContext, useState } from "react"
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { useApiGet } from "../services/useApiGet.js"

export function ClientLayout() {
    const { user, logout } = useContext(AuthContext)
    const profile = useApiGet("/me")
    const location = useLocation()
    const [leaving, setLeaving] = useState(false)
    const [error, setError] = useState("")
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />

    async function disconnect() {
        setLeaving(true)
        try {
            await logout()
        } catch {
            setError("Déconnexion impossible. Réessayez.")
            setLeaving(false)
        }
    }

    const client = profile.data?.user.role === "client"
    const links = [["/dashboard", "Accueil"], ["/sites", "Mes sites"], ["/signalements", "Mes signalements"], ["/statistiques", "Statistiques"]]
    return <div className="min-h-svh">
        <header className="border-b border-[#dfe5e1] bg-white">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-10">
                <Link to="/dashboard" className="text-[23px] font-bold text-primary">Geo<span className="font-normal">Assist</span></Link>
                <button className="text-sm font-medium text-primary hover:underline" onClick={disconnect} disabled={leaving}>Déconnexion</button>
                {client && <nav aria-label="Espace client" className="flex w-full flex-wrap gap-x-5 gap-y-2 text-sm">
                    {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? "font-semibold text-primary underline underline-offset-4" : "text-muted hover:text-primary"}>{label}</NavLink>)}
                </nav>}
            </div>
        </header>
        {error && <p className="client-main" role="alert">{error}</p>}
        {profile.loading ? <p className="client-main" role="status">Chargement du profil…</p>
            : profile.error ? <p className="client-main" role="alert">{profile.error} <button onClick={profile.reload}>Réessayer</button></p>
            : client ? <Outlet />
            : <main className="client-main"><h1 className="client-title">Espace technicien</h1><p>Bonjour, {profile.data.user.name}.</p></main>}
    </div>
}
