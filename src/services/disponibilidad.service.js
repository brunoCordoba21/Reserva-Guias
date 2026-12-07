
import * as disponibilidadRepository from "../repositories/disponibilidad.repository.js";

const diasValidos = [
    "LUNES",
    "MARTES",
    "MIERCOLES",
    "JUEVES",
    "VIERNES",
    "SABADO",
    "DOMINGO"
];

// Validar formato de hora
const validarFormatoHora = (hora) => {
    return typeof hora === "string" &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(hora);
};

// Convertir HH:mm o HH:mm:ss a Date
const convertirHora = (hora) => {
    const partes = hora.split(":");

    const horas = Number(partes[0]);
    const minutos = Number(partes[1]);
    const segundos = Number(partes[2] || 0);

    return new Date(Date.UTC(1970, 0, 1, horas, minutos, segundos));
};

// Convertir Date de Prisma a minutos
const dateAMinutos = (fecha) => {
    return fecha.getUTCHours() * 60 + fecha.getUTCMinutes();
};

// Convertir HH:mm a minutos
const horaAMinutos = (hora) => {
    const partes = hora.split(":");
    return Number(partes[0]) * 60 + Number(partes[1]);
};

// Crear error con código HTTP
const crearError = (mensaje, statusCode) => {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
};

// Validar que no exista otra disponibilidad para el mismo guía y día
const validarDisponibilidadDuplicada = async (idGuia, diaSemana, idExcluir = null) => {

    const disponibilidad = await disponibilidadRepository.obtenerPorGuiaYDia(
        idGuia,
        diaSemana,
        idExcluir
    );

    if (disponibilidad) {
        throw crearError(
            "El guía ya tiene una disponibilidad registrada para ese día. Debe actualizar la existente.",
            400
        );
    }
};

// Validar datos
const validarDatos = async (datos, esCreacion = true) => {

    // Validar guía
    if (esCreacion || datos.id_guia !== undefined) {

        if (
            !datos.id_guia ||
            !Number.isInteger(Number(datos.id_guia)) ||
            Number(datos.id_guia) <= 0
        ) {
            throw crearError("Debe indicar un guía válido", 400);
        }

        const guia = await disponibilidadRepository.obtenerGuiaPorId(datos.id_guia);

        if (!guia) {
            throw crearError("El guía indicado no existe", 404);
        }

        if (guia.estado !== "ACTIVO") {
            throw crearError("No se puede asignar disponibilidad a un guía inactivo", 400);
        }
    }

    // Validar día
    if (esCreacion || datos.dia_semana !== undefined) {

        if (
            typeof datos.dia_semana !== "string" ||
            !diasValidos.includes(datos.dia_semana.toUpperCase())
        ) {
            throw crearError("El día de la semana no es válido", 400);
        }

        datos.dia_semana = datos.dia_semana.toUpperCase();
    }

    // Validar hora de inicio
    if (esCreacion || datos.hora_inicio !== undefined) {

        if (!validarFormatoHora(datos.hora_inicio)) {
            throw crearError("La hora de inicio debe tener formato HH:mm o HH:mm:ss", 400);
        }
    }

    // Validar hora de fin
    if (esCreacion || datos.hora_fin !== undefined) {

        if (!validarFormatoHora(datos.hora_fin)) {
            throw crearError("La hora de fin debe tener formato HH:mm o HH:mm:ss", 400);
        }
    }

    // Validar estado
    if (datos.estado !== undefined) {

        if (typeof datos.estado !== "string") {
            throw crearError("El estado debe ser ACTIVO o INACTIVO", 400);
        }

        datos.estado = datos.estado.toUpperCase();

        if (!["ACTIVO", "INACTIVO"].includes(datos.estado)) {
            throw crearError("El estado debe ser ACTIVO o INACTIVO", 400);
        }
    }
};

// Obtener todas
export const obtenerTodos = async () => {
    return await disponibilidadRepository.obtenerTodos();
};

// Obtener por ID
export const obtenerPorId = async (id) => {

    const disponibilidad = await disponibilidadRepository.obtenerPorId(id);

    if (!disponibilidad) {
        throw crearError("Disponibilidad no encontrada", 404);
    }

    return disponibilidad;
};

// Crear
export const crear = async (datos) => {

    await validarDatos(datos, true);

    // Comprobar que el guía no tenga ese día registrado
    await validarDisponibilidadDuplicada(
        datos.id_guia,
        datos.dia_semana
    );

    if (horaAMinutos(datos.hora_fin) <= horaAMinutos(datos.hora_inicio)) {
        throw crearError("La hora de fin debe ser posterior a la hora de inicio", 400);
    }

    const datosDisponibilidad = {
        id_guia: Number(datos.id_guia),
        dia_semana: datos.dia_semana,
        hora_inicio: convertirHora(datos.hora_inicio),
        hora_fin: convertirHora(datos.hora_fin),
        estado: datos.estado || "ACTIVO"
    };

    return await disponibilidadRepository.crear(datosDisponibilidad);
};

// Actualizar
export const actualizar = async (id, datos) => {

    const existente = await disponibilidadRepository.obtenerPorId(id);

    if (!existente) {
        throw crearError("Disponibilidad no encontrada", 404);
    }

    await validarDatos(datos, false);

    // Determinar guía y día que tendrá el registro después de actualizarlo
    const idGuiaFinal = datos.id_guia !== undefined
        ? Number(datos.id_guia)
        : existente.id_guia;

    const diaSemanaFinal = datos.dia_semana !== undefined
        ? datos.dia_semana
        : existente.dia_semana;

    // Comprobar duplicados, excluyendo el registro que estamos editando
    await validarDisponibilidadDuplicada(
        idGuiaFinal,
        diaSemanaFinal,
        id
    );

    const horaInicio = datos.hora_inicio
        ? convertirHora(datos.hora_inicio)
        : existente.hora_inicio;

    const horaFin = datos.hora_fin
        ? convertirHora(datos.hora_fin)
        : existente.hora_fin;

    if (dateAMinutos(horaFin) <= dateAMinutos(horaInicio)) {
        throw crearError("La hora de fin debe ser posterior a la hora de inicio", 400);
    }

    const datosActualizar = {};

    if (datos.id_guia !== undefined) {
        datosActualizar.id_guia = Number(datos.id_guia);
    }

    if (datos.dia_semana !== undefined) {
        datosActualizar.dia_semana = datos.dia_semana;
    }

    if (datos.hora_inicio !== undefined) {
        datosActualizar.hora_inicio = convertirHora(datos.hora_inicio);
    }

    if (datos.hora_fin !== undefined) {
        datosActualizar.hora_fin = convertirHora(datos.hora_fin);
    }

    if (datos.estado !== undefined) {
        datosActualizar.estado = datos.estado;
    }

    return await disponibilidadRepository.actualizar(id, datosActualizar);
};

// Desactivar
export const desactivar = async (id) => {

    const existente = await disponibilidadRepository.obtenerPorId(id);

    if (!existente) {
        throw crearError("Disponibilidad no encontrada", 404);
    }

    return await disponibilidadRepository.desactivar(id);
};
