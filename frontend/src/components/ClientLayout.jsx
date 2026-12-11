import { useContext, useState } from "react"
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { useApiGet } from "../services/useApiGet.js"
import { TechnicianPosition } from "./TechnicianPosition.jsx"
import { NearbyInterventions } from "./NearbyInterventions.jsx"
import api from "../services/api.js"

export function ClientLayout() {
    const { user, logout } = useContext(AuthContext)
    const profile = useApiGet("/me")
    const location = useLocation()
    const [leaving, setLeaving] = useState(false)
    const [error, setError] = useState("")

    const [savingAvailability, setSavingAvailability] = useState(false)
    const [positionVersion, setPositionVersion] = useState(0)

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

    async function changeAvailability() {
        const current = profile.data.user.isAvailable
        setSavingAvailability(true);
        setError("")

        try {
            await api.patch("/techniciens/me/availability",
                { isAvailable: !current },
                { headers: { Authorization: `Bearer ${user.token}` } }
            )
            profile.reload()
        } catch (error) {
            setError(error.response?.data?.message || "Impossible de modifier la dispo")
        } finally {
            setSavingAvailability(false)
        }
    }

    const client = profile.data?.user.role === "client"
    const missionPage = location.pathname === "/missions" || location.pathname.startsWith("/missions/")
    const links = client
        ? [["/dashboard", "Accueil"], ["/sites", "Mes sites"], ["/signalements", "Mes signalements"], ["/statistiques", "Statistiques"]]
        : [["/dashboard", "Accueil"], ["/missions", "Mes missions"]]
    return <div className="min-h-svh">
        <header className="border-b border-[#dfe5e1] bg-white">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-10">
                <Link to="/dashboard" className="text-[23px] font-bold text-primary">Geo<span className="font-normal">Assist</span></Link>
                <button className="text-sm font-medium text-primary hover:underline" onClick={disconnect} disabled={leaving}>Déconnexion</button>
                {profile.data && <nav aria-label={client ? "Espace client" : "Espace technicien"} className="flex w-full flex-wrap gap-x-5 gap-y-2 text-sm">
                    {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => isActive ? "font-semibold text-primary underline underline-offset-4" : "text-muted hover:text-primary"}>{label}</NavLink>)}
                </nav>}
            </div>
        </header>
        {error && <p className="client-main" role="alert">{error}</p>}
        {profile.loading ? <p className="client-main" role="status">Chargement du profil…</p>
            : profile.error ? <p className="client-main" role="alert">{profile.error} <button onClick={profile.reload}>Réessayer</button></p>
                : client && missionPage ? <Navigate to="/dashboard" replace />
                : client || missionPage ? <Outlet />
                : location.pathname !== "/dashboard" ? <Navigate to="/dashboard" replace />
                    : <main className="client-main">
                        <h1 className="client-title mb-2">Espace technicien</h1>
                        <p className="mb-6 text-muted">Bonjour, {profile.data.user.name}.</p>
                        <div className="client-panel mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-muted">Statut actuel</p>
                                <p className="mt-1 flex items-center gap-2 font-semibold">
                                    <span aria-hidden="true" className={profile.data.user.isAvailable ? "size-2 rounded-full bg-primary" : "size-2 rounded-full border border-muted"} />
                                    {profile.data.user.isAvailable ? "Disponible" : "Indisponible"}
                                </p>
                            </div>
                        <button
                            type="button"
                            className="min-h-11 rounded-md border border-primary px-4 text-sm font-semibold text-primary hover:bg-page disabled:opacity-50"
                            onClick={changeAvailability}
                            disabled={savingAvailability}
                        >
                            {savingAvailability
                                ? "Enregistrement…"
                                : profile.data.user.isAvailable
                                    ? "Me rendre indisponible"
                                    : "Me rendre disponible"}
                        </button>
                        </div>
                        <TechnicianPosition token={user.token} coordinates={profile.data.user.location?.coordinates} onSaved={() => setPositionVersion(v => v + 1)} />
                        <NearbyInterventions key={positionVersion} token={user.token} />
                    </main>}
    </div>
}
