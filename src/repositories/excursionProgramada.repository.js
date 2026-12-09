import { prisma } from "../db.js";

// Datos que se devolverán de cada excursión

const incluirDatos = {
    disponibilidad: {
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
    },
    servicios: {
        include: {
            servicio: true
        }
    },
    reservas: {
        select: {
            id_reserva: true,
            estado: true
        }
    }
};


// Obtener todas las excursiones

    export const obtenerTodos = async () => {
    return await prisma.excursionProgramada.findMany({
        include: incluirDatos,
        orderBy: {
            id_excursion_programada: "asc"
        }
    });
};

// Obtener excursión por ID
export const obtenerPorId = async (id) => {
    return await prisma.excursionProgramada.findUnique({
        where: {
            id_excursion_programada: Number(id)
        },
        include: incluirDatos
    });
};

// Obtener disponibilidad
export const obtenerDisponibilidadPorId = async (id) => {
    return await prisma.disponibilidad.findUnique({
        where: {
            id_disponibilidad: Number(id)
        },
        include: {
            guia: true
        }
    });
};

// Obtener los servicios seleccionados
export const obtenerServiciosPorIds = async (ids) => {
    return await prisma.servicio.findMany({
        where: {
            id_servicio: {
                in: ids.map(Number)
            }
        }
    });
};

// Comprobar qué servicios tiene asignados el guía
export const obtenerServiciosDelGuia = async (idGuia, idsServicios) => {
    return await prisma.guiaServicio.findMany({
        where: {
            id_guia: Number(idGuia),
            id_servicio: {
                in: idsServicios.map(Number)
            }
        }
    });
};

// Comprobar si el guía ya tiene una excursión ese día
export const obtenerExcursionDelGuiaPorFecha = async (
    idGuia,
    fecha,
    idExcluir = null
) => {
    return await prisma.excursionProgramada.findFirst({
        where: {
            fecha: fecha,

            disponibilidad: {
                is: {
                    id_guia: Number(idGuia)
                }
            },

            ...(idExcluir !== null && {
                id_excursion_programada: {
                    not: Number(idExcluir)
                }
            })
        }
    });
};

// Crear excursión y asociar sus servicios
export const crear = async (datos, idsServicios) => {
    return await prisma.$transaction(async (tx) => {

        const excursion = await tx.excursionProgramada.create({
            data: {
                ...datos,

                servicios: {
                    create: idsServicios.map((idServicio) => ({
                        servicio: {
                            connect: {
                                id_servicio: Number(idServicio)
                            }
                        }
                    }))
                }
            },
            include: incluirDatos
        });

        return excursion;
    });
};

// Actualizar excursión y sus servicios
export const actualizar = async (id, datos, idsServicios) => {
    return await prisma.$transaction(async (tx) => {

        // Actualizar los datos principales
        await tx.excursionProgramada.update({
            where: {
                id_excursion_programada: Number(id)
            },
            data: datos
        });

        // Reemplazar servicios solamente si fueron enviados
        if (idsServicios !== null) {

            await tx.excursionServicio.deleteMany({
                where: {
                    id_excursion_programada: Number(id)
                }
            });

            await tx.excursionServicio.createMany({
                data: idsServicios.map((idServicio) => ({
                    id_excursion_programada: Number(id),
                    id_servicio: Number(idServicio)
                }))
            });
        }

        return await tx.excursionProgramada.findUnique({
            where: {
                id_excursion_programada: Number(id)
            },
            include: incluirDatos
        });
    });
};

// Desactivar excursión
export const desactivar = async (id) => {
    return await prisma.excursionProgramada.update({
        where: {
            id_excursion_programada: Number(id)
        },
        data: {
            estado: "INACTIVO"
        }
    });
};