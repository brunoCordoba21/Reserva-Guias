
import * as authRepository from "../repositories/auth.repository.js";

// Iniciar sesión
export const login = async (datos) => {

    // Validar correo
    if (!datos.correo_electronico || !datos.correo_electronico.trim()) {
        const error = new Error("El correo electrónico es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    // Validar contraseña
    if (!datos.contrasena || typeof datos.contrasena !== "string") {
        const error = new Error("La contraseña es obligatoria");
        error.statusCode = 400;
        throw error;
    }

    // Normalizar correo
    const correo = datos.correo_electronico.trim().toLowerCase();

    // Buscar usuario
    const usuario = await authRepository.buscarPorCorreo(correo);

    // Verificar credenciales
    if (!usuario || usuario.contrasena !== datos.contrasena) {
        const error = new Error("Correo electrónico o contraseña incorrectos");
        error.statusCode = 401;
        throw error;
    }

    // Verificar estado
    if (usuario.estado !== "ACTIVO") {
        const error = new Error("El usuario se encuentra inactivo");
        error.statusCode = 403;
        throw error;
    }

    // Obtener roles
    const roles = usuario.roles.map(item => item.rol.nombre_rol);

    if (roles.length === 0) {
        const error = new Error("El usuario no tiene ningún rol asignado");
        error.statusCode = 403;
        throw error;
    }

    // Determinar paneles disponibles
    const paneles = [];

    if (roles.includes("ADMIN")) paneles.push("ADMIN");
    if (roles.includes("GUIA")) paneles.push("GUIA");
    if (roles.includes("CLIENTE")) paneles.push("CLIENTE");

    // Respuesta
    return {
        mensaje: "Inicio de sesión exitoso",

        usuario: {
            id_usuario: usuario.id_usuario,
            correo_electronico: usuario.correo_electronico,
            estado: usuario.estado,
            roles,
            paneles,

            perfil: {
                guia: usuario.guia,
                cliente: usuario.cliente,
                administrador: usuario.administrador
            }
        }
    };
};
