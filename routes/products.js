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
const upload = multer({ storage })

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