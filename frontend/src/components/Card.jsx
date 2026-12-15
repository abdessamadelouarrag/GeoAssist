import { Building2, Pencil, TriangleAlert } from "lucide-react"

export function Card({ site, onEdit, onReport }) {
    return <article className="client-panel flex h-full flex-col">
        <div className="flex gap-3 items-start flex-1 mb-5">
            <span className="site-icon"><Building2 /></span>
            <div className="min-w-0">
                <h2>{site.name}</h2>
                <p className="mt-1 text-sm text-muted">{site.address}</p>
                <p className="mt-3 text-sm font-medium">{site.sector?.label ?? "Secteur non renseigné"}
                    {!site.sector?.isActive && " · Indisponible"}
                </p>
            </div>
        </div>
        <div className="actions">
            <button className="text-link mr-auto" onClick={onEdit}><Pencil size={16} /> Modifier</button>
            {site.sector?.isActive && <button className="secondary" onClick={onReport}><TriangleAlert size={17} />Signaler une panne</button>}
        </div>
    </article>
}
