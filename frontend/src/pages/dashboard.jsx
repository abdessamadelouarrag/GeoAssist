import { statusLabels } from "../services/reportLabels.js"
import { useContext, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { CheckCheck, Clock3, MapPinned, Plus } from "lucide-react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { useApiGet } from "../services/useApiGet.js"
import { Empty, MoreLink, ReportList, RequestState } from "../components/UI.jsx"
import { LocationMap } from "../components/LocationMap.jsx"
import { ReportForm } from "../components/ReportForm.jsx"

export function Dashboard() {
    const { user } = useContext(AuthContext)
    const sites = useApiGet("/mySites")
    const reports = useApiGet("/interventions")
    const [today] = useState(() => new Date().toLocaleDateString("fr-FR", { dateStyle: "full" }))
    const [reporting, setReporting] = useState(false)
    const navigate = useNavigate()
    const places = sites.data?.mySites
    const items = reports.data?.interventions
    const completed = items?.filter(item => item.status === "terminee").length
    const canReport = places?.some(site => site.sector?.isActive)

    return <main className="client-main">
        <header className="welcome">
            <p>{today}</p>
            <h1 className="client-title">Bonjour, {user.name_user}</h1>
            {canReport ? <button className="secondary" onClick={() => setReporting(true)}><Plus />Signaler une panne</button>
                : <Link className="secondary" to="/sites"><MapPinned />Gérer mes sites</Link>}
        </header>
        {reporting && <ReportForm sites={places} onClose={() => setReporting(false)}
            onReported={item => navigate("/signalements/" + item._id)} />}
        <section className="metrics" aria-label="Vue d’ensemble">
            <Link className="metric" to="/sites"><MapPinned /><div>Mes sites<strong>{places?.length ?? "—"}</strong></div></Link>
            <Link className="metric" to="/signalements?status=a_prendre_en_charge"><Clock3 /><div>À prendre en charge<strong>{items?.filter(item => item.status === "a_prendre_en_charge").length ?? "—"}</strong></div></Link>
            <Link className="metric" to="/signalements?status=terminee"><CheckCheck /><div>Terminées<strong>{completed ?? "—"}</strong></div></Link>
        </section>
        {items?.length > 0 && <StatusBreakdown items={items} />}
        <div className="overview">
            <section className="client-panel">
                <header className="panel-head"><h2>Signalements récents</h2><MoreLink to="/signalements">Tout voir</MoreLink></header>
                <RequestState request={reports} />
                {items && (items.length ? <ReportList items={items.slice(0, 5)} /> : <Empty>Aucun signalement pour le moment.</Empty>)}
            </section>
            <section className="client-panel flex flex-col">
                <header className="panel-head"><h2>Carte des sites</h2><MoreLink to="/sites">Mes sites</MoreLink></header>
                <RequestState request={sites} />
                {places && (places.length ? <LocationMap items={places} label="Carte de mes sites" /> : <Empty>
                    Aucun site enregistré.<MoreLink to="/sites">Ajouter un site</MoreLink>
                </Empty>)}
            </section>
        </div>
    </main>
}

function StatusBreakdown({ items }) {
    const groups = Object.entries(statusLabels).map(([status, label]) => ({
        status, label, count: items.filter(item => item.status === status).length
    })).filter(group => group.count)
    return <section className="client-panel breakdown">
        <div className="panel-head">
            <h2>Suivi des interventions</h2>
            <MoreLink to="/statistiques">Statistiques</MoreLink>
        </div>
        <div className="distribution" aria-hidden="true">
            {groups.map(({ status, count }) => <span key={status} className={status} style={{ flex: count }} />)}
        </div>
        <div className="legend">
            {groups.map(({ status, label, count }) => <Link key={status} className={status}
                to={`/signalements?status=${status}`}>{label} <strong>{count}</strong></Link>)}
        </div>
    </section>
}
