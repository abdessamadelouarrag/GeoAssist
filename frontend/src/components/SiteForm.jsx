import { AuthContext } from "../contexts/AuthContext.jsx"
import { useState, useEffect, useContext } from "react"
import api from "../services/api.js"
import { PositionMap } from "./PositionMap.jsx"
import { Modal } from "./UI.jsx"

export function SiteForm({ onCancel, onSaved, editingSite }) {
    const { user } = useContext(AuthContext)
    const [sectors, setSectors] = useState([])
    const coordinates = editingSite?.location?.coordinates
    const locked = editingSite?.hasIntervention
    const currentSector = editingSite?.sector
    const [sectorId, setSectorId] = useState(currentSector?._id ?? "")
    const [position, setPosition] = useState(coordinates ? { latitude: coordinates[1], longitude: coordinates[0] } : null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    useEffect(() => {
        async function loadSectors() {
            try {
                const response = await api.get("/sectors?active=true", {
                    headers: { Authorization: `Bearer ${user.token}` }
                })
                setSectors(response.data.sectors)
            } catch {
                setError("Impossible de charger les secteurs. Rouvrez le formulaire pour réessayer.")
            }
        }
        if (user?.token) loadSectors()
    }, [user?.token])

    async function handleSubmit(event) {
        event.preventDefault()
        if (saving) return

        const fields = new FormData(event.currentTarget)
        const name = fields.get("name").trim()
        const address = fields.get("address").trim()
        if (!name || !address) {
            setError("Saisissez le nom et l’adresse du site.")
            return
        }
        if (!position) {
            setError("Choisissez un point sur la carte.")
            return
        }

        const site = {}
        if (name !== editingSite?.name) site.name = name
        if (address !== editingSite?.address) site.address = address
        if (!locked && sectorId !== currentSector?._id) site.sector = sectorId
        if (!locked && (position.longitude !== coordinates?.[0] || position.latitude !== coordinates?.[1])) {
            site.location = { type: "Point", coordinates: [position.longitude, position.latitude] }
        }

        setError("")
        setSaving(true)
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } }
            if (editingSite) {
                const response = await api.patch(`/updateSite/${editingSite._id}`, site, config)
                onSaved(response.data.site)
            } else {
                const response = await api.post("/newSites", site, config)
                onSaved(response.data.createSite)
            }
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d’enregistrer le site. Réessayez.")
        } finally {
            setSaving(false)
        }
    }

    return (
        <Modal wide title={editingSite ? "Modifier le site" : "Ajouter un site"} onClose={() => !saving && onCancel()}>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={saving} className="min-w-0 space-y-5 p-5 sm:p-7">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="text-sm font-semibold">Nom du site
                            <input className="client-field" name="name" defaultValue={editingSite?.name} required placeholder="Ex. Atelier central" />
                        </label>
                        <label className="text-sm font-semibold">Secteur
                            <select className="client-field" name="sector" value={sectorId} onChange={event => setSectorId(event.target.value)} disabled={locked} required>
                                <option value="">Choisir un secteur</option>
                                {currentSector && !sectors.some(sector => sector._id === currentSector._id) && (
                                    <option value={currentSector._id}>{currentSector.label}</option>
                                )}
                                {sectors.map(sector => (
                                    <option key={sector._id} value={sector._id}>{sector.label}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <label className="block text-sm font-semibold">Adresse
                        <input className="client-field" name="address" defaultValue={editingSite?.address} required placeholder="Rue, quartier, ville" />
                    </label>
                    <fieldset className="min-w-0">
                        <legend className="text-sm font-semibold">Position du site</legend>
                        <p className="mt-1 text-sm text-muted">
                            {locked ? "Après un signalement, le secteur et la position du site sont verrouillés." : "Cliquez sur la carte pour placer votre site."}
                        </p>
                        <PositionMap coordinates={coordinates} locked={locked} onSelect={setPosition} />
                        <div className="mt-4 grid gap-4 grid-cols-2">
                            <label className="text-sm font-medium">Latitude
                                <input className="client-field" name="latitude" value={position?.latitude.toFixed(6) ?? ""} readOnly type="number" step="any" />
                            </label>
                            <label className="text-sm font-medium">Longitude
                                <input className="client-field" name="longitude" type="number" value={position?.longitude.toFixed(6) ?? ""} readOnly step="any" />
                            </label>
                        </div>
                    </fieldset>
                    {error && <p role="alert" className="notice">{error}</p>}
                    <div className="actions">
                        <button type="button" onClick={onCancel} className="secondary">Annuler</button>
                        <button type="submit" disabled={saving || (!editingSite && sectors.length === 0)} className="client-button">
                            {saving ? "Enregistrement…" : editingSite ? "Enregistrer les modifications" : "Enregistrer le site"}
                        </button>
                    </div>
                </fieldset>
            </form>
        </Modal>
    )
}
