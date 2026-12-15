import api from "../services/api.js"
import { useContext, useState } from "react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { Modal } from "./UI.jsx"

export function ReportForm({ site, sites, onClose, onReported }) {
    const { user } = useContext(AuthContext)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState("")

    async function handleSubmit(event) {
        event.preventDefault()
        if (sending) return
        const fields = new FormData(event.currentTarget)
        const report = {
            title: fields.get("title").trim(),
            description: fields.get("description").trim(),
            site: site?._id || fields.get("site")
        }
        if (!report.title || !report.description) return setError("Saisissez un titre et une description.")

        setSending(true)
        setError("")
        try {
            const response = await api.post("/newIntervention", report, {
                headers: { Authorization: `Bearer ${user.token}` }
            })
            onReported(response.data.newIntervention)
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d’envoyer le signalement. Réessayez.")
        } finally {
            setSending(false)
        }
    }

    return <Modal title="Signaler une panne" onClose={() => !sending && onClose()}>
        <form onSubmit={handleSubmit}>
            <fieldset disabled={sending} className="p-6 space-y-5 text-sm font-semibold">
                {site ? <p className="text-primary">{site.name}</p> :
                    <label className="block">Site
                        <select name="site" className="client-field" required defaultValue="">
                            <option value="">Choisir un site</option>
                            {sites.filter(s => s.sector?.isActive).map(s => <option key={s._id} value={s._id}>{s.name} · {s.sector.label}</option>)}
                        </select>
                    </label>}
                <label className="block">Titre
                    <input name="title" required placeholder="Ex. Panne électrique" className="client-field" />
                </label>
                <label className="block">Description
                    <textarea name="description" required rows={4} placeholder="Décrivez le problème rencontré sur ce site." className="client-field" />
                </label>
                {error && <p role="alert" className="notice">{error}</p>}
                <div className="actions">
                    <button type="button" onClick={onClose} className="secondary">Annuler</button>
                    <button type="submit" className="client-button">{sending ? "Envoi…" : "Envoyer"}</button>
                </div>
            </fieldset>
        </form>
    </Modal>
}
