const express = require("express");
const router = express.Router();
const { runAgent, dataStore } = require("../agent/agent");

// Conversation sessions (in-memory; swap for Redis/DB in production)
const sessions = new Map();

/**
 * POST /api/agent/chat
 * Main AI agent endpoint — send a message and get an intelligent response
 */
router.post("/chat", async (req, res) => {
  try {
    const { message, sessionId, companyContext } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "message is required and must be a string." });
    }

    const sid = sessionId || "default";
    const history = sessions.get(sid) || [];

    const result = await runAgent({
      userMessage: message,
      conversationHistory: history,
      companyContext: companyContext || {},
    });

    // Persist conversation (keep last 20 turns to avoid token overflow)
    const trimmed = result.conversationHistory.slice(-40);
    sessions.set(sid, trimmed);

    res.json({
      reply: result.reply,
      sessionId: sid,
      agentSteps: result.agentSteps,
      stats: result.dataStore,
    });
  } catch (err) {
    console.error("[Agent Chat Error]", err.message);
    res.status(500).json({ error: err.message || "Agent encountered an error." });
  }
});

/**
 * DELETE /api/agent/session/:id
 * Clear a conversation session
 */
router.delete("/session/:id", (req, res) => {
  sessions.delete(req.params.id);
  res.json({ success: true, message: `Session ${req.params.id} cleared.` });
});

/**
 * GET /api/agent/stats
 * Get overall data statistics
 */
router.get("/stats", (req, res) => {
  res.json({
    emails: dataStore.emails.length,
    appointments: dataStore.appointments.length,
    calls: dataStore.calls.length,
    activeSessions: sessions.size,
  });
});

module.exports = router;
