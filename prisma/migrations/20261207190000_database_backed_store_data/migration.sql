CREATE TABLE "DeliveryOption" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "freeFrom" INTEGER,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliveryOption_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Promotion" (
    "code" TEXT NOT NULL,
    "discountPercent" INTEGER NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promotion_pkey" PRIMARY KEY ("code")
);

ALTER TABLE "CustomerOrder"
ADD COLUMN "deliveryLabel" TEXT NOT NULL DEFAULT 'Нова пошта';

UPDATE "CustomerOrder"
SET "deliveryLabel" = CASE
    WHEN "deliveryMethod" = 'pickup' THEN 'Самовивіз'
    ELSE 'Нова пошта'
END;
