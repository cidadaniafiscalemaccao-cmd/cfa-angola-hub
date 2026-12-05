// Central rule for public Tax Quest access.
// Public unlock date (previsão): 16 Sep 2026, 00:00 Africa/Luanda (UTC+01, no DST).
export const TAX_QUEST_UNLOCK_ISO = "2026-09-16T00:00:00+01:00";
export const TAX_QUEST_UNLOCK_LABEL = "16 de Setembro de 2026";
export const TAX_QUEST_EXTERNAL_URL = "https://taxquest-cfaaangolangola.lovable.app";

export function isTaxQuestUnlocked(now: Date = new Date()): boolean {
  return now.getTime() >= new Date(TAX_QUEST_UNLOCK_ISO).getTime();
}
