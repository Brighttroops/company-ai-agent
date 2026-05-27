const express = require("express");
const router = express.Router();
const { dataStore } = require("../agent/agent");

/** GET /api/email — list all emails */
router.get("/", (req, res) => {
  const { search, status } = req.query;
  let emails = [...dataStore.emails];
  if (search) emails = emails.filter((e) => `${e.subject} ${e.body} ${e.to}`.toLowerCase().includes(search.toLowerCase()));
  if (status) emails = emails.filter((e) => e.status === status);
  res.json({ count: emails.length, emails });
});

/** GET /api/email/:id — get single email */
router.get("/:id", (req, res) => {
  const email = dataStore.emails.find((e) => e.id === req.params.id);
  if (!email) return res.status(404).json({ error: "Email not found" });
  res.json(email);
});

/** PATCH /api/email/:id/status — update email status */
router.patch("/:id/status", (req, res) => {
  const { status } = req.body;
  const email = dataStore.emails.find((e) => e.id === req.params.id);
  if (!email) return res.status(404).json({ error: "Email not found" });
  email.status = status;
  email.updatedAt = new Date().toISOString();
  res.json({ success: true, email });
});

/** DELETE /api/email/:id — delete an email */
router.delete("/:id", (req, res) => {
  const idx = dataStore.emails.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Email not found" });
  dataStore.emails.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
