import { NextFunction, Request, Response } from "express";
import {
  BadRequestError,
  InternalServerError,
  RedirectAPIError,
} from "../../utils/classes/Errors";
import { ErrorCodes, Status, SuccessCodes } from "../../utils/errorCodes";
import { gameServices } from "../services/game.service";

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
    await gameServices.trackGame(game as string);
    res.redirect(`getStatus?game=${game}`);
  } catch (error) {
    if (error instanceof RedirectAPIError) {
      res.redirect(error.message);
      return;
    }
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

    const gameStatus = await gameServices.getGameStatus(
      game as string,
      reload as string
    );

    res
      .status(Status.Success)
      .json({ message: SuccessCodes.SUCCESS_003, data: gameStatus });
  } catch (error) {
    next(error);
  }
};
