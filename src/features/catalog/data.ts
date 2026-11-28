import type { Category, Game } from "./types";

export const games: Game[] = [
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
];

export const categories: Category[] = [
  { name: "Усі ігри", icon: "grid", detail: "Знайдіть свою гру" },
  { name: "Сімейні", icon: "home", detail: "Час разом" },
  { name: "Стратегії", icon: "crown", detail: "Продумайте кожен хід" },
  { name: "Для компанії", icon: "users", detail: "Більше друзів — більше гри" },
  { name: "Для двох", icon: "heart", detail: "Тільки ви й ваша гра" },
  { name: "Для дітей", icon: "sun", detail: "Маленькі великі відкриття" },
];
