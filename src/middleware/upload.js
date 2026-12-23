const multer = require('multer');

module.exports = multer({ limits: { fileSize: 5 * 1024 * 1024 } }).single('foto');