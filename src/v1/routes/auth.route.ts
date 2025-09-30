import { Router } from "express";
import authService from "../controllers/auth.controller";
import { validateToken } from "../middlewares/auth.middleware";

const authRouter = Router();

authRouter.post("/register", authService.registerUser);
authRouter.post("/login", validateToken, authService.loginUser);

export default authRouter;
