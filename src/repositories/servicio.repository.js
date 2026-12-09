
import { prisma } from "../db.js";

// Obtener todos los servicios
export const obtenerTodos = async () => {
    return await prisma.servicio.findMany({
        orderBy: {
            id_servicio: "asc"
        }
    });
};

// Obtener un servicio por su ID
export const obtenerPorId = async (id) => {
    return await prisma.servicio.findUnique({
        where: {
            id_servicio: Number(id)
        }
    });
};

// Crear un servicio
export const crear = async (datos) => {
    return await prisma.servicio.create({
        data: {
            nombre_servicio: datos.nombre_servicio,
            descripcion: datos.descripcion,
            duracion_min_horas: datos.duracion_min_horas,
            duracion_max_horas: datos.duracion_max_horas,
            precio: datos.precio,
            estado: datos.estado
        }
    });
};

// Actualizar un servicio
export const actualizar = async (id, datos) => {
    return await prisma.servicio.update({
        where: {
            id_servicio: Number(id)
        },
        data: {
            nombre_servicio: datos.nombre_servicio,
            descripcion: datos.descripcion,
            duracion_min_horas: datos.duracion_min_horas,
            duracion_max_horas: datos.duracion_max_horas,
            precio: datos.precio,
            estado: datos.estado
        }
    });
};

// Eliminar lógicamente un servicio
export const eliminar = async (id) => {
    return await prisma.servicio.update({
        where: {
            id_servicio: Number(id)
        },
        data: {
            estado: "INACTIVO"
        }
    });
};
