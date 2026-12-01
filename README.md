# Каза намазы

Личный счётчик пропущенных (каза) намазов. Создаёте блок на каждый намаз, указываете,
сколько осталось, и нажимаете −1, когда восполнили. Всё хранится в браузере
(localStorage), работает офлайн и ставится на телефон как приложение (PWA).

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # сборка в dist/
npm run preview  # посмотреть собранную версию
npm run lint
```

## Стек

- **Vite + React + TypeScript**: сборка и UI.
- **Tailwind CSS v4 + shadcn/ui**: стили и компоненты (`src/components/ui`).
- **Zustand + persist**: состояние и автосохранение в localStorage.
- **vite-plugin-pwa**: установка на телефон и офлайн.

## Структура

```
src/
  store/counters.ts          данные и действия (добавить, изменить, удалить), сохранение
  components/CounterCard.tsx  один блок: название, число, кнопки −10 −1 +1 +10
  components/CounterFormDialog.tsx  окно создания / переименования / «5 намазов сразу»
  components/DeleteDialog.tsx подтверждение удаления
  components/ui/              компоненты в стиле shadcn/ui (Button, Input, Dialog…)
  App.tsx                     страница целиком
public/                       иконки приложения
```
