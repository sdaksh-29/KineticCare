
import { createApp } from "../src/server.js";
import { connectDatabase } from "../src/config/db.js";

let dbPromise;

const app = createApp();

export default async function handler(req, res) {
  try {
    if (!dbPromise) {
      dbPromise = connectDatabase(process.env.MONGODB_URI);
    }

    await dbPromise;
    return app(req, res);
  } catch (error) {
    console.error("Backend initialization failed:", error);
    dbPromise = null;

    return res.status(500).json({
      error: "Backend initialization failed"
    });
  }
}
