import { sortEvents } from '../../src/utils/sortEvents';
import { event, now } from '../../test-fixtures/fixtures';

const on = (id: string, day: number, hour = 19) => ({ ...event, id, startsAt: new Date(2026, 11, day, hour).toISOString() });

test('сначала ближайшие, потом прошедшие от недавних к старым', () => {
  const events = [on('старое', 1), on('позже', 20), on('недавнее', 13), on('скоро', 15)];

  expect(sortEvents(events, now).map((item) => item.id)).toEqual(['скоро', 'позже', 'недавнее', 'старое']);
});

test('событие, которое началось сегодня, ещё не прошедшее', () => {
  const events = [on('завтра', 15), on('сегодня утром', 14, 9)];

  expect(sortEvents(events, now).map((item) => item.id)).toEqual(['сегодня утром', 'завтра']);
});
