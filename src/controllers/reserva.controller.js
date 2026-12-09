
import * as reservaService from "../services/reserva.service.js";

export const crear = async (req, res) => {

    try {

        const reserva = await reservaService.crear(req.body);

        res.status(201).json({
            mensaje: "Reserva creada correctamente",
            reserva
        });

    } catch (error) {

        res.status(error.statusCode || 500).json({
            mensaje: error.message || "Error al crear la reserva"
        });
    }
};

export const obtenerTodas = async (req, res) => {

    try {

        const reservas = await reservaService.obtenerTodas();

        res.status(200).json(reservas);

    } catch (error) {

        res.status(error.statusCode || 500).json({
            mensaje: error.message || "Error al obtener las reservas"
        });
    }
};

export const obtenerPorId = async (req, res) => {

    try {

        const reserva = await reservaService.obtenerPorId(req.params.id);

        res.status(200).json(reserva);

    } catch (error) {

        res.status(error.statusCode || 500).json({
            mensaje: error.message || "Error al obtener la reserva"
        });
    }
};

export const obtenerPorCliente = async (req, res) => {

    try {

        const reservas = await reservaService.obtenerPorCliente(
            req.params.idCliente
        );

        res.status(200).json(reservas);

    } catch (error) {

        res.status(error.statusCode || 500).json({
            mensaje: error.message || "Error al obtener las reservas"
        });
    }
};

export const cancelar = async (req, res) => {

    try {

        const reserva = await reservaService.cancelar(req.params.id);

        res.status(200).json({
            mensaje: "Reserva cancelada correctamente",
            reserva
        });

    } catch (error) {

        res.status(error.statusCode || 500).json({
            mensaje: error.message || "Error al cancelar la reserva"
        });
    }
};
