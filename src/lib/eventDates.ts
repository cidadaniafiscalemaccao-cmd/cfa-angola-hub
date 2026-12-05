// Central rule for public event countdowns.
// Workshop start: 1 Aug 2026, 09h00 Africa/Luanda (UTC+01, no DST).
export const WORKSHOP_START_ISO = "2026-08-01T09:00:00+01:00";

export function getTimeRemaining(targetIso: string, now: Date = new Date()) {
  const diff = new Date(targetIso).getTime() - now.getTime();
  if (diff <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { total: diff, days, hours, minutes, seconds, expired: false };
}