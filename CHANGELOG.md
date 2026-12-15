# Decision log — Weather Dashboard (Task 1)

## 2026-12-15 — Выбор инструмента управления состоянием коллекции SavedLocation

- **Did:** Выбран инструмент управления состоянием списка сохранённых городов и жизненного цикла запросов каждого элемента; определена структура архитектуры (FSD) и компонентов.
- **Options considered:** `useState` vs `useReducer` (критерии: согласованность переходов `idle → loading → success/error`, вынос логики в чистую функцию, изолированное тестирование; чтение: `docs/hooks.md` — Basic Hooks / Advanced Hooks, `docs/README.md`).
- **Decision & justification:** `useReducer` — позволяет собрать все переходы в единой чистой функции-редьюсере в слое `model/` без мутаций, гарантирует согласованность обновлений и даёт возможность покрыть логику изолированными unit-тестами на Vitest без рендеринга компонентов.
- **Concepts explained:** Разделение простого локального состояния формы (`useState`) и сложного состояния коллекции с жизненным циклом элементов (`useReducer`).
- **TODO:** Спроектировать контракты (`SavedLocation`, типы экшенов) и реализовать редьюсер с unit-тестами; разобрать остальные точки принятия решений (кастомные хуки, `useEffect`, `ErrorBoundary`, стратегия тестирования).

## 2026-12-15 — Контракты данных и реализация savedLocationsReducer

- **Did:** Определены строгие TypeScript-типы (`SavedLocation`, `WeatherData`, `WeatherApiPort`, `SavedLocationsAction`), реализован чистый редьюсер `savedLocationsReducer` в `src/entities/weather/model/` и покрыт unit-тестами на Vitest.
- **Options considered:** Проектирование набора экшенов и обработка краевых случаев (дубликаты при добавлении, удаление элемента во время `refetch`, сброс прошлых ошибок и зависшего статуса `'loading'` при гидратации).
- **Decision & justification:** Реализованы экшены `HYDRATE`, `ADD_LOCATION`, `REMOVE_LOCATION`, `REFETCH_START`, `REFETCH_SUCCESS`, `REFETCH_ERROR` с декомпозицией на чистые функции-помощники для иммутабельных обновлений и предсказуемой работы со всеми краевыми случаями.
- **Concepts explained:** Проектирование порт-интерфейсов (`WeatherApiPort`) для изоляции слоев и безопасная обработка асинхронных переходов состояния в редьюсере.
- **TODO:** Разобрать проектирование кастомного хука `useLocalStorage` (граница кастомного хука) и реализовать его с тестами; перейти к `useEffect`, `ErrorBoundary` и UI-компонентам.

## 2026-12-15 — Выбор границы кастомного хука useLocalStorage

- **Did:** Определена архитектура персистентности списка сохранённых городов и разделение ответственности между инфраструктурным и доменным слоями.
- **Options considered:** Универсальный `useLocalStorage<T>` со связкой снаружи vs специализированный хук хранилища + редьюсера vs двухуровневая композиция (`useLocalStorage<T>` в `shared/lib/hooks` + доменный хук `useSavedLocations`) (критерии: переиспользуемость, изолированная тестируемость, связность; чтение: `docs/hooks.md` — Custom Hooks).
- **Decision & justification:** Двухуровневая композиция (`useLocalStorage<T>` в `shared/lib/hooks` + доменный хук `useSavedLocations`) — сохраняет низкую связность и соответствует слоям FSD: `useLocalStorage<T>` остаётся переиспользуемым и изолированно тестируется на ошибки JSON и недоступность хранилища, а доменный хук скрывает от UI-компонентов детали гидратации и синхронизации с редьюсером.
- **Concepts explained:** Композиция кастомных хуков и отделение инфраструктурных эффектов от доменного управления состоянием.
- **TODO:** Реализовать `useLocalStorage<T>` и `useSavedLocations` с unit-тестами; разобрать точки принятия решений по `useEffect` (сетевые запросы), `ErrorBoundary` и стратегии тестирования.

## 2026-12-15 — Реализация useLocalStorage, useSavedLocations и выбор источника данных

