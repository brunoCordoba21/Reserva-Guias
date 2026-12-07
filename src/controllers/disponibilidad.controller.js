
import * as disponibilidadService from "../services/disponibilidad.service.js";

// Obtener todas
export const obtenerTodos = async (req, res) => {
    try {
        const disponibilidades = await disponibilidadService.obtenerTodos();

        res.status(200).json(disponibilidades);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Obtener por ID
export const obtenerPorId = async (req, res) => {
    try {
        const disponibilidad = await disponibilidadService.obtenerPorId(req.params.id);

        res.status(200).json(disponibilidad);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// Crear
export const crear = async (req, res) => {
    try {
        const disponibilidad = await disponibilidadService.crear(req.body);

        res.status(201).json({
            mensaje: "Disponibilidad creada correctamente",
            disponibilidad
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
        const disponibilidad = await disponibilidadService.actualizar(
            req.params.id,
            req.body
        );

        res.status(200).json({
            mensaje: "Disponibilidad actualizada correctamente",
            disponibilidad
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
        await disponibilidadService.desactivar(req.params.id);

        res.status(200).json({
            mensaje: "Disponibilidad desactivada correctamente"
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};
