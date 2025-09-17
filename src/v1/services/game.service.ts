import { browserManager } from "../..";
import { sleep } from "../../common/helperFunctions";
import {
  InternalServerError,
  NotFoundError,
  RedirectAPIError,
} from "../../utils/classes/Errors";
import { ErrorCodes } from "../../utils/errorCodes";
import Chesscom from "../classes/Chesscom";

export const gameServices = {
  async trackGame(game: string) {
    // Check if game url is already open in a tab - Redirect to getStatus endpoint
    if (browserManager.getBrowserState().includes(game)) {
      throw new RedirectAPIError(`getStatus?game=${game}`);
    }

    // Open Browser & tab
    await browserManager.openBrowser();

    // Chesscom login
    if (!Chesscom.userLoggedIn) {
      await this.chessComLogin();
    }

    // Open game tab
    const tab = await browserManager.openTab(game, game);
    // Turn on analysis bar
    await tab.locator("#board-layout-sidebar div.cc-switch-button").click();
  },
  async chessComLogin() {
    // Also checked in the controller - that is to avoid opening the browser unnecessarily
    if (!process.env.LOGINID || !process.env.LOGINPASSWORD) {
      throw new InternalServerError(ErrorCodes.ERR_011);
    }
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
  },
  async getGameStatus(game: string, reload: string) {
    // Get the game tab
    const tab = browserManager.getTab(game);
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

      const playerDetails = players.map((player) => {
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
      return { players: playerDetails, score, result };
    });
    return data;
  },
};
