import { useContext, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { ArrowRight, Building2, LoaderCircle, Mail, UserRound, Wrench } from "lucide-react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { AuthLayout, PasswordField } from "../components/AuthLayout.jsx"
import api from "../services/api.js"

export function Register() {
    const { user } = useContext(AuthContext)
    const { state } = useLocation()
    const navigate = useNavigate()
    const [error, setError] = useState("")
    const [saving, setSaving] = useState(false)

    if (user) return <Navigate to="/dashboard" replace />

    async function submit(event) {
        event.preventDefault()
        if (saving) return
        const fields = new FormData(event.currentTarget)
        const name = fields.get("name").trim()
        const email = fields.get("email").trim().toLowerCase()
        const password = fields.get("password")
        if (!name) return setError("Indiquez votre nom complet.")
        if (password !== fields.get("confirmation")) return setError("Les mots de passe ne correspondent pas.")

        setSaving(true)
        setError("")
        try {
            await api.post("/register", { name, email, password, role: fields.get("role") })
            navigate("/login", { replace: true, state: { registeredEmail: email, from: state?.from } })
        } catch (err) {
            setError(err.response?.data?.message_error || "Impossible de créer le compte. Réessayez dans quelques instants.")
            setSaving(false)
        }
    }

    return <AuthLayout title="Créer un compte" register>
        <p>Quel profil souhaitez-vous utiliser ?</p>
        <form onSubmit={submit} aria-busy={saving} onChange={() => setError("")}>
            <fieldset disabled={saving}>
                <legend className="sr-only">Type de compte</legend>
                <div className="role-picker">
                    <label><input type="radio" name="role" value="client" defaultChecked /><Building2 />Client</label>
                    <label><input type="radio" name="role" value="technicien" /><Wrench />Technicien</label>
                </div>
                <label htmlFor="name">Nom complet</label>
                <div className="entry">
                    <UserRound />
                    <input id="name" name="name" autoComplete="name" placeholder="Prénom et nom" required />
                </div>
                <label htmlFor="email">Adresse e-mail</label>
                <div className="entry">
                    <Mail />
                    <input id="email" name="email" type="email" autoComplete="username" placeholder="vous@exemple.com" required />
                </div>
                <PasswordField creating placeholder="8 caractères minimum" />
                <PasswordField creating id="confirmation" label="Confirmer le mot de passe" placeholder="Répétez votre mot de passe" />
                {error && <p role="alert" className="notice">{error}</p>}
                <button className="client-button" type="submit" disabled={saving}>
                    {saving ? <><LoaderCircle className="spin" /> Création en cours…</> : <>Créer mon compte <ArrowRight /></>}
                </button>
            </fieldset>
        </form>
        <div className="auth-switch">Déjà un compte ? <Link to="/login" state={state}>Se connecter</Link></div>
    </AuthLayout>
}
