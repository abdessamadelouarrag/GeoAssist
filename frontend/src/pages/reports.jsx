import { SearchField } from "../components/SearchField.jsx"
import { searchItems } from "../services/search.js"
import { useSearchParams } from "react-router-dom"
import { Map, X } from "lucide-react"
import { useMemo, useState } from "react"
import { LocationMap } from "../components/LocationMap.jsx"
import { Empty, PageHeading, ReportList, RequestState } from "../components/UI.jsx"
import { useApiGet } from "../services/useApiGet.js"
import { statusLabels } from "../services/reportLabels.js"

export function Reports({ missions = false }) {
    const [params, setParams] = useSearchParams()
    const query = params.get("q") || ""
    const filters = new URLSearchParams(params)
    filters.delete("q")
    const reports = useApiGet(`/interventions?${filters}`)
    const sectors = useApiGet("/sectors")
    const [showMap, setShowMap] = useState(true)
    const items = useMemo(() => searchItems(reports.data?.interventions, query), [reports.data, query])

    function filter(key, value) {
        const next = new URLSearchParams(params)
        if (value) next.set(key, value)
        else next.delete(key)
        setParams(next, { replace: key === "q" })
    }

    return <main className="client-main">
        <PageHeading title={missions ? "Mes missions" : "Mes signalements"}>
            <button className="secondary" aria-pressed={showMap} onClick={() => setShowMap(!showMap)}>
                <Map />{showMap ? "Masquer la carte" : "Afficher la carte"}
            </button>
        </PageHeading>
        <div className="toolbar">
            <SearchField value={query} onChange={value => filter("q", value)} placeholder="Titre, site ou secteur" />
            <label>Statut
                <select className="client-field" value={params.get("status") || ""} onChange={e => filter("status", e.target.value)}>
                    <option value="">Tous les statuts</option>
                    {Object.entries(statusLabels).filter(([value]) => !missions || value !== "a_prendre_en_charge").map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
            </label>
            <label>Secteur
                <select className="client-field" value={params.get("sector") || ""} onChange={e => filter("sector", e.target.value)}>
                    <option value="">Tous les secteurs</option>
                    {sectors.data?.sectors.map(s => <option key={s._id} value={s._id}>{s.label}</option>)}
                </select>
            </label>
            {params.size > 0 && <button className="text-link mb-1" onClick={() => setParams({})}><X size={16} />Effacer les filtres</button>}
        </div>
        {sectors.error && <RequestState request={sectors} />}
        <RequestState request={reports} />
        {items && (items.length ? <>
            {showMap && <LocationMap items={items} label={missions ? "Carte des missions" : "Carte des signalements"} />}
            <section className="client-panel mt-5">
                <h2 className="mb-3">{missions ? "Missions" : "Signalements"} ({items.length})</h2>
                <ReportList items={items} missions={missions} />
            </section>
        </> : <Empty>{missions ? "Aucune mission pour cette sélection." : "Aucun signalement pour cette sélection."}</Empty>)}
    </main>
}
