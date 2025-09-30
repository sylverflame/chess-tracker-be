import { NextFunction, Request, Response } from "express";
import { registerUserSchema } from "../../utils/schemas/payloadSchemas";
import { Status, SuccessCodes } from "../../utils/errorCodes";

const authService = {
  registerUser(req: Request, res: Response, next: NextFunction) {
    const payload = req.body;
    try {
      registerUserSchema.parse(payload);
      res.status(Status.Success).json({ message: SuccessCodes.SUCCESS_003 });
    } catch (error) {
      next(error);
    }
  },
  loginUser() {},
};

export default authService;
