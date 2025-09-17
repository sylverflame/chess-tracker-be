import { Router } from "express";
import { testBrowser } from "../controllers/test.controller";

export const testRouter = Router();

testRouter.get("/", testBrowser);
