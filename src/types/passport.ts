export interface PassportEntry {
  id: string;
  eventId: string;
  eventTitle: string;
  /** ISO 8601 */
  date: string;
  note: string;
  photoUri: string | null;
}
