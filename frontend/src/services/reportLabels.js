export const statusLabels = {
    a_prendre_en_charge: "À prendre en charge",
    affectee: "Affectée",
    en_cours: "En cours",
    terminee: "Terminée"
}

export function formatDate(value) {
    return new Date(value).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
}
