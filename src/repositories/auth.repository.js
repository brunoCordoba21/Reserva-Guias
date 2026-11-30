
import { prisma } from "../db.js";

// Buscar usuario por correo electrónico
export const buscarPorCorreo = async (correo) => {
    return await prisma.usuario.findUnique({
        where: {
            correo_electronico: correo
        },
        include: {
            roles: {
                include: {
                    rol: true
                }
            },
            guia: true,
            cliente: true,
            administrador: true
        }
    });
};
