import { useEffect, useRef } from "react"
import L from "leaflet"
import { createMap, defaultCenter } from "./map.js"

const pin = L.divIcon({
    className: "map-pin", iconSize: [28, 28], iconAnchor: [14, 31], tooltipAnchor: [0, -20]
})

export function LocationMap({ items, label, origin }) {
    const container = useRef(null)
    useEffect(() => {
        const map = createMap(container.current)
        const bounds = []
        if (origin?.coordinates) {
            const [lng, lat] = origin.coordinates
            bounds.push([lat, lng])
            L.circleMarker([lat, lng], { radius: 9, color: "#141c35", fillColor: "white", fillOpacity: 1 })
                .bindTooltip("Ma position").addTo(map)
        }
        for (const item of items) {
            const coordinates = item.location?.coordinates
            if (!coordinates || coordinates.length !== 2) continue
            const point = [coordinates[1], coordinates[0]]
            bounds.push(point)
            const name = document.createElement("span")
            name.textContent = item.title || item.name
            if (Number.isFinite(item.distanceKm)) name.textContent += " · " + item.distanceKm.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " km"
            L.marker(point, { title: name.textContent, icon: pin }).bindTooltip(name).addTo(map)
        }
        if (bounds.length) {
            const fit = () => map.fitBounds(bounds, { padding: [38, 38], maxZoom: 15, animate: false })
            fit()
            map.on("resize", fit)
        } else {
            map.setView(defaultCenter, 12)
        }
        return () => map.remove()
    }, [items, origin])
    return <div role="region" aria-label={label} ref={container} className="map-frame isolate" />
}
