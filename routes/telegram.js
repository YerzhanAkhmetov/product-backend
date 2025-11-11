const express = require('express');
const router = express.Router();
const { sendMessage } = require('../controllers/telegram')
const path = require('path');
const multer = require('multer');

router.post('/', sendMessage)


module.exports = router;