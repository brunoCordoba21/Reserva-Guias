
import * as reservaRepository from "../repositories/reserva.repository.js";
import { prisma } from "../db.js";

// =====================================
// VALIDAR DATOS
// =====================================

const validarDatos = async (datos) => {

    const idCliente = Number(datos.id_cliente);
    const idUsuario = Number(datos.id_usuario);
    const idExcursion = Number(datos.id_excursion_programada);
    const cantidad = Number(datos.cantidad_personas);

    if (
        !Number.isInteger(idCliente) ||
        !Number.isInteger(idUsuario) ||
        !Number.isInteger(idExcursion) ||
        idCliente <= 0 ||
        idUsuario <= 0 ||
        idExcursion <= 0
    ) {
        const error = new Error("Los identificadores no son válidos");
        error.statusCode = 400;
        throw error;
    }

    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 3) {
        const error = new Error("La cantidad debe ser entre 1 y 3 personas");
        error.statusCode = 400;
        throw error;
    }

    const cliente = await prisma.cliente.findUnique({
        where: {
            id_cliente: idCliente
        }
    });

    if (!cliente) {
        const error = new Error("El cliente no existe");
        error.statusCode = 404;
        throw error;
    }

    if (cliente.id_usuario !== idUsuario) {
        const error = new Error("El usuario no corresponde al cliente");
        error.statusCode = 400;
        throw error;
    }

    const usuario = await prisma.usuario.findUnique({
        where: {
            id_usuario: idUsuario
        }
    });

    if (!usuario || usuario.estado !== "ACTIVO") {
        const error = new Error("El usuario está inactivo o no existe");
        error.statusCode = 400;
        throw error;
    }

    const excursion = await prisma.excursionProgramada.findUnique({
        where: {
            id_excursion_programada: idExcursion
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

    if (
        excursion.estado !== "ACTIVO" ||
        excursion.disponibilidad.estado !== "ACTIVO" ||
        excursion.disponibilidad.guia.estado !== "ACTIVO"
    ) {
        const error = new Error("La excursión o el guía no están disponibles");
        error.statusCode = 400;
        throw error;
    }

    // Comparar fechas como fechas calendario, sin convertir a UTC.
    const hoy = new Date();
    const fechaHoy = new Date(
        hoy.getFullYear(),
        hoy.getMonth(),
        hoy.getDate()
    );

    const fechaExcursion = new Date(excursion.fecha);
    fechaExcursion.setHours(0, 0, 0, 0);

    if (fechaExcursion <= fechaHoy) {
        const error = new Error("La excursión debe tener una fecha futura");
        error.statusCode = 400;
        throw error;
    }

    return {
        id_cliente: idCliente,
        id_usuario: idUsuario,
        id_excursion_programada: idExcursion,
        cantidad_personas: cantidad
    };
};

// =====================================
// CREAR
// =====================================

export const crear = async (datos) => {

    const datosValidados = await validarDatos(datos);

    return await reservaRepository.crear(datosValidados);
};

// =====================================
// OBTENER TODAS
// =====================================

export const obtenerTodas = async () => {
    return await reservaRepository.obtenerTodas();
};

// =====================================
// OBTENER POR ID
// =====================================

export const obtenerPorId = async (id) => {

    const reserva = await reservaRepository.obtenerPorId(id);

    if (!reserva) {
        const error = new Error("La reserva no existe");
        error.statusCode = 404;
        throw error;
    }

    return reserva;
};

// =====================================
// OBTENER POR CLIENTE
// =====================================

export const obtenerPorCliente = async (idCliente) => {

    const id = Number(idCliente);

    if (!Number.isInteger(id) || id <= 0) {
        const error = new Error("El ID del cliente no es válido");
        error.statusCode = 400;
        throw error;
    }

    return await reservaRepository.obtenerPorCliente(id);
};

// =====================================
// CANCELAR
// =====================================

export const cancelar = async (id) => {

    const idReserva = Number(id);

    if (!Number.isInteger(idReserva) || idReserva <= 0) {
        const error = new Error("El ID de la reserva no es válido");
        error.statusCode = 400;
        throw error;
    }

    return await reservaRepository.cancelar(idReserva);
};
