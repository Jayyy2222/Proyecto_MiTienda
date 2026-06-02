const db = require('../config/db');

// GET perfil público de un vendedor (sin auth)
const getPerfilPublico = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nombre, u.nombre_tienda, u.descripcion_tienda, u.ciudad, u.foto_perfil, u.creado_at,
              COUNT(p.id) AS total_productos
       FROM usuarios u
       LEFT JOIN productos p ON p.usuario_id = u.id
       WHERE u.id = ?
       GROUP BY u.id`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });

    const [productos] = await db.query(
      'SELECT id, nombre, precio, stock, categoria, imagen FROM productos WHERE usuario_id = ? ORDER BY creado_at DESC',
      [req.params.id]
    );

    res.json({ ...rows[0], productos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET mi propio perfil completo (requiere auth)
const getMiPerfil = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, nombre, email, rol, foto_perfil, telefono, nombre_tienda,
              descripcion_tienda, direccion, ciudad, creado_at
       FROM usuarios WHERE id = ?`,
      [req.usuario.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });

    const [productos] = await db.query(
      'SELECT id, nombre, precio, stock, categoria, imagen, creado_at FROM productos WHERE usuario_id = ? ORDER BY creado_at DESC',
      [req.usuario.id]
    );

    res.json({ ...rows[0], productos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT actualizar mi perfil (requiere auth)
const updateMiPerfil = async (req, res) => {
  const { nombre, telefono, nombre_tienda, descripcion_tienda, direccion, ciudad } = req.body;
  const foto_perfil = req.file ? req.file.filename : undefined;

  try {
    const campos = [];
    const valores = [];

    if (nombre)                   { campos.push('nombre = ?');             valores.push(nombre); }
    if (telefono !== undefined)   { campos.push('telefono = ?');           valores.push(telefono); }
    if (nombre_tienda !== undefined)      { campos.push('nombre_tienda = ?');      valores.push(nombre_tienda); }
    if (descripcion_tienda !== undefined) { campos.push('descripcion_tienda = ?'); valores.push(descripcion_tienda); }
    if (direccion !== undefined)  { campos.push('direccion = ?');          valores.push(direccion); }
    if (ciudad !== undefined)     { campos.push('ciudad = ?');             valores.push(ciudad); }
    if (foto_perfil)              { campos.push('foto_perfil = ?');        valores.push(foto_perfil); }

    if (campos.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar' });

    valores.push(req.usuario.id);
    await db.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);

    const [actualizado] = await db.query(
      `SELECT id, nombre, email, rol, foto_perfil, telefono, nombre_tienda,
              descripcion_tienda, direccion, ciudad FROM usuarios WHERE id = ?`,
      [req.usuario.id]
    );
    res.json(actualizado[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET todos los usuarios (admin)
const getAllUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nombre, u.email, u.rol, u.ciudad, u.creado_at,
              COUNT(p.id) AS total_productos
       FROM usuarios u
       LEFT JOIN productos p ON p.usuario_id = u.id
       GROUP BY u.id
       ORDER BY u.creado_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE eliminar usuario (admin)
const deleteUsuario = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.usuario.id)) {
      return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta' });
    }
    const [resultado] = await db.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getPerfilPublico, getMiPerfil, updateMiPerfil, getAllUsuarios, deleteUsuario };
