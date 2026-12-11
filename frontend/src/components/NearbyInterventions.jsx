import { useState } from "react"
import api from "../services/api.js"
import { LocationMap } from "./LocationMap.jsx"
import { Link } from "react-router-dom"

export function NearbyInterventions({ token }) {
    const [radius, setRadius] = useState("25")
    const [items, setItems] = useState(null)
    const [origin, setOrigin] = useState(null)
    const [pending, setPending] = useState("")
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const config = {
        headers: { Authorization: `Bearer ${token}` },
        params: { radiusKm: radius }
    }

    async function search(event) {
        event.preventDefault()
        setPending("search")
        setItems(null)
        setError("")
        setMessage("")
        try {
            const { data } = await api.get("/interventions/nearby", config)
            setItems(data.interventions)
            setOrigin(data.origin)
        } catch (err) {
            setError(err.response?.data?.message_error || "Recherche impossible. Réessayez.")
        } finally {
            setPending("")
        }
    }

    async function take(item) {
        setPending(item._id)
        setError("")
        try {
            await api.patch(`/interventions/${item._id}/prendre-en-charge`, {}, config)
            setItems(null)
            setMessage(`Intervention prise en charge : ${item.title}.`)
        } catch (err) {
            setError(err.response?.data?.message_error || "Prise en charge impossible. Réessayez.")
            if ([404, 409].includes(err.response?.status)) setItems(null)
        } finally {
            setPending("")
        }
    }

    return <section className="client-panel mt-4">
        <h2 className="text-lg font-semibold">Interventions à proximité</h2>
        <form onSubmit={search} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-sm font-medium">Rayon (km)
                <input className="client-field w-32" type="number" min="0.1" max="50" step="any" required
                    value={radius} disabled={!!pending} onChange={event => {
                        setRadius(event.target.value)
                        setItems(null)
                        setMessage("")
                        setError("")
                    }} />
            </label>
            <button className="client-button" disabled={!!pending}>
                {pending === "search" ? "Recherche…" : "Rechercher"}
            </button>
        </form>
        {error && <p className="mt-4 text-sm" role="alert">{error}</p>}
        {message && <p className="mt-4 text-sm" role="status">{message} <Link className="text-primary underline" to="/missions">Mes missions</Link></p>}
        {items && <LocationMap items={items} origin={origin} label="Carte des interventions à proximité" />}
        {items?.length === 0 && <p className="mt-4 text-sm text-muted" role="status">Aucune intervention dans ce rayon.</p>}
        {items?.length > 0 && <ul className="mt-5 divide-y divide-[#d6dfd8]">
            {items.map(item => <li key={item._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted">{item.siteName} · {item.sectorLabel} · {item.distanceKm.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} km</p>
                </div>
                <button type="button" className="client-button" disabled={!!pending} onClick={() => take(item)}>
                    {pending === item._id ? "Attribution…" : "Prendre en charge"}
                </button>
            </li>)}
        </ul>}
    </section>
}
