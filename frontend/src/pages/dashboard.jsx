import { AuthContext } from "../contexts/AuthContext.jsx"
import { useContext } from "react"
import { Link, Navigate } from "react-router-dom"

export function Dashboard() {
    const { user } = useContext(AuthContext)

    if (!user) {
        return <Navigate to="/login" state={{ from: "/dashboard" }} replace />
    }

    return (
        <div className="min-h-svh">
            <header className="border-b border-[#dfe5e1] bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-10">
                    <span className="text-[23px] font-bold text-primary">
                        Geo<span className="font-normal">Assist</span>
                    </span>
                    <span className="text-sm text-muted">Tableau de bord</span>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-16">
                <h1 className="mb-7 text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl">
                    Bonjour, <span className="text-primary">{user.name_user}</span>
                </h1>

                <Link to="/sites" className="group grid overflow-hidden rounded-lg border border-[#d6dfd8] bg-white transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:grid-cols-[2fr_3fr]">
                    <div aria-hidden="true" className="relative isolate grid min-h-36 place-items-center overflow-hidden bg-[#e5ecdf] sm:min-h-52">
                        <div className="absolute -inset-16 -z-10 -rotate-12 bg-[repeating-linear-gradient(0deg,transparent_0_29px,#fafbf5_29px_34px),repeating-linear-gradient(90deg,transparent_0_51px,#fafbf5_51px_57px)]" />
                        <div className="absolute -inset-x-16 top-1/2 -z-10 h-5 -rotate-35 border-y border-[#d1d9c8] bg-[#f8f3df]" />
                        <img src="/geoassist.svg" alt="" width="48" height="48" className="rounded-xl shadow-sm" />
                    </div>
                    <div className="flex items-center justify-between gap-5 p-6 sm:p-9">
                        <div>
                            <h2 className="text-xl font-semibold">Mes sites</h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">Consulter les adresses et les secteurs de mes sites.</p>
                        </div>
                        <span aria-hidden="true" className="text-2xl text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1">→</span>
                    </div>
                </Link>
            </main>
        </div>
    )
}
