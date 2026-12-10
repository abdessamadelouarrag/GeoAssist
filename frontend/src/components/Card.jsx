export function Card({ site, onEdit, onReport }) {
    return (
        <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#d6dfd8] bg-white">
            <div className="flex flex-1 items-start gap-4 p-5 sm:p-6">
                <img src="/geoassist.svg" alt="" width="40" height="40" className="shrink-0" />
                <div className="min-w-0 wrap-anywhere">
                    <h2 className="text-lg font-semibold leading-snug text-ink">{site.name}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{site.address}</p>
                    {site.hasIntervention && (
                        <p className="mt-2 text-sm text-muted">
                            Secteur et position verrouillés après signalement.
                        </p>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e1e8e1] bg-[#f7f9f6] px-5 py-3 text-sm sm:px-6">
                <p className="text-muted">Secteur · <span className="text-green-800">{site.sector?.label ?? "Non renseigné"}</span></p>
                <div className="flex flex-wrap gap-3">
                    <button className="font-bold bg-primary p-2 text-amber-50 rounded-sm cursor-pointer" type="button" onClick={onEdit}>Modifier</button>
                    {site.sector?.isActive && (
                        <button className="font-bold bg-pink-800 p-2 text-amber-50 rounded-sm cursor-pointer" type="button" onClick={onReport}>
                            Signaler une panne
                        </button>
                    )}
                </div>
            </div>
        </article>
    )
}
