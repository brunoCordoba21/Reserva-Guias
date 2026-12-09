
import { prisma } from "../db.js";

// Obtener todos los guías
export const obtenerTodos = async () => {
    return await prisma.guia.findMany({
        orderBy: {
            id_guia: "asc"
        },
        include: {
            usuario: {
                include: {
                    roles: {
                        include: {
                            rol: true
                        }
                    }
                }
            },
            servicios: {
                include: {
                    servicio: true
                }
            }
        }
    });
};

// Obtener un guía por ID
export const obtenerPorId = async (id) => {
    return await prisma.guia.findUnique({
        where: {
            id_guia: Number(id)
        },
        include: {
            usuario: true,
            servicios: {
                include: {
                    servicio: true
                }
            }
        }
    });
};

// Crear usuario y guía automáticamente
export const crear = async (datos) => {
    return await prisma.$transaction(async (tx) => {

        const rol = await tx.rol.findFirst({
            where: {
                nombre_rol: "GUIA"
            }
        });

        if (!rol) {
            const error = new Error("No existe el rol GUIA en la base de datos");
            error.statusCode = 400;
            throw error;
        }

        const usuario = await tx.usuario.create({
            data: {
                correo_electronico: datos.correo_electronico,
                contrasena: datos.contrasena,
                estado: "ACTIVO"
            }
        });

        await tx.usuarioRol.create({
            data: {
                id_usuario: usuario.id_usuario,
                id_rol: rol.id_rol
            }
        });

        const guia = await tx.guia.create({
            data: {
                id_usuario: usuario.id_usuario,
                nombre: datos.nombre,
                apellido: datos.apellido,
                dni: datos.dni,
                telefono: datos.telefono,
                experiencia: datos.experiencia,
                especialidad: datos.especialidad,
                matricula: datos.matricula,
                tarifa_base: datos.tarifa_base,
                descripcion: datos.descripcion,
                estado: "ACTIVO"
            },
            include: {
                usuario: true
            }
        });

        return guia;
    });
};

// Actualizar datos del guía y sincronizar estado del usuario
export const actualizar = async (id, datos) => {
    return await prisma.$transaction(async (tx) => {

        const guiaExistente = await tx.guia.findUnique({
            where: {
                id_guia: Number(id)
            }
        });

        if (!guiaExistente) {
            const error = new Error("No se encontró el guía");
            error.statusCode = 404;
            throw error;
        }

        const guiaActualizado = await tx.guia.update({
            where: {
                id_guia: Number(id)
            },
            data: {
                nombre: datos.nombre,
                apellido: datos.apellido,
                dni: datos.dni,
                telefono: datos.telefono,
                experiencia: datos.experiencia,
                especialidad: datos.especialidad,
                matricula: datos.matricula,
                tarifa_base: datos.tarifa_base,
                descripcion: datos.descripcion,
                estado: datos.estado
            }
        });

        if (datos.estado) {
            await tx.usuario.update({
                where: {
                    id_usuario: guiaExistente.id_usuario
                },
                data: {
                    estado: datos.estado
                }
            });
        }

        return guiaActualizado;
    });
};

// Desactivar guía y usuario
export const eliminar = async (id) => {
    return await prisma.$transaction(async (tx) => {

        const guia = await tx.guia.findUnique({
            where: {
                id_guia: Number(id)
            }
        });

        if (!guia) {
            const error = new Error("No se encontró el guía");
            error.statusCode = 404;
            throw error;
        }

        await tx.guia.update({
            where: {
                id_guia: Number(id)
            },
            data: {
                estado: "INACTIVO"
            }
        });

        await tx.usuario.update({
            where: {
                id_usuario: guia.id_usuario
            },
            data: {
                estado: "INACTIVO"
            }
        });

        return {
            mensaje: "Guía desactivado correctamente"
        };
    });
};

// =====================================
// ASIGNAR SERVICIOS A UN GUÍA
// =====================================

export const asignarServicios = async (idGuia, servicios) => {

    return await prisma.$transaction(async (tx) => {

        await tx.guiaServicio.createMany({
            data: servicios.map((idServicio) => ({
                id_guia: Number(idGuia),
                id_servicio: Number(idServicio)
            })),
            skipDuplicates: true
        });

        return await tx.guia.findUnique({
            where: {
                id_guia: Number(idGuia)
            },
            include: {
                servicios: {
                    include: {
                        servicio: true
                    }
                }
            }
        });
    });
};

// =====================================
// OBTENER GUÍAS ACTIVOS POR SERVICIO
// =====================================

export const obtenerPorServicio = async (idServicio) => {

    return await prisma.guia.findMany({
        where: {
            estado: "ACTIVO",
            usuario: {
                estado: "ACTIVO"
            },
            servicios: {
                some: {
                    servicio: {
                        id_servicio: Number(idServicio),
                        estado: "ACTIVO"
                    }
                }
            }
        },
        include: {
            usuario: true,
            servicios: {
                where: {
                    servicio: {
                        id_servicio: Number(idServicio),
                        estado: "ACTIVO"
                    }
                },
                include: {
                    servicio: true
                }
            }
        },
        orderBy: {
            nombre: "asc"
        }
    });
};
