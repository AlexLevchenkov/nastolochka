import type { AdminProduct, DemoOrder } from "@/features/admin/types";
import type { Category, Game } from "@/features/catalog/types";

export type StoreSettings = {
  storeName: string;
  slogan: string;
  contactEmail: string;
  coverImprint: string;
  sampleProductDescription: string;
};

type CatalogSettings = {
  allCategoryName: string;
  minimumPrice: number;
  maximumPrice: number;
  defaultMaximumPrice: number;
  priceStep: number;
};

type AdminUser = {
  name: string;
  initials: string;
  role: string;
};

type AdminDefaults = {
  allCategoriesLabel: string;
  newProductPrice: number;
  newProductColor: string;
  newProductInk: string;
};

type Promotion = {
  code: string;
  discountPercent: number;
};

export type DeliveryMethod = "post" | "pickup";

type DeliveryOption = {
  id: DeliveryMethod;
  label: string;
  note: string;
  price: number;
  freeFrom?: number;
};

type CheckoutExamples = {
  name: string;
  phone: string;
  email: string;
  city: string;
  branch: string;
};

type MockDatabaseSnapshot = {
  products: Game[];
  settings: StoreSettings;
};

const storageKey = "nastolochka-mock-db";
const databaseChangeEvent = "nastolochka-mock-db-change";

