const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Tool Definitions ──────────────────────────────────────────────────────────
const AGENT_TOOLS = [
  {
    name: "compose_email",
    description:
      "Compose and optionally send a professional company email. Generates a subject, body, and metadata.",
    input_schema: {
      type: "object",
      properties: {
        to: { type: "string", description: "Recipient email address" },
        subject: { type: "string", description: "Email subject line" },
        body: { type: "string", description: "Full email body (HTML supported)" },
        cc: { type: "string", description: "CC addresses, comma separated" },
        priority: { type: "string", enum: ["low", "normal", "high"], description: "Email priority" },
      },
      required: ["to", "subject", "body"],
    },
  },
  {
    name: "schedule_appointment",
    description: "Create, update, or cancel a company appointment or meeting.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Appointment title/name" },
        date: { type: "string", description: "Date in YYYY-MM-DD format" },
        time: { type: "string", description: "Time in HH:MM format (24h)" },
        duration_minutes: { type: "number", description: "Duration of appointment in minutes" },
        attendees: { type: "array", items: { type: "string" }, description: "List of attendee emails" },
        location: { type: "string", description: "Physical or virtual meeting location/link" },
        notes: { type: "string", description: "Additional notes or agenda" },
        action: { type: "string", enum: ["create", "update", "cancel"], description: "Action to perform" },
      },
      required: ["title", "date", "time", "action"],
    },
  },
  {
    name: "log_call",
    description: "Log an inbound or outbound company phone call with details and outcome.",
    input_schema: {
      type: "object",
      properties: {
        caller_name: { type: "string", description: "Name of the caller or person called" },
        caller_phone: { type: "string", description: "Phone number" },
        direction: { type: "string", enum: ["inbound", "outbound"], description: "Call direction" },
        duration_minutes: { type: "number", description: "Call duration in minutes" },
        summary: { type: "string", description: "Summary of the call discussion" },
        outcome: { type: "string", enum: ["completed", "missed", "voicemail", "callback_required"], description: "Call outcome" },
        follow_up: { type: "string", description: "Follow-up action required if any" },
      },
      required: ["caller_name", "direction", "summary", "outcome"],
    },
  },
  {
    name: "list_tasks",
    description: "Retrieve a list of emails, appointments, or call logs from the system.",
    input_schema: {
      type: "object",
      properties: {
        type: { type: "string", enum: ["emails", "appointments", "calls", "all"], description: "Type of tasks to retrieve" },
        filter: { type: "string", description: "Optional search/filter term" },
        limit: { type: "number", description: "Maximum number of results to return" },
      },
      required: ["type"],
    },
  },
  {
    name: "get_summary",
    description: "Generate a daily or weekly summary report of all company activity.",
    input_schema: {
      type: "object",
      properties: {
        period: { type: "string", enum: ["today", "yesterday", "this_week", "last_week"], description: "Time period for the summary" },
        format: { type: "string", enum: ["brief", "detailed"], description: "Level of detail" },
      },
      required: ["period"],
    },
  },
];

// ─── In-Memory Data Store (replace with DB in production) ─────────────────────
const dataStore = {
  emails: [],
  appointments: [],
  calls: [],
};

