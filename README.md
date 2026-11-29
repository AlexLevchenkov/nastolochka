# Настолочка

Магазин настільних ігор для покупців в Україні.

## Технології

- Next.js App Router і React з серверним рендерингом
- TypeScript зі строгим режимом
- Tailwind CSS 4
- ESLint
- Storybook для документації та перегляду компонентів
- Vitest для unit-тестів і Storybook interaction tests у Chromium
- PostgreSQL + Prisma для майбутнього серверного сховища даних

## Структура `src/`

```text
app/                  маршрути, layouts і сторінки
components/           узгоджувач вітрини й спільні компоненти інтерфейсу
features/
  admin/              керування товарами та замовленнями
  cart/               кошик
  catalog/            каталог, пошук і фільтри
  checkout/           оформлення замовлення
  store/              типи стану вітрини
lib/
  mock-db.ts          централізовані демодані та mock-репозиторії
  use-mock-database.ts React-підписка на локальні зміни демобази
types/                спільні типи TypeScript
```

Маршрути Next.js розміщуються в `src/app/`. Доменну логіку та компоненти окремих функцій зберігаємо у відповідних `src/features/*`, а повторно використовувані компоненти — у `src/components/`.

Усі seed-дані для каталогу, категорій, замовлень, налаштувань, доставки й промокодів зібрані в `src/lib/mock-db.ts`. Інтерфейси звертаються до них через методи `mockDb.*`; при підключенні реальної бази даних цю реалізацію можна буде замінити, не переносячи тестові записи між компонентами. Зміни товарів і налаштувань з адмінпанелі зберігаються в `localStorage` цього браузера та синхронізуються між вкладками. Це деморежим, а не спільне серверне сховище: інші користувачі й пристрої ці дані не бачать.

Alias `@/*` вказує на `src/*`, наприклад: `import { something } from "@/lib/something"`.

## Запуск

Для Next.js і Storybook потрібен Node.js 20.19 або новіший.

```bash
npm install
npm run dev
```

Для Prisma налаштуйте змінну середовища `DATABASE_URL` у `.env`. Приклад формату доступний у `.env.example`.

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

`db:migrate` створює й застосовує локальну Prisma-міграцію. Для застосування вже створених міграцій у production використовуйте `npm run db:deploy`.

## Storybook і тести

Storybook налаштований через Next.js + Vite; Tailwind стилі та тестові stories підключені. Unit-тести запускаються у Vitest, а interaction tests для stories — у Chromium через Playwright.

У `package.json` не можна додавати коментарі, бо це має залишатися валідним JSON. Опис усіх скриптів:

| Команда | Що робить |
| --- | --- |
| `npm run dev` | Запускає Next.js у режимі розробки з гарячим оновленням. |
| `npm run build` | Створює production-збірку Next.js. |
| `npm run start` | Запускає production-сервер Next.js; перед цим потрібно виконати `npm run build`. |
| `npm run lint` | Перевіряє код ESLint. |
| `npm run typecheck` | Перевіряє типи TypeScript без створення файлів (`tsc --noEmit`). |
| `npm run storybook` | Запускає Storybook для розробки на `http://localhost:6006`. |
| `npm run build-storybook` | Створює production-збірку Storybook у `storybook-static/`. |
| `npm test` | Одноразово запускає всі unit-тести та тести Storybook stories. |
| `npm run test:watch` | Запускає Vitest у режимі стеження й повторює тести після змін. |
| `npm run test:unit` | Запускає лише unit-тести. |
| `npm run test:storybook` | Запускає interaction-тести stories у браузері Chromium. |
| `npm run test:coverage` | Запускає всі тести та формує звіт покриття коду. |
| `npm run test:install` | Завантажує Chromium для браузерних Storybook-тестів; достатньо виконати один раз на новому середовищі. |

Stories компонентів розміщуються поруч із компонентами як `*.stories.tsx`; unit-тести — як `*.test.ts` або `*.test.tsx`.

Перевірки перед комітом:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run build-storybook
```

Інтеграції оплати, доставки та база даних поки не підключені: їхні провайдери варто обрати до реалізації відповідних функцій.

Демоадмінпанель доступна за маршрутом `/admin`. Товари й налаштування можна редагувати: зміни видно у вітрині та зберігаються в цьому браузері. Замовлення й аналітика залишаються демонстраційними.
