
import * as authService from "../services/auth.service.js";

// POST /api/auth/login
export const login = async (req, res) => {
    try {
        const resultado = await authService.login(req.body);

        res.status(200).json(resultado);

    } catch (error) {
        res.status(error.statusCode || 500).json({
            mensaje: error.message
        });
    }
};
