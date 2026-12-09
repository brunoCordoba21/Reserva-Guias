
import { Router } from "express";
import * as reservaController from "../controllers/reserva.controller.js";

const router = Router();

router.post("/", reservaController.crear);
router.get("/", reservaController.obtenerTodas);
router.get("/cliente/:idCliente", reservaController.obtenerPorCliente);
router.get("/:id", reservaController.obtenerPorId);
router.patch("/:id/cancelar", reservaController.cancelar);

export default router;
