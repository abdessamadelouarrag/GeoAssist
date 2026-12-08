import { useState, useContext } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext.jsx"

const currentYear = new Date().getFullYear()

export function Login() {
    const { login, error, loading } = useContext(AuthContext)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    //redirect a dashboard ou page pres
    const [redirect, setRedirect] = useState(false)

    const handleSubmit = async (event) => {
        event.preventDefault()
        const response = await login(email.trim(), password)
        if (response){
            setRedirect(true)
        } 
    }
    const location = useLocation()
    
    if (redirect){
        return <Navigate to={location.state?.from || "/dashboard"} replace />
    }

    return (
        <div className="flex min-h-svh flex-col">
            <header className="p-6 min-[481px]:px-10 min-[481px]:py-7">
                <a className="inline-flex items-center text-[23px] font-bold text-[#2f503a] no-underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary" href="/login" aria-label="GeoAssist, accueil">
                    Geo<span className="font-normal">Assist</span>
                </a>
            </header>

            <main className="flex flex-1 items-center justify-center px-4 pt-5 pb-10 min-[481px]:px-5 min-[481px]:pt-[30px] min-[481px]:pb-[60px]">
                <section className="w-[420px] max-w-full rounded-lg border border-[#dfe5e1] bg-white px-6 py-7 shadow-[0_3px_12px_#26332c06] min-[481px]:p-9" aria-labelledby="login-title">
                    <div>
                        <h1 className="mb-3 text-[26px] font-semibold" id="login-title">Connexion</h1>
                        <p className="text-sm leading-[1.6] text-muted">Connectez-vous à votre compte GeoAssist.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-[30px] flex flex-col gap-[22px]" aria-busy={loading}>
                        <div className="flex flex-col gap-[9px]">
                            <label className="text-sm leading-[normal] font-semibold" htmlFor="email">Adresse e-mail</label>
                            <input className="h-[46px] w-full rounded-[5px] border border-[#cfd8d2] bg-white px-3 text-base leading-[normal] text-ink placeholder:text-[#818a84] focus:outline-2 focus:outline-offset-1 focus:outline-primary disabled:cursor-wait disabled:opacity-65 min-[481px]:text-sm" id="email" name="email" type="email" placeholder="vous@exemple.com" value={email} onChange={(event) => setEmail(event.target.value)} disabled={loading} required />
                        </div>
                        <div className="flex flex-col gap-[9px]">
                            <label className="text-sm leading-[normal] font-semibold" htmlFor="password">Mot de passe</label>
                            <div className="relative">
                                <input
                                    className="h-[46px] w-full rounded-[5px] border border-[#cfd8d2] bg-white pr-[82px] pl-3 text-base leading-[normal] text-ink placeholder:text-[#818a84] focus:outline-2 focus:outline-offset-1 focus:outline-primary disabled:cursor-wait disabled:opacity-65 min-[481px]:text-sm"
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Votre mot de passe"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    disabled={loading}
                                    required
                                />
                                <button
                                    className="absolute top-px right-0.5 h-11 cursor-pointer rounded border-0 bg-transparent px-2.5 text-xs leading-[normal] text-[#42624c] hover:bg-[#f0f4f1] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-65"
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                                    aria-pressed={showPassword}
                                    disabled={loading}
                                >
                                    {showPassword ? "Masquer" : "Afficher"}
                                </button>
                            </div>
                        </div>

                        {error && <p className="rounded-[5px] bg-[#fff0ec] p-3 text-[13px] leading-normal wrap-anywhere text-[#9b3b25]">{error}</p>}

                        <button className="min-h-[46px] cursor-pointer rounded-[5px] border-0 bg-primary p-3 text-sm leading-[normal] font-semibold text-white hover:bg-[#264631] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-65" type="submit" disabled={loading}>
                            {loading ? "Connexion en cours…" : "Se connecter"}
                        </button>
                    </form>
                </section>
            </main>

            <footer className="p-5 text-center text-xs leading-[normal] text-muted">
                <span>© {currentYear} GeoAssist</span>
            </footer>
        </div>
    )
}
