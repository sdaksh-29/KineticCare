import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { connectDatabase } from "./config/db.js";
import appointmentsRouter from "./routes/appointments.js";
import authRouter from "./routes/auth.js";
import { notificationsRouter, programsRouter, therapistsRouter } from "./routes/clinical.js";
import progressRouter from "./routes/progress.js";
import sessionsRouter from "./routes/sessions.js";

dotenv.config();

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : "*",
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "kineticcare-api" }));
  app.use("/api/auth", authRouter);
  app.use("/api/appointments", appointmentsRouter);
  app.use("/api/sessions", sessionsRouter);
  app.use("/api/progress", progressRouter);
  app.use("/api/programs", programsRouter);
  app.use("/api/therapists", therapistsRouter);
  app.use("/api/notifications", notificationsRouter);

  app.use((_req, res) => res.status(404).json({ error: "Endpoint not found" }));
  return app;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));
if (isMain) {
  const port = Number(process.env.PORT || 5000);
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kineticcare";
  connectDatabase(mongoUri)
    .then(() => {
      const app = createApp();
      app.listen(port, () => console.log(`KineticCare API listening on http://localhost:${port}`));
    })
    .catch((err) => {
      console.error("Database connection failed:", err.message);
      process.exit(1);
    });
}
