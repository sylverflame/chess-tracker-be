import { Router } from "express";
import { getGameStatus, trackGame } from "../controllers/game.controller";

const gameRouter = Router();

gameRouter.get("/track", trackGame, getGameStatus);
gameRouter.get("/getStatus", getGameStatus);

export default gameRouter;
