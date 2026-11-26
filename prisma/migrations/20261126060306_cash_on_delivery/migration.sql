-- AlterTable
ALTER TABLE `order` ADD COLUMN `codCollectedAt` DATETIME(3) NULL,
    ADD COLUMN `paymentMethod` ENUM('ONLINE', 'COD') NOT NULL DEFAULT 'ONLINE';
