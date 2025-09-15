# 🔗 Website Automation Agent using OpenAI + Playwright

This project is a **web automation agent** built using **OpenAI's GPT model** with the `@openai/agents` SDK and **Playwright**. The agent accepts user instructions (like filling input fields, clicking buttons, scrolling, etc.), and intelligently performs those actions on the specified website.

---

## ✨ Features

- 🌐 Launch any website using a URL
- 👆 Click on elements by their text content or coordinates
- ⌨️ Type into input fields using simulated key presses
- 📸 Take full-page screenshots (as base64)
- 🧾 Scroll vertically by pixel amounts
- ❌ Automatically close the browser after task completion
- 🧠 Uses OpenAI's GPT model (`gpt-4.1-mini`) to interpret natural language and plan tool-based actions

---

## 📦 Tech Stack

| Tool/Library                                                              | Description                            |
| ------------------------------------------------------------------------- | -------------------------------------- |
| [OpenAI Agents SDK](https://platform.openai.com/docs/assistants/overview) | To create and run the automation agent |
| [Playwright](https://playwright.dev/)                                     | For headless browser automation        |
| [Zod](https://zod.dev/)                                                   | For schema validation                  |
| Node.js + ES Modules                                                      | Runtime environment                    |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/web-automation-agent.git
cd web-automation-agent
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a .env file in the root directory and add your OpenAI API key

```ini
OPENAI_API_KEY=your_openai_api_key
```

### 4. Run the Script

```bash
node index.js
```

#### You'll be prompted to enter:

- The website URL

- The task you want to perform on that site
