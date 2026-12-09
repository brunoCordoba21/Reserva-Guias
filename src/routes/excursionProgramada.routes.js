import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar
} from "../controllers/excursionProgramada.controller.js";

const router = express.Router();

// Obtener todas las excursiones
router.get("/", obtenerTodos);

// Obtener excursión por ID
router.get("/:id", obtenerPorId);

// Crear excursión
router.post("/", crear);

// Actualizar excursión
router.put("/:id", actualizar);

// Desactivar excursión
router.delete("/:id", desactivar);

export default router;