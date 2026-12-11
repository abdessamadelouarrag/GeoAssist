export async function updatePosition(req, res, next) {
  try {
    const { location } = req.body ?? {}

    if (!location) {
      return res.status(400).json({ message: "La position est obligatoire" })
    }

    req.user.location = location
    await req.user.save()

    return res.status(200).json({
      location: req.user.location,
      locationUpdatedAt: req.user.locationUpdatedAt
    })
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Position invalide" })
    }

    next(error)
  }
}

export async function updateAvailability(req,res,next){
    try{
        const { isAvailable } = req.body ?? {}

        if(typeof isAvailable !== "boolean"){
            return res.status(400).json({
                message : "Is Available doit etre true ou false !"
            })
        }

        req.user.isAvailable = isAvailable
        await req.user.save()

        return res.status(200).json({
            isAvailable : req.user.isAvailable
        })
    }catch(error){
        next(error)
    }
}
