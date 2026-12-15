import { useCallback, useState } from "react"
import api from "../services/api.js"
import { PositionMap } from "./PositionMap.jsx"

export function TechnicianPosition({ token, coordinates, onSaved }) {
    const [point, setPoint] = useState(null)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    const selectPoint = useCallback((position) => {
        setPoint(position)
        setMessage("")
    }, [])

    async function savePosition() {
        if (!point || saving) return
        setSaving(true)
        setMessage("")
        try {
            await api.patch("/techniciens/me/position",
                { location: { type: "Point", coordinates: [point.longitude, point.latitude] } },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setMessage("Position enregistrée.")
            setPoint(null)
            onSaved([point.longitude, point.latitude])
        } catch {
            setMessage("Impossible d’enregistrer la position. Réessayez.")
        } finally {
            setSaving(false)
        }
    }

    return <section className="client-panel">
        <h2 className="text-lg font-semibold">Ma position</h2>
        <p className="mt-1 text-sm text-muted">Cliquez sur la carte puis enregistrez votre position.</p>
        <div inert={saving}>
            <PositionMap coordinates={coordinates} onSelect={selectPoint} />
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
            <p className="text-sm empty:hidden" role="status">{message}</p>
            <button type="button" className="client-button" disabled={!point || saving} onClick={savePosition}>
                {saving ? "Enregistrement…" : "Enregistrer ma position"}
            </button>
        </div>
    </section>
}
