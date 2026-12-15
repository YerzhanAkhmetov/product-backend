const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors')
const multer = require('multer');
const app = express();
require('dotenv').config();
const port = process.env.PORT || 5000
const user = process.env.DB_USER
const passwors = process.env.DB_PASSWORD
const dbName = process.env.DB_NAME

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }))
//file
app.use("/static", express.static(__dirname + "/assets"))

//routes
app.use('/api/products', require('./routes/products'))
app.use('/api/telegram', require('./routes/telegram'))

// Общий обработчик ошибок: отвечаем JSON без внутренностей (стек — только в лог)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        const message = err.code === 'LIMIT_FILE_SIZE'
            ? 'Картинка слишком большая (максимум 5 МБ)!'
            : 'Можно загрузить только одну картинку jpg, png, webp или gif!';
        return res.status(400).json({ productImage: { message } });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ message: 'Слишком большой запрос' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Некорректный JSON' });
    }
    console.error(err);
    res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});
// app.use('/form', (req, res) => {
//     // Получаем доступ к полю name из формы данных
//     const name = req.body.this;

//     // Возвращаем ответ с полученными данными
//     res.json({ name });
// });
// app.get('/', (req, res) => {
//     res.send('Helo world!');
// })


// mongoose.connect(`mongodb+srv://${user}:${passwors}@cluster0.38wsx0v.mongodb.net/${dbName}?retryWrites=true&w=majority`)
//     .then(() => {
//         app.listen(port, () => {
//             console.log('app listener on port ' + port);
//         });
//     })


const dbUser = process.env.DB_USER;
const dbPass = process.env.DB_PASSWORD;


// Use 'mongo' as the hostname when running in Docker, or 'localhost' for local development
const mongoHost = process.env.MONGO_HOST || 'localhost';
mongoose.connect(`mongodb://${dbUser}:${dbPass}@${mongoHost}:27017/${dbName}?authSource=admin`)
    .then(() => {
        app.listen(port, () => {
            console.log('✅ App listening on port ' + port);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err);
    });