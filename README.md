<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/branding/logo-paper.svg">
  <img src="docs/branding/logo.svg" width="64" height="64" alt="Логотип Commit">
</picture>

<h1>Commit</h1>

<p><b>IT-события и статьи с личным паспортом митапов</b></p>

<p>
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo">
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" alt="Redux Toolkit">
  <img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest">
</p>

</div>

---

<h2 align="center">О проекте</h2>

Commit помогает начинающему разработчику не потерять интересное: лента статей и событий, закладки для чтения без сети и дневник посещённых митапов с фото и заметками.

Сейчас в репозитории **каркас**: навигация, типы, заготовки хранилища и сервисов. Возможности ниже запланированы.

- Лента статей (Dev.to) и событий с фильтром по тегам `reactnative`, `typescript`, `ai`
- Отметка «Пойду» и отсчёт дней до события
- Закладки и офлайн-чтение
- Паспорт митапов: фото бейджа или слайда и заметка
- Светлая и тёмная тема

<h2 align="center">Архитектура</h2>

```mermaid
flowchart LR
  subgraph UI
    N[navigation] --> S[screens] --> C[components]
  end
  subgraph State
    R[store]
  end
  subgraph Data
    A[services] --> D[(Dev.to)]
    A --> M[(MockAPI)]
    L[storage] --> AS[(AsyncStorage)]
  end
  S --> R
  R --> A
  R --> L
```

<h2 align="center">Запуск</h2>

Нужны Node.js (версия в `.nvmrc`), pnpm и приложение Expo Go на телефоне. Команды выполняются в корне проекта.

```bash
# включить pnpm нужной версии (один раз на компьютер)
corepack enable
```

```bash
# установить зависимости и включить git-хуки
pnpm install
```

```bash
# создать локальный конфиг и вписать в него адрес MockAPI
cp .env.example .env
```

```bash
# запустить dev-сервер и отсканировать QR-код в Expo Go
pnpm start
```

```bash
# проверить типы
pnpm typecheck
```

```bash
# проверить линтером
pnpm lint
```

```bash
# запустить тесты
pnpm test
```

Запуск успешен, когда на телефоне открываются три вкладки: «Лента», «Закладки», «Профиль».
