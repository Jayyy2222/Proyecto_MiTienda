const pool = require('../config/db');

// GET todos los productos con info del vendedor
const obtenerTodos = async (req, res) => {
  try {
    const [productos] = await pool.query(
      `SELECT p.*,
              u.nombre AS vendedor_nombre, u.nombre_tienda AS vendedor_tienda,
              u.ciudad AS vendedor_ciudad, u.foto_perfil AS vendedor_foto
       FROM productos p
       LEFT JOIN usuarios u ON p.usuario_id = u.id
       ORDER BY p.creado_at DESC`
    );
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener productos', detalle: error.message });
  }
};

// GET producto por ID con info del vendedor
const obtenerPorId = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      `SELECT p.*,
              u.id AS vendedor_id, u.nombre AS vendedor_nombre,
              u.nombre_tienda AS vendedor_tienda, u.ciudad AS vendedor_ciudad,
              u.foto_perfil AS vendedor_foto
       FROM productos p
       LEFT JOIN usuarios u ON p.usuario_id = u.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (resultado.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(resultado[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener producto', detalle: error.message });
  }
};

// POST crear producto
const crear = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria } = req.body;
    const imagen = req.file ? req.file.filename : null;
    const usuario_id = req.usuario?.id || null;

    if (!nombre || !precio) {
      return res.status(400).json({ error: 'Nombre y precio son obligatorios' });
    }

    const [resultado] = await pool.query(
      'INSERT INTO productos (nombre, descripcion, precio, stock, categoria, imagen, usuario_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nombre, descripcion, precio, stock || 0, categoria, imagen, usuario_id]
    );

    res.status(201).json({ mensaje: 'Producto creado exitosamente', id: resultado.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear producto', detalle: error.message });
  }
};

// PUT actualizar producto (admin)
const actualizar = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria } = req.body;
    const imagen = req.file ? req.file.filename : undefined;

    const campos = [];
    const valores = [];

    if (nombre)                    { campos.push('nombre = ?');      valores.push(nombre); }
    if (descripcion !== undefined) { campos.push('descripcion = ?'); valores.push(descripcion); }
    if (precio)                    { campos.push('precio = ?');      valores.push(precio); }
    if (stock !== undefined)       { campos.push('stock = ?');       valores.push(stock); }
    if (categoria !== undefined)   { campos.push('categoria = ?');   valores.push(categoria); }
    if (imagen)                    { campos.push('imagen = ?');      valores.push(imagen); }

    if (campos.length === 0) return res.status(400).json({ error: 'No hay campos para actualizar' });

    valores.push(req.params.id);
    const [resultado] = await pool.query(`UPDATE productos SET ${campos.join(', ')} WHERE id = ?`, valores);

    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Producto no encontrado' });

    res.json({ mensaje: 'Producto actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar producto', detalle: error.message });
  }
};

// DELETE eliminar producto
const eliminar = async (req, res) => {
  try {
    const [resultado] = await pool.query('DELETE FROM productos WHERE id = ?', [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar producto', detalle: error.message });
  }
};

// GET comentarios de un producto
const obtenerComentarios = async (req, res) => {
  try {
    const [comentarios] = await pool.query(
      'SELECT * FROM comentarios WHERE producto_id = ? ORDER BY creado_at DESC',
      [req.params.id]
    );
    res.json(comentarios);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener comentarios', detalle: error.message });
  }
};

// POST agregar comentario a un producto
const agregarComentario = async (req, res) => {
  try {
    const { usuario, calificacion, comentario } = req.body;

    if (!usuario || !calificacion) {
      return res.status(400).json({ error: 'Usuario y calificación son obligatorios' });
    }
    if (calificacion < 1 || calificacion > 5) {
      return res.status(400).json({ error: 'La calificación debe ser entre 1 y 5' });
    }

    const [resultado] = await pool.query(
      'INSERT INTO comentarios (producto_id, usuario, calificacion, comentario) VALUES (?, ?, ?, ?)',
      [req.params.id, usuario, Number(calificacion), comentario || '']
    );

    const [nuevo] = await pool.query('SELECT * FROM comentarios WHERE id = ?', [resultado.insertId]);
    res.status(201).json(nuevo[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al agregar comentario', detalle: error.message });
  }
};

module.exports = { obtenerTodos, obtenerPorId, crear, actualizar, eliminar, obtenerComentarios, agregarComentario };   