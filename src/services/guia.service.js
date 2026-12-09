
import * as guiaRepository from "../repositories/guia.repository.js";
import { prisma } from "../db.js";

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

    if (
        datos.estado !== undefined &&
        !["ACTIVO", "INACTIVO"].includes(datos.estado)
    ) {
        const error = new Error("El estado debe ser ACTIVO o INACTIVO");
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

// Desactivar guía
export const eliminar = async (id) => {
    await obtenerPorId(id);

    return await guiaRepository.eliminar(id);
};

// =====================================
// ASIGNAR SERVICIOS A UN GUÍA
// =====================================

export const asignarServicios = async (id, datos) => {

    const idGuia = Number(id);

    if (!Number.isInteger(idGuia) || idGuia <= 0) {
        const error = new Error("El ID del guía no es válido");
        error.statusCode = 400;
        throw error;
    }

    if (!Array.isArray(datos.servicios) || datos.servicios.length === 0) {
        const error = new Error("Debe enviar al menos un servicio");
        error.statusCode = 400;
        throw error;
    }

    const servicios = datos.servicios.map(Number);

    if (servicios.some(id => !Number.isInteger(id) || id <= 0)) {
        const error = new Error("Los IDs de servicios deben ser números positivos");
        error.statusCode = 400;
        throw error;
    }

    const serviciosUnicos = [...new Set(servicios)];

    const guia = await obtenerPorId(idGuia);

    if (guia.estado !== "ACTIVO") {
        const error = new Error("No se pueden asignar servicios a un guía inactivo");
        error.statusCode = 400;
        throw error;
    }

    const serviciosExistentes = await prisma.servicio.findMany({
        where: {
            id_servicio: {
                in: serviciosUnicos
            },
            estado: "ACTIVO"
        },
        select: {
            id_servicio: true
        }
    });

    if (serviciosExistentes.length !== serviciosUnicos.length) {
        const error = new Error("Uno o más servicios no existen o están inactivos");
        error.statusCode = 400;
        throw error;
    }

    return await guiaRepository.asignarServicios(idGuia, serviciosUnicos);
};

// =====================================
// OBTENER GUÍAS POR SERVICIO
// =====================================

export const obtenerPorServicio = async (id) => {

    const idServicio = Number(id);

    if (!Number.isInteger(idServicio) || idServicio <= 0) {
        const error = new Error("El ID del servicio no es válido");
        error.statusCode = 400;
        throw error;
    }

    const servicio = await prisma.servicio.findUnique({
        where: {
            id_servicio: idServicio
        }
    });

    if (!servicio || servicio.estado !== "ACTIVO") {
        const error = new Error("No se encontró un servicio activo con ese ID");
        error.statusCode = 404;
        throw error;
    }

    return await guiaRepository.obtenerPorServicio(idServicio);
};
