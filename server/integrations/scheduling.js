// server/integrations/scheduling.js — mock scheduling adapter (Cal.com-shaped).
// Replace the internals with real Cal.com / Google Calendar / EHR scheduling calls.
// The shape stays the same so the voice agent's function-calls don't change.

const HOURS = ["8:40a", "9:20a", "10:00a", "11:30a", "1:10p", "2:50p", "4:00p"];

export function getAvailability(queue = "routine") {
  const now = new Date();
  const days = queue === "same_day" ? [0] : [1, 2, 3];
  const slots = [];
  for (const d of days) {
    const day = new Date(now); day.setDate(now.getDate() + d);
    const label = day.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    const picks = queue === "same_day" ? HOURS.slice(0, 3) : HOURS.slice(0, 4);
    for (const t of picks) slots.push({ id: `slot_${d}_${t.replace(/\W/g, "")}`, day: label, time: t });
  }
  return slots.slice(0, queue === "same_day" ? 3 : 8);
}

export function bookAppointment(slotId, patient = {}) {
  return {
    confirmed: true,
    confirmationId: "APT-" + Date.now().toString(36).toUpperCase(),
    slotId,
    patient: patient.name || "the patient",
    note: "Demo booking. Wire to your scheduling system in production.",
  };
}

export function cancelAppointment(confirmationId) {
  return { cancelled: true, confirmationId, note: "Demo cancellation." };
}
