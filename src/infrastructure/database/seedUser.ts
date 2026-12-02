import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import sequelize from "./sequelize";
import { UserModel } from "../models";
import { initDatabase } from "./initDatabase";
dotenv.config();
async function seed() {
    try {
        const { SEED_USER_NAME: name, SEED_USER_EMAIL: email, SEED_USER_PASSWORD: password } = process.env;
        if (!name || !email || !password || password.length < 8) throw new Error("Configura SEED_USER_NAME, SEED_USER_EMAIL y contraseña de mínimo 8 caracteres");
        await initDatabase();
        const existing = await UserModel.findOne({ where: { email } });
        if (existing) { console.log("El usuario ya existe; no se modificó su contraseña."); return; }
        await UserModel.create({ name, email, password: await bcrypt.hash(password, 10), cargo: "Inspector de campo", zonaAsignada: "Huehuetenango" });
        console.log("Usuario de prueba creado correctamente.");
    } catch(error) { console.error(error); process.exitCode = 1; }
    finally { await sequelize.close(); }
}
void seed();
