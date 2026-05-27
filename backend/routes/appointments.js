const express = require("express");
const router = express.Router();
const { dataStore } = require("../agent/agent");

/** GET /api/appointments — list all appointments */
router.get("/", (req, res) => {
  const { date, status } = req.query;
  let apts = [...dataStore.appointments];
  if (date) apts = apts.filter((a) => a.date === date);
  if (status) apts = apts.filter((a) => a.status === status);
  apts.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  res.json({ count: apts.length, appointments: apts });
});

/** GET /api/appointments/:id */
router.get("/:id", (req, res) => {
  const apt = dataStore.appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: "Appointment not found" });
  res.json(apt);
});

/** PATCH /api/appointments/:id — update appointment */
router.patch("/:id", (req, res) => {
  const apt = dataStore.appointments.find((a) => a.id === req.params.id);
  if (!apt) return res.status(404).json({ error: "Appointment not found" });
  Object.assign(apt, req.body, { updatedAt: new Date().toISOString() });
  res.json({ success: true, appointment: apt });
});

/** DELETE /api/appointments/:id */
router.delete("/:id", (req, res) => {
  const idx = dataStore.appointments.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Appointment not found" });
  dataStore.appointments.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
