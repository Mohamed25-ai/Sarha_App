import mongoose from "mongoose";
import { DB_URI, PORT } from "../config/env.config.js";

export const bootstrapDb = async (app) => {
    try {
        await mongoose.connect(DB_URI);

        console.log("DB connected successfully 🌸");

        app.listen(PORT, () => {
            console.log(`Port ${PORT} is running`);
        });

    } catch (error) {
        console.error("DB connection error:", error);
    }
};