const database = {
  products: [
    { id: 1, name: "Каскадія", subtitle: "Маленькі рішення. Велика екосистема.", category: "Сімейні", price: 1890, oldPrice: 2100, color: "#d7ded1", ink: "#284f45", art: "forest", players: "1–4", duration: "30–45", age: "10+", badge: "Хіт продажів" },
    { id: 2, name: "Крила", subtitle: "Ваша колекція крилатих див.", category: "Стратегії", price: 2490, color: "#a9c2cf", ink: "#203b4b", art: "bird", players: "1–5", duration: "40–70", age: "10+", badge: "Вибір команди" },
    { id: 3, name: "Дюна: Імперіум", subtitle: "Хто контролює прянощі — керує всім.", category: "Стратегії", price: 2850, color: "#dca876", ink: "#593c30", art: "desert", players: "1–4", duration: "60–120", age: "14+" },
    { id: 4, name: "Діксіт", subtitle: "Одна картинка. Тисяча історій.", category: "Для компанії", price: 1590, oldPrice: 1790, color: "#b5b1d5", ink: "#454064", art: "moon", players: "3–8", duration: "30", age: "8+", badge: "−11%" },
    { id: 5, name: "Каркасон", subtitle: "Побудуйте свою середньовічну історію.", category: "Сімейні", price: 1290, color: "#d5cc9b", ink: "#596249", art: "forest", players: "2–5", duration: "35–45", age: "7+" },
    { id: 6, name: "Кодові імена", subtitle: "Одне слово може змінити все.", category: "Для компанії", price: 890, color: "#db9b82", ink: "#68392d", art: "moon", players: "2–8", duration: "15", age: "10+", badge: "Хіт продажів" },
    { id: 7, name: "Острів котів", subtitle: "Велика пригода маленьких лап.", category: "Для дітей", price: 1690, color: "#a8c3bb", ink: "#30544f", art: "forest", players: "1–4", duration: "30–60", age: "8+" },
    { id: 8, name: "Зоряні шляхи", subtitle: "Ваша наступна пригода — серед зірок.", category: "Для двох", price: 750, color: "#abb6cc", ink: "#303f65", art: "moon", players: "2", duration: "20", age: "10+", badge: "Новинка" },
    { id: 9, name: "Азул", subtitle: "Створіть власний візерунок перемоги.", category: "Сімейні", price: 1790, oldPrice: 1990, color: "#b0ced4", ink: "#284c68", art: "forest", players: "2–4", duration: "30–45", age: "8+", badge: "Вибір команди" },
    { id: 10, name: "7 чудес: Дуель", subtitle: "Дві цивілізації. Одна велика перемога.", category: "Для двох", price: 1390, color: "#d7bd8c", ink: "#64482b", art: "desert", players: "2", duration: "30", age: "10+" },
    { id: 11, name: "Доббль", subtitle: "Знайдіть спільне раніше за всіх.", category: "Для дітей", price: 590, color: "#ceb7d8", ink: "#654276", art: "moon", players: "2–8", duration: "15", age: "6+", badge: "Хіт продажів" },
    { id: 12, name: "Квиток на потяг", subtitle: "Прокладіть маршрут до нових пригод.", category: "Сімейні", price: 2290, color: "#bdd0b1", ink: "#405b38", art: "forest", players: "2–5", duration: "30–60", age: "8+" },
    { id: 13, name: "Пандемія", subtitle: "Об’єднайтеся заради спільної перемоги.", category: "Стратегії", price: 1590, color: "#a8bcbc", ink: "#314f54", art: "forest", players: "2–4", duration: "45", age: "8+", badge: "Новинка" },
    { id: 14, name: "Вибухові кошенята", subtitle: "Трохи ризику й багато сміху.", category: "Для компанії", price: 790, oldPrice: 890, color: "#dfa28d", ink: "#713d31", art: "moon", players: "2–5", duration: "15", age: "7+" },
  ] satisfies Game[],
  productDraft: {
    name: "",
    subtitle: "Додайте опис цієї гри.",
    price: 500,
    color: "#d7ded1",
    ink: "#284f45",
    art: "forest",
    players: "2–4",
    duration: "30",
    age: "8+",
  } satisfies Omit<Game, "id" | "category">,
  categories: [
    { name: "Усі ігри", icon: "grid", detail: "Знайдіть свою гру", color: "#e4e4da" },
    { name: "Сімейні", icon: "home", detail: "Час разом", color: "#d7ded1" },
    { name: "Стратегії", icon: "crown", detail: "Продумайте кожен хід", color: "#a9c2cf" },
    { name: "Для компанії", icon: "users", detail: "Більше друзів — більше гри", color: "#dca876" },
    { name: "Для двох", icon: "heart", detail: "Тільки ви й ваша гра", color: "#b5b1d5" },
    { name: "Для дітей", icon: "sun", detail: "Маленькі великі відкриття", color: "#a8c3bb" },
  ] satisfies Category[],
  orders: [
    { id: "1048", customer: "Олена Коваленко", city: "Київ", product: 1, quantity: 2, status: "Нове", day: 0 },
    { id: "1047", customer: "Андрій Мельник", city: "Львів", product: 2, quantity: 1, status: "В обробці", day: 1 },
    { id: "1046", customer: "Марія Бондар", city: "Дніпро", product: 5, quantity: 2, status: "Відправлено", day: 2 },
    { id: "1045", customer: "Ігор Шевченко", city: "Одеса", product: 3, quantity: 1, status: "Нове", day: 3 },
    { id: "1044", customer: "Софія Ткаченко", city: "Вінниця", product: 4, quantity: 1, status: "Виконано", day: 4 },
    { id: "1043", customer: "Дмитро Лисенко", city: "Полтава", product: 6, quantity: 3, status: "Виконано", day: 5 },
  ] satisfies DemoOrder[],
  settings: {
    storeName: "Nastolochka",
    slogan: "Місце, де починається гра.",
    contactEmail: "hello@example.com",
    coverImprint: "woodland",
    sampleProductDescription:
      "Зберіть близьких за одним столом і пориньте у світ захопливих рішень. Гарні компоненти, цікаві механіки та нові враження в кожній партії. Чудове доповнення до вашої колекції настільних ігор.",
  } satisfies StoreSettings,
  catalogSettings: {
    allCategoryName: "Усі ігри",
    minimumPrice: 500,
    maximumPrice: 3000,
    defaultMaximumPrice: 3000,
    priceStep: 50,
  } satisfies CatalogSettings,
  adminUser: {
    name: "Адміністратор",
    initials: "НА",
    role: "Перегляд інтерфейсу",
  } satisfies AdminUser,
  adminDefaults: {
    allCategoriesLabel: "Усі категорії",
    newProductPrice: 500,
    newProductColor: "#d7ded1",
    newProductInk: "#284f45",
  } satisfies AdminDefaults,
  promotions: [
    { code: "NASTO10", discountPercent: 10 },
  ] satisfies Promotion[],
  deliveryOptions: [
    { id: "post", label: "Нова пошта", note: "90 ₴ · безкоштовно від 3 000 ₴", price: 90, freeFrom: 3000 },
    { id: "pickup", label: "Самовивіз", note: "Безкоштовно · демоваріант", price: 0 },
  ] satisfies DeliveryOption[],
  checkoutExamples: {
    name: "Олена Коваленко",
    phone: "+380 67 123 45 67",
    email: "hello@example.com",
    city: "Київ",
    branch: "Наприклад, відділення № 12",
  } satisfies CheckoutExamples,
};

const initialSnapshot = JSON.stringify({
  products: database.products,
  settings: database.settings,
} satisfies MockDatabaseSnapshot);

