-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `role` ENUM('FAN', 'ADMIN') NOT NULL DEFAULT 'FAN',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Match` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `status` ENUM('SCHEDULED', 'LIVE', 'COMPLETED') NOT NULL DEFAULT 'SCHEDULED',
    `currentInnings` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ball` (
    `id` VARCHAR(191) NOT NULL,
    `matchId` VARCHAR(191) NOT NULL,
    `seq` INTEGER NOT NULL,
    `innings` INTEGER NOT NULL,
    `over` INTEGER NOT NULL,
    `ball` INTEGER NOT NULL,
    `runs` INTEGER NOT NULL DEFAULT 0,
    `extras` INTEGER NOT NULL DEFAULT 0,
    `wicket` BOOLEAN NOT NULL DEFAULT false,
    `wicketType` VARCHAR(191) NULL,
    `legalDelivery` BOOLEAN NOT NULL DEFAULT true,
    `batsman` VARCHAR(191) NULL,
    `bowler` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Ball_matchId_seq_idx`(`matchId`, `seq`),
    UNIQUE INDEX `Ball_matchId_seq_key`(`matchId`, `seq`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Prediction` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `matchId` VARCHAR(191) NOT NULL,
    `innings` INTEGER NOT NULL,
    `over` INTEGER NOT NULL,
    `bucket` ENUM('RUNS_0_5', 'RUNS_6_10', 'RUNS_11_PLUS') NOT NULL,
    `status` ENUM('PENDING', 'LOCKED', 'SCORED') NOT NULL DEFAULT 'PENDING',
    `points` INTEGER NOT NULL DEFAULT 0,
    `scoredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Prediction_matchId_innings_over_idx`(`matchId`, `innings`, `over`),
    INDEX `Prediction_userId_matchId_idx`(`userId`, `matchId`),
    INDEX `Prediction_matchId_status_idx`(`matchId`, `status`),
    UNIQUE INDEX `Prediction_userId_matchId_innings_over_key`(`userId`, `matchId`, `innings`, `over`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Over` (
    `id` VARCHAR(191) NOT NULL,
    `matchId` VARCHAR(191) NOT NULL,
    `innings` INTEGER NOT NULL,
    `number` INTEGER NOT NULL,
    `status` ENUM('UPCOMING', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'UPCOMING',
    `totalRuns` INTEGER NOT NULL DEFAULT 0,
    `legalBalls` INTEGER NOT NULL DEFAULT 0,
    `startedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `scoredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Over_matchId_innings_status_idx`(`matchId`, `innings`, `status`),
    UNIQUE INDEX `Over_matchId_innings_number_key`(`matchId`, `innings`, `number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Chat` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `matchId` VARCHAR(191) NOT NULL,
    `text` VARCHAR(500) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Chat_matchId_createdAt_idx`(`matchId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Ball` ADD CONSTRAINT `Ball_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Prediction` ADD CONSTRAINT `Prediction_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Prediction` ADD CONSTRAINT `Prediction_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Over` ADD CONSTRAINT `Over_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Chat` ADD CONSTRAINT `Chat_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Chat` ADD CONSTRAINT `Chat_matchId_fkey` FOREIGN KEY (`matchId`) REFERENCES `Match`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
