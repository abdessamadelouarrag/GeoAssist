import L from "leaflet"
import "leaflet/dist/leaflet.css"

export const defaultCenter = [33.5731, -7.5898]

export function createMap(container) {
    const map = L.map(container, {
        scrollWheelZoom: false,
        // Leaflet can finish a zoom transition after a route has unmounted.
        zoomAnimation: false,
        trackResize: false,
        maxZoom: 19
    })
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map)

    const retry = L.DomUtil.create("button", "map-retry", container)
    retry.type = "button"
    retry.hidden = true
    retry.textContent = "Carte indisponible · Réessayer"
    L.DomEvent.disableClickPropagation(retry)
    retry.onclick = () => {
        retry.hidden = true
        tiles.redraw()
    }
    tiles.on("tileerror", () => { retry.hidden = false })
    tiles.on("tileload", () => { retry.hidden = true })

    const resize = new ResizeObserver(() => map.invalidateSize())
    resize.observe(container)
    map.on("unload", () => {
        resize.disconnect()
        retry.remove()
    })
    return map
}
