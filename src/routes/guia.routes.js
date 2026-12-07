
import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    eliminar,
    asignarServicios,
    obtenerPorServicio
} from "../controllers/guia.controller.js";

const router = express.Router();

// =====================================
// RUTAS DE SERVICIOS
// =====================================

// Obtener guías disponibles para un servicio
router.get("/servicio/:idServicio", obtenerPorServicio);

// Asignar servicios a un guía
router.post("/:id/servicios", asignarServicios);

// =====================================
// CRUD DE GUÍAS
// =====================================

// Obtener todos los guías
router.get("/", obtenerTodos);

// Obtener guía por ID
router.get("/:id", obtenerPorId);

// Crear guía
router.post("/", crear);

// Actualizar guía
router.put("/:id", actualizar);

// Desactivar guía
router.delete("/:id", eliminar);

export default router;
