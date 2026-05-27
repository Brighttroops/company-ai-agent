# 🤖 Company AI Agent

An AI-powered executive assistant that manages company **emails**, **calls**, and **appointments** — built with Claude (Anthropic) and Node.js/Express.

![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Express](https://img.shields.io/badge/Express-4.x-blue) ![Claude](https://img.shields.io/badge/Powered%20by-Claude%20AI-6c63ff)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📧 **Email Management** | Compose and track professional company emails |
| 📅 **Appointment Scheduling** | Create, update, and cancel meetings |
| 📞 **Call Logging** | Log and track inbound/outbound calls with follow-ups |
| 📊 **Activity Reports** | Daily/weekly summaries of all company activity |
| 💬 **Natural Language** | Talk to the agent in plain English |
| 🔄 **Agentic Loop** | Automatically chains tool calls to complete complex tasks |

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/Brighttroops/company-ai-agent.git
cd company-ai-agent
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your keys
```

**Required:**
- `ANTHROPIC_API_KEY` — get one at [console.anthropic.com](https://console.anthropic.com)

**Optional (for real email sending):**
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`

### 3. Run
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Open **http://localhost:3000** in your browser.

---

## 💬 Example Prompts

```
"Send an email to john@company.com about the Q3 report deadline"
"Schedule a board meeting on Friday at 2pm with all executives"
"Log a 20-minute call with Sarah from Acme Corp — she wants a pricing quote"
"Cancel the marketing meeting scheduled for tomorrow"
"Give me a detailed summary of all activity this week"
"List all appointments that are still scheduled"
```

---

## 🏗️ Architecture

```
company-ai-agent/
├── backend/
│   ├── server.js            # Express entry point
│   ├── agent/
│   │   └── agent.js         # Claude AI agent + tool definitions
│   └── routes/
│       ├── agent.js         # POST /api/agent/chat
│       ├── email.js         # CRUD /api/email
│       ├── appointments.js  # CRUD /api/appointments
│       └── calls.js         # CRUD /api/calls
└── frontend/
    └── public/
        └── index.html       # Dashboard UI
```

---

## 🔌 API Reference

### Chat with the Agent
```http
POST /api/agent/chat
Content-Type: application/json

{
  "message": "Schedule a meeting with Alice tomorrow at 3pm",
  "sessionId": "optional-session-id"
}
```

### List Emails / Appointments / Calls
```http
GET /api/email
GET /api/appointments?date=2025-01-15
GET /api/calls?outcome=callback_required
```

---

## 🛠️ Tech Stack

- **AI**: [Anthropic Claude](https://anthropic.com) (`claude-sonnet-4`)
- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JS (no build step)
- **Storage**: In-memory (swap `dataStore` for MongoDB/PostgreSQL in production)

---

## 📄 License

MIT © [Brighttroops](https://github.com/Brighttroops)
