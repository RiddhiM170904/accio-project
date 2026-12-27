-- CreateTable
CREATE TABLE `Commentary` (
    `id` VARCHAR(191) NOT NULL,
    `matchId` VARCHAR(191) NOT NULL,
    `ballId` VARCHAR(191) NOT NULL,
    `text` VARCHAR(250) NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `error` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Commentary_ballId_key`(`ballId`),
    INDEX `Commentary_matchId_createdAt_idx`(`matchId`, `createdAt`),
    INDEX `Commentary_status_createdAt_idx`(`status`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Commentary` ADD CONSTRAINT `Commentary_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Commentary` ADD CONSTRAINT `Commentary_ballId_fkey` FOREIGN KEY (`ballId`) REFERENCES `Ball`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
