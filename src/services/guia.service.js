
import * as guiaRepository from "../repositories/guia.repository.js";

// Validar datos del guía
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

// Obtener todos los guías
export const obtenerTodos = async () => {
    return await guiaRepository.obtenerTodos();
};

// Obtener guía por ID
export const obtenerPorId = async (id) => {
    const guia = await guiaRepository.obtenerPorId(id);

    if (!guia) {
        const error = new Error("No se encontró el guía");
        error.statusCode = 404;
        throw error;
    }

    return guia;
};

// Crear guía
export const crear = async (datos) => {
    validarDatos(datos, true);

    return await guiaRepository.crear({
        ...datos,
        correo_electronico: datos.correo_electronico.trim().toLowerCase(),
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim()
    });
};

// Actualizar guía
export const actualizar = async (id, datos) => {
    await obtenerPorId(id);

    validarDatos(datos, false);

    return await guiaRepository.actualizar(id, {
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim(),
        telefono: datos.telefono || null,
        experiencia: datos.experiencia || null,
        especialidad: datos.especialidad || null,
        matricula: datos.matricula || null,
        tarifa_base: datos.tarifa_base || null,
        descripcion: datos.descripcion || null,
        estado: datos.estado
    });
};

// Eliminar guía
export const eliminar = async (id) => {
    await obtenerPorId(id);

    return await guiaRepository.eliminar(id);
};
