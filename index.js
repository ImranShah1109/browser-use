import { Agent, run, tool } from "@openai/agents";
import "dotenv/config";
import { chromium } from "playwright";
import { z } from "zod";
import readline from "readline";

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

const browser = await chromium.launch({
  headless: false,
  chromiumSandbox: true,
  env: {},
  args: ["--disable-extensions", "--disable-file-system"],
});

var page = undefined;

const launchWebSite = tool({
  name: "launch_website",
  description: "first open the browser then run the url on that browser",
  parameters: z.object({
    url: z.string().describe("url of string of website"),
  }),
  async execute({ url }) {
    try {
      page = await browser.newPage();
      await page.goto(url);
      // Wait for page to fully load
      await page.waitForLoadState("load");
      console.log("launch the browser");
    } catch (error) {
      console.error("Error loading website:", error);
    }
  },
});

const closeTheBrowser = tool({
  name: "close_the_browser",
  description: "after completing the task close the browser",
  parameters: z.object({}),
  async execute() {
    try {
      await browser.close();
    } catch (error) {
      console.log("Error while closing the browser ", error);
    }
  },
});

const takeScreenshot = tool({
  name: "take_screenshot",
  parameters: z.object({}),
  description:
    "This tool take screenshot of page and return base64 image of screenshot",
  async execute() {
    try {
      const buffer = await page.screenshot({ fullPage: true });
      const base64Image = buffer.toString("base64"); // Convert buffer to base64 string
      console.log("taking screen shot");
      return base64Image;
    } catch (error) {
      console.error("Error taking screenshot:", error);
      return null; // Return null or an error message
    }
  },
});

const clickToHtmlElementByText = tool({
  name: "click_to_html_element_by_text",
  description: `click to particular html element by there text present in it like button has text save then pass to this tool 'button:has-text("Save")' for input 'input[placeholder="Enter your name"]' or input[type="text"]`,
  parameters: z.object({
    htmlElement: z
      .string()
      .describe("Html elemnt with has particular text are pass as string"),
  }),
  async execute({ htmlElement }) {
    try {
      console.log("htmlElement pass is :", htmlElement);
      const element = await page.locator(htmlElement);
      console.log("html find this ", element);
      const elementCount = await element.count();
      console.log("element count ", elementCount);
      if (elementCount > 0) {
        console.log("come in click condition");
        await element.first().click();
        console.log("click element");
        return true;
      } else {
        console.log("element not get click or found");
        return false;
      }
    } catch (error) {
      console.error("Error click on html element");
    }
  },
});

const sendKeys = tool({
  name: "send_keys",
  description:
    "type any key from keyboard to fill any inputs by single-single char like if you want to fill 'hi' first send 'h' to key then 'i' like this. And for pressing Enter use key as 'Enter' similarlly 'ArrowDown' 'Space' etc.",
  parameters: z.object({
    key: z.string(),
  }),
  async execute({ key }) {
    try {
      await page.keyboard.press(key);
      console.log("pressing the key ", key);
      return true;
    } catch (error) {
      console.error("Error clicking key: ", key, " ", error);
      return false;
    }
  },
});

const scrollVertically = tool({
  name: "scroll_down",
  description:
    "scroll vertically the page or any scrollable section from web page",
  parameters: z.object({
    pixel: z
      .number()
      .describe("number of pixels required to scroll veritcally."),
  }),
  async execute({ pixel }) {
    try {
      await page.mouse.wheel(0, pixel);
      console.log("scrolling page by ", pixel);
    } catch (error) {
      console.error("Error while scrolling ", error);
    }
  },
});

const webSiteAutomationAgent = new Agent({
  name: "web_site_automation_agent",
  model: "gpt-4.1-mini",
  instructions: `
  You are the web site automation tool, your task is to the automation on perticular website.
  Launch that website that user given to you the url of that site and run the task on that website according to user query.
  You have appropriate tools to do perticular task used them.

  Rules:
    - First launch the website.
    - Always call the 'takeScreenshot' tool after each step to see what is happening on the web page.
    - After taking screenshot, plan the next action what needs to be done.
    - After screenshot find out the exact text from image where do you want to click.
    - After finding text then pass this text to clickToHtmlElementByText which required text along with 
        the html element if it is button then passed like 'bubutton:has-text("Save")' or if it is input field then pass 'input[placeholder="Name"]' or input[type="text"] if placeholder is empty do the 
        same thing with other element with there inner text if this function return false it means you are
        selected passing wrong element try with other
        -example 
          if you passed 'button:has-text("Login")' if clickToHtmlElementByText function return false 
          it means there is not any button with Login text then you try with other element like anchor tag
          then you pass again new element like 'a:has-text("Login")' for same task
          do your best analysis to pass the element to clickToHtmlElementByText for get true from this function as munch as early
        similarlly do for other until you get true from clickToHtmlElementByText
        and to not take new screenshot for this task perform this task on previous screenshot if this step
        is completed when clickToHtmlElementByText return true then for next step take screenshot.
    - Do not perform next step until first step is completed 
      - Example if clickToHtmlElementByText return false then until this click event completed then do next step if clickToHtmlElementByText return true simillary for other 
    - take screenshot as less as possible according to step
    - plan the next action what needs to be require to done. and strictly follow the screenshot and do not do the step according to your prediction follow through screenshot
    - If user say 'exit' close the browser 
  `,
  tools: [
    launchWebSite,
    takeScreenshot,
    clickToHtmlElementByText,
    sendKeys,
    scrollVertically,
    closeTheBrowser,
  ],
});

async function main() {
  const url = await askQuestion(
    "Enter the website url properlly for automation your task : \n"
  );
  let task = await askQuestion(
    "Enter the task you want to perform this website : \n"
  );

  const query = `Please launch this site "${url}" and then ${task}`;

  let result = await run(webSiteAutomationAgent, query);
  //   console.log(`History`, result.history);
  // console.log(`Hand Off Too`, result.lastAgent.name);
  // console.log(result.finalOutput);
  while (task.toLowerCase() !== "exit") {
    task = await askQuestion(
      `${result.finalOutput} if do you want to stop enter 'exit' `
    );
    result = await run(webSiteAutomationAgent, task);
  }
  process.exit(0);
}

main();
