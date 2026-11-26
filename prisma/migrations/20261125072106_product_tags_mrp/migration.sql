-- AlterTable
ALTER TABLE `product` ADD COLUMN `tags` JSON NULL;

-- AlterTable
ALTER TABLE `productvariant` ADD COLUMN `mrp` INTEGER NULL;
