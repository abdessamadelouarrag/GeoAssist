import { useEffect, useRef } from "react"
import L from "leaflet"
import { createMap, defaultCenter } from "./map.js"

export function PositionMap({ coordinates, locked, onSelect }) {
    const mapRef = useRef(null)
    useEffect(() => {
        const center = coordinates ? [coordinates[1], coordinates[0]] : defaultCenter
        const map = createMap(mapRef.current).setView(center, 12)

        let marker
        function placeMarker(point) {
            if (marker) {
                marker.setLatLng(point)
            } else {
                marker = L.circleMarker(point, {
                    radius: 7,
                    color: "#5146e5",
                    fillOpacity: 0.8
                }).addTo(map)
            }
        }
        if (coordinates) placeMarker(center)
        function select(point) {
            const { lat, lng } = point.wrap()
            onSelect({ latitude: lat, longitude: lng })
            placeMarker([lat, lng])
        }
        if (!locked) {
            map.on("click", event => select(event.latlng))
            map.on("keydown", ({ originalEvent }) => {
                if (originalEvent.key === "Enter" && originalEvent.target === mapRef.current) {
                    originalEvent.preventDefault()
                    select(map.getCenter())
                }
            })
        }
        return () => map.remove()
    }, [coordinates, locked, onSelect])
    return <>
        <div role="region" aria-label="Position sur la carte" ref={mapRef}
            className={`isolate mt-3 h-60 rounded-xl border border-line ${locked ? "" : "pick-position"}`} />
        {!locked && <p className="keyboard-tip text-sm mt-2 text-muted">Déplacez la carte avec les flèches, puis appuyez sur Entrée pour sélectionner le centre.</p>}
    </>
}
