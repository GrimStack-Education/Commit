# С чего начать

Документ для тех, кто подключается к проекту. Прочитайте его, затем `CONTRIBUTING.md` (ветки, коммиты, PR) и свою часть в `docs/implementation-plan.md`.

## Что уже готово (16.12.2026)

| Часть | Статус |
|---|---|
| Каркас: навигация, типы, store, тема, CI, git-хуки | готово |
| Стас, S1–S5: карточки, билет, чипы, состояния, «Лента», «Деталь», анимация | готово, в `dev` |
| Стас, S6: тест отсчёта дней | готово; слайды 2–3 в работе |
| Алиар, A1–A5: MockAPI, сервисы, слайсы, закладки и «Пойду», экран «Закладки» | готово, в `dev` |
| Алиар, A6: тест закладок готов, слайды 4–5 | в работе |
| Бека, B1–B5: хранение, офлайн-чтение, паспорт митапов, «Профиль», сборка APK | готово, в `dev` |
| Бека, B6: слайды 1, 6, 7 | не начато |

«Лента» и «Деталь» берут данные из store (`state.articles`, `state.events`), а те — из Dev.to и MockAPI; пробные данные остались только для тестов в `test-fixtures/feedSample.ts`. Закладки и «Пойду» лежат в `bookmarksSlice`, видны на всех экранах и сохраняются в AsyncStorage.

Все места, которые ждут вашей работы, помечены в коде комментарием `TODO(Алиар)` или `TODO(Бека)`:

```bash
# найти свои заготовки
grep -rn "TODO(Алиар)" src
```

## Подготовка (один раз)

Нужны Node.js 24 (версия в `.nvmrc`), Expo Go на телефоне и доступ на запись в репозиторий.

```bash
# включить pnpm нужной версии
corepack enable
```

```bash
# скачать проект, поставить зависимости и включить git-хуки
git clone https://github.com/GrimStack-Education/Commit.git && cd Commit && pnpm install
```

```bash
# создать локальный конфиг с адресом MockAPI (публичный, не секрет)
echo 'EXPO_PUBLIC_EVENTS_API_URL=https://6b1fdd4a1cafc5cf6f0444b1.mockapi.io/api/v1' > .env
```

```bash
# запустить и отсканировать QR-код в Expo Go
pnpm start
```

Готово, когда на телефоне открываются три вкладки, в «Ленте» видны статьи из Dev.to и события из MockAPI.

Проверить, что хуки включились: `git config core.hooksPath` должен вывести `.githooks`. Без них коммит с неправильным заголовком пройдёт локально, а отправка в `dev` упадёт уже на GitHub.

## Каждый день

```bash
# свежий dev и своя локальная ветка
git switch dev && git pull --rebase && pnpm install && git switch -c feature/data
```

Работа → коммиты → `pnpm typecheck && pnpm lint && pnpm test` → влить в `dev` по шагам из `CONTRIBUTING.md`. Вливаем хотя бы раз в день: остальные строят на вашем коде.

## Договорённости между частями

Типы в `src/types/` и сигнатуры заготовок уже согласованы. Меняете их — отдельным маленьким коммитом и сообщением в чат, потому что от них зависят экраны.

| Что | Кто пишет | Кто использует |
|---|---|---|
| `src/services/*` — запросы к Dev.to и MockAPI | Алиар | слайсы Алиара |
| `src/store/articlesSlice.ts`, `eventsSlice.ts` | Алиар | «Лента», «Деталь» (Стас подключает) |
| `src/store/bookmarksSlice.ts` — закладки и «Пойду» | Алиар | «Лента», «Деталь», «Закладки», «Профиль» |
| `src/storage/*` — AsyncStorage | Бека | только `src/store/persistence.ts` |
| `src/store/persistence.ts` — восстановление и сохранение | Бека | подключается в `src/store/index.ts` |
| `src/store/passportSlice.ts` | Бека | «Профиль», кнопка «В паспорт» в «Детали» |

Экраны не ходят в сеть и в AsyncStorage напрямую: только через store (`docs/architecture.md`).

Чтобы Стас мог подключить экраны без угадываний, слайсы отдают такие имена. Другие имена допустимы, но тогда напишите их в чат.

```ts
// articlesSlice.ts и eventsSlice.ts: одинаковая форма
type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
interface ArticlesState { items: Article[]; status: LoadStatus; error: string | null }
export const loadArticles = createAsyncThunk(/* 'articles/load', (tag: FeedTag | null) => fetchArticles(tag) */);
export const loadEvents = createAsyncThunk(/* 'events/load', () => fetchEvents() */);

// bookmarksSlice.ts
interface BookmarksState { items: Bookmark[]; goingEventIds: string[]; tag: FeedTag | null }
// экшены: bookmarkToggled(Bookmark), goingToggled(eventId), bookmarksRestored(Bookmark[]), goingRestored(string[]), tagSelected(FeedTag | null)
// селекторы: selectIsBookmarked(state, ref: BookmarkRef), selectIsGoing(state, eventId)
```

## Алиар: данные и состояние

Порядок: A1 → A2 → A3 → A4 → A5 → A6. После A3 напишите Стасу: он переключит «Ленту» на store.

**A1. MockAPI.** На mockapi.io создайте проект и ресурс `events`, не меньше 10 записей, поля как в `src/types/event.ts`. Даты в ISO 8601, часть событий в прошлом (так проверяется «прошло»). Адрес вида `https://<id>.mockapi.io/api/v1` впишите в свой `.env` и отправьте в чат: он нужен всем и Беке для сборки.

