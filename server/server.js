// server/server.js — AthenaBot voice orchestration layer + product site.
// These endpoints are what a voice platform (Retell / Vapi / Twilio) calls as
// "functions" mid-conversation: run triage, find slots, book, cancel, look up a
// patient, escalate to a human.
import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runTriage } from "./triage.js";
import { getAvailability, bookAppointment, cancelAppointment } from "./integrations/scheduling.js";
import { lookupPatient } from "./integrations/ehr.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.set("trust proxy", true);
app.use(express.json({ limit: "1mb" }));

const log = (...a) => console.log(new Date().toISOString(), ...a);

// --- liveness ---
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "athenabot-voice" }));

// --- triage: the safety-first router the agent calls first ---
app.post("/api/run-triage", (req, res) => {
  const intake = req.body && req.body.intake;
  if (!intake) return res.status(400).json({ error: "Provide { intake: \"...\" }" });
  const decision = runTriage(intake);
  log(`TRIAGE level=${decision.level} matched=${decision.matched || "—"}`);
  res.json(decision);
});

// --- scheduling ---
app.get("/api/availability", (req, res) => {
  res.json({ slots: getAvailability(req.query.queue || "routine") });
});
app.post("/api/book-appointment", (req, res) => {
  const { slotId, patient } = req.body || {};
  if (!slotId) return res.status(400).json({ error: "Provide { slotId }" });
  res.json(bookAppointment(slotId, patient));
});
app.post("/api/cancel-appointment", (req, res) => {
  const { confirmationId } = req.body || {};
  if (!confirmationId) return res.status(400).json({ error: "Provide { confirmationId }" });
  res.json(cancelAppointment(confirmationId));
});

// --- patient lookup (synthetic) ---
app.post("/api/lookup-patient", (req, res) => {
  const { phone } = req.body || {};
  res.json(lookupPatient(phone));
});

// --- escalate to a human with context ---
app.post("/api/escalate", (req, res) => {
  const { outcome, reason } = req.body || {};
  log(`ESCALATION outcome=${outcome || "n/a"} reason=${reason || "n/a"}`);
  res.json({
    escalated: true,
    queue: outcome === "EMERGENCY" ? "priority" : "standard",
    ticketId: "esc_" + Date.now().toString(36),
    note: "Demo escalation. Wire to your transfer/paging/ticketing system in production.",
  });
});

// --- serve the product site ---
app.use(express.static(join(__dirname, "..", "public")));
app.get("*", (_req, res) => res.sendFile(join(__dirname, "..", "public", "index.html")));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => log(`AthenaBot voice on :${PORT}`));
