import { useContext, useEffect, useState } from "react"
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom"
import { ChartColumn, ClipboardList, LayoutDashboard, LogOut, MapPinned, Wrench } from "lucide-react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { useApiGet } from "../services/useApiGet.js"
import { TechnicianPosition } from "./TechnicianPosition.jsx"
import { NearbyInterventions } from "./NearbyInterventions.jsx"
import { Brand, PageHeading, RequestState } from "./UI.jsx"
import api from "../services/api.js"
import "../App.css"

const home = ["/dashboard", "Accueil", LayoutDashboard]
const clientLinks = [
    home,
    ["/sites", "Mes sites", MapPinned],
    ["/signalements", "Mes signalements", ClipboardList],
    ["/statistiques", "Statistiques", ChartColumn]
]
const technicianLinks = [home, ["/missions", "Mes missions", Wrench]]

export function ClientLayout() {
    const { user, logout } = useContext(AuthContext)
    const profile = useApiGet("/me")
    const location = useLocation()
    const [leaving, setLeaving] = useState(false)
    const [error, setError] = useState("")
    const [availability, setAvailability] = useState(null)
    const [position, setPosition] = useState(null)
    const person = profile.data?.user
    const client = person?.role === "client"
    const links = client ? clientLinks : technicianLinks
    const current = links.find(([path]) => location.pathname === path || location.pathname.startsWith(path + "/"))

    useEffect(() => {
        document.title = current ? current[1] + " | GeoAssist" : "GeoAssist"
        window.scrollTo(0, 0)
    }, [location.pathname, current])

    async function disconnect() {
        setLeaving(true)
        try {
            await logout()
        } catch {
            setError("Déconnexion impossible. Réessayez.")
            setLeaving(false)
        }
    }

    return <div className="workspace">
        <header className="rail">
            <Link className="brand-link" to="/dashboard"><Brand /></Link>
            {person && <nav aria-label={client ? "Espace client" : "Espace technicien"}>
                {links.map(([to, label, Icon]) => <NavLink key={to} to={to}><Icon />{label}</NavLink>)}
            </nav>}
            <div className="account">
                {person && <>
                    <span className="avatar">{person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("")}</span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{person.name}</p>
                        <p className="text-muted text-xs mt-0.5">{client ? "Client" : "Technicien"}</p>
                    </div>
                </>}
                <button className="icon-button" aria-label="Déconnexion" title="Déconnexion" onClick={disconnect} disabled={leaving}><LogOut size={18} /></button>
            </div>
        </header>
        <div className="route min-w-0" key={location.pathname}>
            {error && <p className="notice" role="alert">{error}</p>}
            <RequestState request={profile} />
            {person && (!current ? <Navigate to="/dashboard" replace />
                : !client && current === home ? <TechnicianHome token={user.token} person={person}
                    position={position ?? person.location?.coordinates} setPosition={setPosition}
                    available={availability ?? person.isAvailable} setAvailable={setAvailability} />
                : <Outlet />)}
        </div>
    </div>
}

function TechnicianHome({ token, person, position, setPosition, available, setAvailable }) {
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [positionVersion, setPositionVersion] = useState(0)

    async function changeAvailability() {
        setSaving(true)
        setError("")
        try {
            await api.patch("/techniciens/me/availability", { isAvailable: !available },
                { headers: { Authorization: `Bearer ${token}` } })
            setAvailable(!available)
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible de modifier la disponibilité.")
        } finally {
            setSaving(false)
        }
    }

    return <main className="client-main">
        <PageHeading title={`Bonjour, ${person.name}`} subtitle="Espace technicien">
            <button role="switch" aria-checked={available} aria-label="Disponibilité" className="secondary" onClick={changeAvailability} disabled={saving}>
                <span className="switch" />{saving ? "Enregistrement…" : available ? "Disponible" : "Indisponible"}
            </button>
        </PageHeading>
        {error && <p role="alert" className="notice">{error}</p>}
        <TechnicianPosition token={token} coordinates={position} onSaved={coordinates => {
            setPosition(coordinates)
            setPositionVersion(v => v + 1)
        }} />
        <NearbyInterventions key={positionVersion} token={token} />
    </main>
}
