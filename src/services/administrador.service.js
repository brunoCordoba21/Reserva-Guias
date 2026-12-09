
import * as administradorRepository from "../repositories/administrador.repository.js";

// Validar datos
const validarDatos = (datos, esCreacion = true) => {

    if (esCreacion) {
        if (!datos.correo_electronico || !datos.correo_electronico.trim()) {
            const error = new Error("El correo electrónico es obligatorio");
            error.statusCode = 400;
            throw error;
        }

        if (!datos.contrasena || !datos.contrasena.trim()) {
            const error = new Error("La contraseña es obligatoria");
            error.statusCode = 400;
            throw error;
        }
    }

    if (!datos.nombre || !datos.nombre.trim()) {
        const error = new Error("El nombre es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    if (!datos.apellido || !datos.apellido.trim()) {
        const error = new Error("El apellido es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    if (!datos.dni || !datos.dni.trim()) {
        const error = new Error("El DNI es obligatorio");
        error.statusCode = 400;
        throw error;
    }
};

// Obtener todos
export const obtenerTodos = async () => {
    return await administradorRepository.obtenerTodos();
};

// Obtener por ID
export const obtenerPorId = async (id) => {
    const administrador = await administradorRepository.obtenerPorId(id);

    if (!administrador) {
        const error = new Error("Administrador no encontrado");
        error.statusCode = 404;
        throw error;
    }

    return administrador;
};

// Crear
export const crear = async (datos) => {
    validarDatos(datos, true);

    return await administradorRepository.crear({
        ...datos,
        correo_electronico: datos.correo_electronico.trim().toLowerCase(),
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim()
    });
};

// Actualizar
export const actualizar = async (id, datos) => {
    validarDatos(datos, false);

    await obtenerPorId(id);

    return await administradorRepository.actualizar(id, {
        ...datos,
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim()
    });
};

// Eliminar
export const eliminar = async (id) => {
    await obtenerPorId(id);

    return await administradorRepository.eliminar(id);
};
