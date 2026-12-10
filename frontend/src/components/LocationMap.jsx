import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

export function LocationMap({ items, label }) {
    const container = useRef(null)
    useEffect(() => {
        const map = L.map(container.current, { scrollWheelZoom: false }).setView([33.5731, -7.5898], 12)
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map)
        const bounds = []
        for (const item of items) {
            const coordinates = item.location?.coordinates
            if (!coordinates || coordinates.length !== 2) continue
            const point = [coordinates[1], coordinates[0]]
            bounds.push(point)
            const name = document.createElement("span")
            name.textContent = item.title || item.name
            L.circleMarker(point, { radius: 7, color: "#31573f", fillOpacity: 0.8 }).bindTooltip(name).addTo(map)
        }
        if (bounds.length) map.fitBounds(bounds, { padding: [25, 25], maxZoom: 15 })
        return () => map.remove()
    }, [items])
    return <div role="region" aria-label={label} ref={container} className="isolate my-5 h-60 rounded-lg border border-[#d6dfd8]" />
}