// ─── Tool Execution ────────────────────────────────────────────────────────────
function executeTool(toolName, toolInput) {
  const { v4: uuidv4 } = require("uuid");
  const timestamp = new Date().toISOString();

  switch (toolName) {
    case "compose_email": {
      const email = {
        id: uuidv4(),
        ...toolInput,
        status: "composed",
        createdAt: timestamp,
      };
      dataStore.emails.push(email);
      return {
        success: true,
        message: `Email to ${toolInput.to} composed successfully.`,
        email,
      };
    }

    case "schedule_appointment": {
      if (toolInput.action === "create") {
        const apt = { id: uuidv4(), ...toolInput, status: "scheduled", createdAt: timestamp };
        dataStore.appointments.push(apt);
        return { success: true, message: `Appointment "${toolInput.title}" scheduled for ${toolInput.date} at ${toolInput.time}.`, appointment: apt };
      }
      if (toolInput.action === "cancel") {
        const idx = dataStore.appointments.findIndex((a) => a.title === toolInput.title);
        if (idx !== -1) {
          dataStore.appointments[idx].status = "cancelled";
          return { success: true, message: `Appointment "${toolInput.title}" cancelled.` };
        }
        return { success: false, message: "Appointment not found." };
      }
      return { success: false, message: "Update not implemented in demo mode." };
    }

    case "log_call": {
      const call = { id: uuidv4(), ...toolInput, loggedAt: timestamp };
      dataStore.calls.push(call);
      return {
        success: true,
        message: `Call with ${toolInput.caller_name} logged. Outcome: ${toolInput.outcome}.`,
        call,
      };
    }

    case "list_tasks": {
      const limit = toolInput.limit || 20;
      const filter = toolInput.filter?.toLowerCase();

      const applyFilter = (items, keys) =>
        filter
          ? items.filter((i) => keys.some((k) => String(i[k] || "").toLowerCase().includes(filter)))
          : items;

      if (toolInput.type === "emails")
        return { emails: applyFilter(dataStore.emails, ["to", "subject", "body"]).slice(0, limit) };
      if (toolInput.type === "appointments")
        return { appointments: applyFilter(dataStore.appointments, ["title", "location", "notes"]).slice(0, limit) };
      if (toolInput.type === "calls")
        return { calls: applyFilter(dataStore.calls, ["caller_name", "summary"]).slice(0, limit) };

      return {
        emails: dataStore.emails.slice(0, limit),
        appointments: dataStore.appointments.slice(0, limit),
        calls: dataStore.calls.slice(0, limit),
      };
    }

    case "get_summary": {
      const now = new Date();
      return {
        period: toolInput.period,
        generatedAt: timestamp,
        stats: {
          totalEmails: dataStore.emails.length,
          totalAppointments: dataStore.appointments.length,
          totalCalls: dataStore.calls.length,
          upcomingAppointments: dataStore.appointments.filter((a) => a.status === "scheduled"),
          callbacksRequired: dataStore.calls.filter((c) => c.outcome === "callback_required"),
        },
      };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

// ─── Main Agent Function ───────────────────────────────────────────────────────
async function runAgent({ userMessage, conversationHistory = [], companyContext = {} }) {
  const systemPrompt = `You are a professional AI executive assistant for ${
    companyContext.companyName || process.env.COMPANY_NAME || "the company"
  }. 

You manage three core areas of company operations:
1. **Email Management** — composing, drafting, and organizing professional emails
2. **Call Management** — logging, summarizing, and tracking phone calls
3. **Appointment Scheduling** — creating, updating, and cancelling meetings

Behavioral guidelines:
- Always maintain a professional, concise, and helpful tone
- Proactively suggest follow-up actions when appropriate
- When composing emails, ensure they are polished and on-brand
- When scheduling appointments, always confirm key details (date, time, attendees)
- When logging calls, extract actionable next steps
- Use tools to take real actions, not just describe them
- After using a tool, briefly summarize what was done and ask if anything else is needed

Company details:
- Name: ${companyContext.companyName || process.env.COMPANY_NAME || "N/A"}
- Email: ${companyContext.companyEmail || process.env.COMPANY_EMAIL || "N/A"}
- Phone: ${companyContext.companyPhone || process.env.COMPANY_PHONE || "N/A"}`;

  const messages = [
    ...conversationHistory,
    { role: "user", content: userMessage },
  ];

  let response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    system: systemPrompt,
    tools: AGENT_TOOLS,
    messages,
  });

  const agentSteps = [];

  // Agentic loop — keep running until no more tool calls
  while (response.stop_reason === "tool_use") {
    const toolUseBlocks = response.content.filter((b) => b.type === "tool_use");
    const toolResults = [];

    for (const toolUse of toolUseBlocks) {
      const result = executeTool(toolUse.name, toolUse.input);
      agentSteps.push({ tool: toolUse.name, input: toolUse.input, result });
      toolResults.push({
        type: "tool_result",
        tool_use_id: toolUse.id,
        content: JSON.stringify(result),
      });
    }

    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: toolResults });

    response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2048,
      system: systemPrompt,
      tools: AGENT_TOOLS,
      messages,
    });
  }

  const finalText = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  messages.push({ role: "assistant", content: response.content });

  return {
    reply: finalText,
    agentSteps,
    conversationHistory: messages,
    dataStore: {
      emailCount: dataStore.emails.length,
      appointmentCount: dataStore.appointments.length,
      callCount: dataStore.calls.length,
    },
  };
}

module.exports = { runAgent, dataStore };
