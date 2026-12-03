DROP TABLE "Order";

CREATE TABLE "CustomerOrder" (
    "id" SERIAL NOT NULL,
    "number" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "deliveryMethod" TEXT NOT NULL,
    "branch" TEXT,
    "comment" TEXT,
    "subtotal" INTEGER NOT NULL,
    "discount" INTEGER NOT NULL,
    "shipping" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Нове',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomerOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CustomerOrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerOrderItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CustomerOrder_number_key" ON "CustomerOrder"("number");
CREATE UNIQUE INDEX "CustomerOrder_idempotencyKey_key" ON "CustomerOrder"("idempotencyKey");

ALTER TABLE "CustomerOrderItem"
ADD CONSTRAINT "CustomerOrderItem_orderId_fkey"
FOREIGN KEY ("orderId") REFERENCES "CustomerOrder"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
