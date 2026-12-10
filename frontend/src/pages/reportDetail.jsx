import { useContext, useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { LocationMap } from "../components/LocationMap.jsx"
import api from "../services/api.js"
import { useApiGet } from "../services/useApiGet.js"
import { formatDate, statusLabels } from "../services/reportLabels.js"

export function ReportDetail() {
    const { id } = useParams()
    return <ReportJournal key={id} id={id} />
}

function ReportJournal({ id }) {
    const detail = useApiGet(`/interventions/${id}?view=detail`)
    const { user } = useContext(AuthContext)
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const item = detail.data?.intervention
    const points = useMemo(() => item ? [item] : [], [item])

    async function addNote(event) {
        event.preventDefault()
        if (sending) return
        const text = new FormData(event.currentTarget).get("note").trim()
        setMessage("")
        if (!text) return setError("Saisissez une note.")
        setError("")
        setSending(true)
        try {
            await api.post(`/interventions/${id}/notes`, { text }, { headers: { Authorization: `Bearer ${user.token}` } })
            setMessage("Note ajoutée.")
            detail.reload()
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d’ajouter la note.")
            if (err.response?.status === 409) detail.reload()
        } finally {
            setSending(false)
        }
    }

    return <main className="client-main">
        <Link to="/signalements" className="text-sm text-primary hover:underline">← Mes signalements</Link>
        {detail.loading && <p role="status">Chargement du signalement…</p>}
        {detail.error && <p role="alert">{detail.error} <button onClick={detail.reload}>Réessayer</button></p>}
        {item && <>
            <h1 className="client-title mt-4 wrap-anywhere">{item.title}</h1>
            <section className="client-panel">
                <p className="font-semibold text-primary">{statusLabels[item.status]}</p>
                <p className="my-3 whitespace-pre-wrap wrap-anywhere">{item.description}</p>
                <p>{item.site?.name} · {item.site?.address}</p>
                <p className="text-sm text-muted">{item.sector?.label} · Signalé le {formatDate(item.createdAt)}</p>
                {item.technician && <p className="mt-2 text-sm">Technicien · {item.technician.name}</p>}
            </section>
            <LocationMap items={points} label="Position du signalement" />
            <div className="grid items-start gap-5 sm:grid-cols-2">
                <section className="client-panel"><h2 className="mb-4 text-lg font-semibold">Historique</h2>
                    <ol className="space-y-3 border-l border-primary pl-4">{item.history.map(entry => <li key={entry.status}>
                        <strong>{statusLabels[entry.status]}</strong><p className="text-sm text-muted">{formatDate(entry.at)} · {entry.actor?.name || "Compte indisponible"}</p>
                    </li>)}</ol>
                </section>
                <section className="client-panel"><h2 className="mb-4 text-lg font-semibold">Notes</h2>
                    {item.notes.length ? <ol className="space-y-3">{item.notes.map((note, index) => <li key={index}>
                        <p className="whitespace-pre-wrap wrap-anywhere">{note.text}</p><p className="text-sm text-muted">{note.author?.name || "Compte indisponible"} · {formatDate(note.at)}</p>
                    </li>)}</ol> : <p className="text-sm text-muted">Aucune note pour le moment.</p>}
                    {item.status !== "terminee" && <form className="mt-5" onSubmit={addNote}>
                        <label className="text-sm font-semibold">Nouvelle note<textarea name="note" className="client-field py-2" required maxLength={1000} rows={3} /></label>
                        <button className="client-button mt-3" disabled={sending}>{sending ? "Envoi…" : "Ajouter la note"}</button>
                    </form>}
                </section>
            </div>
        </>}
        {message && <p className="mt-3 text-primary" role="status">{message}</p>}
        {error && <p className="mt-3" role="alert">{error}</p>}
    </main>
}
