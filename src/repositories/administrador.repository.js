
import { prisma } from "../db.js";

// Obtener todos los administradores
export const obtenerTodos = async () => {
    return await prisma.administrador.findMany({
        orderBy: {
            id_administrador: "asc"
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
            }
        }
    });
};

// Obtener administrador por ID
export const obtenerPorId = async (id) => {
    return await prisma.administrador.findUnique({
        where: {
            id_administrador: Number(id)
        },
        include: {
            usuario: true
        }
    });
};

// Crear usuario y administrador
export const crear = async (datos) => {
    return await prisma.$transaction(async (tx) => {

        // Buscar rol ADMIN
        const rol = await tx.rol.findFirst({
            where: {
                nombre_rol: "ADMIN"
            }
        });

        if (!rol) {
            const error = new Error("No existe el rol ADMIN");
            error.statusCode = 400;
            throw error;
        }

        // Crear usuario
        const usuario = await tx.usuario.create({
            data: {
                correo_electronico: datos.correo_electronico,
                contrasena: datos.contrasena,
                estado: "ACTIVO"
            }
        });

        // Asignar rol ADMIN
        await tx.usuarioRol.create({
            data: {
                id_usuario: usuario.id_usuario,
                id_rol: rol.id_rol
            }
        });

        // Crear perfil administrador
        const administrador = await tx.administrador.create({
            data: {
                id_usuario: usuario.id_usuario,
                nombre: datos.nombre,
                apellido: datos.apellido,
                dni: datos.dni,
                telefono: datos.telefono,
                cargo: datos.cargo || "Administrador"
            },
            include: {
                usuario: true
            }
        });

        return administrador;
    });
};

// Actualizar administrador
export const actualizar = async (id, datos) => {
    return await prisma.administrador.update({
        where: {
            id_administrador: Number(id)
        },
        data: {
            nombre: datos.nombre,
            apellido: datos.apellido,
            dni: datos.dni,
            telefono: datos.telefono,
            cargo: datos.cargo
        }
    });
};

// Eliminar administrador
export const eliminar = async (id) => {
    return await prisma.administrador.delete({
        where: {
            id_administrador: Number(id)
        }
    });
};
