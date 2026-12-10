import { useSearchParams } from "react-router-dom"
import { useApiGet } from "../services/useApiGet.js"

export function Statistics() {
    const [period, setPeriod] = useSearchParams()
    const stats = useApiGet(`/statistiques/secteurs?${period}`)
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
        <h1 className="client-title">Statistiques par secteur</h1>
        <form key={period.toString()} className="client-panel mb-5 flex flex-wrap items-end gap-4" onSubmit={applyPeriod}>
            <label className="text-sm font-semibold">Signalé du (UTC)<input className="client-field" type="date" name="from" defaultValue={period.get("from") || ""} /></label>
            <label className="text-sm font-semibold">Au<input className="client-field" type="date" name="to" defaultValue={period.get("to") || ""} /></label>
            <button className="client-button">Appliquer</button>
        </form>
        {stats.loading && <p role="status">Calcul des statistiques…</p>}
        {stats.error && <p role="alert">{stats.error} <button onClick={stats.reload}>Réessayer</button></p>}
        {stats.data && (stats.data.statistics.length ? <div className="client-panel overflow-x-auto">
            <table className="w-full text-left text-sm">
                <caption className="mb-4 text-left font-semibold">Interventions sur la période sélectionnée</caption>
                <thead className="border-b text-muted"><tr>{["Secteur", "Total", "Terminées", "Délai moyen de résolution"].map(label => <th className="px-2 py-3" scope="col" key={label}>{label}</th>)}</tr></thead>
                <tbody>{stats.data.statistics.map(row => <tr key={row._id} className="border-b border-page">
                    <th scope="row" className="px-2 py-3">{row.label || "Secteur indisponible"}</th>
                    <td className="px-2">{row.total}</td><td className="px-2">{row.completed}</td>
                    <td className="px-2">{row.averageMinutes == null ? "—" : `${row.averageMinutes.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} min`}</td>
                </tr>)}</tbody>
            </table>
        </div> : <p className="client-panel">Aucune intervention sur cette période.</p>)}
    </main>
}
