import * as excursionRepository from "../repositories/excursionProgramada.repository.js";

// Días de la semana
const diasSemana = [
    "DOMINGO",
    "LUNES",
    "MARTES",
    "MIERCOLES",
    "JUEVES",
    "VIERNES",
    "SABADO"
];

// Crear errores con código HTTP
const crearError = (mensaje, statusCode = 400) => {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
};

// Convertir una fecha YYYY-MM-DD a Date
const convertirFecha = (fecha) => {
    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        throw crearError("La fecha debe tener el formato YYYY-MM-DD");
    }

    const partes = fecha.split("-").map(Number);
    const fechaDate = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));

    if (
        fechaDate.getUTCFullYear() !== partes[0] ||
        fechaDate.getUTCMonth() !== partes[1] - 1 ||
        fechaDate.getUTCDate() !== partes[2]
    ) {
        throw crearError("La fecha ingresada no es válida");
    }

    return fechaDate;
};

// Obtener el nombre del día
const obtenerDiaSemana = (fecha) => {
    return diasSemana[fecha.getUTCDay()];
};

// Convertir hora HH:mm o HH:mm:ss a minutos
const convertirHoraAMinutos = (hora) => {

    if (hora instanceof Date) {
        return hora.getUTCHours() * 60 + hora.getUTCMinutes();
    }

    if (typeof hora !== "string") {
        throw crearError("El horario no es válido");
    }

    const coincidencia = hora.match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);

    if (!coincidencia) {
        throw crearError("El horario debe tener el formato HH:mm o HH:mm:ss");
    }

    return Number(coincidencia[1]) * 60 + Number(coincidencia[2]);
};

// Convertir hora recibida a Date para Prisma
const convertirHora = (hora) => {
    const minutos = convertirHoraAMinutos(hora);

    const fecha = new Date(0);
    fecha.setUTCHours(
        Math.floor(minutos / 60),
        minutos % 60,
        0,
        0
    );

    return fecha;
};

// Validar que se hayan enviado servicios
const validarServicios = (servicios) => {

    if (!Array.isArray(servicios) || servicios.length === 0) {
        throw crearError("Debe seleccionar al menos un servicio");
    }

    const ids = servicios.map(Number);

    if (
        ids.some((id) => !Number.isInteger(id) || id <= 0) ||
        new Set(ids).size !== ids.length
    ) {
        throw crearError("Los servicios seleccionados no son válidos o están repetidos");
    }

    return ids;
};

// Obtener todas las excursiones
export const obtenerTodos = async () => {
    return await excursionRepository.obtenerTodos();
};

// Obtener excursión por ID
export const obtenerPorId = async (id) => {

    const excursion = await excursionRepository.obtenerPorId(id);

    if (!excursion) {
        throw crearError("No se encontró la excursión programada", 404);
    }

    return excursion;
};

// Validar los datos de una excursión
const validarDatos = async (datos, idExcluir = null) => {

    const disponibilidad = await excursionRepository.obtenerDisponibilidadPorId(
        datos.id_disponibilidad
    );

    if (!disponibilidad) {
        throw crearError("La disponibilidad seleccionada no existe", 404);
    }

    if (disponibilidad.estado !== "ACTIVO") {
        throw crearError("La disponibilidad seleccionada está inactiva");
    }

    if (!disponibilidad.guia || disponibilidad.guia.estado !== "ACTIVO") {
        throw crearError("El guía seleccionado no está activo");
    }

    const fecha = convertirFecha(datos.fecha);
    const hoy = new Date();

    const fechaActual = new Date(Date.UTC(
        hoy.getFullYear(),
        hoy.getMonth(),
        hoy.getDate()
    ));

    if (fecha < fechaActual) {
        throw crearError("No se pueden programar excursiones en fechas pasadas");
    }

    const diaExcursion = obtenerDiaSemana(fecha);
    const diaDisponibilidad = disponibilidad.dia_semana
        .toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    if (diaExcursion !== diaDisponibilidad) {
        throw crearError(
            `El guía no tiene disponibilidad para el día ${diaExcursion}`
        );
    }

    const inicio = convertirHoraAMinutos(datos.hora_inicio);
    const fin = convertirHoraAMinutos(datos.hora_fin);

    if (fin <= inicio) {
        throw crearError("La hora de finalización debe ser posterior a la de inicio");
    }

    // Horario general permitido: 08:30 a 18:30
    const horaMinima = 8 * 60 + 30;
    const horaMaxima = 18 * 60 + 30;

    if (inicio < horaMinima || fin > horaMaxima) {
        throw crearError("Las excursiones deben realizarse entre las 08:30 y las 18:30");
    }

    // Comprobar que el horario esté dentro de la disponibilidad del guía
    const disponibilidadInicio = convertirHoraAMinutos(disponibilidad.hora_inicio);
    const disponibilidadFin = convertirHoraAMinutos(disponibilidad.hora_fin);

    if (
        inicio < disponibilidadInicio ||
        fin > disponibilidadFin
    ) {
        throw crearError("El horario de la excursión supera la disponibilidad del guía");
    }

    // Evitar dos excursiones del mismo guía en la misma fecha
    const excursionExistente =
        await excursionRepository.obtenerExcursionDelGuiaPorFecha(
            disponibilidad.id_guia,
            fecha,
            idExcluir
        );

    if (excursionExistente) {
        throw crearError("El guía ya tiene una excursión programada para esa fecha");
    }

    return {
        fecha,
        disponibilidad
    };
};

