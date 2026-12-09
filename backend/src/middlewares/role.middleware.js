export function authorizeRole(role){
    return (req,res,next) => {
        if(!req.user){
            return res.status(401).json({
                message_error : "Authontification Required !"
            })
        }
        if(req.user.role !== role){
            return res.status(403).json({
                message_error : "Error Permetion !"
            })
        }

        return next()
    }
}