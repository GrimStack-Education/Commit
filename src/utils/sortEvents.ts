import type { TechEvent } from '../types';
import { formatCountdown } from './countdown';

const byDate = (a: TechEvent, b: TechEvent) => Date.parse(a.startsAt) - Date.parse(b.startsAt);

/** Сначала ближайшие события, потом прошедшие: от недавних к старым. */
export function sortEvents(events: TechEvent[], now: Date): TechEvent[] {
  // То же правило, что у подписи в билете: сегодняшнее событие ещё не прошло.
  const isPast = (event: TechEvent) => formatCountdown(event.startsAt, now) === 'прошло';
  const upcoming = events.filter((event) => !isPast(event)).sort(byDate);
  const past = events.filter(isPast).sort((a, b) => byDate(b, a));
  return [...upcoming, ...past];
}
