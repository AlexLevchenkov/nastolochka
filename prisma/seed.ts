import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../src/lib/auth/password";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(databaseUrl),
});

const categories = [
  { name: "Сімейні", icon: "home", detail: "Час разом", color: "#d7ded1" },
  { name: "Стратегії", icon: "crown", detail: "Продумайте кожен хід", color: "#a9c2cf" },
  { name: "Для компанії", icon: "users", detail: "Більше друзів — більше гри", color: "#dca876" },
  { name: "Для двох", icon: "heart", detail: "Тільки ви й ваша гра", color: "#b5b1d5" },
  { name: "Для дітей", icon: "sun", detail: "Маленькі великі відкриття", color: "#a8c3bb" },
];

const deliveryOptions = [
  {
    id: "post",
    label: "Нова пошта",
    note: "90 ₴ · безкоштовно від 3 000 ₴",
    price: 90,
    freeFrom: 3000,
    enabled: true,
  },
  {
    id: "pickup",
    label: "Самовивіз",
    note: "Безкоштовно",
    price: 0,
    freeFrom: null,
    enabled: true,
  },
];

const promotions = [
  { code: "NASTO10", discountPercent: 10, enabled: true },
];

const products = [
  [1, "Каскадія", "Маленькі рішення. Велика екосистема.", "Сімейні", 1890, 2100, "#d7ded1", "#284f45", "forest", "1–4", "30–45", "10+", "Хіт продажів"],
  [2, "Крила", "Ваша колекція крилатих див.", "Стратегії", 2490, null, "#a9c2cf", "#203b4b", "bird", "1–5", "40–70", "10+", "Вибір команди"],
  [3, "Дюна: Імперіум", "Хто контролює прянощі — керує всім.", "Стратегії", 2850, null, "#dca876", "#593c30", "desert", "1–4", "60–120", "14+", null],
  [4, "Діксіт", "Одна картинка. Тисяча історій.", "Для компанії", 1590, 1790, "#b5b1d5", "#454064", "moon", "3–8", "30", "8+", "−11%"],
  [5, "Каркасон", "Побудуйте свою середньовічну історію.", "Сімейні", 1290, null, "#d5cc9b", "#596249", "forest", "2–5", "35–45", "7+", null],
  [6, "Кодові імена", "Одне слово може змінити все.", "Для компанії", 890, null, "#db9b82", "#68392d", "moon", "2–8", "15", "10+", "Хіт продажів"],
  [7, "Острів котів", "Велика пригода маленьких лап.", "Для дітей", 1690, null, "#a8c3bb", "#30544f", "forest", "1–4", "30–60", "8+", null],
  [8, "Зоряні шляхи", "Ваша наступна пригода — серед зірок.", "Для двох", 750, null, "#abb6cc", "#303f65", "moon", "2", "20", "10+", "Новинка"],
  [9, "Азул", "Створіть власний візерунок перемоги.", "Сімейні", 1790, 1990, "#b0ced4", "#284c68", "forest", "2–4", "30–45", "8+", "Вибір команди"],
  [10, "7 чудес: Дуель", "Дві цивілізації. Одна велика перемога.", "Для двох", 1390, null, "#d7bd8c", "#64482b", "desert", "2", "30", "10+", null],
  [11, "Доббль", "Знайдіть спільне раніше за всіх.", "Для дітей", 590, null, "#ceb7d8", "#654276", "moon", "2–8", "15", "6+", "Хіт продажів"],
  [12, "Квиток на потяг", "Прокладіть маршрут до нових пригод.", "Сімейні", 2290, null, "#bdd0b1", "#405b38", "forest", "2–5", "30–60", "8+", null],
  [13, "Пандемія", "Об’єднайтеся заради спільної перемоги.", "Стратегії", 1590, null, "#a8bcbc", "#314f54", "forest", "2–4", "45", "8+", "Новинка"],
  [14, "Вибухові кошенята", "Трохи ризику й багато сміху.", "Для компанії", 790, 890, "#dfa28d", "#713d31", "moon", "2–5", "15", "7+", null],
] as const;

async function main() {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminUsername && adminPassword) {
    await prisma.adminUser.upsert({
      where: { username: adminUsername },
      update: {
        passwordHash: hashPassword(adminPassword),
        role: "owner",
        active: true,
      },
      create: {
        username: adminUsername,
        passwordHash: hashPassword(adminPassword),
        role: "owner",
      },
    });
  }

  await prisma.category.createMany({
    data: categories,
    skipDuplicates: true,
  });

  const categoryRecords = await prisma.category.findMany();
  const categoryIds = new Map(categoryRecords.map((category) => [category.name, category.id]));

  await prisma.product.createMany({
    data: products.map(
      ([id, name, subtitle, , price, oldPrice, color, ink, art, players, duration, age, badge]) => {
        const [minPlayers, maxPlayers = minPlayers] = players
          .split("–")
          .map(Number);
        return {
          id,
          name,
          subtitle,
          price,
          oldPrice,
          color,
          ink,
          art,
          minPlayers,
          maxPlayers,
          duration,
          age,
          badge,
          isPublished: true,
        };
      },
    ),
    skipDuplicates: true,
  });

  await prisma.productCategory.createMany({
    data: products.map(([productId, , , category]) => ({
      productId,
      categoryId: categoryIds.get(category)!,
      isPrimary: true,
    })),
    skipDuplicates: true,
  });

  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: "Nastolochka",
      slogan: "Місце, де починається гра.",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription:
        "Зберіть близьких за одним столом і пориньте у світ захопливих рішень. Гарні компоненти, цікаві механіки та нові враження в кожній партії.",
    },
  });

  await prisma.deliveryOption.createMany({
    data: deliveryOptions,
    skipDuplicates: true,
  });

  await prisma.promotion.createMany({
    data: promotions,
    skipDuplicates: true,
  });

}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
