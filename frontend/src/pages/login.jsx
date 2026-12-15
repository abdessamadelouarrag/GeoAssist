import { useContext, useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { ArrowRight, CircleHelp, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, MapPin } from "lucide-react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import { Brand, Modal } from "../components/UI.jsx"
import "./login.css"

const slides = [
    ["Vos interventions,", "en un seul endroit.", "Localisez vos sites, signalez une panne et suivez chaque étape de sa résolution."],
    ["Vos sites,", "sur la carte.", "Retrouvez les adresses et les secteurs de vos sites pour signaler une panne au bon endroit."],
    ["Chaque étape,", "à portée de main.", "Consultez les notes du technicien et l’historique de chaque intervention."]
]

function City() {
    const [index, setIndex] = useState(0)
    const [first, second, description] = slides[index]
    return <aside className="city">
        <Brand />
        <div className="city-copy" aria-live="polite" key={index}>
            <p className="slogan">{first}<br />{second}</p>
            <p>{description}</p>
        </div>
        <div className="city-bottom">
            <div className="slides" role="group" aria-label="Présentation">
                {slides.map(([title, end], i) => <button type="button" key={title} aria-label={title + " " + end}
                    aria-pressed={index === i} onClick={() => setIndex(i)} />)}
            </div>
            <span><MapPin size={15} /> Casablanca, Maroc</span>
        </div>
    </aside>
}

const year = new Date().getFullYear()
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
    const [email, setEmail] = useState(savedEmail)
    const [remember, setRemember] = useState(Boolean(email))
    const [password, setPassword] = useState("")
    const [visible, setVisible] = useState(false)
    const [help, setHelp] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    useEffect(() => { document.title = "Connexion | GeoAssist" }, [])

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

    return <main className="login">
        <City />
        <section className="access" aria-labelledby="login-title">
            <div className="access-top">
                <button type="button" onClick={() => setHelp(true)}><CircleHelp size={18} /> Besoin d’aide ?</button>
            </div>
            <div className="credentials">
                <h1 id="login-title">Connexion</h1>
                <p>Connectez-vous à votre espace GeoAssist.</p>
                <form onSubmit={handleSubmit} aria-busy={loading} onChange={() => setSubmitted(false)}>
                    <label htmlFor="email">Adresse e-mail</label>
                    <div className="entry">
                        <Mail />
                        <input id="email" name="email" type="email" autoComplete="username" placeholder="vous@exemple.com"
                            value={email} onChange={e => setEmail(e.target.value)} disabled={loading} required />
                    </div>
                    <label htmlFor="password">Mot de passe</label>
                    <div className="entry">
                        <LockKeyhole />
                        <input id="password" name="password" autoComplete="current-password" type={visible ? "text" : "password"}
                            placeholder="Votre mot de passe" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} required />
                        <button type="button" aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                            aria-pressed={visible} onClick={() => setVisible(!visible)}>
                            {visible ? <EyeOff /> : <Eye />}
                        </button>
                    </div>
                    <label className="remember"><input type="checkbox" checked={remember} disabled={loading}
                        onChange={e => setRemember(e.target.checked)} />Mémoriser mon e-mail</label>
                    {submitted && error && <p role="alert" className="notice">{error}</p>}
                    <button className="client-button" type="submit" disabled={loading}>
                        {loading ? <><LoaderCircle className="spin" /> Connexion en cours…</> : <>Se connecter <ArrowRight /></>}
                    </button>
                </form>
            </div>
            <footer>© {year} GeoAssist</footer>
        </section>
        {help && <Modal title="Aide à la connexion" onClose={() => setHelp(false)}>
            <div className="p-6 space-y-4">
                <h3>Quel compte utiliser ?</h3>
                <p className="text-muted">Utilisez l’adresse e-mail associée à votre compte client ou technicien. Votre espace s’ouvre automatiquement après la connexion.</p>
                <h3>Mot de passe oublié ?</h3>
                <p className="text-muted">Contactez l’administrateur de votre organisation pour réinitialiser votre mot de passe.</p>
                <button className="client-button" onClick={() => setHelp(false)}>Retour à la connexion</button>
            </div>
        </Modal>}
    </main>
}
