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

    return(
        <AuthContext.Provider value={{user, login, error, loading}}>
            {children}
        </AuthContext.Provider>
    )
}
