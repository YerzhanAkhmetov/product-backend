// Отправка сообщения из формы «Связаться с нами» в Telegram-чат
const MAX_FIELD_LENGTH = 1000; // ограничиваем длину полей, чтобы не слать в Telegram мусор

const sendMessage = async (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const text = typeof body.text === 'string' ? body.text.trim() : '';

    const errors = {};
    if (!name) {
        errors.name = { message: "Укажите поле name" }
    }
    if (!email) {
        errors.email = { message: "Укажите поле email" }
    }
    if (!text) {
        errors.text = { message: "Укажите поле описание!" }
    }
    if (name.length > MAX_FIELD_LENGTH || email.length > MAX_FIELD_LENGTH || text.length > MAX_FIELD_LENGTH) {
        errors.text = { message: "Слишком длинное сообщение!" }
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json(errors)
    }

    const TOKEN = process.env.TOKEN;
    const CHAT_ID = process.env.CHAT_ID;
    if (!TOKEN || !CHAT_ID) {
        console.error('Telegram: не заданы TOKEN или CHAT_ID в .env');
        return res.status(500).json({ message: "Не удалось отправить сообщение" });
    }

    try {
        // Без parse_mode: текст пользователя уходит как обычный текст, без HTML-разметки
        const messageText = `Имя: ${name}\nEmail: ${email}\nСообщение: ${text}`;
        const url = `https://api.telegram.org/bot${TOKEN}/sendMessage`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: CHAT_ID, text: messageText }),
            signal: AbortSignal.timeout(10000), // не ждём Telegram дольше 10 секунд
        });

        if (!response.ok) {
            // В лог — только статус, без URL (в нём токен)
            console.error('Telegram ответил ошибкой, статус:', response.status);
            return res.status(502).json({ message: "Не удалось отправить сообщение" });
        }

        res.status(200).json({ message: "Сообщение успешно отправлено" });
    } catch (error) {
        console.error('Telegram: ошибка запроса:', error.name);
        res.status(500).json({ message: "Не удалось отправить сообщение" });
    }
}

module.exports = {
    sendMessage
}