```json
{
  "id": "1",
  "title": "Almaty JS Meetup",
  "description": "Доклады про React Native и Bun.",
  "startsAt": "2026-12-20T18:00:00+05:00",
  "city": "Алматы",
  "place": "Astana Hub, пр. Абая 52",
  "tags": ["reactnative", "typescript"],
  "url": null
}
```

**A2. Сервисы.** Файлы `src/services/articlesApi.ts` и `eventsApi.ts`, сигнатуры уже есть. Ответ API приводите к типам из `src/types/` внутри сервиса: экраны о полях Dev.to не знают. Нужны таймаут (например, `AbortController` на 10 с) и понятная ошибка при сбое сети и при пустом `EXPO_PUBLIC_EVENTS_API_URL`.

Поля Dev.to (проверено 14.12.2026):

| `Article` | Список `GET /articles?tag=…&per_page=20` | Одна статья `GET /articles/{id}` |
|---|---|---|
| `coverImage` | `cover_image` (бывает `null`) | `cover_image` |
| `tags` | `tag_list` — массив | `tags` — массив, а `tag_list` здесь строка |
| `author` | `user.name` | `user.name` |
| `publishedAt` | `published_at` | `published_at` |
| `readingTimeMinutes` | `reading_time_minutes` | `reading_time_minutes` |
| текст для офлайна | нет | `body_markdown` или `body_html` |

**A3. Слайсы статей и событий** с `createAsyncThunk` и статусами `idle/loading/succeeded/failed`; зарегистрировать в `src/store/index.ts`. Фильтр по тегу по ТЗ лежит в `bookmarksSlice` (`state.bookmarks.tag`, экшен `tagSelected`).

**A4. Закладки и «Пойду»** в `bookmarksSlice.ts`: закладка хранит копию объекта (`Bookmark`), чтобы открываться без сети. После A4 Стас уберёт `useState` из «Ленты» и «Детали».

**A5. Экран «Закладки»** в `src/screens/BookmarksScreen.tsx`: `FlatList` с `keyExtractor` и пустым состоянием. Готовые компоненты: `ArticleCard`, `EventTicket`, `EmptyState` из `src/components/`; образец списка — `src/screens/FeedScreen.tsx`. Нажатие ведёт в «Деталь»: `navigation.navigate('Detail', { kind, id })`.

**A6. Тест редьюсера закладок** в `__tests__/store/`: добавить, убрать, повторное нажатие. Образцы тестов лежат в `__tests__/`.

## Бека: хранение, камера, сборка

Порядок: B1 → B3 → B4 → B2 → B5 → B6. B1 можно начинать сразу: заготовки в `src/storage/` не зависят от Алиара.

**B1. AsyncStorage.** Реализуйте функции в `src/storage/*.ts`, сигнатуры уже есть; ключи держите константами в начале файла. Битый или пустой JSON возвращает пустое значение, а не роняет приложение. Затем `src/store/persistence.ts`: при старте читает закладки, «Пойду», паспорт и отправляет `bookmarksRestored`, `goingRestored` и свои экшены; при изменении сохраняет. Удобно через `createListenerMiddleware` из Redux Toolkit. Тему восстанавливает `src/theme/ThemeContext.tsx` (там `TODO(Бека)`).

**B3. Паспорт митапов.** `src/store/passportSlice.ts` и форма: заметка плюс фото бейджа или слайда. `expo-image-picker` уже установлен, тексты разрешений в `app.json`. Перед камерой и галереей запрашиваем разрешение; отказ показывает пояснение, а не ломает экран. Форма открывается кнопкой «В паспорт» в «Детали» (`TODO(Бека)` в `DetailScreen.tsx`): как её показать (модальный экран или лист) — согласуйте со Стасом, это его экран.

**B4. Профиль** в `src/screens/ProfileScreen.tsx`: список паспорта на `FlatList` с пустым состоянием, счётчики (закладки, «Пойду», записи паспорта), переключатель темы через `useTheme().setMode`.

**B2. Офлайн-текст.** Когда статью добавили в закладки, `persistence.ts` берёт текст через `fetchArticleText` (Алиар) и сохраняет `saveArticleText`; при удалении закладки удаляет. Как «Деталь» получит сохранённый текст (селектор или thunk) — договоритесь со Стасом.

**B5. Тест паспорта** в `__tests__/` и сборка APK:

```bash
# один раз: войти в Expo и привязать проект
pnpm dlx eas-cli login && pnpm dlx eas-cli init
```

```bash
# адрес MockAPI для облачной сборки: .env в EAS не попадает
pnpm dlx eas-cli env:set --name EXPO_PUBLIC_EVENTS_API_URL --value <адрес> --environment preview --visibility plaintext
```

```bash
# собрать .apk по профилю preview из eas.json
pnpm dlx eas-cli build --platform android --profile preview
```

Готово, когда ссылка на `.apk` открывается на телефоне и в «Событиях» видны данные MockAPI.

**B6. Слайды 1, 6, 7** и сборка общей презентации.

## Тестирование на устройствах

Android — Стас (эмулятор и телефон), iPhone — Алиар. Перед PR в `main` каждый проверяет свои экраны в обеих темах.

## Правило про ИИ

Прямое копирование кода из ИИ запрещено правилами курса, а на защите каждый объясняет и правит свой код при преподавателе. Пользуетесь подсказками — разбирайтесь в каждой строке до коммита.
