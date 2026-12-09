import * as excursionService from "../services/excursionProgramada.service.js";

// Obtener todas
export const obtenerTodos = async (req, res) => {
    try {
        const excursiones = await excursionService.obtenerTodos();

        res.status(200).json(excursiones);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Obtener por ID
export const obtenerPorId = async (req, res) => {
    try {
        const excursion = await excursionService.obtenerPorId(req.params.id);

        res.status(200).json(excursion);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Crear
export const crear = async (req, res) => {
    try {
        const excursion = await excursionService.crear(req.body);

        res.status(201).json({
            mensaje: "Excursión programada correctamente",
            excursion
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Actualizar
export const actualizar = async (req, res) => {
    try {
        const excursion = await excursionService.actualizar(
            req.params.id,
            req.body
        );

        res.status(200).json({
            mensaje: "Excursión actualizada correctamente",
            excursion
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Desactivar
export const desactivar = async (req, res) => {
    try {
        await excursionService.desactivar(req.params.id);

        res.status(200).json({
            mensaje: "Excursión desactivada correctamente"
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};