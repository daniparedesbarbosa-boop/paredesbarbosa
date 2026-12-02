import express from "express";
import fs from "fs";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import usuario from "./modelos/usuario.js";
import pacientesRutas from "./rutas/pacientes.rutas.js"; //importa el modelo del paciente y todas las funciones asociadas
import doctoresRutas from "./rutas/doctores.rutas.js"; //importa el modelo del doctor y todas las funciones asociadas
import citasRutas from "./rutas/citas.rutas.js";
import usuariosRutas from "./rutas/usuarios.rutas.js";

//Crear la aplicacion express
const app = express();
app.use(cors());
// Asegura que las respuestas de texto se interpreten siempre como UTF-8.
app.use((req, res, next) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  next();
});
//Para que pueda leer json
app.use(express.json());
//Usa el modelo del paciente
app.use("/api/pacientes", pacientesRutas); 
//Usa el modelo del doctor
app.use("/api/doctores", doctoresRutas);
app.use("/api/citas", citasRutas);
app.use("/api/auth", usuariosRutas);

//Usa el puerto definido en el archivo .env o el puerto 3000 si no se define
const PORT = process.env.PORT || 3000;

const MONGO_URI = process.env.MONGO_URI;

//Ruta de la API para obtener proincias y municipios
app.get('/api/municipios', (req, res) => {
  console.log("Petición recibida");

  // Leer el archivo JSON
  const datos = fs.readFileSync("./backend/data/municipios.json", "utf-8");

  // Convertir el contenido del archivo a un objeto JavaScript
  const datosJSON = JSON.parse(datos);

  // Enviar la respuesta como respuesta al cliente
  res.json(datosJSON);
});

app.get('/api/especialidades', (req, res) => {
  console.log("Petición recibida");

  // Leer el archivo JSON
  const datos = fs.readFileSync("./backend/data/especialidades.json", "utf-8");

  // Convertir el contenido del archivo a un objeto JavaScript
  const datosJSON = JSON.parse(datos);

  // Enviar la respuesta como respuesta al cliente
  res.json(datosJSON);
});

async function creaAdmin() {
  const existeAdmin = await usuario.findOne({ rol: "admin" });

  if (!existeAdmin) {
    const passHash = await bcrypt.hash("admin123", 10);
    await usuario.create({
      dniusu: "99999999R",
      mailusu: "admin@sanidadteis.com",
      passusu: passHash,
      rol: "admin"
    });
    console.log("Usuario admin creado por defecto");
  }
}

// Iniciar el servidor en el puerto 3000
async function iniciarServer() {
  try {
    //Conectamos con mongoDB
    await mongoose.connect(MONGO_URI);
    console.log("Conexión exitosa a MongoDB");

    await creaAdmin();

    app.listen(PORT, () => {
      console.log(`Servidor funcionando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al conectar con MongoDB:", error);
    process.exitCode = 1;
  }
}

iniciarServer();
