export function Card({ site }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-[#d6dfd8] bg-white">
      <div className="flex flex-1 items-start gap-4 p-5 sm:p-6">
        <img src="/geoassist.svg" alt="" width="40" height="40" className="shrink-0" />
        <div className="min-w-0 wrap-anywhere">
          <h2 className="text-lg font-semibold leading-snug text-ink">{site.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{site.address}</p>
        </div>
      </div>
      <dl className="flex items-baseline justify-between gap-4 border-t border-[#e1e8e1] bg-[#f7f9f6] px-5 py-3 text-sm sm:px-6">
        <dt className="text-muted">Secteur</dt>
        <dd className="text-right font-medium text-primary wrap-anywhere">{site.sector?.label ?? "Non renseigné"}</dd>
      </dl>
    </article>
  )
}
