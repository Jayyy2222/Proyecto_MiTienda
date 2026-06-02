const express = require('express');
const router = express.Router();
const { login, registro, logout } = require('../controllers/auth.controller');
const verifyToken = require('../middleware/verifyToken');

router.post('/login', login);
router.post('/registro', registro);
router.post('/logout', verifyToken, logout);

module.exports = router;
