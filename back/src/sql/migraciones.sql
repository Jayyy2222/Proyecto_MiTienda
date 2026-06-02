-- Ejecutar este script en MySQL para agregar soporte de perfiles y vincular productos a vendedores

-- 1. Campos de perfil extendido para usuarios
ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS foto_perfil VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS telefono VARCHAR(20) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS nombre_tienda VARCHAR(150) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS descripcion_tienda TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS direccion VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS ciudad VARCHAR(100) DEFAULT NULL;

-- 2. Relacionar cada producto con el usuario que lo publicó
ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS usuario_id INT DEFAULT NULL,
  ADD CONSTRAINT fk_producto_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL;
