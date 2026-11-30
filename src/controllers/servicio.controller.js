import * as servicioService from "../services/servicio.service.js";

// GET: Obtener todos los servicios
export const obtenerTodos = async (req, res) => {
    try {
        const servicios = await servicioService.obtenerTodos();

        res.json(servicios);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener los servicios",
            error: error.message
        });
    }
};

// GET: Obtener un servicio por ID
export const obtenerPorId = async (req, res) => {
    try {
        const servicio = await servicioService.obtenerPorId(req.params.id);

        res.json(servicio);
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// POST: Crear un servicio
export const crear = async (req, res) => {
    try {
        const nuevoServicio = await servicioService.crear(req.body);

        res.status(201).json({
            mensaje: "Servicio creado correctamente",
            servicio: nuevoServicio
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// PUT: Actualizar un servicio
export const actualizar = async (req, res) => {
    try {
        const servicioActualizado = await servicioService.actualizar(
            req.params.id,
            req.body
        );

        res.json({
            mensaje: "Servicio actualizado correctamente",
            servicio: servicioActualizado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// DELETE: Eliminar un servicio
export const eliminar = async (req, res) => {
    try {
        await servicioService.eliminar(req.params.id);

        res.json({
            mensaje: "Servicio eliminado correctamente"
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};