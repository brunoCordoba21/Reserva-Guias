/*
  Warnings:

  - You are about to drop the column `duracion` on the `servicios` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `servicios` DROP COLUMN `duracion`,
    ADD COLUMN `duracion_max_horas` INTEGER NULL,
    ADD COLUMN `duracion_min_horas` INTEGER NULL;
