import { PrismaStoreRepository } from "./prisma-store-repository";
import type { StoreRepository } from "./types";

export const storeRepository: StoreRepository = new PrismaStoreRepository();