// Crear excursión
export const crear = async (datos) => {

    const idsServicios = validarServicios(datos.servicios);

    const idDisponibilidad = Number(datos.id_disponibilidad);

    if (!Number.isInteger(idDisponibilidad) || idDisponibilidad <= 0) {
        throw crearError("Debe seleccionar una disponibilidad válida");
    }

    if (!datos.fecha || !datos.hora_inicio || !datos.hora_fin) {
        throw crearError("Debe completar fecha, hora de inicio y hora de finalización");
    }

    const estado = datos.estado || "ACTIVO";

    if (!["ACTIVO", "INACTIVO"].includes(estado)) {
        throw crearError("El estado debe ser ACTIVO o INACTIVO");
    }

    const datosValidados = await validarDatos({
        id_disponibilidad: idDisponibilidad,
        fecha: datos.fecha,
        hora_inicio: datos.hora_inicio,
        hora_fin: datos.hora_fin
    });

    const servicios = await excursionRepository.obtenerServiciosPorIds(idsServicios);

    if (servicios.length !== idsServicios.length) {
        throw crearError("Uno o más servicios seleccionados no existen");
    }

    if (servicios.some((servicio) => servicio.estado !== "ACTIVO")) {
        throw crearError("No se pueden asignar servicios inactivos");
    }

    const serviciosDelGuia =
        await excursionRepository.obtenerServiciosDelGuia(
            datosValidados.disponibilidad.id_guia,
            idsServicios
        );

    if (serviciosDelGuia.length !== idsServicios.length) {
        throw crearError("El guía no tiene asignados todos los servicios seleccionados");
    }

    return await excursionRepository.crear(
        {
            id_disponibilidad: idDisponibilidad,
            fecha: datosValidados.fecha,
            hora_inicio: convertirHora(datos.hora_inicio),
            hora_fin: convertirHora(datos.hora_fin),
            estado
        },
        idsServicios
    );
};

// Actualizar excursión
export const actualizar = async (id, datos) => {

    const excursionActual = await excursionRepository.obtenerPorId(id);

    if (!excursionActual) {
        throw crearError("No se encontró la excursión programada", 404);
    }

    const idDisponibilidad = datos.id_disponibilidad !== undefined
        ? Number(datos.id_disponibilidad)
        : excursionActual.id_disponibilidad;

    const fechaTexto = datos.fecha !== undefined
        ? datos.fecha
        : excursionActual.fecha.toISOString().slice(0, 10);

    const horaInicio = datos.hora_inicio !== undefined
        ? datos.hora_inicio
        : excursionActual.hora_inicio;

    const horaFin = datos.hora_fin !== undefined
        ? datos.hora_fin
        : excursionActual.hora_fin;

    const estado = datos.estado !== undefined
        ? datos.estado
        : excursionActual.estado;

    if (!Number.isInteger(idDisponibilidad) || idDisponibilidad <= 0) {
        throw crearError("La disponibilidad seleccionada no es válida");
    }

    if (!["ACTIVO", "INACTIVO"].includes(estado)) {
        throw crearError("El estado debe ser ACTIVO o INACTIVO");
    }

    const datosValidados = await validarDatos({
        id_disponibilidad: idDisponibilidad,
        fecha: fechaTexto,
        hora_inicio: horaInicio,
        hora_fin: horaFin
    }, id);

    let idsServicios = null;

    if (datos.servicios !== undefined) {

        idsServicios = validarServicios(datos.servicios);

        const servicios = await excursionRepository.obtenerServiciosPorIds(idsServicios);

        if (servicios.length !== idsServicios.length) {
            throw crearError("Uno o más servicios seleccionados no existen");
        }

        if (servicios.some((servicio) => servicio.estado !== "ACTIVO")) {
            throw crearError("No se pueden asignar servicios inactivos");
        }

        const serviciosDelGuia =
            await excursionRepository.obtenerServiciosDelGuia(
                datosValidados.disponibilidad.id_guia,
                idsServicios
            );

        if (serviciosDelGuia.length !== idsServicios.length) {
            throw crearError("El guía no tiene asignados todos los servicios seleccionados");
        }
    }

    return await excursionRepository.actualizar(
        id,
        {
            id_disponibilidad: idDisponibilidad,
            fecha: datosValidados.fecha,
            hora_inicio: convertirHora(horaInicio),
            hora_fin: convertirHora(horaFin),
            estado
        },
        idsServicios
    );
};

// Desactivar excursión
export const desactivar = async (id) => {

    const excursion = await excursionRepository.obtenerPorId(id);

    if (!excursion) {
        throw crearError("No se encontró la excursión programada", 404);
    }

    if (excursion.estado === "INACTIVO") {
        throw crearError("La excursión ya está desactivada");
    }

    return await excursionRepository.desactivar(id);
};