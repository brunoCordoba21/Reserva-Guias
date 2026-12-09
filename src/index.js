
import express from "express";
import { prisma } from "./db.js";

import servicioRoutes from "./routes/servicio.routes.js";
import guiaRoutes from "./routes/guia.routes.js";
import clienteRoutes from "./routes/cliente.routes.js";
import administradorRoutes from "./routes/administrador.routes.js";
import authRoutes from "./routes/auth.routes.js";
import disponibilidadRoutes from "./routes/disponibilidad.routes.js";
import excursionProgramadaRoutes from "./routes/excursionProgramada.routes.js";
import reservaRoutes from "./routes/reserva.routes.js";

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

// Rutas de Servicios
app.use("/api/servicios", servicioRoutes);

// Rutas de Guías
app.use("/api/guias", guiaRoutes);

// Rutas de Clientes
app.use("/api/clientes", clienteRoutes);

// Rutas de Administradores
app.use("/api/administradores", administradorRoutes);

// Rutas de Autenticación
app.use("/api/auth", authRoutes);

// Rutas de Disponibilidades

app.use("/api/disponibilidades", disponibilidadRoutes);

// Rutas de Excursiones Programadas
app.use("/api/excursiones-programadas", excursionProgramadaRoutes);

app.use("/api/reservas", reservaRoutes);
// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
});

