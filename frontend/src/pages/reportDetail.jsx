import { useContext, useMemo, useState } from "react"
import { Link, useParams, useLocation } from "react-router-dom"
import { ArrowLeft, Clock3, MessageSquareText } from "lucide-react"
import { PageHeading, RequestState, Status } from "../components/UI.jsx"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { LocationMap } from "../components/LocationMap.jsx"
import api from "../services/api.js"
import { useApiGet } from "../services/useApiGet.js"
import { formatDate, statusLabels } from "../services/reportLabels.js"

export function ReportDetail({ missions = false }) {
    const { id } = useParams()
    return <ReportJournal key={id} id={id} missions={missions} />
}

function ReportJournal({ id, missions }) {
    const { state } = useLocation()
    const list = missions ? "/missions" : "/signalements"
    const detail = useApiGet(`/interventions/${id}?view=detail`)
    const { user } = useContext(AuthContext)
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")
    const [note, setNote] = useState("")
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
            setNote("")
            detail.reload()
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d’ajouter la note.")
            if (err.response?.status === 409) detail.reload()
        } finally {
            setSending(false)
        }
    }

    async function changeStatus(status) {
        setSending(true)
        setError("")
        setMessage("")
        try {
            await api.patch(`/interventions/${id}/statut`, { status }, {
                headers: { Authorization: `Bearer ${user.token}` }
            })
            setMessage(status === "en_cours" ? "Mission démarrée." : "Mission terminée.")
            detail.reload()
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible de modifier le statut.")
            if (err.response?.status === 409) detail.reload()
        } finally {
            setSending(false)
        }
    }

    return <main className="client-main">
        <Link to={state?.from || list} className="text-link mb-5"><ArrowLeft size={17} />
            {state?.from === "/dashboard" ? "Accueil" : missions ? "Mes missions" : "Mes signalements"}
        </Link>
        <RequestState request={detail} />
        {item && <>
            <PageHeading title={item.title} subtitle={`${item.sector?.label || "Secteur indisponible"} · Signalé le ${formatDate(item.createdAt)}`}>
                <Status value={item.status} />
            </PageHeading>
            <section className="client-panel grid gap-6 md:grid-cols-2 items-center">
                <div>
                    <h2>{item.site?.name}</h2>
                    <p className="text-sm text-muted mt-1">{item.site?.address}</p>
                    <p className="my-5 whitespace-pre-wrap">{item.description}</p>
                    {item.technician && <p className="text-sm font-medium">Technicien · {item.technician.name}</p>}
                    {missions && item.status === "affectee" && <button className="client-button mt-4" disabled={sending} onClick={() => changeStatus("en_cours")}>Démarrer</button>}
                    {missions && item.status === "en_cours" && <button className="client-button mt-4" disabled={sending} onClick={() => changeStatus("terminee")}>Terminer</button>}
                </div>
                <LocationMap items={points} label="Position du signalement" />
            </section>
            <div className="grid items-start gap-5 mt-5 md:grid-cols-2">
                <section className="client-panel">
                    <h2 className="mb-6 flex gap-2 items-center"><Clock3 /> Historique</h2>
                    <ol className="timeline ml-1.5">{item.history.map(entry => <li key={entry.status}>
                        <strong>{statusLabels[entry.status]}</strong><p>{formatDate(entry.at)} · {entry.actor?.name || "Compte indisponible"}</p>
                    </li>)}</ol>
                </section>
                <section className="client-panel">
                    <h2 className="mb-5 flex gap-2 items-center"><MessageSquareText /> Notes</h2>
                    {item.notes.length ? <ol className="space-y-3">{item.notes.map((note, index) => <li key={index}>
                        <p className="whitespace-pre-wrap wrap-anywhere">{note.text}</p><p className="text-sm text-muted">{note.author?.name || "Compte indisponible"} · {formatDate(note.at)}</p>
                    </li>)}</ol> : <p className="text-sm text-muted">Aucune note pour le moment.</p>}
                    {item.status !== "terminee" && <form className="mt-5" onSubmit={addNote}>
                        <label className="text-sm font-semibold">Nouvelle note<textarea name="note" className="client-field py-2" required maxLength={1000} rows={3} value={note} onChange={event => setNote(event.target.value)} /></label>
                        <button className="client-button mt-3" disabled={sending}>{sending ? "Envoi…" : "Ajouter la note"}</button>
                    </form>}
                </section>
            </div>
        </>}
        {message && <p className="notice" role="status">{message}</p>}
        {error && <p className="notice" role="alert">{error}</p>}
    </main>
}
