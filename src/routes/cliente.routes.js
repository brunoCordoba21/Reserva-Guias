
import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    eliminar,
    activar
} from "../controllers/cliente.controller.js";

const router = express.Router();

router.get("/", obtenerTodos);
router.get("/:id", obtenerPorId);
router.post("/", crear);
router.put("/:id", actualizar);
router.delete("/:id", eliminar);
router.patch("/:id/activar", activar);

export default router;
