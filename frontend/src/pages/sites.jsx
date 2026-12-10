import { useContext, useEffect, useState } from "react"
import api from "../services/api.js"
import { AuthContext } from "../contexts/AuthContext";
import { Card } from "../components/Card.jsx"
import { SiteForm } from "../components/SiteForm.jsx"
import { Link, Navigate } from "react-router-dom"

export function Sites() {
    const [sites, setSites] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [createdSite, setCreatedSite] = useState(null)

    const { user } = useContext(AuthContext);

    useEffect(() => {
        const controller = new AbortController()
        async function showSites() {
            try {
                setLoading(true)
                setError('')
                const response = await api.get('/mySites', {
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    }
                })
                setSites(response.data.mySites)
            } catch (error) {
                if (!controller.signal.aborted) setError(error.message)
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }
        if (user?.token) showSites()
        return () => controller.abort()
    }, [user?.token, createdSite])

    function handleCreated(site) {
        setCreatedSite(site)
        setShowForm(false)
    }

    if (!user?.token) {
        return <Navigate to="/login" state={{ from: "/sites" }} replace />
    }
    return (
        <div className="min-h-svh">
            <header className="border-b border-[#dfe5e1] bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
                    <span className="text-[23px] font-bold text-primary">Geo<span className="font-normal">Assist</span></span>
                    <Link to="/dashboard" className="rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                        <span aria-hidden="true">← </span>Tableau de bord
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-16">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mes sites</h1>
                    {!showForm && <button
                        type="button"
                        onClick={() => setShowForm(true)}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#264631] active:bg-[#203b2a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                        <span aria-hidden="true" className="text-xl font-normal leading-none">+</span>
                        Ajouter un site
                    </button>}
                </div>
                {showForm && <SiteForm onCancel={() => setShowForm(false)} onCreated={handleCreated} />}
                {createdSite && !showForm && <p role="status" className="mb-4 text-sm text-primary">Site ajouté : {createdSite.name}.</p>}
                {loading && <p role="status" className="text-sm text-muted">Chargement des sites…</p>}
                {error && <p role="alert" className="rounded-lg border border-[#e4cac0] bg-white p-5 text-sm text-[#963e25]">Impossible de charger vos sites. {error}</p>}
                {!loading && !error && (sites.length > 0 ? (
                    <ul className="grid gap-5 sm:grid-cols-2">
                        {sites.map((site) => (
                            <li key={site._id}><Card site={site} /></li>
                        ))}
                    </ul>
                ) : (
                    <p className="rounded-lg border border-dashed border-[#c4d2c7] p-8 text-center text-sm text-muted">Aucun site pour le moment.</p>
                ))}
            </main>
        </div>
    )
}
