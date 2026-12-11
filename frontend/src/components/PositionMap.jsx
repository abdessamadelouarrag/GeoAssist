import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

export function PositionMap({ coordinates, locked, onSelect }) {
    const mapRef = useRef(null)
    useEffect(() => {
        const center = coordinates ? [coordinates[1], coordinates[0]] : [33.5731, -7.5898]
        const map = L.map(mapRef.current).setView(center, 12)
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map)

        let marker
        function placeMarker(point) {
            if (marker) {
                marker.setLatLng(point)
            } else {
                marker = L.circleMarker(point, {
                    radius: 7,
                    color: "#31573f",
                    fillOpacity: 0.8
                }).addTo(map)
            }
        }
        if (coordinates) placeMarker(center)
        map.on('click', (event) => {
            if (locked) return
            const { lat, lng } = event.latlng.wrap()
            onSelect({ latitude: lat, longitude: lng })
            placeMarker([lat, lng])
        })
        return () => map.remove()
    }, [coordinates, locked, onSelect])
    return <div ref={mapRef} className="isolate mt-3 h-64 rounded-md border border-gray-300" />
}
