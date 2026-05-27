require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const rateLimit = require("express-rate-limit");

const agentRoutes = require("./routes/agent");
const emailRoutes = require("./routes/email");
const appointmentRoutes = require("./routes/appointments");
const callRoutes = require("./routes/calls");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: "Too many requests. Please try again later." },
});
app.use("/api/", limiter);

// ─── Static Frontend ───────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "../frontend/public")));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api/agent", agentRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/calls", callRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    company: process.env.COMPANY_NAME || "Company AI Agent",
  });
});

// Catch-all: serve frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/public/index.html"));
});

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("[Error]", err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ─── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🤖 Company AI Agent running on http://localhost:${PORT}`);
  console.log(`📧 Email | 📞 Calls | 📅 Appointments`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}\n`);
});

module.exports = app;
