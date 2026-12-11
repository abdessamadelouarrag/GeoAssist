import { Link, useSearchParams } from "react-router-dom"
import { LocationMap } from "../components/LocationMap.jsx"
import { useApiGet } from "../services/useApiGet.js"
import { formatDate, statusLabels } from "../services/reportLabels.js"

export function Reports({ missions = false }) {
    const [params, setParams] = useSearchParams()
    const reports = useApiGet(`/interventions?${params}`)
    const sectors = useApiGet("/sectors")

    function filter(key, value) {
        const next = new URLSearchParams(params)
        if (value) next.set(key, value)
        else next.delete(key)
        setParams(next)
    }

    return <main className="client-main">
        <h1 className="client-title">{missions ? "Mes missions" : "Mes signalements"}</h1>
        <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">Statut
                <select className="client-field" value={params.get("status") || ""} onChange={e => filter("status", e.target.value)}>
                    <option value="">Tous les statuts</option>
                    {Object.entries(statusLabels).filter(([value]) => !missions || value !== "a_prendre_en_charge").map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
            </label>
            <label className="text-sm font-semibold">Secteur
                <select className="client-field" value={params.get("sector") || ""} onChange={e => filter("sector", e.target.value)}>
                    <option value="">Tous les secteurs</option>
                    {sectors.data?.sectors.map(s => <option key={s._id} value={s._id}>{s.label}</option>)}
                </select>
            </label>
        </div>
        {sectors.error && <p role="alert">{sectors.error} <button onClick={sectors.reload}>Réessayer</button></p>}
        {reports.loading && <p className="mt-6" role="status">Chargement…</p>}
        {reports.error && <p className="mt-6" role="alert">{reports.error} <button onClick={reports.reload}>Réessayer</button></p>}
        {reports.data && (reports.data.interventions.length ? <>
            <LocationMap items={reports.data.interventions} label={missions ? "Carte des missions" : "Carte des signalements"} />
            <ul className="grid gap-3">
                {reports.data.interventions.map(item => <li key={item._id}>
                    <Link to={`${missions ? "/missions" : "/signalements"}/${item._id}`} className="client-panel flex flex-wrap items-center justify-between gap-3 hover:border-primary">
                        <div className="min-w-0 wrap-anywhere"><h2 className="font-semibold">{item.title}</h2>
                            <p className="mt-1 text-sm text-muted">{item.site?.name} · {item.sector?.label} · {formatDate(item.createdAt)}</p></div>
                        <span className="text-sm font-medium text-primary">{statusLabels[item.status]}</span>
                    </Link>
                </li>)}
            </ul>
        </> : <p className="client-panel mt-6">{missions ? "Aucune mission pour cette sélection." : "Aucun signalement pour cette sélection."}</p>)}
    </main>
}
