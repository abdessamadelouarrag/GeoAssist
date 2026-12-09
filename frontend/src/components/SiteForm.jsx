import { AuthContext } from "../contexts/AuthContext.jsx"
import { useState, useEffect, useContext } from "react"
import api from "../services/api.js"

const fieldClass = "mt-2 min-h-11 w-full rounded-md border border-[#cfd8d2] bg-white px-3 text-base font-normal text-ink focus:outline-2 focus:outline-primary"

export function SiteForm({ onCancel }) {
    const { user } = useContext(AuthContext)
    const [sectors, setSectors] = useState([])

    useEffect(() => {
        async function loadSectors() {
            try {
                const response = await api.get("/sectors?active=true", {
                    headers: { Authorization: `Bearer ${user.token}` }
                })
                setSectors(response.data.sectors)
            } catch (error) {
                console.error("Impossible de charger les secteurs", error.message)
            }
        }
        if(user?.token) loadSectors()
    },[user?.token])
    return (
        <form onSubmit={event => event.preventDefault()} aria-labelledby="site-form-title" className="mb-7 rounded-lg border border-[#d6dfd8] bg-white">
            <div className="flex items-center gap-3 border-b border-[#dfe5e1] px-5 py-4 sm:px-7">
                <img src="/geoassist.svg" alt="" width="32" height="32" />
                <h2 id="site-form-title" className="text-xl font-semibold">Nouveau site</h2>
            </div>
            <fieldset className="min-w-0 space-y-5 p-5 sm:p-7">
                <div className="grid gap-5 sm:grid-cols-2">
                    <label className="text-sm font-semibold">Nom du site
                        <input className={fieldClass} name="name" required placeholder="Ex. Atelier central" />
                    </label>
                    <label className="text-sm font-semibold">Secteur
                        <select className={fieldClass} name="sector" defaultValue="">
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
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="text-sm font-medium">Latitude
                            <input className={fieldClass} name="latitude" type="number" min="-90" max="90" step="any" required />
                        </label>
                        <label className="text-sm font-medium">Longitude
                            <input className={fieldClass} name="longitude" type="number" min="-180" max="180" step="any" required />
                        </label>
                    </div>
                </fieldset>
                <div className="flex flex-wrap justify-end gap-3 border-t border-[#dfe5e1] pt-5 text-sm font-semibold">
                    <button type="button" onClick={onCancel} className="min-h-11 rounded-md px-4 text-primary hover:bg-page">Annuler</button>
                    <button type="button" disabled className="min-h-11 rounded-md bg-primary px-5 text-white disabled:opacity-55">
                        Enregistrer le site
                    </button>
                </div>
            </fieldset>
        </form>
    )
}
