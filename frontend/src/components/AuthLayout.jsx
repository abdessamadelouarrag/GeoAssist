import { useEffect, useState } from "react"
import { CircleHelp, Eye, EyeOff, LockKeyhole, MapPin } from "lucide-react"
import { Brand, Modal } from "./UI.jsx"
import "../pages/login.css"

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

export function PasswordField({ id = "password", label = "Mot de passe", creating = false, ...props }) {
    const [visible, setVisible] = useState(false)
    return <>
        <label htmlFor={id}>{label}</label>
        <div className="entry">
            <LockKeyhole />
            <input id={id} name={id} autoComplete={creating ? "new-password" : "current-password"}
                type={visible ? "text" : "password"} minLength={creating ? 8 : undefined}
                placeholder="Votre mot de passe" required {...props} />
            <button type="button" aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                aria-controls={id} aria-pressed={visible} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff /> : <Eye />}
            </button>
        </div>
    </>
}

export function AuthLayout({ title, register, children }) {
    const [help, setHelp] = useState(false)
    useEffect(() => {
        document.title = title + " | GeoAssist"
        window.scrollTo(0, 0)
    }, [title])

    return <main className={register ? "login signup" : "login"}>
        <City />
        <section className="access" aria-labelledby="login-title">
            <div className="access-top">
                <button type="button" onClick={() => setHelp(true)}><CircleHelp size={18} /> Besoin d’aide ?</button>
            </div>
            <div className="credentials">
                <h1 id="login-title">{title}</h1>
                {children}
            </div>
            <footer>© {year} GeoAssist</footer>
        </section>
        {help && <Modal title="Aide au compte" onClose={() => setHelp(false)}>
            <div className="p-6 space-y-4">
                <h3>Quel compte utiliser ?</h3>
                <p className="text-muted">Utilisez l’adresse e-mail associée à votre compte client ou technicien. Votre espace s’ouvre automatiquement après la connexion.</p>
                <h3>Mot de passe oublié ?</h3>
                <p className="text-muted">Contactez l’administrateur de votre organisation pour réinitialiser votre mot de passe.</p>
                <button className="client-button" onClick={() => setHelp(false)}>Fermer l’aide</button>
            </div>
        </Modal>}
    </main>
}
