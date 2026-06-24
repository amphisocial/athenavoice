# AthenaBot — White-label Healthcare Voice AI

Express orchestration layer + product site with a live triage demo. The API
endpoints are what a voice platform (Retell / Vapi / Twilio) calls as functions
mid-call: run triage, find slots, book, cancel, look up a patient, escalate.

## Run
    npm install
    npm start            # http://localhost:8080  (or set PORT)

## Endpoints
    GET  /api/health
    POST /api/run-triage          { intake }
    GET  /api/availability        ?queue=routine|same_day
    POST /api/book-appointment    { slotId, patient }
    POST /api/cancel-appointment  { confirmationId }
    POST /api/lookup-patient      { phone }
    POST /api/escalate            { outcome, reason }

Scheduling/EHR are mock adapters (swap the internals; keep the shapes).
Triage rules live in server/config/triage-rules.json — clinician-owned.
