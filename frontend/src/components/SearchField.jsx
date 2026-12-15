import { Search } from "lucide-react"

export function SearchField({ value, onChange, placeholder }) {
    return <label className="quick-search">Recherche
        <span>
            <Search size={18} />
            <input type="search" className="client-field" value={value} placeholder={placeholder}
                onChange={event => onChange(event.target.value)} />
        </span>
    </label>
}
