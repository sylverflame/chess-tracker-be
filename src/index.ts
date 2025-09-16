import express, { json, NextFunction, Request, Response } from "express";
import { config } from "dotenv";
import BrowserManager from "./BrowserManager";
import cors from "cors";
import helmet from "helmet";
import status from "express-status-monitor";
import Chesscom from "./Chesscom";

config();

const app = express();
const PORT = process.env.PORT;
const browserManager = new BrowserManager();

// Middlewares
app.use(status());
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

    // Close 2nd Tab
    await sleep(2000);
    await browserManager.closeTab("tab-2");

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

app.get("/track", async (req: Request, res: Response, next: NextFunction) => {
  const { game, reload } = req.query;
  if (!game) {
    res.status(400).json({ error: "Bad Request!" });
    return;
  }

  if (browserManager.getBrowserState().includes(game as string)) {
    res.redirect("/gameStatus" + `?game=${game}`);
    return;
  }

  try {
    // Open Browser & tab
    await browserManager.openBrowser();

    // Chesscom login
    if (!Chesscom.userLoggedIn) {
      const loginTab = await browserManager.openTab(
        "login-tab",
        "https://www.chess.com/login"
      );

      if (!process.env.LOGINID || !process.env.LOGINPASSWORD) {
        throw new Error("Login credentials not set.");
      }

      await loginTab.locator("#login-username").fill(process.env.LOGINID);
      await loginTab.locator("#login-password").fill(process.env.LOGINPASSWORD);
      await loginTab.locator("#onetrust-accept-btn-handler").click();
      await sleep(1000);
      await loginTab.evaluate(() => {
        let ele = document.querySelector("#login");
        (ele as HTMLElement).click();
      });
      Chesscom.setisLoggedIn(true);
      await sleep(2000);
    }

    // Open game tab
    const tab = await browserManager.openTab(game as string, game as string);

    // Turn on analysis bar
    await tab.locator("#board-layout-sidebar div.cc-switch-button").click();

    res.redirect("/gameStatus" + `?game=${game}`);
  } catch (error) {
    next(error);
  }
});

app.get(
  "/gameStatus",
  async (req: Request, res: Response, next: NextFunction) => {
    const { game, reload } = req.query;
    try {
      // Get tab
      const tab = browserManager.getTab(game as string);
      if (!tab) {
        res.status(404).json({ message: "No game found!" });
        return;
      }

      if (reload) {
        await tab.reload();
      }

      const data = await tab.evaluate(() => {
        const getInnerText = (selector: string) => {
          let ele = document.querySelector(selector);
          return (ele as HTMLElement)?.innerText;
        };

        const players = [
          "#board-layout-player-top",
          "#board-layout-player-bottom",
        ];

        const details = players.map((player) => {
          const username = getInnerText(
            player + " " + 'div[data-test-element="user-tagline-username"]'
          );
          const title =
            getInnerText(player + " " + ".cc-user-title-component") ??
            "Untitled";
          const rating = getInnerText(player + " " + ".cc-user-rating-white");
          return {
            username,
            title,
            rating,
            player: player === "#board-layout-player-top" ? "Black" : "White",
          };
        });

        let result = getInnerText(".game-over-header-header")?.replace(
          "\n",
          " "
        );

        const score = getInnerText(
          "#board-layout-evaluation span.evaluation-bar-score"
        );
        return { ...details, score, result };
      });
      res.status(200).json({ message: "Success!", data });
    } catch (error) {
      next(error);
    }
  }
);

app.get("/getBrowserState", (req: Request, res: Response) => {
  let state = browserManager.getBrowserState();
  res.status(200).json({ data: state });
});

app.get(
  "/resetBrowser",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await browserManager.closeBrowser();
      Chesscom.setisLoggedIn(false);
      res.status(200).json({ message: "success" });
    } catch (error) {
      next(error);
    }
  }
);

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
