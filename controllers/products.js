const Product = require('../models/product');
const fs = require('fs'); // Подключаем модуль File System


const getProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Не удалось получить список товаров' })
    }
}

const getProduct = async (req, res) => {
    try {
        const product = await Product.find({ _id: req.params.id });
        res.status(200).json(product);
    } catch (error) {
        res.status(400).json({ message: 'Не удалось получить товар' })
    }
}

const createProduct = async (req, res) => {
    const errors = {};
    if (!req.body.name) {
        errors.name = { message: "Укажите название товара!" }
    }
    if (!req.body.price) {
        errors.price = { message: "Укажите цену!" }
    }
    if (!req.body.description) {
        errors.description = { message: "Укажите описание!" }
    }

    if (req.body.description && req.body.description.length > 700) {
        errors.description = { message: "Слишком длинное описание!" }
    }

    if (!req.body.category) {
        errors.category = { message: "Укажите category!" }
    }
    if (!req.file) {
        errors.productImage = { message: "Добавь картинку!" }
    }
    if (Object.keys(errors).length > 0) {
        return res.status(400).json(errors)
    }

    try {
        const { name, price, description, category } = req.body;
        
        // Ensure price is a number
        const numericPrice = Number(price);
        if (isNaN(numericPrice)) {
            return res.status(400).json({ price: { message: "Цена должна быть числом!" } });
        }
        
        // Log the data being sent to the database
        console.log('Creating product with data:', {
            name,
            price: numericPrice,
            description,
            category,
            productImage: `http://localhost:${process.env.PORT}/static/${req.file.filename}`
        });
        
        const product = await Product.create({
            name,
            price: numericPrice,
            description,
            category,
            productImage: `http://localhost:${process.env.PORT}/static/${req.file.filename}`,
        })
        res.status(200).json(product);
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({ 
            message: 'Не удалось создать товар',
            error: error.message 
        });
    }
}

// Remove 
const removeProduct = async (req, res) => {

    const productId = req.params.id;
    try {
        // Найти товар по его ID
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Товар не найден!" });
        }

        // Удалить связанный с товаром файл картинки (если он есть)
        if (product.productImage) {
            const imagePath = product.productImage.split('/').pop(); // Извлекаем имя файла из URL картинки
            fs.unlinkSync(`./assets/${imagePath}`); // Удаление файла синхронно (для простоты)
        }

        // Удалить товар из базы данных
        await Product.findByIdAndRemove(productId);

        res.status(200).json({ message: "Товар успешно удален!" });
    } catch (error) {
        res.status(500).json({ message: "Не удалось удалить товар" });
    }

}


const updateProduct = async (req, res) => {
    const productId = req.params.id;
    // const { name, price, description, category, file } = req.body;
    try {
        // Найти товар по его ID
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Товар не найден!" });
        }

        // Проверить и обновить поля товара, если они есть в запросе
        if (req.body.name) {
            product.name = req.body.name;
        }
        if (req.body.price) {
            product.price = req.body.price;
        }
        if (req.body.description) {
            product.description = req.body.description;
        }
        if (req.body.category) {
            product.category = req.body.category;
        }

        // Если есть новое изображение, удалить старое и сохранить новое изображение
        if (req.file) {
            // Удалить старое изображение (если оно было)
            if (product.productImage) {
                const imagePath = product.productImage.split('/').pop();
                await fs.unlinkSync(`./assets/${imagePath}`);
            }

            // Сохранить новое изображение
            product.productImage = `http://localhost:${process.env.PORT}/static/${req.file.filename}`;
        }

        // Сохранить обновленный товар в базу данных
        const updatedProduct = await product.save();

        res.status(200).json({ message: "Товар успешно обновлен!", product: updatedProduct });
    } catch (error) {
        console.error(error); // Выведите ошибку в консоль
        res.status(500).json({ message: "Не удалось обновить товар" });
    }
}

module.exports = {
    getProducts,
    createProduct,
    getProduct,
    removeProduct,
    updateProduct
}