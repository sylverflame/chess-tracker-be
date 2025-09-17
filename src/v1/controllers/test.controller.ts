import { NextFunction, Request, Response } from "express";
import { browserManager } from "../..";
import { sleep } from "../../common/helperFunctions";

export const testBrowser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Open Browser
    await browserManager.openBrowser();

    // Open 1st Tab
    await browserManager.openTab("tab-1", "https://www.google.com");

    // Open 2nd Tab
    await sleep(2000);
    let list = await browserManager.openTab("tab-2", "https://www.google.com");

    // Close 2nd Tab
    await sleep(2000);
    await browserManager.closeTab("tab-2");

    // Goto different URL on 1st Tab
    await sleep(2000);
    await browserManager.gotoUrl("tab-1", "https://www.facebook.com");

    // Get tab and perform page activities like evaluate
    const tab1 = browserManager.getTab("tab-1");
    await sleep(2000);
    tab1?.close();

    // Close browser
    await sleep(2000);
    await browserManager.closeBrowser();

    res.status(200).json({ message: "Success!" });
  } catch (error) {
    next(error);
  }
};
