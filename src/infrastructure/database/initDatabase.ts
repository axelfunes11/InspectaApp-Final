import sequelize from "./sequelize";
import { InspectionTypeModel } from "../models";

export const initDatabase = async (): Promise<void> => {

    try {

        await sequelize.authenticate();

        console.log(
            "Conexión a PostgreSQL establecida correctamente."
        );

        await sequelize.sync();
        for (const nombre of ["Extintores", "Instalaciones eléctricas", "Bodegas", "Maquinaria"]) {
            await InspectionTypeModel.findOrCreate({ where: { nombre } });
        }

        console.log(
            "Modelos sincronizados correctamente."
        );

    } catch (error) {

        console.error(
            "Error al conectar con PostgreSQL:",
            error
        );

        throw error;
    }
};