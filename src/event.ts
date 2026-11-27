// Rules, section 18: Friday check-in begins at 17:30 in Cusco.
// Explicit UTC-5 keeps the countdown independent of the visitor's time zone.
export const eventCheckIn = "2026-11-27T17:30:00-05:00";
export const eventEnd = "2026-11-29T13:00:00-05:00";

export function countdownAt(now: number) {
  const start = Date.parse(eventCheckIn);
  const end = Date.parse(eventEnd);
  const seconds = Math.max(0, Math.ceil((start - now) / 1000));
  return {
    phase: now < start ? "upcoming" : now < end ? "live" : "ended",
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds % 86400 / 3600),
    minutes: Math.floor(seconds % 3600 / 60),
    seconds: seconds % 60,
  } as const;
}
