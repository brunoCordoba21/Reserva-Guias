
import { prisma } from "../db.js";

// Obtener todas las disponibilidades
export const obtenerTodos = async () => {
    return await prisma.disponibilidad.findMany({
        include: {
            guia: {
                select: {
                    id_guia: true,
                    nombre: true,
                    apellido: true,
                    estado: true
                }
            }
        },
        orderBy: {
            id_disponibilidad: "asc"
        }
    });
};

// Obtener disponibilidad por ID
export const obtenerPorId = async (id) => {
    return await prisma.disponibilidad.findUnique({
        where: {
            id_disponibilidad: Number(id)
        },
        include: {
            guia: {
                select: {
                    id_guia: true,
                    nombre: true,
                    apellido: true,
                    estado: true
                }
            }
        }
    });
};

// Comprobar si existe el guía
export const obtenerGuiaPorId = async (idGuia) => {
    return await prisma.guia.findUnique({
        where: {
            id_guia: Number(idGuia)
        }
    });
};

// Crear disponibilidad
export const crear = async (datos) => {
    return await prisma.disponibilidad.create({
        data: datos,
        include: {
            guia: {
                select: {
                    id_guia: true,
                    nombre: true,
                    apellido: true
                }
            }
        }
    });
};

// Actualizar disponibilidad
export const actualizar = async (id, datos) => {
    return await prisma.disponibilidad.update({
        where: {
            id_disponibilidad: Number(id)
        },
        data: datos,
        include: {
            guia: {
                select: {
                    id_guia: true,
                    nombre: true,
                    apellido: true
                }
            }
        }
    });
};

// Buscar disponibilidad de un guía para un día determinado
export const obtenerPorGuiaYDia = async (idGuia, diaSemana, idExcluir = null) => {

    return await prisma.disponibilidad.findFirst({
        where: {
            id_guia: Number(idGuia),
            dia_semana: diaSemana,

            ...(idExcluir !== null && {
                id_disponibilidad: {
                    not: Number(idExcluir)
                }
            })
        }
    });
};

// Desactivar disponibilidad
export const desactivar = async (id) => {
    return await prisma.disponibilidad.update({
        where: {
            id_disponibilidad: Number(id)
        },
        data: {
            estado: "INACTIVO"
        }
    });
};
