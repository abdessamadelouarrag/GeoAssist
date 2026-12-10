import { useContext, useEffect, useState } from "react"
import api from "../services/api.js"
import { AuthContext } from "../contexts/AuthContext";
import { Card } from "../components/Card.jsx"
import { LocationMap } from "../components/LocationMap.jsx"
import { SiteForm } from "../components/SiteForm.jsx"
import { Link, Navigate } from "react-router-dom"
import { ReportForm } from "../components/ReportForm.jsx";

export function Sites() {
    const [sites, setSites] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [lastSave, setLastSave] = useState(null)
    const [editingSite, setEditingSite] = useState(null)
    const [reportSite, setReportSite] = useState(null)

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
    }, [user?.token, lastSave])

    function handleSaved(site) {
        setLastSave({ message: `Site ${editingSite ? "modifié" : "ajouté"} · ${site.name}.` })
        setShowForm(false)
    }

    if (!user?.token) {
        return <Navigate to="/login" state={{ from: "/sites" }} replace />
    }
    return (
        <div className="min-h-svh">
            <main className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-16">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mes sites</h1>
                    {!showForm && <button
                        type="button"
                        onClick={() => {
                            setShowForm(true)
                            setEditingSite(null)
                            setReportSite(null)
                        }}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-[#264631] active:bg-[#203b2a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                        <span aria-hidden="true" className="text-xl font-normal leading-none">+</span>
                        Ajouter un site
                    </button>}
                </div>
                {showForm && <SiteForm onCancel={() => setShowForm(false)} onSaved={handleSaved} key={editingSite?._id ?? "new"} editingSite={editingSite}/>}
                {reportSite && <ReportForm key={reportSite._id} site={reportSite} onClose={() => {
                    setReportSite(current => current === reportSite ? null : current)
                }} onReported={report => {
                    setReportSite(current => current === reportSite ? null : current)
                    setLastSave({ message: `Panne signalée sur ${reportSite.name}.`, reportId: report._id })
                }} />}

                {lastSave && !showForm && !reportSite && <p role="status" className="mb-4 text-sm text-primary">{lastSave.message} {lastSave.reportId && <Link className="underline" to={`/signalements/${lastSave.reportId}`}>Voir le signalement</Link>}</p>}

                {loading && <p role="status" className="text-sm text-muted">Chargement des sites…</p>}

                {error && <p role="alert" className="rounded-lg border border-[#e4cac0] bg-white p-5 text-sm text-[#963e25]">Impossible de charger vos sites. {error}</p>}
                {!loading && !error && (sites.length > 0 ? (
                    <>
                    {!showForm && !reportSite && <LocationMap items={sites} label="Carte de mes sites" />}
                    <ul className="grid gap-5 sm:grid-cols-2">
                        {sites.map((site) => (
                            <li key={site._id}><Card site={site} onReport={() => {
                                setReportSite(site)
                                setShowForm(false)
                            }} onEdit={() => {
                                setReportSite(null)
                                setEditingSite(site)
                                setShowForm(true)
                            }}/></li>
                        ))}
                    </ul>
                    </>
                ) : (
                    <p className="rounded-lg border border-dashed border-[#c4d2c7] p-8 text-center text-sm text-muted">Aucun site pour le moment.</p>
                ))}
            </main>
        </div>
    )
}
