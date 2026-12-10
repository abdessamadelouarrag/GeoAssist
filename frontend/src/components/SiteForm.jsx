import { AuthContext } from "../contexts/AuthContext.jsx"
import { useState, useEffect, useContext, useRef } from "react"
import api from "../services/api.js"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

const fieldClass = "mt-2 min-h-11 w-full rounded-md border border-[#cfd8d2] bg-white px-3 text-base font-normal text-ink focus:outline-2 focus:outline-primary"

export function SiteForm({ onCancel, onCreated }) {
    const { user } = useContext(AuthContext)
    const [sectors, setSectors] = useState([])
    const mapRef = useRef(null)
    const [position, setPosition] = useState(null)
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

    //useEffect form map
    useEffect(() => {
        const map = L.map(mapRef.current).setView([33.5731, -7.5898], 12)
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom : 19,
            attribution : '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map)

        let marker

        map.on('click', (event) => {
            const {lat, lng} = event.latlng.wrap()
            setPosition({latitude: lat, longitude: lng})

            if(marker){
                marker.setLatLng([lat, lng])
            }else{
                marker = L.circleMarker([lat, lng], {
                    radius: 7,
                    color: "#31573f",
                    fillOpacity: 0.8
                }).addTo(map)
            }
        })
        return ()=> map.remove()
    },[])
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

        const site = {
            name,
            address,
            sector: fields.get("sector"),
            location: {
                type: "Point",
                coordinates: [position.longitude, position.latitude]
            }
        }

        setError("")
        setSaving(true)
        try {
            const response = await api.post("/newSites", site, {
                headers: { Authorization: `Bearer ${user.token}` }
            })
            onCreated(response.data.createSite)
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d’enregistrer le site. Réessayez.")
        } finally {
            setSaving(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} aria-labelledby="site-form-title" className="mb-7 rounded-lg border border-[#d6dfd8] bg-white">
            <div className="flex items-center gap-3 border-b border-[#dfe5e1] px-5 py-4 sm:px-7">
                <img src="/geoassist.svg" alt="" width="32" height="32" />
                <h2 id="site-form-title" className="text-xl font-semibold">Nouveau site</h2>
            </div>
            <fieldset disabled={saving} className="min-w-0 space-y-5 p-5 sm:p-7">
                <div className="grid gap-5 sm:grid-cols-2">
                    <label className="text-sm font-semibold">Nom du site
                        <input className={fieldClass} name="name" required placeholder="Ex. Atelier central" />
                    </label>
                    <label className="text-sm font-semibold">Secteur
                        <select className={fieldClass} name="sector" defaultValue="" required>
                            <option value="">Choisir un secteur</option>
                            {sectors.map(sector => (
                                <option key={sector._id} value={sector._id}>{sector.label}</option>
                            ))}
                        </select>
                    </label>
                </div>
                <label className="block text-sm font-semibold">Adresse
                    <input className={fieldClass} name="address" required placeholder="Rue, quartier, ville" />
                </label>
                <fieldset className="min-w-0">
                    <legend className="text-sm font-semibold">Position du site</legend>
                    <p className="mt-1 text-sm text-muted">
                        Cliquez sur la carte pour placer votre site.
                    </p>
                    <div ref={mapRef} className="mt-3 h-64 rounded-md border border-gray-300"/>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="text-sm font-medium">Latitude
                            <input className={fieldClass} name="latitude" value={position?.latitude ?? ""} readOnly type="number" step="any" />
                        </label>
                        <label className="text-sm font-medium">Longitude
                            <input className={fieldClass} name="longitude" type="number" value={position?.longitude ?? ""} readOnly step="any" />
                        </label>
                    </div>
                </fieldset>
                {error && <p role="alert" className="text-sm text-[#963e25]">{error}</p>}
                <div className="flex flex-wrap justify-end gap-3 border-t border-[#dfe5e1] pt-5 text-sm font-semibold">
                    <button type="button" onClick={onCancel} className="min-h-11 rounded-md px-4 text-primary hover:bg-page">Annuler</button>
                    <button type="submit" disabled={saving || sectors.length === 0} className="min-h-11 rounded-md bg-primary px-5 text-white disabled:opacity-55">
                        {saving ? "Enregistrement…" : "Enregistrer le site"}
                    </button>
                </div>
            </fieldset>
        </form>
    )
}
