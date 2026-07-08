-- CreateTable
CREATE TABLE `filterkeyword` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `keyword` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notificationschedule` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `time` VARCHAR(191) NOT NULL,
    `configId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scraperconfig` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `telegramToken` VARCHAR(191) NULL,
    `telegramChatId` VARCHAR(191) NULL,
    `tahunAnggaran` INTEGER NOT NULL DEFAULT 2025,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastRun` DATETIME(3) NULL,
    `maxPagu` BIGINT NOT NULL DEFAULT 0,
    `minPagu` BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `siruppacket` (
    `id` VARCHAR(191) NOT NULL,
    `tahunAnggaran` INTEGER NOT NULL,
    `namaPaket` TEXT NOT NULL,
    `pagu` BIGINT NOT NULL,
    `jenisPengadaan` VARCHAR(191) NULL,
    `metode` VARCHAR(191) NULL,
    `pemilihan` VARCHAR(191) NULL,
    `kldi` VARCHAR(191) NULL,
    `satuanKerja` VARCHAR(191) NULL,
    `lokasi` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `idBulan` INTEGER NULL,
    `idJenisPengadaan` INTEGER NULL,
    `idKldi` VARCHAR(191) NULL,
    `idMetode` INTEGER NULL,
    `idSatker` INTEGER NULL,
    `id_referensi` INTEGER NULL,
    `idlokasi` INTEGER NULL,
    `idsLokasi` VARCHAR(191) NULL,
    `isPDN` BOOLEAN NULL,
    `isUMK` BOOLEAN NULL,
    `pds` BOOLEAN NULL,
    `sumberDana` VARCHAR(191) NULL,
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `siruppacket_createdAt_idx`(`createdAt`),
    INDEX `siruppacket_pagu_idx`(`pagu`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NULL,

    UNIQUE INDEX `user_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `emailsubscriber` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `emailsubscriber_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `notificationschedule` ADD CONSTRAINT `notificationschedule_configId_fkey` FOREIGN KEY (`configId`) REFERENCES `scraperconfig`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
