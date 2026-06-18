// Scheduling helpers shared by the schedule toggle, the date/time picker and
// validation. A post may only be scheduled for the future; the picker works on
// a 5-minute grid, so the "earliest valid" time is the next clean 5-minute slot
// strictly after now.

export function earliestValidDate() {
  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + (5 - (d.getMinutes() % 5)));
  return d;
}

export function nextSlotISO() {
  return earliestValidDate().toISOString();
}
