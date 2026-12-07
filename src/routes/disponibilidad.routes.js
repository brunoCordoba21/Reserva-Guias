import express from "express";

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar
} from "../controllers/disponibilidad.controller.js";

const router = express.Router();


router.get("/", obtenerTodos);
router.get("/:id", obtenerPorId);
router.post("/", crear);
router.put("/:id", actualizar);
router.delete("/:id", desactivar);

export default router;