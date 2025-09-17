import { Router } from "express";
import { getGameStatus, trackGame } from "../controllers/game.controller";

const gameRouter = Router();

gameRouter.get("/track", trackGame);
gameRouter.get("/getStatus", getGameStatus);

export default gameRouter;
