import axios from "axios";

const API_URL = "http://localhost:3000/api/auth/";

export async function registroUsuario(dniusu, mailusu, passusu) {
    try {
        const response = await axios.post(`${API_URL}registro`, { dniusu, mailusu, passusu });
        return response.data;
    } catch (error) {
        console.error("Error al registrar usuario:", error);
        throw error;
    }
}

export async function loginUsuario(usuario, password) {
    try {
        const response = await axios.post(`${API_URL}login`, { usuario, password });

        console.log("Usuario logueado", response.data);
        return response.data;
    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        throw error;
    }
}