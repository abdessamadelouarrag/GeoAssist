import api from "../services/api.js"
import { useContext, useState } from "react"
import { AuthContext } from "../contexts/AuthContext.jsx"

export function ReportForm({ site, onClose, onReported }) {
    const {user} = useContext(AuthContext)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState("")

    async function handleSubmit(event) {
        event.preventDefault()
        if (sending) return

        const fields = new FormData(event.currentTarget)
        const report = {
            title: fields.get("title").trim(),
            description: fields.get("description").trim(),
            site: site._id
        }

        setSending(true)
        setError("")
        try {
            const response = await api.post("/newIntervention", report, {
                headers: { Authorization: `Bearer ${user.token}` }
            })
            onReported(response.data.newIntervention)
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible d'envoyer le signalement. Réessayez.")
        } finally {
            setSending(false)
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="mb-7 space-y-4 rounded-lg border border-[#d6dfd8] bg-white p-5"
        >
            <h2 className="text-xl font-semibold">
                Signaler une panne · {site.name}
            </h2>

            <label className="block text-sm font-semibold">
                Titre
                <input
                    name="title"
                    required
                    placeholder="Ex. Panne électrique"
                    className="mt-2 block w-full rounded-md border border-gray-300 p-3"
                />
            </label>

            <label className="block text-sm font-semibold">
                Description
                <textarea
                    name="description"
                    required
                    rows={4}
                    placeholder="Décrivez le problème rencontré sur ce site."
                    className="mt-2 block w-full rounded-md border border-gray-300 p-3"
                />
            </label>

            {error && <p role="alert" className="text-sm text-[#963e25]">{error}</p>}
            <div className="flex gap-3 justify-end">
                <button type="button" onClick={onClose} disabled={sending} className="text-sm font-semibold text-primary">
                    Annuler
                </button>
                <button type="submit" disabled={sending} className="bg-primary text-white p-2 font-bold rounded-sm disabled:opacity-55">
                    {sending ? "Envoi…" : "Envoyer"}
                </button>
            </div>
        </form>
    )
}
