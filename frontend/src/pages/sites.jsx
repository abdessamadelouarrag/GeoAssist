import { SearchField } from "../components/SearchField.jsx"
import { searchItems } from "../services/search.js"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Map, Plus } from "lucide-react"
import { Card } from "../components/Card.jsx"
import { LocationMap } from "../components/LocationMap.jsx"
import { SiteForm } from "../components/SiteForm.jsx"
import { ReportForm } from "../components/ReportForm.jsx"
import { Empty, PageHeading, RequestState } from "../components/UI.jsx"
import { useApiGet } from "../services/useApiGet.js"

export function Sites() {
    const request = useApiGet("/mySites")
    const sites = request.data?.mySites
    const [query, setQuery] = useState("")
    const [showMap, setShowMap] = useState(true)
    const filtered = useMemo(() => searchItems(sites, query), [sites, query])
    const [form, setForm] = useState(null)
    const [lastSave, setLastSave] = useState(null)

    function saved(message, reportId) {
        setLastSave({ message, reportId })
        setForm(null)
        request.reload()
    }

    return <main className="client-main">
        <PageHeading title="Mes sites" subtitle="Gérez les adresses et signalez une panne sur un site.">
            <button className="client-button" onClick={() => setForm({ type: "site" })}><Plus /> Ajouter un site</button>
        </PageHeading>
        {form?.type === "site" && <SiteForm onCancel={() => setForm(null)} editingSite={form.site}
            onSaved={site => saved(`Site ${form.site ? "modifié" : "ajouté"} · ${site.name}.`)} />}
        {form?.type === "report" && <ReportForm site={form.site} onClose={() => setForm(null)}
            onReported={report => saved(`Panne signalée sur ${form.site.name}.`, report._id)} />}
        {lastSave && <p role="status" className="notice">{lastSave.message}
            {lastSave.reportId && <Link className="underline" to={`/signalements/${lastSave.reportId}`}>Voir le signalement</Link>}
        </p>}
        <RequestState request={request} />
        {sites && (sites.length ? <>
            <div className="toolbar">
                <SearchField value={query} onChange={setQuery} placeholder="Nom, adresse ou secteur" />
                <button className="secondary" aria-pressed={showMap} onClick={() => setShowMap(!showMap)}>
                    <Map />{showMap ? "Masquer la carte" : "Afficher la carte"}
                </button>
            </div>
            {!filtered.length && <Empty>Aucun site trouvé.<button className="text-link" onClick={() => setQuery("")}>Voir tous les sites</button></Empty>}
            {showMap && filtered.length > 0 && <LocationMap items={filtered} label="Carte de mes sites" />}
            <ul className="site-grid">
                {filtered.map(site => <li key={site._id}><Card site={site}
                    onReport={() => setForm({ type: "report", site })}
                    onEdit={() => setForm({ type: "site", site })} /></li>)}
            </ul>
        </> : <Empty>Aucun site pour le moment. Ajoutez un site pour pouvoir signaler une panne.</Empty>)}
    </main>
}