- **Did:** Реализован универсальный хук `useLocalStorage<T>` в `src/shared/lib/hooks/`, доменный хук `useSavedLocations` в `src/entities/weather/model/` и покрыты unit-тестами на Vitest; выбран `MockWeatherAdapter` (разрешённый в `docs/TASK.md` локальный асинхронный мок с задержкой и поддержкой `AbortSignal`).
- **Options considered:** Ленивая инициализация `useState` / `useReducer` против синхронизации в `useEffect`; внешний API против локального асинхронного мока.
- **Decision & justification:** Ленивое чтение при монтировании, безопасная обработка ошибок `JSON.parse` и квот хранилища через `try/catch`, а также локальный `MockWeatherAdapter` с `AbortSignal` для предсказуемой работы приложения и деплоя без зависимости от сети.
- **Concepts explained:** Ленивая инициализация состояния, защита от затирания `localStorage` при первом рендере и контракт `AbortSignal` для асинхронных адаптеров.
- **TODO:** Разобрать проектирование `useEffect` для поиска и индивидуального `refetch`, затем `ErrorBoundary`, стратегию тестирования и сборку UI.

## 2026-12-15 — Архитектура useEffect и отмены запросов (поиск и индивидуальный refetch)

- **Did:** Определена стратегия управления побочными эффектами для поиска города и индивидуального обновления сохранённых локаций.
- **Options considered:** Единый эффект на уровне компонента vs прямой вызов в обработчиках событий (`useRef`) vs два специализированных хука с `useEffect` и `AbortController` (критерии: соответствие требованиям `useEffect` + `cleanup`, защита от гонок и дубликатов, безопасность при размонтировании; чтение: `docs/hooks.md` — Basic Hooks `useEffect`).
- **Decision & justification:** Два специализированных хука (`useWeatherSearch` с триггером `{ query, units, requestId }` и эффект синхронизации `refetch` с `Map<id, AbortController>`) — строго выполняет требование запускать оба типа запросов через `useEffect` с корректной очисткой, изолирует асинхронную логику по слоям FSD и надёжно защищает от race conditions и утечек памяти.
- **Concepts explained:** Паттерн очистки асинхронных эффектов через `AbortController` и управление пулом активных запросов для элементов коллекции.
- **TODO:** Реализовать адаптер погоды (`MockWeatherAdapter`) и оба хука с `useEffect`; разобрать две оставшиеся точки принятия решений (`ErrorBoundary` и стратегию тестирования) и собрать UI.

## 2026-12-15 — Реализация MockWeatherAdapter, эффектов загрузки и архитектура ErrorBoundary

- **Did:** Реализованы `MockWeatherAdapter` (`src/entities/weather/api/`), хук поиска `useWeatherSearch` (`src/features/search-weather/model/`) и синхронизация `refetch` через `Map<id, AbortController>` в `useSavedLocations` с unit-тестами; спроектирована архитектура `ErrorBoundary`.
- **Options considered:** Единый верхнеуровневый `ErrorBoundary` вокруг основного дерева `App` vs локальные `ErrorBoundary` по секциям vs комбинированный подход (критерии: область перехвата, механизм восстановления через `onReset`/`key`, разделение логирования в `componentDidCatch` и fallback UI, выброс ошибки в фазе рендера через булев стейт; чтение: `docs/README.md` — Error Boundaries).
- **Decision & justification:** Единый верхнеуровневый `ErrorBoundary` вокруг основного дерева `App` с fallback UI, кнопкой «Try again» (сброс `hasError` и тестового флага через `onReset` / смену `key`), логированием через `componentDidCatch` в `console.error` и тестовой кнопкой-триггером через стейт `shouldThrow` — обеспечивает надёжный перехват любых ошибок рендера и полное восстановление интерфейса без перезагрузки страницы.
- **Concepts explained:** Разница между ошибками в обработчиках событий и ошибками фазы рендера, а также синхронизация сброса границы ошибок с состоянием упавшего дочернего компонента.
- **TODO:** Разобрать последнюю точку принятия решений (стратегия тестирования UI и интеграции) и реализовать UI-компоненты (`ErrorBoundary`, `SearchBar`, `WeatherCard`, `SavedLocations`, `App`) с тестами.
