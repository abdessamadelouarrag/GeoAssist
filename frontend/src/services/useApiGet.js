import { useContext, useEffect, useState } from "react"
import { AuthContext } from "../contexts/AuthContext.jsx"
import api from "./api.js"

export function useApiGet(path) {
    const { user } = useContext(AuthContext)
    const token = user?.token
    const [version, setVersion] = useState(0)
    const [result, setResult] = useState(null)

    useEffect(() => {
        if (!token || !path) return
        const controller = new AbortController()
        api.get(path, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
            .then(({ data }) => setResult({ path, token, version, data }))
            .catch(err => {
                if (!controller.signal.aborted) {
                    setResult({ path, token, version, error: err.response?.data?.message_error || "Chargement impossible. Réessayez." })
                }
            })
        return () => controller.abort()
    }, [path, token, version])

    const current = result?.path === path && result.token === token && result.version === version ? result : null
    return { data: current?.data, error: current?.error, loading: !current, reload: () => setVersion(v => v + 1) }
}
