-- CreateTable
CREATE TABLE `permiso` (
    `id_permiso` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_permiso` VARCHAR(100) NOT NULL,
    `descripcion` VARCHAR(255) NULL,

    PRIMARY KEY (`id_permiso`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rol` (
    `id_rol` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_rol` VARCHAR(100) NOT NULL,
    `descripcion` VARCHAR(255) NULL,

    PRIMARY KEY (`id_rol`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rol_permiso` (
    `id_rol` INTEGER NOT NULL,
    `id_permiso` INTEGER NOT NULL,

    PRIMARY KEY (`id_rol`, `id_permiso`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario` (
    `id_usuario` INTEGER NOT NULL AUTO_INCREMENT,
    `correo_electronico` VARCHAR(150) NOT NULL,
    `contrasena` VARCHAR(255) NOT NULL,
    `estado` VARCHAR(30) NOT NULL,

    UNIQUE INDEX `usuario_correo_electronico_key`(`correo_electronico`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario_rol` (
    `id_usuario` INTEGER NOT NULL,
    `id_rol` INTEGER NOT NULL,

    PRIMARY KEY (`id_usuario`, `id_rol`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `domicilio` (
    `id_domicilio` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `provincia` VARCHAR(100) NULL,
    `localidad` VARCHAR(100) NULL,
    `calle` VARCHAR(100) NULL,
    `numero` VARCHAR(20) NULL,
    `piso` VARCHAR(20) NULL,
    `barrio` VARCHAR(100) NULL,
    `codigo_postal` VARCHAR(15) NULL,

    UNIQUE INDEX `domicilio_id_usuario_key`(`id_usuario`),
    PRIMARY KEY (`id_domicilio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `administrador` (
    `id_administrador` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `cargo` VARCHAR(100) NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `apellido` VARCHAR(100) NOT NULL,
    `dni` VARCHAR(20) NOT NULL,
    `telefono` VARCHAR(30) NULL,

    UNIQUE INDEX `administrador_id_usuario_key`(`id_usuario`),
    UNIQUE INDEX `administrador_dni_key`(`dni`),
    PRIMARY KEY (`id_administrador`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `guia` (
    `id_guia` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `apellido` VARCHAR(100) NOT NULL,
    `dni` VARCHAR(20) NOT NULL,
    `telefono` VARCHAR(30) NULL,
    `experiencia` INTEGER NULL,
    `especialidad` VARCHAR(100) NULL,
    `matricula` VARCHAR(50) NULL,
    `tarifa_base` DECIMAL(12, 2) NULL,
    `descripcion` TEXT NULL,
    `estado` VARCHAR(30) NOT NULL,

    UNIQUE INDEX `guia_id_usuario_key`(`id_usuario`),
    UNIQUE INDEX `guia_dni_key`(`dni`),
    PRIMARY KEY (`id_guia`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cliente` (
    `id_cliente` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario` INTEGER NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `apellido` VARCHAR(100) NOT NULL,
    `fecha_nacimiento` DATE NULL,
    `dni` VARCHAR(20) NOT NULL,
    `telefono` VARCHAR(30) NULL,

    UNIQUE INDEX `cliente_id_usuario_key`(`id_usuario`),
    UNIQUE INDEX `cliente_dni_key`(`dni`),
    PRIMARY KEY (`id_cliente`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `disponibilidad` (
    `id_disponibilidad` INTEGER NOT NULL AUTO_INCREMENT,
    `id_guia` INTEGER NOT NULL,
    `dia_semana` VARCHAR(20) NOT NULL,
    `hora_inicio` TIME(0) NOT NULL,
    `hora_fin` TIME(0) NOT NULL,
    `estado` VARCHAR(30) NOT NULL,

    PRIMARY KEY (`id_disponibilidad`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `excursion_programada` (
    `id_excursion_programada` INTEGER NOT NULL AUTO_INCREMENT,
    `id_servicio` INTEGER NOT NULL,
    `id_disponibilidad` INTEGER NOT NULL,
    `fecha` DATE NOT NULL,
    `hora_inicio` TIME(0) NOT NULL,
    `hora_fin` TIME(0) NOT NULL,
    `estado` VARCHAR(30) NOT NULL,

    PRIMARY KEY (`id_excursion_programada`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `servicios` (
    `id_servicio` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_servicio` VARCHAR(100) NOT NULL,
    `descripcion` TEXT NULL,
    `duracion` INTEGER NULL,
    `precio` DECIMAL(12, 2) NOT NULL,
    `estado` VARCHAR(30) NOT NULL,

    PRIMARY KEY (`id_servicio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reservas` (
    `id_reserva` INTEGER NOT NULL AUTO_INCREMENT,
    `id_cliente` INTEGER NOT NULL,
    `id_usuario` INTEGER NOT NULL,
    `id_excursion_programada` INTEGER NOT NULL,
    `cantidad_personas` INTEGER NOT NULL,

    PRIMARY KEY (`id_reserva`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `historial_reservas` (
    `id_historial` INTEGER NOT NULL AUTO_INCREMENT,
    `id_reserva` INTEGER NOT NULL,
    `fecha_modificacion` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `estado_anterior` VARCHAR(30) NULL,
    `estado_nuevo` VARCHAR(30) NULL,
    `observaciones` TEXT NULL,

    PRIMARY KEY (`id_historial`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `medio_pago` (
    `id_medio_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_medio` VARCHAR(100) NOT NULL,
    `descripcion` VARCHAR(255) NULL,
    `estado` VARCHAR(30) NOT NULL,

    PRIMARY KEY (`id_medio_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pago` (
    `id_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `id_reserva` INTEGER NOT NULL,
    `fecha_pago` DATETIME(0) NOT NULL,
    `monto` DECIMAL(12, 2) NOT NULL,
    `estado_pago` VARCHAR(30) NOT NULL,
    `metodo_pago` VARCHAR(100) NULL,

    PRIMARY KEY (`id_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `detalle_pago` (
    `id_detalle_pago` INTEGER NOT NULL AUTO_INCREMENT,
    `id_pago` INTEGER NOT NULL,
    `id_medio_pago` INTEGER NOT NULL,
    `numero_transaccion` VARCHAR(100) NULL,
    `fecha_operacion` DATETIME(0) NOT NULL,
    `monto_pagado` DECIMAL(12, 2) NOT NULL,
    `comprobante` VARCHAR(255) NULL,

    PRIMARY KEY (`id_detalle_pago`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `guia_servicio` (
    `id_guia` INTEGER NOT NULL,
    `id_servicio` INTEGER NOT NULL,

    PRIMARY KEY (`id_guia`, `id_servicio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `rol_permiso` ADD CONSTRAINT `rol_permiso_id_rol_fkey` FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id_rol`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rol_permiso` ADD CONSTRAINT `rol_permiso_id_permiso_fkey` FOREIGN KEY (`id_permiso`) REFERENCES `permiso`(`id_permiso`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario_rol` ADD CONSTRAINT `usuario_rol_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario_rol` ADD CONSTRAINT `usuario_rol_id_rol_fkey` FOREIGN KEY (`id_rol`) REFERENCES `rol`(`id_rol`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `domicilio` ADD CONSTRAINT `domicilio_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `administrador` ADD CONSTRAINT `administrador_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `guia` ADD CONSTRAINT `guia_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `cliente` ADD CONSTRAINT `cliente_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `disponibilidad` ADD CONSTRAINT `disponibilidad_id_guia_fkey` FOREIGN KEY (`id_guia`) REFERENCES `guia`(`id_guia`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `excursion_programada` ADD CONSTRAINT `excursion_programada_id_servicio_fkey` FOREIGN KEY (`id_servicio`) REFERENCES `servicios`(`id_servicio`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `excursion_programada` ADD CONSTRAINT `excursion_programada_id_disponibilidad_fkey` FOREIGN KEY (`id_disponibilidad`) REFERENCES `disponibilidad`(`id_disponibilidad`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_id_cliente_fkey` FOREIGN KEY (`id_cliente`) REFERENCES `cliente`(`id_cliente`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuario`(`id_usuario`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_id_excursion_programada_fkey` FOREIGN KEY (`id_excursion_programada`) REFERENCES `excursion_programada`(`id_excursion_programada`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `historial_reservas` ADD CONSTRAINT `historial_reservas_id_reserva_fkey` FOREIGN KEY (`id_reserva`) REFERENCES `reservas`(`id_reserva`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pago` ADD CONSTRAINT `pago_id_reserva_fkey` FOREIGN KEY (`id_reserva`) REFERENCES `reservas`(`id_reserva`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detalle_pago` ADD CONSTRAINT `detalle_pago_id_pago_fkey` FOREIGN KEY (`id_pago`) REFERENCES `pago`(`id_pago`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `detalle_pago` ADD CONSTRAINT `detalle_pago_id_medio_pago_fkey` FOREIGN KEY (`id_medio_pago`) REFERENCES `medio_pago`(`id_medio_pago`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `guia_servicio` ADD CONSTRAINT `guia_servicio_id_guia_fkey` FOREIGN KEY (`id_guia`) REFERENCES `guia`(`id_guia`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `guia_servicio` ADD CONSTRAINT `guia_servicio_id_servicio_fkey` FOREIGN KEY (`id_servicio`) REFERENCES `servicios`(`id_servicio`) ON DELETE CASCADE ON UPDATE CASCADE;
