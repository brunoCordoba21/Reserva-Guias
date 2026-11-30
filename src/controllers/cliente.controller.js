
import * as clienteService from "../services/cliente.service.js";

// GET /api/clientes
export const obtenerTodos = async (req, res) => {
    try {
        const clientes = await clienteService.obtenerTodos();
        res.status(200).json(clientes);
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// GET /api/clientes/:id
export const obtenerPorId = async (req, res) => {
    try {
        const cliente = await clienteService.obtenerPorId(req.params.id);
        res.status(200).json(cliente);
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// POST /api/clientes
export const crear = async (req, res) => {
    try {
        const cliente = await clienteService.crear(req.body);

        res.status(201).json({
            mensaje: "Cliente creado correctamente",
            cliente
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// PUT /api/clientes/:id
export const actualizar = async (req, res) => {
    try {
        const cliente = await clienteService.actualizar(
            req.params.id,
            req.body
        );

        res.status(200).json({
            mensaje: "Cliente actualizado correctamente",
            cliente
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};

// DELETE /api/clientes/:id
export const eliminar = async (req, res) => {
    try {
        await clienteService.eliminar(req.params.id);

        res.status(200).json({
            mensaje: "Cliente eliminado correctamente"
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};
