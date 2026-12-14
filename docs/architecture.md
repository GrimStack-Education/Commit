# Архитектура

## Слои

`screens` → `store` → `services` / `storage`. Компоненты получают данные через пропсы и не знают про сеть и хранилище.

| Папка | Ответственность |
|---|---|
| `src/types/` | общие типы: статья, событие, закладка, паспорт, параметры маршрутов |
| `src/navigation/` | Native Stack поверх Bottom Tabs |
| `src/screens/` | экраны: берут данные из store, собирают компоненты |
| `src/components/` | переиспользуемый UI |
| `src/store/` | Redux Toolkit: слайсы и типизированные хуки |
| `src/services/` | HTTP-запросы к Dev.to и MockAPI |
| `src/storage/` | чтение и запись AsyncStorage |
| `src/theme/` | цвета светлой и тёмной темы, Context |

## Правила

- Состояние запроса хранится в слайсе: `idle`, `loading`, `succeeded`, `failed`.
- Глобальные данные — Redux, тема — Context, поля формы — `useState`.
- Ответ API приводится к типам из `src/types/` внутри `services`.
- В навигацию передаём только `kind` и `id`, не объект целиком.
