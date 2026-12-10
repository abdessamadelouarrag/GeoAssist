import { createContext, useState, useEffect } from "react";
import api from "../services/api.js"

export const AuthContext = createContext();

export function AuthProvider({children}){
    const [user, setUser] = useState(() => {
        try {
            const savedUser = JSON.parse(sessionStorage.getItem("geoassist.user"));
            return savedUser && typeof savedUser.token === "string" && typeof savedUser.name_user === "string"
                ? savedUser
                : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null)
    const token = user?.token

    useEffect(() => {
        if (!token) return
        function expire() {
            setUser(current => current?.token === token ? null : current)
        }
        let timeout
        try {
            const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
            const expiresAt = JSON.parse(atob(payload)).exp * 1000
            timeout = setTimeout(expire, Math.max(0, expiresAt - Date.now()))
        } catch {
            expire()
        }
        const interceptor = api.interceptors.response.use(undefined, err => {
            if (err.response?.status === 401 && err.config?.headers?.Authorization === `Bearer ${token}`) expire()
            return Promise.reject(err)
        })
        return () => {
            clearTimeout(timeout)
            api.interceptors.response.eject(interceptor)
        }
    }, [token])

    useEffect(() => {
        try {
            if (user) {
                sessionStorage.setItem("geoassist.user", JSON.stringify(user));
            } else {
                sessionStorage.removeItem("geoassist.user");
            }
        } catch {
            // La connexion reste utilisable si le navigateur bloque le stockage.
        }
    }, [user]);

    const login = async (email, password) => {
        try{
            setLoading(true);
            setError(null)

            const response = await api.post("/login", {email, password})
            setUser(response.data)

            return response.data
        }catch(err){
            setError(err.response?.data?.message_error || "login failed !")
        }finally{
            setLoading(false)
        }
    }

    async function logout() {
        await api.post("/logout", {}, { headers: { Authorization: `Bearer ${token}` } })
        setUser(null)
    }

    return(
        <AuthContext.Provider value={{user, login, logout, error, loading}}>
            {children}
        </AuthContext.Provider>
    )
}
