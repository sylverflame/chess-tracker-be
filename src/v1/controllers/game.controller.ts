import { NextFunction, Request, Response } from "express";
import { browserManager } from "../..";
import Chesscom from "../classes/Chesscom";
import { sleep } from "../../common/helperFunctions";
import {
  BadRequestError,
  InternalServerError,
  NotFoundError,
} from "../../utils/classes/Errors";
import { ErrorCodes, Status, SuccessCodes } from "../../utils/errorCodes";

export const trackGame = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { game } = req.query;

  try {
    if (!game) {
      throw new BadRequestError(ErrorCodes.ERR_009);
    }

    if (!process.env.LOGINID || !process.env.LOGINPASSWORD) {
      throw new InternalServerError(ErrorCodes.ERR_011);
    }

    if (browserManager.getBrowserState().includes(game as string)) {
      res.redirect(`getStatus?game=${game}`);
      return;
    }

    // Open Browser & tab
    await browserManager.openBrowser();

    // Chesscom login
    if (!Chesscom.userLoggedIn) {
      const loginTab = await browserManager.openTab(
        "login-tab",
        "https://www.chess.com/login"
      );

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
    if (!game) {
      throw new BadRequestError(ErrorCodes.ERR_009);
    }
    // Get tab
    const tab = browserManager.getTab(game as string);
    if (!tab) {
      throw new NotFoundError(ErrorCodes.ERR_010);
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
    res
      .status(Status.Success)
      .json({ message: SuccessCodes.SUCCESS_003, data });
  } catch (error) {
    next(error);
  }
};
