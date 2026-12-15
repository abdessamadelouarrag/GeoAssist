import { useSearchParams } from "react-router-dom"
import { ChartColumn, CheckCheck, ClipboardList } from "lucide-react"
import { useApiGet } from "../services/useApiGet.js"
import { Empty, PageHeading, RequestState } from "../components/UI.jsx"

export function Statistics() {
    const [period, setPeriod] = useSearchParams()
    const stats = useApiGet(`/statistiques/secteurs?${period}`)
    const rows = stats.data?.statistics
    const total = rows?.reduce((sum, row) => sum + row.total, 0)
    const completed = rows?.reduce((sum, row) => sum + row.completed, 0)

    function applyPeriod(event) {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const dates = new URLSearchParams()
        for (const name of ["from", "to"]) {
            const value = fields.get(name)
            if (value) dates.set(name, value)
        }
        setPeriod(dates)
    }

    return <main className="client-main">
        <PageHeading title="Statistiques par secteur" subtitle="Interventions par date de signalement (UTC)" />
        <form key={period.toString()} className="toolbar" onSubmit={applyPeriod}>
            <label>Du<input className="client-field" type="date" name="from" defaultValue={period.get("from") || ""} /></label>
            <label>Au<input className="client-field" type="date" name="to" defaultValue={period.get("to") || ""} /></label>
            <button className="client-button">Appliquer</button>
            {period.size > 0 && <button type="button" className="secondary" onClick={() => setPeriod({})}>Toutes les dates</button>}
        </form>
        <RequestState request={stats} />
        {rows && (rows.length ? <>
            <section className="metrics" aria-label="Bilan de la période">
                <div className="metric"><ClipboardList /><div>Total<strong>{total}</strong></div></div>
                <div className="metric"><ChartColumn /><div>Restantes<strong>{total - completed}</strong></div></div>
                <div className="metric"><CheckCheck /><div>Terminées<strong>{completed}</strong></div></div>
            </section>
            <div className="client-panel">
                <table className="stats-table">
                    <caption className="text-left mb-5 font-semibold text-lg">Résolution par secteur</caption>
                    <thead><tr>{["Secteur", "Total", "Terminées", "Délai moyen de résolution"].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
                    <tbody>{rows.map(row => <tr key={row._id}>
                        <th scope="row">{row.label || "Secteur indisponible"}</th>
                        <td data-label="Total">{row.total}</td>
                        <td data-label="Terminées">{row.completed}
                            <progress value={row.completed} max={row.total} aria-label={"Interventions terminées · " + row.label} />
                        </td>
                        <td data-label="Délai moyen">{row.averageMinutes == null ? "—" : `${row.averageMinutes.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} min`}</td>
                    </tr>)}</tbody>
                </table>
            </div>
        </> : <Empty>Aucune intervention sur cette période.</Empty>)}
    </main>
}
