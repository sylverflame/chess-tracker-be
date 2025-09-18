import { Browser, Page } from "puppeteer";
// import puppeteer from "puppeteer";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";

type TabID = string;

class BrowserManager {
  private browser: Browser | null;
  private tabs: Map<TabID, Page>;

  constructor() {
    this.browser = null;
    this.tabs = new Map();
  }

  openBrowser = async (): Promise<boolean> => {
    if (!this.browser) {
      puppeteer.use(StealthPlugin());
      this.browser = await puppeteer.launch({ headless: true });
      return true;
    }
    return false;
  };

  closeBrowser = async (): Promise<boolean> => {
    if (!this.browser) {
      return false;
    }
    await this.browser?.close();
    this.browser = null;
    this.tabs.clear();
    return true;
  };

  openTab = async (tabId: TabID, url: string): Promise<Page> => {
    if (!this.browser) {
      this.browser = await puppeteer.launch({ headless: true });
    }
    let tab = await this.browser.newPage();
    // Images are not loaded
    await tab.setRequestInterception(true);
    tab.on("request", (req) => {
      if (
        // req.resourceType() == "stylesheet" ||
        req.resourceType() == "font" ||
        req.resourceType() == "image"
      ) {
        req.abort();
      } else {
        req.continue();
      }
    });
    await tab.goto(url, { waitUntil: "networkidle2" });
    await tab.setUserAgent(
      "Mozilla/5.0 (Windows NT 6.3; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.162 Safari/537.36"
    );
    this.tabs.set(tabId, tab);
    return tab;
  };

  closeTab = async (tabId: TabID): Promise<TabID[]> => {
    let tabToClose = this.tabs.get(tabId);
    if (!tabToClose) {
      return this.getTabsList();
    }
    tabToClose.close();
    this.tabs.delete(tabId);
    return this.getTabsList();
  };

  getTab = (tabId: TabID): Page | undefined => {
    return this.tabs.get(tabId);
  };

  gotoUrl = async (tabId: TabID, url: string) => {
    let tab = this.tabs.get(tabId);
    if (!tab) {
      return;
    }
    await tab.goto(url);
  };

  private getTabsList = (): TabID[] => {
    let openTabs = this.tabs.keys();
    return Array.from(openTabs);
  };

  getBrowserState = () => {
    const tabs = this.getTabsList();
    return tabs;
  };
}

export default BrowserManager;
