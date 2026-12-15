import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { Brand } from "../components/UI.jsx"
import api from "../services/api.js"

export function ShowUsers() {
    const { id } = useParams()
    const number = Number(id)
    if (!/^-?\d+$/.test(id) || !Number.isSafeInteger(number) || number % 2 !== 0) {
        return null
    }

    return <UserList />
}

function UserList() {
    const [users, setUsers] = useState(null)
    const [error, setError] = useState("")

    useEffect(() => {
        async function loadUsers() {
            try {
                const response = await api.get("/allUsers")
                setUsers(response.data)
            } catch {
                setError("Impossible de charger les utilisateurs.")
            }
        }

        loadUsers()
    }, [])

    return (
        <main className="client-main max-w-3xl">
            <Brand />
            <section className="client-panel mt-7">
                <h1 className="client-title mb-5">Utilisateurs</h1>
                {error && <p role="alert" className="notice">{error}</p>}
                {!users && !error && <p role="status" className="waiting">Chargement…</p>}
                {users?.length === 0 && <p className="text-muted">Aucun utilisateur.</p>}
                <ul className="divide-y divide-line">
                    {users?.map(user => <li className="py-4 font-medium" key={user._id}>{user.name}</li>)}
                </ul>
            </section>
        </main>
    )
}
