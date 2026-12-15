import axios from "axios"

const api = axios.create({
    baseURL : import.meta.env.VITE_API || "/api",
    timeout : 15000,
    headers : {
        "Content-Type" : "application/json"
    }
})

export default api
