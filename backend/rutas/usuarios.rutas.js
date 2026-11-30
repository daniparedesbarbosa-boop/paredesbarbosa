import express from "express";
import bycrypt from "bcryptjs";
import usuario from "../modelos/usuario.js";

const router = express.Router();

//Registro de usuario con post
router.post("/registro", async (req, res) => {
    const { dniusu, mailusu, passusu } = req.body;
    if (!dniusu || !mailusu || !passusu) {
        return res.status(400).json({ message: "Todos los campos son obligatorios" });
    }

    try {
        const existeUser = await usuario.findOne({ dniusu });
        if (existeUser) {
            return res.status(400).json({ message: "El usuario ya existe" });
        } else {
            const hasheadaPassword = await bycrypt.hash(passusu, 10);
            const nuevoUsuario = new usuario({ dniusu, mailusu, passusu: hasheadaPassword });
            await nuevoUsuario.save();
            return res.status(201).json({ message: "Usuario registrado correctamente" });
        }
    } catch (error) {
        console.error("Error al registrar usuario:", error);
        return res.status(500).json({ message: "Error al registrar usuario" });
    }
});