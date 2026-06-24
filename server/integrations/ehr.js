// server/integrations/ehr.js — mock EHR adapter (FHIR-shaped patient lookup).
// Returns a synthetic patient. Replace with a real FHIR query in production.
// No real PHI ever lives here.

export function lookupPatient(phone = "") {
  const last4 = String(phone).replace(/\D/g, "").slice(-4) || "0000";
  return {
    found: true,
    patient: {
      id: "pat_" + last4,
      name: "Demo Patient " + last4,
      phone,
      dob: "1985-04-12",
      lastVisit: "2026-03-02",
      pcp: "Dr. Reyes",
    },
    note: "Synthetic record for demo. No real PHI.",
  };
}
