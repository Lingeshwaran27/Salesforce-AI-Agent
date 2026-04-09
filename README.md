# ☁️ Salesforce AI Agent

![Salesforce AI Agent Banner](assets/banner.png)

## 🚀 Overview

The **Salesforce AI Agent** is a powerful declarative agent built using the Microsoft 365 Agents Toolkit and Azure Functions. It enables users to interact with Salesforce data using natural language, automatically converting user intent into optimized SOQL (Salesforce Object Query Language) queries.

Whether you need to list accounts, filter opportunities, or search for specific records, this agent provides a seamless bridge between modern AI chat interfaces and Salesforce's robust data backend.

---

## ✨ Key Features

*   **Natural Language to SOQL**: Converts plain English queries into valid Salesforce SOQL commands.
*   **Real-time Data Access**: Fetches live data directly from your Salesforce instance.
*   **Automatic Token Refresh**: Robust authentication handler that manages OAuth2 tokens and refreshes them as needed.
*   **Enterprise Integration**: Designed as a plugin for Microsoft Copilot, making enterprise data accessible where you work.
*   **Highly Extensible**: Modular Azure Function backend that can be easily expanded with more Salesforce objects and operations.

---

## 🛠️ Tech Stack

*   **Core Logic**: TypeScript / Node.js
*   **Backend**: Azure Functions (v4)
*   **Platform**: Microsoft 365 Agents Toolkit
*   **API Connection**: Salesforce REST API (OAuth2 with PKCE)
*   **Configuration**: OpenAPI 3.0 / YAML

---

## 🏗️ Architecture

```mermaid
graph LR
    User([User]) --> Copilot[Microsoft Copilot]
    Copilot --> Agent[Salesforce Declarative Agent]
    Agent --> API[Azure Function Plugin]
    API --> SF[Salesforce REST API]
    SF --> DB[(Salesforce Data)]
```

---

## ⚙️ Setup & Installation

### Prerequisites

*   [Node.js (v18+)](https://nodejs.org/)
*   [Teams Toolkit for VS Code](https://aka.ms/teams-toolkit)
*   A Salesforce Developer Instance
*   A Microsoft 365 Account with Copilot license

### 1. Salesforce Connected App
1. Create a **Connected App** in Salesforce.
2. Enable OAuth Settings.
3. Add `https://oauth.pstmn.io/v1/vscode-callback` (or your preferred redirect URI) to Callback URLs.
4. Select `api` and `refresh_token` scopes.
5. Note your **Consumer Key** (Client ID) and **Consumer Secret**.

### 2. Environment Configuration
Copy `.env.template` to `env/.env.local` (for local development) and fill in your credentials:

```bash
# Salesforce Configuration
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
REFRESH_TOKEN=your_refresh_token
ACCESS_TOKEN_URL=https://login.salesforce.com/services/oauth2/token
SF_INSTANCE_URL=https://your-instance.my.salesforce.com
```

### 3. Running Locally
1. Press `F5` in VS Code or use the Teams Toolkit to "Debug in Copilot".
2. The agent will be provisioned and available in your Microsoft 365 environment.

---

## 💡 Example Queries

*   "Show all accounts in the Technology industry."
*   "List the top 5 most recently created records."
*   "Find accounts where the name contains 'Corp'."

---

## 🔒 Security Note

This project is configured for secure development. **Secrets and environment files are excluded from version control** via `.gitignore`. Always use environment variables for sensitive credentials.

---

## 📄 License

[MIT License](LICENSE)
