
import * as guiaService from "../services/guia.service.js";

// GET: Obtener todos los guías
export const obtenerTodos = async (req, res) => {
    try {
        const guias = await guiaService.obtenerTodos();

        res.json(guias);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener los guías",
            error: error.message
        });
    }
};

// GET: Obtener guía por ID
export const obtenerPorId = async (req, res) => {
    try {
        const guia = await guiaService.obtenerPorId(req.params.id);

        res.json(guia);
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// POST: Crear guía
export const crear = async (req, res) => {
    try {
        const nuevoGuia = await guiaService.crear(req.body);

        res.status(201).json({
            mensaje: "Guía creado correctamente",
            guia: nuevoGuia
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// PUT: Actualizar guía
export const actualizar = async (req, res) => {
    try {
        const guiaActualizado = await guiaService.actualizar(
            req.params.id,
            req.body
        );

        res.json({
            mensaje: "Guía actualizado correctamente",
            guia: guiaActualizado
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// DELETE: Eliminar guía
export const eliminar = async (req, res) => {
    try {
        await guiaService.eliminar(req.params.id);

        res.json({
            mensaje: "Guía eliminado correctamente"
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};
