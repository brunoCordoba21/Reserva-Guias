import * as servicioRepository from "../repositories/servicio.repository.js";

// Obtener todos los servicios
export const obtenerTodos = async () => {
    return await servicioRepository.obtenerTodos();
};

// Obtener un servicio por ID
export const obtenerPorId = async (id) => {
    const servicio = await servicioRepository.obtenerPorId(id);

    if (!servicio) {
        const error = new Error("No se encontró el servicio");
        error.statusCode = 404;
        throw error;
    }

    return servicio;
};

// Crear un servicio
export const crear = async (datos) => {
    if (!datos.nombre_servicio || typeof datos.nombre_servicio !== "string" || !datos.nombre_servicio.trim()) {
        const error = new Error("El nombre del servicio es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    if (datos.precio === undefined || datos.precio === null || datos.precio === "" || !Number.isFinite(Number(datos.precio)) || Number(datos.precio) < 0) {
        const error = new Error("El precio debe ser un número válido y no negativo");
        error.statusCode = 400;
        throw error;
    }

    if (datos.duracion !== undefined && datos.duracion !== null && (!Number.isInteger(Number(datos.duracion)) || Number(datos.duracion) <= 0)) {
        const error = new Error("La duración debe ser un número entero positivo");
        error.statusCode = 400;
        throw error;
    }

    if (!["ACTIVO", "INACTIVO"].includes(datos.estado)) {
        const error = new Error("El estado debe ser ACTIVO o INACTIVO");
        error.statusCode = 400;
        throw error;
    }

    return await servicioRepository.crear({
        nombre_servicio: datos.nombre_servicio.trim(),
        descripcion: datos.descripcion || null,
        duracion: datos.duracion ? Number(datos.duracion) : null,
        precio: Number(datos.precio),
        estado: datos.estado
    });
};

// Actualizar un servicio
export const actualizar = async (id, datos) => {
    await obtenerPorId(id);

    if (!datos.nombre_servicio || typeof datos.nombre_servicio !== "string" || !datos.nombre_servicio.trim()) {
        const error = new Error("El nombre del servicio es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    if (datos.precio === undefined || datos.precio === null || datos.precio === "" || !Number.isFinite(Number(datos.precio)) || Number(datos.precio) < 0) {
        const error = new Error("El precio debe ser un número válido y no negativo");
        error.statusCode = 400;
        throw error;
    }

    if (datos.duracion !== undefined && datos.duracion !== null && (!Number.isInteger(Number(datos.duracion)) || Number(datos.duracion) <= 0)) {
        const error = new Error("La duración debe ser un número entero positivo");
        error.statusCode = 400;
        throw error;
    }

    if (!["ACTIVO", "INACTIVO"].includes(datos.estado)) {
        const error = new Error("El estado debe ser ACTIVO o INACTIVO");
        error.statusCode = 400;
        throw error;
    }

    return await servicioRepository.actualizar(id, {
        nombre_servicio: datos.nombre_servicio.trim(),
        descripcion: datos.descripcion || null,
        duracion: datos.duracion ? Number(datos.duracion) : null,
        precio: Number(datos.precio),
        estado: datos.estado
    });
};

// Eliminar un servicio
export const eliminar = async (id) => {
    await obtenerPorId(id);
    return await servicioRepository.eliminar(id);
};