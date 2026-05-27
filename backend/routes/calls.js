const express = require("express");
const router = express.Router();
const { dataStore } = require("../agent/agent");

/** GET /api/calls — list all call logs */
router.get("/", (req, res) => {
  const { outcome, direction } = req.query;
  let calls = [...dataStore.calls];
  if (outcome) calls = calls.filter((c) => c.outcome === outcome);
  if (direction) calls = calls.filter((c) => c.direction === direction);
  calls.sort((a, b) => new Date(b.loggedAt) - new Date(a.loggedAt));
  res.json({ count: calls.length, calls });
});

/** GET /api/calls/:id */
router.get("/:id", (req, res) => {
  const call = dataStore.calls.find((c) => c.id === req.params.id);
  if (!call) return res.status(404).json({ error: "Call not found" });
  res.json(call);
});

/** PATCH /api/calls/:id/followup — mark follow-up as done */
router.patch("/:id/followup", (req, res) => {
  const call = dataStore.calls.find((c) => c.id === req.params.id);
  if (!call) return res.status(404).json({ error: "Call not found" });
  call.followUpCompleted = true;
  call.updatedAt = new Date().toISOString();
  res.json({ success: true, call });
});

/** DELETE /api/calls/:id */
router.delete("/:id", (req, res) => {
  const idx = dataStore.calls.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Call not found" });
  dataStore.calls.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
