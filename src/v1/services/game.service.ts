import { browserManager, env } from "../..";
import { sleep } from "../../common/helperFunctions";
import { NotFoundError, RedirectAPIError } from "../../utils/classes/Errors";
import { ErrorCodes } from "../../utils/errorCodes";
import Chesscom from "../classes/Chesscom";

type Player = "White" | "Black";
type PlayerDetails = {
  username: string;
  rating: string;
  title: string;
  player: Player;
};

type GameStatus = {
  players: PlayerDetails[];
  totalMoves?: string | null;
  currentTurn: Player;
  PGN: string;
  score: string;
  result?: string;
};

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
    await tab.locator("#board-layout-sidebar div.cc-switch-button").wait();
    await tab.locator("#board-layout-sidebar div.cc-switch-button").click();
    await tab.locator("#board-layout-evaluation span.evaluation-bar-score").wait();
    await sleep(2000);
  },
  async chessComLogin() {
    const loginTab = await browserManager.openTab("login-tab", "https://www.chess.com/login");

    await loginTab.locator("#onetrust-accept-btn-handler").click();
    await sleep(1000 + Math.random() * 100);
    await loginTab.locator("#login-username").fill(env.CHESSCOM_LOGINID);
    await sleep(1000 + Math.random() * 100);
    await loginTab.locator("#login-password").fill(env.CHESSCOM_LOGINPASSWORD);
    await sleep(1000 + Math.random() * 100);
    await loginTab.locator("#login").click();
    Chesscom.setisLoggedIn(true);
    await sleep(2000);
  },

  async getGameStatus(game: string, reload: string): Promise<GameStatus> {
    const tab = browserManager.getTab(game);

    if (!tab) {
      throw new NotFoundError(ErrorCodes.ERR_010);
    }

    if (reload) {
      await tab.reload();
    }

    const data: GameStatus = await tab.evaluate(() => {
      const getInnerText = (selector: string) => {
        let ele = document.querySelector(selector);
        return (ele as HTMLElement)?.innerText;
      };

      const gameOverModal = document.querySelector(".game-over-modal-content");

      const playerSelectors = {
        black: "#board-layout-player-top",
        white: "#board-layout-player-bottom",
      };
      const dataSelectors = {
        username: 'div[data-test-element="user-tagline-username"]',
        title: ".cc-user-title-component",
        PGN: ".timestamps-with-base-time",
        totalMoves_1: ".timestamps-with-base-time > div:nth-last-child(1)",
        totalMoves_2: ".timestamps-with-base-time > div:nth-last-child(2)",
        totalMovesAttribute: "data-whole-move-number",
        currentMove: ".black-move",
        rating: gameOverModal ? ".rating-score-rating" : ".cc-user-rating-white",
        result: ".game-over-header-header",
        score: "#board-layout-evaluation span.evaluation-bar-score",
      };

      // Player details
      const playerDetails: PlayerDetails[] = Object.values(playerSelectors).map((player) => {
        const username = getInnerText(`${player} ${dataSelectors.username}`);
        const title = getInnerText(`${player} ${dataSelectors.title}`) ?? "Untitled";
        const rating = getInnerText(`${player} ${dataSelectors.rating}`);
        return {
          username,
          rating,
          title,
          player: player === playerSelectors.black ? "Black" : "White",
        };
      });

      // Total moves
      const totalMoves =
        document.querySelector(dataSelectors.totalMoves_1)?.getAttribute(dataSelectors.totalMovesAttribute) ??
        document.querySelector(dataSelectors.totalMoves_2)?.getAttribute(dataSelectors.totalMovesAttribute);

      // Get current player
      const totalMovesElement = document.querySelector(dataSelectors.totalMoves_1)?.getAttribute(dataSelectors.totalMovesAttribute)
        ? document.querySelector(dataSelectors.totalMoves_1)
        : document.querySelector(dataSelectors.totalMoves_2);
      const currentTurn: Player = totalMovesElement?.querySelector(dataSelectors.currentMove) ? "White" : "Black";

      // Extract score
      const score = getInnerText(dataSelectors.score);

      // Final result if game over modal is present
      const result = getInnerText(dataSelectors.result)?.replace("\n", " ");

      // Extract PGN - Remove seconds and minutes - TODO - Add logic for hours as well
      let PGN = document.querySelector(dataSelectors.PGN)?.textContent?.replace(/(?:\d+m\s*)?\d+(?:\.\d+)?s/g, "") ?? "";
      PGN = PGN.replace(/\s+/g, " ").trim();

      return {
        players: playerDetails,
        totalMoves,
        currentTurn,
        PGN,
        score,
        result,
      };
    });

    return data;
  },
};
