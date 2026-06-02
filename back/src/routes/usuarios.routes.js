const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');
const controller = require('../controllers/usuarios.controller');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, 'perfil-' + Date.now() + '-' + file.originalname)
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ok = /jpeg|jpg|png|webp/.test(file.mimetype);
    cb(ok ? null : new Error('Solo imágenes JPG, PNG o WEBP'), ok);
  }
});

// Rutas propias (autenticado) — deben ir ANTES de /:id para no ser capturadas
router.get('/yo', verifyToken, controller.getMiPerfil);
router.put('/yo', verifyToken, upload.single('foto_perfil'), controller.updateMiPerfil);

// Rutas admin
router.get('/', verifyToken, verifyAdmin, controller.getAllUsuarios);
router.delete('/:id', verifyToken, verifyAdmin, controller.deleteUsuario);

// Perfil público (sin auth)
router.get('/:id', controller.getPerfilPublico);

module.exports = router;
