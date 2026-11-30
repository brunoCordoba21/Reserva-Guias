import express from "express";
import { prisma } from "./db.js";

const app = express();
const PORT = 3000;

// Middlewares
app.use(express.json());
app.use(express.static("public"));

// Ruta de prueba
app.get("/api", (req, res) => {
    res.json({
        mensaje: "API de Reservas de Pesca funcionando correctamente"
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});