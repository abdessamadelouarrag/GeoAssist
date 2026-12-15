import { useContext, useState } from "react"
import { Link, Navigate, useLocation } from "react-router-dom"
import { ArrowRight, LoaderCircle, Mail } from "lucide-react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { AuthLayout, PasswordField } from "../components/AuthLayout.jsx"

const emailKey = "geoassist.email"

function savedEmail() {
    try {
        return localStorage.getItem(emailKey) || ""
    } catch {
        return ""
    }
}

export function Login() {
    const { login, user, error, loading } = useContext(AuthContext)
    const location = useLocation()
    const [email, setEmail] = useState(() => location.state?.registeredEmail || savedEmail())
    const [remember, setRemember] = useState(() => Boolean(email) && email === savedEmail())
    const [password, setPassword] = useState("")
    const [submitted, setSubmitted] = useState(false)


    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitted(true)
        const address = email.trim()
        if (await login(address, password)) {
            try {
                if (remember) localStorage.setItem(emailKey, address)
                else localStorage.removeItem(emailKey)
            } catch {
                // La mémorisation est facultative.
            }
        }
    }

    if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />

    return <AuthLayout title="Connexion">
        {location.state?.registeredEmail
            ? <div role="status" className="notice">Compte créé. Connectez-vous pour accéder à votre espace.</div>
            : <p>Connectez-vous à votre espace GeoAssist.</p>}
        <form onSubmit={handleSubmit} aria-busy={loading} onChange={() => setSubmitted(false)}>
            <label htmlFor="email">Adresse e-mail</label>
            <div className="entry">
                <Mail />
                <input id="email" name="email" type="email" autoComplete="username" placeholder="vous@exemple.com"
                    value={email} onChange={e => setEmail(e.target.value)} disabled={loading} required />
            </div>
            <PasswordField value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />
            <label className="remember"><input type="checkbox" checked={remember} disabled={loading}
                onChange={e => setRemember(e.target.checked)} />Mémoriser mon e-mail</label>
            {submitted && error && <p role="alert" className="notice">{error}</p>}
            <button className="client-button" type="submit" disabled={loading}>
                {loading ? <><LoaderCircle className="spin" /> Connexion en cours…</> : <>Se connecter <ArrowRight /></>}
            </button>
        </form>
        <div className="auth-switch">Pas encore de compte ? <Link to="/register" state={{ from: location.state?.from }}>Créer un compte</Link></div>
    </AuthLayout>
}
