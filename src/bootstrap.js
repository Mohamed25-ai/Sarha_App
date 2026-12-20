import express from "express";
import { router } from "./routes.js";
import { bootstrapDb } from "./db/db.connection.js";
import { globalErrorHandling } from "./middleware/index.js";
import { connectRedis } from "./db/redis.connection.js";
import { PROFILE_IMAGE_PATH } from "./config/env.config.js";
import { resolve } from 'path';

const app = express();

export const bootstrap = async () => {
  await bootstrapDb(app);
  await connectRedis();
  app.use(express.json());
  app.all("/", (req, res) => {
    res.status(200).json({ msg: "Welcome to my app" });
  });
  app.use(router);
  app.use(
    `/assets${PROFILE_IMAGE_PATH}`,
    express.static(resolve(process.cwd(), `assets${PROFILE_IMAGE_PATH}`)))
  app.all("{/*dummy}", (req, res) => {
    res.status(404).json({ message: "Route not found" });
  });
  app.use(globalErrorHandling);
};
