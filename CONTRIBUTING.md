<div align="center">

<h1>Правила работы команды</h1>

<p>
  <img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Git">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
</p>

</div>

## Ветки

| Ветка | Зачем | Как попадает код |
|---|---|---|
| `main` | версия для сдачи, всегда рабочая | только Pull Request из `dev` |
| `dev` | общая интеграция | из своей ветки после проверок, без PR |
| `feature/ui`, `feature/data`, `feature/storage` | личная работа | обычные коммиты |

- Ветки отводим только от `dev`.
- Исправление и документация: `fix/<что>`, `docs/<что>`, тоже от `dev`.
- Личные ветки отправляем на GitHub и не удаляем до защиты: по заданию у каждого своя ветка.
- Force push в `dev` и `main` запрещён.

## Зоны

| Кто | Ветка | Файлы |
|---|---|---|
| Стас | `feature/ui` | `src/components/`, экраны «Лента» и «Деталь», `src/theme/` |
| Алиар | `feature/data` | `src/services/`, `src/store/` (кроме паспорта), экран «Закладки» |
| Бека | `feature/storage` | `src/storage/`, паспорт митапов, экран «Профиль», сборка |

Общие файлы (`src/types/`, `src/navigation/`, сборка store, `package.json`) меняем маленьким отдельным коммитом и пишем об этом в чат.

## Начало работы

```bash
# взять свежий dev и открыть свою ветку
git switch dev && git pull --rebase && git switch -c feature/data
```

## Влить свою работу в dev

```bash
# подтянуть чужие изменения под свои коммиты
git fetch origin && git rebase origin/dev
```

```bash
# отправить свою ветку
git push -u origin feature/data
```

```bash
# перенести коммиты в dev без merge-коммита
git switch dev && git pull --rebase && git merge --ff-only feature/data
```

```bash
# отправить dev, перед этим хук прогонит проверки
git push origin dev
```

Вливаем маленькими законченными кусками, хотя бы раз в день. После rebase уже отправленной личной ветки нужен `git push --force-with-lease`, только для неё.

## Из dev в main

Открываем Pull Request `dev` → `main`, когда набран рабочий срез из плана. Нужны зелёный CI, запуск в Expo Go и одно одобрение: Стас смотрит коммиты Алиара, Алиар — Беки, Бека — Стаса. Вливаем через **Create a merge commit**: авторы коммитов сохраняются, `main` и `dev` не расходятся по содержимому.

## Коммиты

Формат: `тип(область): что сделано — зачем`, по-русски.

```text
feat(api): добавил загрузку статей из Dev.to — чтобы лента показывала настоящие данные

Refs: A2
```

- Типы: `feat`, `fix`, `test`, `docs`, `style`, `refactor`, `chore`, `perf`, `build`, `ci`.
- Один коммит — один законченный срез, прошедший проверки. Без «wip» и «правки».
- Добавляем файлы явными путями, не `git add .`, и смотрим `git diff` перед коммитом.
- Мелкая доработка своего неотправленного коммита: `git commit --fixup=<sha>`, затем `git rebase -i --autosquash origin/dev`.

## Если конфликт

Правим файлы, `git add <файл>`, затем `git rebase --continue`. Если запутались — `git rebase --abort` и пишем в чат. Чужой код при конфликте не выбрасываем, не спросив автора.

## Код

- TypeScript без `any`.
- Запросы только из `src/services/`, AsyncStorage только из `src/storage/`.
- Цвета и отступы из `src/theme/`.
- Имена на английском, комментарии на русском.
- Секреты и `.env` не коммитим.

## Готово, когда

`npm run typecheck` и `npm test` проходят, в Expo Go работает, есть состояния загрузки, пусто и ошибка (где уместно). Свой код каждый понимает и может изменить на защите.