function isGame(value: unknown): value is Game {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    typeof Reflect.get(value, "id") === "number" &&
    typeof Reflect.get(value, "name") === "string" &&
    typeof Reflect.get(value, "subtitle") === "string" &&
    typeof Reflect.get(value, "category") === "string" &&
    typeof Reflect.get(value, "price") === "number" &&
    typeof Reflect.get(value, "color") === "string" &&
    typeof Reflect.get(value, "ink") === "string" &&
    ["bird", "desert", "moon", "forest"].includes(
      Reflect.get(value, "art"),
    ) &&
    typeof Reflect.get(value, "players") === "string" &&
    typeof Reflect.get(value, "duration") === "string" &&
    typeof Reflect.get(value, "age") === "string"
  );
}

function isStoreSettings(value: unknown): value is StoreSettings {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof Reflect.get(value, "storeName") === "string" &&
    typeof Reflect.get(value, "slogan") === "string" &&
    typeof Reflect.get(value, "contactEmail") === "string" &&
    typeof Reflect.get(value, "coverImprint") === "string" &&
    typeof Reflect.get(value, "sampleProductDescription") === "string"
  );
}

function parseSnapshot(snapshot: string): MockDatabaseSnapshot {
  const parsed: unknown = JSON.parse(snapshot);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !Array.isArray(Reflect.get(parsed, "products")) ||
    !Reflect.get(parsed, "products").every(isGame) ||
    !isStoreSettings(Reflect.get(parsed, "settings"))
  ) {
    throw new Error("Saved mock database data has an invalid format.");
  }

  return {
    products: Reflect.get(parsed, "products"),
    settings: Reflect.get(parsed, "settings"),
  };
}

function getSnapshot(): string {
  if (typeof window === "undefined") {
    return initialSnapshot;
  }
  return window.localStorage.getItem(storageKey) ?? initialSnapshot;
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", callback);
  window.addEventListener(databaseChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(databaseChangeEvent, callback);
  };
}

function saveSnapshot(snapshot: MockDatabaseSnapshot) {
  window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  window.dispatchEvent(new Event(databaseChangeEvent));
}

export const mockDb = {
  subscribe,
  getSnapshot,
  getServerSnapshot: (): string => initialSnapshot,
  parseSnapshot,
  products: {
    findAll: (): Game[] => database.products.map((product) => ({ ...product })),
    findById: (id: number): Game | undefined => {
      const product = database.products.find((item) => item.id === id);
      return product ? { ...product } : undefined;
    },
    findForAdmin: (): AdminProduct[] =>
      database.products.map(({ id, name, category, price, color, ink, badge }) => ({
        id,
        name,
        category,
        price,
        color,
        ink,
        badge,
      })),
    createDraft: (id: number, category: string): Game => ({
      ...database.productDraft,
      id,
      category,
    }),
    createFromAdmin: (product: AdminProduct): Game => ({
      ...database.productDraft,
      ...product,
    }),
    saveAll: (products: Game[]) => {
      const current = parseSnapshot(getSnapshot());
      saveSnapshot({
        ...current,
        products: products.map((product) => ({ ...product })),
      });
    },
  },
  categories: {
    findAll: (): Category[] =>
      database.categories.map((category) => ({ ...category })),
  },
  orders: {
    findAll: (): DemoOrder[] => database.orders.map((order) => ({ ...order })),
  },
  settings: {
    get: (): StoreSettings => ({ ...database.settings }),
    save: (settings: StoreSettings) => {
      const current = parseSnapshot(getSnapshot());
      saveSnapshot({
        ...current,
        settings: { ...settings },
      });
    },
  },
  catalogSettings: {
    get: (): CatalogSettings => ({ ...database.catalogSettings }),
  },
  adminUser: {
    get: (): AdminUser => ({ ...database.adminUser }),
  },
  adminDefaults: {
    get: (): AdminDefaults => ({ ...database.adminDefaults }),
  },
  promotions: {
    findByCode: (code: string): Promotion | undefined => {
      const promotion = database.promotions.find(
        (item) => item.code === code.trim().toUpperCase(),
      );
      return promotion ? { ...promotion } : undefined;
    },
    getExample: (): Promotion => ({ ...database.promotions[0] }),
  },
  delivery: {
    findAll: (): DeliveryOption[] =>
      database.deliveryOptions.map((option) => ({ ...option })),
    findById: (id: DeliveryMethod): DeliveryOption => {
      const option = database.deliveryOptions.find((item) => item.id === id);
      if (!option) {
        throw new Error(`Unknown delivery method: ${id}`);
      }
      return { ...option };
    },
  },
  checkoutExamples: {
    get: (): CheckoutExamples => ({ ...database.checkoutExamples }),
  },
};
