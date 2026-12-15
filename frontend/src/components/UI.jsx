import { useLayoutEffect, useRef } from "react"
import { AlertCircle, ArrowRight, ChevronRight, ClipboardList, LoaderCircle, X } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { formatDate, statusLabels } from "../services/reportLabels.js"

export function Brand() {
    return <span className="brand"><img width="34" height="38" src="/geoassist.svg" alt="" />GeoAssist</span>
}

export function PageHeading({ title, subtitle, children }) {
    return <header className="page-head">
        <div><h1 className="client-title">{title}</h1>
            {subtitle && <p className="text-muted mt-1">{subtitle}</p>}
        </div>
        {children}
    </header>
}

export function Modal({ title, onClose, children, wide }) {
    const ref = useRef(null)
    useLayoutEffect(() => {
        const dialog = ref.current
        dialog.showModal()
        return () => dialog.close()
    }, [])
    return <dialog ref={ref} aria-label={title} className={wide ? "wide" : ""}
        onCancel={event => {
            event.preventDefault()
            onClose()
        }}>
        <div className="modal-head">
            <h2>{title}</h2>
            <button type="button" className="icon-button" aria-label="Fermer" onClick={onClose}><X /></button>
        </div>
        {children}
    </dialog>
}

export function RequestState({ request }) {
    if (request.loading) return <p role="status" className="waiting"><LoaderCircle className="spin" /> Chargement…</p>
    if (request.error) return <div role="alert" className="notice"><AlertCircle /> {request.error}
        <button className="text-link" onClick={request.reload}>Réessayer</button></div>
    return null
}

export function Empty({ children }) {
    return <div className="empty"><ClipboardList />{children}</div>
}

export function Status({ value }) {
    return <span className={"status " + value}>{statusLabels[value]}</span>
}

export function ReportList({ items, missions }) {
    const location = useLocation()
    return <ul className="rows">
        {items.map(item => <li key={item._id}>
            <Link to={`${missions ? "/missions" : "/signalements"}/${item._id}`}
                state={{ from: location.pathname + location.search }}>
                <div className="min-w-0">
                    <h3>{item.title}</h3>
                    <p>{[item.site?.name, item.sector?.label, formatDate(item.createdAt)].filter(Boolean).join(" · ")}</p>
                </div>
                <Status value={item.status} /><ChevronRight className="text-muted" />
            </Link>
        </li>)}
    </ul>
}

export function MoreLink({ to, children }) {
    return <Link className="text-link" to={to}>{children}<ArrowRight size={16} /></Link>
}
