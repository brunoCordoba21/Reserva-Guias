
import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    eliminar
} from "../controllers/guia.controller.js";

const router = express.Router();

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
