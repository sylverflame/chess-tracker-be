import cors from "cors";
import { config } from "dotenv";
import express, { json } from "express";
import status from "express-status-monitor";
import helmet from "helmet";
import { validateEnv } from "./config/env";
import { InternalServerError } from "./utils/classes/Errors";
import BrowserManager from "./v1/classes/BrowserManager";
import { globalErrorHandler, invalidRouteHandler } from "./v1/middlewares/errorHandler";
import { validateEnvMW } from "./v1/middlewares/validateEnv.middleware";
import browserRouter from "./v1/routes/browser.route";
import gameRouter from "./v1/routes/game.route";
import { testRouter } from "./v1/routes/test.route";
import authRouter from "./v1/routes/auth.route";
config();

export let startupError: InternalServerError | null;
export let env: Record<string, string>;
try {
  env = validateEnv();
} catch (error) {
  startupError = error as InternalServerError;
}

const app = express();
const PORT = process.env.PORT;
// setInterval(() => {
//   const used = process.memoryUsage();
//   console.log({
//     rss: `${Math.round(used.rss / 1024 / 1024)} MB`,
//     heapTotal: `${Math.round(used.heapTotal / 1024 / 1024)} MB`,
//     heapUsed: `${Math.round(used.heapUsed / 1024 / 1024)} MB`,
//     external: `${Math.round(used.external / 1024 / 1024)} MB`,
//   });
// }, 1000);

// Middlewares
app.use(status());
app.use(cors());
app.use(json());
app.use(helmet());

// Initialize
export const browserManager = new BrowserManager();

// Routes
app.use("/", validateEnvMW);
app.use("/api/v1/auth/", authRouter);
app.use("/api/v1/game/", gameRouter);
app.use("/api/v1/browser/", browserRouter);
app.use("/api/v1/test", testRouter);

// For invalid routes and methods
app.use(invalidRouteHandler);

// Error Handler
app.use(globalErrorHandler);

app.listen(PORT, () => {
  console.log("Listening on port", PORT);
});
