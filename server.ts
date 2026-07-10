import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { sequelize } from "./server/db.ts";
import apiRoutes from "./server/routes.ts";

dotenv.config();

async function startServer() {
  const app = express();

  // IMPORTANT FIX
  const PORT = process.env.PORT || 3000;

  try {
    await sequelize.authenticate();
    console.log("CONNECTED");
    await sequelize.sync({ alter: true });
    console.log("DATABASE MODELS SYNCED");
  } catch (error) {
    console.error("Database connection/sync failed:", error);
  }

  app.use(cors());
  app.use(express.json());

  app.use("/api", apiRoutes);

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(vite.middlewares);

  } else {
    const distPath = path.join(process.cwd(), "dist");

    app.use(express.static(distPath));

    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`SERVER RUNNING ON PORT ${PORT}`);
  });
}

startServer();