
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

// Validar datos de un servicio
// En una actualización se permite conservar ambas duraciones en null.
const validarDatos = (datos, permitirDuracionVacia = false) => {

    if (
        !datos.nombre_servicio ||
        typeof datos.nombre_servicio !== "string" ||
        !datos.nombre_servicio.trim()
    ) {
        const error = new Error("El nombre del servicio es obligatorio");
        error.statusCode = 400;
        throw error;
    }

    if (
        datos.precio === undefined ||
        datos.precio === null ||
        datos.precio === "" ||
        !Number.isFinite(Number(datos.precio)) ||
        Number(datos.precio) < 0
    ) {
        const error = new Error("El precio debe ser un número válido y no negativo");
        error.statusCode = 400;
        throw error;
    }

    const min = datos.duracion_min_horas;
    const max = datos.duracion_max_horas;

    const minVacio = min === undefined || min === null || min === "";
    const maxVacio = max === undefined || max === null || max === "";
    const ambasDuracionesVacias = minVacio && maxVacio;

    if (!(permitirDuracionVacia && ambasDuracionesVacias)) {

        if (minVacio || !Number.isInteger(Number(min)) || Number(min) <= 0) {
            const error = new Error("Las horas mínimas deben ser un entero positivo");
            error.statusCode = 400;
            throw error;
        }

        if (maxVacio || !Number.isInteger(Number(max)) || Number(max) <= 0) {
            const error = new Error("Las horas máximas deben ser un entero positivo");
            error.statusCode = 400;
            throw error;
        }

        if (Number(min) > Number(max)) {
            const error = new Error("Las horas mínimas no pueden superar las máximas");
            error.statusCode = 400;
            throw error;
        }
    }

    if (!["ACTIVO", "INACTIVO"].includes(datos.estado)) {
        const error = new Error("El estado debe ser ACTIVO o INACTIVO");
        error.statusCode = 400;
        throw error;
    }
};

// Crear un servicio
export const crear = async (datos) => {
    validarDatos(datos);

    return await servicioRepository.crear({
        nombre_servicio: datos.nombre_servicio.trim(),
        descripcion: datos.descripcion || null,
        duracion_min_horas: Number(datos.duracion_min_horas),
        duracion_max_horas: Number(datos.duracion_max_horas),
        precio: Number(datos.precio),
        estado: datos.estado
    });
};

// Actualizar un servicio
export const actualizar = async (id, datos) => {
    await obtenerPorId(id);

    validarDatos(datos, true);

    return await servicioRepository.actualizar(id, {
        nombre_servicio: datos.nombre_servicio.trim(),
        descripcion: datos.descripcion || null,

        duracion_min_horas:
            datos.duracion_min_horas === undefined ||
            datos.duracion_min_horas === null ||
            datos.duracion_min_horas === ""
                ? null
                : Number(datos.duracion_min_horas),

        duracion_max_horas:
            datos.duracion_max_horas === undefined ||
            datos.duracion_max_horas === null ||
            datos.duracion_max_horas === ""
                ? null
                : Number(datos.duracion_max_horas),

        precio: Number(datos.precio),
        estado: datos.estado
    });
};

// Eliminar lógicamente un servicio
export const eliminar = async (id) => {
    await obtenerPorId(id);

    return await servicioRepository.eliminar(id);
};
