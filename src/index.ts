import cors from "cors";
import { config } from "dotenv";
import express, { json, NextFunction, Request, Response } from "express";
import status from "express-status-monitor";
import helmet from "helmet";
import browserRouter from "./v1/routes/browser.route";
import gameRouter from "./v1/routes/game.route";
import BrowserManager from "./BrowserManager";
import { testRouter } from "./v1/routes/test.route";

config();

const app = express();
const PORT = process.env.PORT;

// Middlewares
app.use(status());
app.use(cors());
app.use(json());
app.use(helmet());

// Initialize
export const browserManager = new BrowserManager();

app.use("/api/v1/game/", gameRouter);
app.use("/api/v1/browser/", browserRouter);
app.use("/api/v1/test", testRouter);

// For invalid routes and methods
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not Found!", data: req.url });
});

// Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError) {
    res.status(400).json({ error: "Bad Request!" });
    return;
  }
  res.status(500).json({ error: (err as any).message });
  return;
});

app.listen(PORT, () => {
  console.log("Listening on port", PORT);
});
