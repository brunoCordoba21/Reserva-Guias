
import { prisma } from "../db.js";

// Obtener todos los clientes
export const obtenerTodos = async () => {
    return await prisma.cliente.findMany({
        orderBy: {
            id_cliente: "asc"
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

// Obtener un cliente por ID
export const obtenerPorId = async (id) => {
    return await prisma.cliente.findUnique({
        where: {
            id_cliente: Number(id)
        },
        include: {
            usuario: true
        }
    });
};

// Crear usuario y cliente automáticamente
export const crear = async (datos) => {
    return await prisma.$transaction(async (tx) => {

        // Buscar el rol CLIENTE
        const rol = await tx.rol.findFirst({
            where: {
                nombre_rol: "CLIENTE"
            }
        });

        if (!rol) {
            const error = new Error("No existe el rol CLIENTE en la base de datos");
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

        // Asignar rol CLIENTE
        await tx.usuarioRol.create({
            data: {
                id_usuario: usuario.id_usuario,
                id_rol: rol.id_rol
            }
        });

        // Crear perfil del cliente
        const cliente = await tx.cliente.create({
            data: {
                id_usuario: usuario.id_usuario,
                nombre: datos.nombre,
                apellido: datos.apellido,
                dni: datos.dni,
                telefono: datos.telefono || null,
                fecha_nacimiento: datos.fecha_nacimiento
                    ? new Date(datos.fecha_nacimiento)
                    : null
            },
            include: {
                usuario: true
            }
        });

        return cliente;
    });
};

// Actualizar datos personales del cliente
export const actualizar = async (id, datos) => {
    return await prisma.cliente.update({
        where: {
            id_cliente: Number(id)
        },
        data: {
            nombre: datos.nombre,
            apellido: datos.apellido,
            dni: datos.dni,
            telefono: datos.telefono || null,
            fecha_nacimiento: datos.fecha_nacimiento
                ? new Date(datos.fecha_nacimiento)
                : null
        },
        include: {
            usuario: true
        }
    });
};

// Desactivar cliente sin eliminarlo físicamente
export const eliminar = async (id) => {
    return await prisma.$transaction(async (tx) => {

        const cliente = await tx.cliente.findUnique({
            where: {
                id_cliente: Number(id)
            }
        });

        if (!cliente) {
            const error = new Error("Cliente no encontrado");
            error.statusCode = 404;
            throw error;
        }

        await tx.usuario.update({
            where: {
                id_usuario: cliente.id_usuario
            },
            data: {
                estado: "INACTIVO"
            }
        });

        return await tx.cliente.findUnique({
            where: {
                id_cliente: Number(id)
            },
            include: {
                usuario: true
            }
        });
    });
};

// Activar cliente
export const activar = async (id) => {
    return await prisma.$transaction(async (tx) => {

        const cliente = await tx.cliente.findUnique({
            where: {
                id_cliente: Number(id)
            }
        });

        if (!cliente) {
            const error = new Error("Cliente no encontrado");
            error.statusCode = 404;
            throw error;
        }

        await tx.usuario.update({
            where: {
                id_usuario: cliente.id_usuario
            },
            data: {
                estado: "ACTIVO"
            }
        });

        return await tx.cliente.findUnique({
            where: {
                id_cliente: Number(id)
            },
            include: {
                usuario: true
            }
        });
    });
};
