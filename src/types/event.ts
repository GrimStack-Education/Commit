export interface TechEvent {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 */
  startsAt: string;
  city: string;
  place: string;
  tags: string[];
  url: string | null;
}
