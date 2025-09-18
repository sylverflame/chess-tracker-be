export const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const getInnerText = (selector: string) => {
  let ele = document.querySelector(selector);
  return (ele as HTMLElement)?.innerText;
};
