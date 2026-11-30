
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

        // Buscar el rol GUIA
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

        // Crear el usuario
        const usuario = await tx.usuario.create({
            data: {
                correo_electronico: datos.correo_electronico,
                contrasena: datos.contrasena,
                estado: "ACTIVO"
            }
        });

        // Asignar el rol GUIA
        await tx.usuarioRol.create({
            data: {
                id_usuario: usuario.id_usuario,
                id_rol: rol.id_rol
            }
        });

        // Crear el perfil del guía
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

// Actualizar datos del guía
export const actualizar = async (id, datos) => {
    return await prisma.guia.update({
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
};

// Eliminar guía
export const eliminar = async (id) => {
    return await prisma.guia.delete({
        where: {
            id_guia: Number(id)
        }
    });
};
