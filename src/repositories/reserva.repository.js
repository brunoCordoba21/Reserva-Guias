
import { prisma } from "../db.js";

// =====================================
// CREAR RESERVA
// =====================================

export const crear = async (datos) => {

    return await prisma.$transaction(async (tx) => {

        const excursion = await tx.excursionProgramada.findUnique({
            where: {
                id_excursion_programada: datos.id_excursion_programada
            },
            include: {
                disponibilidad: {
                    include: {
                        guia: true
                    }
                }
            }
        });

        if (!excursion) {
            const error = new Error("La excursión no existe");
            error.statusCode = 404;
            throw error;
        }

        // Comprobar que no esté reservada
        const reservaExistente = await tx.reserva.findFirst({
            where: {
                id_excursion_programada: datos.id_excursion_programada,
                estado: {
                    not: "CANCELADA"
                }
            }
        });

        if (reservaExistente) {
            const error = new Error("Esta fecha ya está reservada");
            error.statusCode = 409;
            throw error;
        }

        // Comprobar que el guía no tenga otra excursión reservada ese día
        const reservaGuia = await tx.reserva.findFirst({
            where: {
                estado: {
                    not: "CANCELADA"
                },
                excursion_programada: {
                    fecha: excursion.fecha,
                    disponibilidad: {
                        id_guia: excursion.disponibilidad.id_guia
                    }
                }
            }
        });

        if (reservaGuia) {
            const error = new Error(
                "El guía ya tiene una reserva para esa fecha"
            );
            error.statusCode = 409;
            throw error;
        }

        const reserva = await tx.reserva.create({
            data: {
                id_cliente: datos.id_cliente,
                id_usuario: datos.id_usuario,
                id_excursion_programada: datos.id_excursion_programada,
                cantidad_personas: datos.cantidad_personas,
                estado: "PENDIENTE"
            },
            include: {
                cliente: true,
                excursion_programada: {
                    include: {
                        disponibilidad: {
                            include: {
                                guia: true
                            }
                        },
                        servicios: {
                            include: {
                                servicio: true
                            }
                        }
                    }
                }
            }
        });

        await tx.historialReservas.create({
            data: {
                id_reserva: reserva.id_reserva,
                estado_anterior: null,
                estado_nuevo: "PENDIENTE",
                observaciones: "Reserva creada"
            }
        });

        return reserva;
    });
};

// =====================================
// OBTENER TODAS
// =====================================

export const obtenerTodas = async () => {

    return await prisma.reserva.findMany({
        include: {
            cliente: true,
            excursion_programada: {
                include: {
                    disponibilidad: {
                        include: {
                            guia: true
                        }
                    },
                    servicios: {
                        include: {
                            servicio: true
                        }
                    }
                }
            }
        },
        orderBy: {
            id_reserva: "desc"
        }
    });
};

// =====================================
// OBTENER POR ID
// =====================================

export const obtenerPorId = async (id) => {

    return await prisma.reserva.findUnique({
        where: {
            id_reserva: Number(id)
        },
        include: {
            cliente: true,
            excursion_programada: {
                include: {
                    disponibilidad: {
                        include: {
                            guia: true
                        }
                    },
                    servicios: {
                        include: {
                            servicio: true
                        }
                    }
                }
            }
        }
    });
};

// =====================================
// OBTENER POR CLIENTE
// =====================================

export const obtenerPorCliente = async (idCliente) => {

    return await prisma.reserva.findMany({
        where: {
            id_cliente: Number(idCliente)
        },
        include: {
            excursion_programada: {
                include: {
                    disponibilidad: {
                        include: {
                            guia: true
                        }
                    },
                    servicios: {
                        include: {
                            servicio: true
                        }
                    }
                }
            }
        },
        orderBy: {
            id_reserva: "desc"
        }
    });
};

// =====================================
// CANCELAR RESERVA
// =====================================

export const cancelar = async (id) => {

    return await prisma.$transaction(async (tx) => {

        const reserva = await tx.reserva.findUnique({
            where: {
                id_reserva: Number(id)
            }
        });

        if (!reserva) {
            const error = new Error("La reserva no existe");
            error.statusCode = 404;
            throw error;
        }

        if (reserva.estado === "CANCELADA") {
            const error = new Error("La reserva ya está cancelada");
            error.statusCode = 400;
            throw error;
        }

        const actualizada = await tx.reserva.update({
            where: {
                id_reserva: Number(id)
            },
            data: {
                estado: "CANCELADA"
            }
        });

        await tx.historialReservas.create({
            data: {
                id_reserva: Number(id),
                estado_anterior: reserva.estado,
                estado_nuevo: "CANCELADA",
                observaciones: "Reserva cancelada"
            }
        });

        return actualizada;
    });
};
