import { mockDb, type DeliveryMethod } from "@/lib/demo/mock-db";

export type { DeliveryMethod };

export const storeCatalog = {
  categories: mockDb.categories.findAll(),
  settings: mockDb.catalogSettings.get(),
};

export const storeAdmin = {
  defaults: mockDb.adminDefaults.get(),
  user: mockDb.adminUser.get(),
};

export const storeStatic = {
  settings: mockDb.settings.get(),
  deliveryOptions: mockDb.delivery.findAll(),
  examplePromotion: mockDb.promotions.getExample(),
  checkoutExamples: mockDb.checkoutExamples.get(),
};

export function findDelivery(id: DeliveryMethod) {
  return mockDb.delivery.findById(id);
}

export function findPromotion(code: string) {
  return mockDb.promotions.findByCode(code);
}
