-- Crear la nueva tabla intermedia
CREATE TABLE `excursion_servicio` (
    `id_excursion_programada` INTEGER NOT NULL,
    `id_servicio` INTEGER NOT NULL,

    PRIMARY KEY (`id_excursion_programada`, `id_servicio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Copiar los servicios que ya estaban asociados a cada excursión
INSERT INTO `excursion_servicio` (
    `id_excursion_programada`,
    `id_servicio`
)
SELECT
    `id_excursion_programada`,
    `id_servicio`
FROM `excursion_programada`;

-- Eliminar la relación anterior
ALTER TABLE `excursion_programada`
DROP FOREIGN KEY `excursion_programada_id_servicio_fkey`;

-- Eliminar el índice anterior
DROP INDEX `excursion_programada_id_servicio_fkey`
ON `excursion_programada`;

-- Eliminar la columna anterior
ALTER TABLE `excursion_programada`
DROP COLUMN `id_servicio`;

-- Crear las nuevas relaciones
ALTER TABLE `excursion_servicio`
ADD CONSTRAINT `excursion_servicio_id_excursion_programada_fkey`
FOREIGN KEY (`id_excursion_programada`)
REFERENCES `excursion_programada`(`id_excursion_programada`)
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `excursion_servicio`
ADD CONSTRAINT `excursion_servicio_id_servicio_fkey`
FOREIGN KEY (`id_servicio`)
REFERENCES `servicios`(`id_servicio`)
ON DELETE RESTRICT ON UPDATE CASCADE;