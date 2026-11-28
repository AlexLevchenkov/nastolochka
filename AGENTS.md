<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Короткий контекст проєкту

Настолочка — демо-магазин настільних ігор на Next.js App Router, React, TypeScript і Tailwind CSS 4. Для простих змін орієнтуйся на карту файлів і правила нижче; відкривай решту коду лише якщо задача залежить від нього. Цей опис — швидкий покажчик, джерелом істини лишається код.

### Маршрути й основні файли

- `src/app/page.tsx` — маршрут `/`, підключає `Storefront`.
- `src/app/admin/page.tsx` — маршрут `/admin`, підключає `AdminPage`.
- `src/components/storefront.tsx` — координує стан вітрини, каталог, обрані товари й кошик.
- `src/features/catalog/` — типи товарів, картки, деталі, категорії, фільтри та форматування.
- `src/features/cart/cart-view.tsx` — відображення кошика та оформлення демозамовлення.
- `src/features/admin/` — сторінки й компоненти демоадмінки.
- `src/lib/mock-db.ts` — seed-дані та mock-репозиторії.
- `src/lib/use-mock-database.ts` — React-підписка на активні товари й налаштування.
- `.storybook/` — конфігурація Storybook; stories розміщуються біля компонентів.
- `vitest.config.mts` — конфігурація unit-тестів і тестів Storybook.

Alias `@/*` відповідає `src/*`.

### Дані й поведінка

- Це прототип без серверної бази даних, автентифікації та реальних оплат/доставки.
- Товари й налаштування, збережені з адмінки, лежать у `localStorage` браузера під ключем `nastolochka-mock-db`. Вони синхронізуються між вкладками того самого браузера, але не між користувачами чи пристроями.
- Для актуальних товарів і налаштувань у React-компонентах використовуй `useMockDatabase()`. Він дає SSR seed snapshot для безпечної гідрації та підписується на клієнтські зміни.
- `mockDb.products.findAll()` і `mockDb.settings.get()` повертають seed-дані, а не поточний збережений snapshot. Зміни товарів зберігай через `mockDb.products.saveAll(...)`, налаштувань — через `mockDb.settings.save(...)`; помилки збереження показуй користувачеві.
- Замовлення, категорії, доставка й промокоди залишаються статичними демоданими. Не описуй їх як реальні чи серверно збережені.
- Кошик має окреме браузерне сховище; не змішуй його з ключем бази демоданих.

### Storybook і перевірки

- Потрібен Node.js 20.19 або новіший.
- `npm run storybook` відкриває Storybook; для першого запуску браузерних тестів виконай `npm run test:install`.
- `npm test` запускає unit-тести й interaction-тести stories у Chromium через Playwright. Для тестів логіки використовуй `*.test.ts(x)`, для компонентів — сусідні `*.stories.tsx` і `play`-сценарії.
- Основні перевірки: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`; Storybook збирається через `npm run build-storybook`.
- `npm run test:coverage` показує міру виконаного тестами коду, а не оцінку якості функції.

Деталі всіх npm-скриптів та запуску описані в `README.md`.
