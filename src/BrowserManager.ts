import puppeteer, { Browser, Page } from "puppeteer";

class BrowserManager {
  private browser: Browser | null;
  private tabs: Map<string, Page>;

  constructor() {
    this.browser = null;
    this.tabs = new Map();
  }

  openBrowser = async (): Promise<boolean> => {
    if (!this.browser) {
      this.browser = await puppeteer.launch({ headless: false });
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
    return true;
  };

  openTab = async (tabId: string, url: string): Promise<string[]> => {
    if (!this.browser) {
      this.browser = await puppeteer.launch({ headless: false });
    }
    let tab = await this.browser.newPage();
    await tab.goto(url);
    this.tabs.set(tabId, tab);
    return this.getTabsList();
  };

  closeTab = async (tabId: string): Promise<string[]> => {
    let tabToClose = this.tabs.get(tabId);
    if (!tabToClose) {
      return this.getTabsList();
    }
    tabToClose.close();
    this.tabs.delete(tabId);
    return this.getTabsList();
  };

  getTab = (tabId: string): Page | undefined => {
    return this.tabs.get(tabId);
  };

  gotoUrl = async (tabId: string, url: string) => {
    let tab = this.tabs.get(tabId);
    if (!tab) {
      return;
    }
    await tab.goto(url);
  };

  private getTabsList = (): string[] => {
    let openTabs = this.tabs.keys();
    return Array.from(openTabs);
  };
}

export default BrowserManager;
