import dotenv from "dotenv";

import app from "./app";
import { initDatabase } from "./infrastructure/database/initDatabase";

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

const startServer = async (): Promise<void> => {
    try {
        if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET debe tener mínimo 32 caracteres");
        if (!/^\d{4}$/.test(process.env.CARNET_SUFFIX || "")) throw new Error("CARNET_SUFFIX debe tener exactamente cuatro dígitos");
        await initDatabase();

        app.listen(PORT, () => {
            console.log(
                `Backend ejecutándose en http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("No fue posible iniciar el backend:", error);
        process.exit(1);
    }
};

startServer();