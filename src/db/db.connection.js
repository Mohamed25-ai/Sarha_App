import dns from "node:dns";
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
import mongoose from "mongoose";
import { DB_URI, PORT } from "../config/env.config.js";

export const bootstrapDb = async (app) => {
    try {
        await mongoose.connect(DB_URI);

        console.log("DB connected successfully 🌸");
        // app.listen(PORT, () => {
        //     console.log(`Port ${PORT} is running`);
        // });

    } catch (error) {
        console.error("DB connection error:", error);
    }
}