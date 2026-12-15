const express = require('express');
const router = express.Router();
const { getProducts, createProduct, getProduct, removeProduct, updateProduct } = require('../controllers/products')
const path = require('path');
const multer = require('multer');


//Показываем где картинки загружаем
const storage = multer.diskStorage({
    destination: './assets/',
    filename: (req, file, cb) => {
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname))
    }
});
// Принимаем только картинки и не больше 5 МБ
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const okExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext);
        if (ALLOWED_IMAGE_TYPES.includes(file.mimetype) && okExt) {
            return cb(null, true);
        }
        cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'productImage'));
    },
})

//routes
router.get('/', getProducts)
router.get('/:id', getProduct)
router.post('/', upload.single('productImage'), createProduct)

// // Update Post
// http://localhost:5555/api/products/:id
router.put('/:id', upload.single('productImage'), updateProduct)

// Remove Post
// http://localhost:3002/api/products/:id
router.delete('/:id', removeProduct)



module.exports = router;