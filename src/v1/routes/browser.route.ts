import { Request, Response, Router } from "express";
import { getGameStatus, trackGame } from "../controllers/game.controller";
import {
  getBrowserState,
  resetBrowser,
} from "../controllers/browser.controller";

const browserRouter = Router();

browserRouter.get("/getState", getBrowserState);
browserRouter.get("/reset", resetBrowser);

export default browserRouter;
