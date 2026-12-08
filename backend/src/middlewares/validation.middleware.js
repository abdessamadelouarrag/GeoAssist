import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { createHash } from 'node:crypto';
import RevokedToken from '../models/RevokedToken.js';

export async function verifyToken(req, res, next) {
    const authorization = req.get("authorization");
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;

    if (!token) {
        return res.status(401).json({
            message_error: "token manquant !"
        })
    }
    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_TOKEN)
        if (typeof payload === "string" || !payload.sub || !Number.isFinite(payload.exp)) {
            return res.status(401).json({
                message_error: "token invalide !"
            })
        }

    } catch {
        return res.status(401).json({ message: "Token invalide ou expire !" });
    }

    try {
        const tokenHash = createHash('sha256').update(token).digest('hex');
        if (await RevokedToken.exists({ tokenHash })) {
            return res.status(401).json({ message_error: 'Token revoque. Reconnectez-vous.' });
        }

        const user = await User.findById(payload.sub).select("-password");

        if (!user) {
            return res.status(401).json({
                message_error: "introvable user !"
            })
        }

        req.user = user
        req.auth = { tokenHash, expiresAt: new Date(payload.exp * 1000) };
        next();
        
    } catch (error) {
        next(error);
    }
}
