
import * as administradorService from "../services/administrador.service.js";

// GET /api/administradores
export const obtenerTodos = async (req, res) => {
    try {
        const administradores = await administradorService.obtenerTodos();

        res.status(200).json(administradores);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// GET /api/administradores/:id
export const obtenerPorId = async (req, res) => {
    try {
        const administrador = await administradorService.obtenerPorId(req.params.id);

        res.status(200).json(administrador);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// POST /api/administradores
export const crear = async (req, res) => {
    try {
        const administrador = await administradorService.crear(req.body);

        res.status(201).json({
            mensaje: "Administrador creado correctamente",
            administrador
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// PUT /api/administradores/:id
export const actualizar = async (req, res) => {
    try {
        const administrador = await administradorService.actualizar(
            req.params.id,
            req.body
        );

        res.status(200).json({
            mensaje: "Administrador actualizado correctamente",
            administrador
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// DELETE /api/administradores/:id
export const eliminar = async (req, res) => {
    try {
        await administradorService.eliminar(req.params.id);

        res.status(200).json({
            mensaje: "Administrador eliminado correctamente"
        });

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};
