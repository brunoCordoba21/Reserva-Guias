
import * as servicioService from "../services/servicio.service.js";

// GET: Obtener todos los servicios
export const obtenerTodos = async (req, res) => {
    try {
        const servicios = await servicioService.obtenerTodos();

        res.status(200).json(servicios);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener los servicios"
        });
    }
};

// GET: Obtener servicio por ID
export const obtenerPorId = async (req, res) => {
    try {
        const servicio = await servicioService.obtenerPorId(req.params.id);

        res.status(200).json(servicio);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.statusCode ? error.message : "Error al obtener el servicio"
        });
    }
};

// POST: Crear servicio
export const crear = async (req, res) => {
    try {
        const servicio = await servicioService.crear(req.body);

        res.status(201).json({
            mensaje: "Servicio creado correctamente",
            servicio
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.statusCode ? error.message : "Error al crear el servicio"
        });
    }
};

// PUT: Actualizar servicio
export const actualizar = async (req, res) => {
    try {
        const servicio = await servicioService.actualizar(
            req.params.id,
            req.body
        );

        res.status(200).json({
            mensaje: "Servicio actualizado correctamente",
            servicio
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.statusCode ? error.message : "Error al actualizar el servicio"
        });
    }
};

// DELETE: Desactivar servicio
export const eliminar = async (req, res) => {
    try {
        const servicio = await servicioService.eliminar(req.params.id);

        res.status(200).json({
            mensaje: "Servicio desactivado correctamente",
            servicio
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.statusCode ? error.message : "Error al desactivar el servicio"
        });
    }
};
