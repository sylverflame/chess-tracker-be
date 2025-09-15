import express, { json, NextFunction, Request, Response } from "express";
import { config } from "dotenv";
import BrowserManager from "./BrowserManager";
import cors from "cors";
import helmet from "helmet";

config();

const app = express();
const PORT = process.env.PORT;
const browserManager = new BrowserManager();

// Middlewares
app.use(cors());
app.use(json());
app.use(helmet());

const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

app.get("/test-1", async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Open Browser
    await browserManager.openBrowser();

    // Open 1st Tab
    await browserManager.openTab("tab-1", "https://www.google.com");

    // Open 2nd Tab
    await sleep(2000);
    let list = await browserManager.openTab("tab-2", "https://www.google.com");
    console.log(list);

    // Close 2nd Tab
    await sleep(2000);
    list = await browserManager.closeTab("tab-2");
    console.log(list);

    // Goto different URL on 1st Tab
    await sleep(2000);
    await browserManager.gotoUrl("tab-1", "https://www.facebook.com");

    // Get tab and perform page activities like evaluate
    const tab1 = browserManager.getTab("tab-1");
    await sleep(2000);
    tab1?.close();

    // Close browser
    await sleep(2000);
    await browserManager.closeBrowser();

    res.status(200).json({ message: "Success!" });
  } catch (error) {
    next(error);
  }
});

app.use("/test-2", (req: Request, res: Response, next: NextFunction) => {
  try {
  } catch (error) {
    next(error);
  }
});

// For invalid routes and methods
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not Found!" });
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
