function normalize(value) {
    return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim()
}

export function searchItems(items, query) {
    const term = normalize(query)
    if (!term) return items
    return items?.filter(item => normalize([
        item.title, item.name, item.address, item.site?.name, item.site?.address, item.sector?.label
    ].join(" ")).includes(term))
}
