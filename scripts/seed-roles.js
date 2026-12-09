
import { prisma } from "../src/db.js";

async function cargarRoles() {
    const roles = ["ADMIN", "GUIA", "CLIENTE"];

    try {
        for (const nombre of roles) {
            const rolExistente = await prisma.rol.findFirst({
                where: {
                    nombre_rol: nombre
                }
            });

            if (!rolExistente) {
                await prisma.rol.create({
                    data: {
                        nombre_rol: nombre,
                        descripcion: `Rol de ${nombre}`
                    }
                });

                console.log(`Rol ${nombre} creado correctamente`);
            } else {
                console.log(`El rol ${nombre} ya existe`);
            }
        }

        console.log("Carga de roles finalizada");

    } catch (error) {
        console.error("Error al cargar los roles:", error.message);

    } finally {
        await prisma.$disconnect();
    }
}

cargarRoles();
