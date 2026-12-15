import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { randomUUID } from 'node:crypto';
import RevokedToken from '../models/RevokedToken.js';

export async function register(req, res, next) {
    const { name, email, password, role } = req.body ?? {}
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" ||
        !email.trim() || !["client", "technicien"].includes(role)) {
        return res.status(400).json({ message_error: "Vérifiez votre nom, votre adresse e-mail et votre profil." })
    }
    // Validate the original password before the model receives its hash.
    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message_error: "Le mot de passe doit contenir au moins 8 caractères." })
    }
    if (bcrypt.truncates(password)) {
        return res.status(400).json({ message_error: "Le mot de passe est trop long. Utilisez 72 octets maximum." })
    }

    try {
        const newUser = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: await bcrypt.hash(password, 10),
            role
        })
        return res.status(201).json({
            message_create: "Compte créé.",
            infoUser: { id: newUser._id, name: newUser.name }
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message_error: "Un compte existe déjà avec cette adresse e-mail." })
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message_error: "Vérifiez votre adresse e-mail." })
        }
        next(error)
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message_error: "les champs est obligations !"
            })
        }

        const convertEmail = email.trim().toLowerCase();
        const findUser = await User.findOne({ email: convertEmail })

        if (!findUser) {
            return res.status(400).json({
                message_error: "email ou mot de passe incorrect !"
            })
        }


        const deHashPassword = findUser && await bcrypt.compare(password, findUser.password)

        if (!deHashPassword) {
            return res.status(400).json({
                message_error: "email ou mot de passe incorrect ! "
            })
        }

        //partie creation de jwt
        const token = jwt.sign({
            sub: findUser._id.toString()
        }, process.env.JWT_TOKEN, { expiresIn: '1h', jwtid: randomUUID() })

        return res.status(200).json({
            message_success: "vous avez l'access a votre compte ...",
            token: token,
            name_user: findUser.name
        })
    } catch (error) {
        next(error)
    }
}

export async function logout(req, res, next) {
    try {
        await RevokedToken.updateOne(
            { tokenHash: req.auth.tokenHash },
            { $setOnInsert: { expiresAt: req.auth.expiresAt } },
            { upsert: true, runValidators: true }
        );

        return res.status(200).json({
            message_success: 'Deconnexion reussie.',
        });
    } catch (error) {
        next(error);
    }
}

export async function me(req, res){
    try{
        const user = await User.findById(req.user._id).select("name email role isAvailable location")
        if(!user){
            return res.status(404).json({
                message_error : "Introvale User !"
            })
        }
        return res.status(200).json({
            user : user
        })
    }catch(error){
        return res.status(500).json({
            message_error : "Server Error !"
        })
    }
}


export async function allUsers(req, res) {
    const allUser = await User.find().select('name')
    res.status(200).json(allUser)
}
