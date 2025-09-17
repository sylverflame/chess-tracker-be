import { NextFunction, Request, Response } from "express";
import Chesscom from "../classes/Chesscom";
import { browserManager } from "../..";

export const getBrowserState = (req: Request, res: Response) => {
  let state = browserManager.getBrowserState();
  res.status(200).json({ data: state });
};

export const resetBrowser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await browserManager.closeBrowser();
    Chesscom.setisLoggedIn(false);
    res.status(200).json({ message: "success" });
  } catch (error) {
    next(error);
  }
};
