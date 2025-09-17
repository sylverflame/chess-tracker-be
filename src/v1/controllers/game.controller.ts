import { NextFunction, Request, Response } from "express";
import { browserManager } from "../..";
import Chesscom from "../../Chesscom";
import { sleep } from "../../common/helperFunctions";

export const trackGame = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { game } = req.query;
  if (!game) {
    res.status(400).json({ error: "Bad Request!" });
    return;
  }

  if (browserManager.getBrowserState().includes(game as string)) {
    res.redirect(`getStatus?game=${game}`);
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

    res.redirect(`getStatus?game=${game}`);
  } catch (error) {
    next(error);
  }
};
export const getGameStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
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
          getInnerText(player + " " + ".cc-user-title-component") ?? "Untitled";
        const rating = getInnerText(player + " " + ".cc-user-rating-white");
        return {
          username,
          title,
          rating,
          player: player === "#board-layout-player-top" ? "Black" : "White",
        };
      });

      let result = getInnerText(".game-over-header-header")?.replace("\n", " ");

      const score = getInnerText(
        "#board-layout-evaluation span.evaluation-bar-score"
      );
      return { ...details, score, result };
    });
    res.status(200).json({ message: "Success!", data });
  } catch (error) {
    next(error);
  }
};
