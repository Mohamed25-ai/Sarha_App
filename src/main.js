import express from 'express';
import router from './modules/user/user.controller.js';
import { generateLimiter } from './common/utils/limiter.js';
import { bootstrapDb } from './db/db.connection.js';
import { connectRedis } from './db/redis.connection.js';
import { resolve } from 'path';
import { cleanupFilesOnError } from './middleware/cleanUpUploadedFiles.middleware.js';
import { globalErrorHandling } from './middleware/error.middleware.js';
import cors from 'cors'
import helmet from "helmet";


const app = express();

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://sarha.com"
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(
      new Error("Origin not allowed", {
        cause: { status: 403 }
      })
    );
  }
};
const limiter = generateLimiter({ limit: 100, legacyHeaders: false, standardHeaders: "draft-8" })
await bootstrapDb(app);
await connectRedis();
app.use(express.json(), limiter, cors(corsOptions), helmet());

app.all("/", (req, res) => {
  res.status(200).json({ msg: "Welcome to my app" });
});
app.use(router);
app.use(
  "/assets",
  express.static(resolve(process.cwd(), "assets"))
);
app.use(cleanupFilesOnError);

app.use(globalErrorHandling);

app.set('trust proxy', true);

app.all("{/*dummy}", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});
// for vercel
export default app