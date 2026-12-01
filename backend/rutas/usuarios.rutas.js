import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import usuario from "../modelos/usuario.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET no está definida en el archivo .env");
}

//Registro de usuario con post
router.post("/registro", async (req, res) => {
    const dniusu = req.body.dniusu?.trim().toUpperCase();
    const mailusu = req.body.mailusu?.trim().toLowerCase();
    const passusu = req.body.passusu;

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

// INICIO DE SESIÓN

// Definimos una ruta POST para permitir que los usuarios inicien sesión.
// Se puede acceder utilizando el DNI o el correo electrónico.
router.post("/login", async (req, res) => {
  const identificador = [
    req.body?.usuario,
    req.body?.dniusu,
    req.body?.mailusu,
  ].find((valor) => typeof valor === "string" && valor.trim())?.trim();
  const passusu =
    typeof req.body?.passusu === "string"
      ? req.body.passusu
      : typeof req.body?.password === "string"
        ? req.body.password
        : "";

  // Comprobamos que se hayan introducido tanto el identificador como la contraseña.
  if (!identificador || !passusu) {
    return res.status(400).json({
      message: "Debe indicar usuario (DNI o correo) y contraseña",
    });
  }

  try {

    // Buscamos al usuario en la base de datos. Comparamos el identificador con el DNI en mayúsculas
    // o con el correo electrónico en minúsculas El operador $or permite comprobar ambas posibilidades.
    const usuarioEncontrado = await usuario.findOne({
      $or: [
        { dniusu: identificador.toUpperCase() },
        { mailusu: identificador.toLowerCase() },
      ],
    });

    // Si no encontramos ningún usuario con ese DNI o correo, error 401 (no autorizado).
    if (!usuarioEncontrado) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // Comparamos la contraseña introducida con el hash  almacenado en la base de datos mediante bcrypt.
    // bcrypt.compare comprueba si ambas contraseñas coinciden sin necesidad de descifrar el hash.
    const passwordValida = await bcrypt.compare(passusu, usuarioEncontrado.passusu);

    // Si la contraseña no es correcta, rechazamos el acceso.
    if (!passwordValida) {
      return res.status(401).json({
        message: "Credenciales incorrectas"
      });
    }

    // Si las credenciales son correctas, generamos un token JWT.
    // Este token contiene información del usuario:
    // - id: identificador del usuario en MongoDB.
    // - dniusu: DNI del usuario.
    // - mailusu: correo electrónico.
    // - rol: tipo de usuario (doctor o paciente).
    //
    // El token se firma utilizando la clave secreta JWT_SECRET
    // y tendrá una duración de 8 horas.
    const token = jwt.sign(
      {
        id: usuarioEncontrado._id,
        dniusu: usuarioEncontrado.dniusu,
        mailusu: usuarioEncontrado.mailusu,
        rol: usuarioEncontrado.rol,
      },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Si el inicio de sesión es correcto, devolvemos:
    // - Un mensaje de confirmación.
    // - El token JWT generado.
    // - El DNI del usuario.
    // - El correo electrónico.
    // - El rol asignado.
    //
    // El cliente podrá utilizar el token para identificarse
    // en futuras peticiones a rutas protegidas.
    return res.json({
      message: "Inicio de sesión correcto",
      token,
      dniusu: usuarioEncontrado.dniusu,
      mailusu: usuarioEncontrado.mailusu,
      rol: usuarioEncontrado.rol,
    });

  } catch (error) {

    // Capturamos cualquier error producido durante el inicio de sesión
    // y lo mostramos en la consola del servidor.
    console.error("Error al iniciar sesión:", error);

    // Devolvemos un error 500 si se produce un fallo interno.
    return res.status(500).json({
      message: "Error al iniciar sesión"
    });
  }
});

export default router;