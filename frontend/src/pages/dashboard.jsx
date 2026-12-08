import { AuthContext } from "../contexts/AuthContext.jsx"
import { useContext } from "react"
import { Navigate } from "react-router-dom"

export function Dashboard() {
    const { user } = useContext(AuthContext)

    if (!user) {
        return <Navigate to="/login" state={{ from: "/dashboard" }} replace />
    }

    return (
        <>
            <h1>HELLO <span className="text-amber-700 font-bold">{user.name_user}</span></h1>
        </>
    )
}
