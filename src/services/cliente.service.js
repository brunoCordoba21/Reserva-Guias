
import * as clienteRepository from "../repositories/cliente.repository.js";

// Validar datos del cliente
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

    if (
        datos.fecha_nacimiento &&
        isNaN(Date.parse(datos.fecha_nacimiento))
    ) {
        const error = new Error("La fecha de nacimiento no es válida");
        error.statusCode = 400;
        throw error;
    }
};

// Obtener todos
export const obtenerTodos = async () => {
    return await clienteRepository.obtenerTodos();
};

// Obtener por ID
export const obtenerPorId = async (id) => {
    const cliente = await clienteRepository.obtenerPorId(id);

    if (!cliente) {
        const error = new Error("Cliente no encontrado");
        error.statusCode = 404;
        throw error;
    }

    return cliente;
};

// Crear
export const crear = async (datos) => {
    validarDatos(datos, true);

    return await clienteRepository.crear({
        ...datos,
        correo_electronico: datos.correo_electronico.trim().toLowerCase(),
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim()
    });
};

// Actualizar
export const actualizar = async (id, datos) => {
    await obtenerPorId(id);

    validarDatos(datos, false);

    return await clienteRepository.actualizar(id, {
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        dni: datos.dni.trim(),
        telefono: datos.telefono || null,
        fecha_nacimiento: datos.fecha_nacimiento || null
    });
};

// Desactivar
export const eliminar = async (id) => {
    await obtenerPorId(id);

    return await clienteRepository.eliminar(id);
};

// Activar
export const activar = async (id) => {
    await obtenerPorId(id);

    return await clienteRepository.activar(id);
};
