const MS_IN_DAY = 24 * 60 * 60 * 1000;

// Номер календарного дня в локальном времени; UTC-полночь убирает влияние перехода на зимнее/летнее время.
function localDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_IN_DAY);
}

function pluralizeDays(count: number): string {
  const lastTwo = count % 100;
  const last = count % 10;
  if (last === 1 && lastTwo !== 11) return 'день';
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'дня';
  return 'дней';
}

/** Сколько осталось до события: сравниваем календарные дни, а не часы. */
export function formatCountdown(startsAt: string, now: Date): string {
  const diff = localDayNumber(new Date(startsAt)) - localDayNumber(now);
  if (diff < 0) return 'прошло';
  if (diff === 0) return 'сегодня';
  if (diff === 1) return 'завтра';
  return `через ${diff} ${pluralizeDays(diff)}`;
}
