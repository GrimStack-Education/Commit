import type { Article, TechEvent } from '../types';

// TODO(Алиар): заменить на thunk и селекторы из store, этот файл удалить.

const today = new Date();
// События считаем от текущего дня, чтобы «сегодня» и «прошло» не протухали.
const eventAt = (offsetDays: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + offsetDays, 19).toISOString();

export const sampleArticles: Article[] = [
  {
    id: 5258787,
    title: 'Saving user progress in React Native without leaking card numbers to disk',
    description: 'Как хранить прогресс пользователя, не складывая данные карт на диск.',
    coverImage: null,
    tags: ['reactnative', 'security', 'mobile', 'expo'],
    author: 'Agung Jaya',
    publishedAt: '2026-12-13T10:00:00.000Z',
    readingTimeMinutes: 3,
    url: 'https://dev.to/example/saving-user-progress',
  },
  {
    id: 5257489,
    title: 'Certificate pinning in React Native for Supabase (TrustKit + network_security_config)',
    description: 'Пиннинг сертификатов для Supabase на iOS и Android.',
    coverImage: 'https://picsum.photos/id/1/1000/420',
    tags: ['reactnative', 'security', 'supabase', 'tls'],
    author: 'Warren de Leon',
    publishedAt: '2026-12-12T10:00:00.000Z',
    readingTimeMinutes: 12,
    url: 'https://dev.to/example/certificate-pinning',
  },
  {
    id: 5255024,
    title: 'Migrating off Firebase Dynamic Links before 11 January 2027: an engineering checklist for teams that ship deep links',
    description: 'Чек-лист миграции глубоких ссылок с Firebase Dynamic Links.',
    coverImage: null,
    tags: ['android', 'ios', 'flutter', 'reactnative'],
    author: 'Dashlink',
    publishedAt: '2026-12-11T10:00:00.000Z',
    readingTimeMinutes: 5,
    url: 'https://dev.to/example/dynamic-links',
  },
  {
    id: 5253106,
    title: 'What did Expo SDK 58 break in my open-source app?',
    description: 'Что сломалось в приложении после обновления на Expo SDK 58.',
    coverImage: 'https://picsum.photos/id/2/1000/420',
    tags: ['expo', 'typescript', 'ai', 'mobile'],
    author: 'Malik Chohra',
    publishedAt: '2026-12-10T10:00:00.000Z',
    readingTimeMinutes: 5,
    url: 'https://dev.to/example/expo-sdk-58',
  },
  {
    id: 5229503,
    title: 'React Native Payments: Handle Pay by Bank Returns and Status',
    description: 'Обработка возвратов и статусов оплаты через банк.',
    coverImage: null,
    tags: ['reactnative', 'mobile', 'javascript', 'api'],
    author: 'Jafar on Payments',
    publishedAt: '2026-12-09T10:00:00.000Z',
    readingTimeMinutes: 7,
    url: 'https://dev.to/example/pay-by-bank',
  },
];

export const sampleEvents: TechEvent[] = [
  {
    id: 'e1',
    title: 'Almaty React Native Meetup #14',
    description: 'Доклады о нативных модулях и производительности React Native.',
    startsAt: eventAt(0),
    city: 'Алматы',
    place: 'Digital Bridge, ул. Байтурсынова 22',
    tags: ['reactnative', 'mobile'],
    url: null,
  },
  {
    id: 'e2',
    title: 'Astana TypeScript Night: типы, которые не врут и не мешают жить',
    description: 'Вечер про строгие типы, дженерики и миграцию больших кодовых баз.',
    startsAt: eventAt(3),
    city: 'Астана',
    place: 'Astana Hub, Мангилик Ел 55',
    tags: ['typescript'],
    url: 'https://astanahub.com/events/typescript-night',
  },
  {
    id: 'e3',
    title: 'AI in Production KZ',
    description: 'Как команды Казахстана выводят ИИ-функции в прод.',
    startsAt: eventAt(12),
    city: 'Алматы',
    place: 'Narxoz University, ул. Жандосова 55',
    tags: ['ai'],
    url: null,
  },
  {
    id: 'e4',
    title: 'Kotlin Kazakhstan Meetup',
    description: 'Корутины, Spring Boot и Kotlin Multiplatform.',
    startsAt: eventAt(-9),
    city: 'Астана',
    place: 'Nazarbayev University, Кабанбай батыра 53',
    tags: ['kotlin'],
    url: null,
  },
];

export interface SampleFeed {
  articles: Article[];
  events: TechEvent[];
}

/** Имитация сетевого запроса: задержка 600 мс. */
export async function loadSampleFeed(): Promise<SampleFeed> {
  await new Promise<void>((resolve) => setTimeout(resolve, 600));
  return { articles: sampleArticles, events: sampleEvents };
}

