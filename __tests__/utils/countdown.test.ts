import { formatCountdown } from '../../src/utils/countdown';

// Фиксированное «сейчас» в локальном времени: 14 декабря 2026, 15:30.
const now = new Date(2026, 11, 14, 15, 30);

const at = (day: number, hour = 19) => new Date(2026, 11, day, hour).toISOString();

describe('formatCountdown', () => {
  test('то же число даже если время уже прошло — «сегодня»', () => {
    expect(formatCountdown(at(14, 9), now)).toBe('сегодня');
  });

  test('следующий календарный день — «завтра»', () => {
    expect(formatCountdown(at(15), now)).toBe('завтра');
  });

  test('граница полуночи: 23:59 и 00:01 — разные дни', () => {
    const late = new Date(2026, 11, 14, 23, 59);
    expect(formatCountdown(new Date(2026, 11, 15, 0, 1).toISOString(), late)).toBe('завтра');
    expect(formatCountdown(new Date(2026, 11, 14, 23, 58).toISOString(), late)).toBe('сегодня');
    const justAfter = new Date(2026, 11, 15, 0, 1);
    expect(formatCountdown(new Date(2026, 11, 14, 23, 59).toISOString(), justAfter)).toBe('прошло');
  });

  test('склонение: 1 день, 2–4 дня, 5+ дней', () => {
    expect(formatCountdown(at(16), now)).toBe('через 2 дня');
    expect(formatCountdown(at(18), now)).toBe('через 4 дня');
    expect(formatCountdown(at(19), now)).toBe('через 5 дней');
  });

  test('21 день — «день», а не «дней»', () => {
    expect(formatCountdown(new Date(2027, 0, 4, 19).toISOString(), now)).toBe('через 21 день');
  });

  test('12 дней и 11–14 — всегда «дней»', () => {
    expect(formatCountdown(at(26), now)).toBe('через 12 дней');
    expect(formatCountdown(new Date(2026, 11, 25, 10).toISOString(), now)).toBe('через 11 дней');
    expect(formatCountdown(new Date(2026, 11, 28, 10).toISOString(), now)).toBe('через 14 дней');
  });

  test('22 дня и 31 день', () => {
    expect(formatCountdown(new Date(2027, 0, 5, 10).toISOString(), now)).toBe('через 22 дня');
    expect(formatCountdown(new Date(2027, 0, 14, 10).toISOString(), now)).toBe('через 31 день');
  });

  test('вчера и раньше — «прошло»', () => {
    expect(formatCountdown(at(13), now)).toBe('прошло');
    expect(formatCountdown(at(1), now)).toBe('прошло');
  });

  test('переход на зимнее/летнее время не сдвигает дни', () => {
    const before = new Date(2026, 9, 20, 12);
    expect(formatCountdown(new Date(2026, 9, 31, 10).toISOString(), before)).toBe('через 11 дней');
  });
});
