import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    eliminar
} from "../controllers/servicio.controller.js";

const router = express.Router();

// Obtener todos los servicios
router.get("/", obtenerTodos);

// Obtener un servicio por ID
router.get("/:id", obtenerPorId);

// Crear un servicio
router.post("/", crear);

// Actualizar un servicio
router.put("/:id", actualizar);

// Eliminar un servicio
router.delete("/:id", eliminar);

export default router;