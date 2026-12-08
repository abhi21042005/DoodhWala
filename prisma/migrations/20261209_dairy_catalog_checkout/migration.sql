-- Add editable catalog details and a transparent demo-payment state to dairy orders.
ALTER TABLE "DairyProductOption"
  ADD COLUMN "displayName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "description" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "imageUrl" TEXT,
  ADD COLUMN "stockQuantity" INTEGER,
  ADD COLUMN "deliveryAvailable" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "DairyProductOption"
  ADD COLUMN "archived" BOOLEAN NOT NULL DEFAULT false;

UPDATE "DairyProductOption"
SET "displayName" = CASE
  WHEN "category" = 'PANEER' THEN 'Paneer'
  ELSE 'Ghee'
END;

ALTER TABLE "DairyProductOrder"
  ADD COLUMN "pinCode" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "paymentMethod" TEXT,
  ADD COLUMN "paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID';

