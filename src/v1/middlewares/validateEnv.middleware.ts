import { NextFunction, Request, Response } from "express";
import { startupError } from "../..";

export const validateEnvMW = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (startupError) {
    next(startupError);
    return;
  }
  next();
};
