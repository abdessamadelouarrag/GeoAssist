import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import { randomUUID } from 'node:crypto';
import RevokedToken from '../models/RevokedToken.js';

export async function register(req, res, next) {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message_error: "obligation de tout les champ !"
            })
        }

        const convertEmail = email.trim().toLowerCase()
        const findUser = await User.findOne({ email: convertEmail })

        //find user
        if (findUser) {
            return res.status(400).json({
                message_error: "il y a deja user avec se email!"
            })
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: name,
            email: email,
            password: hashPassword,
            role: role
        })

        return res.status(201).json({
            message_create: "vous avez crée un user...",
            infoUser: {
                id: newUser._id,
                name: newUser.name
            }
        })
    } catch (error) {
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
