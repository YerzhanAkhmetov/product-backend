const sendMessage = async (req, res) => {

    let body = req.body
    const errors = {};
    if (body.name == "") {
        errors.name = { message: "Укажите поле name" }
    }
    if (body.email == "") {
        errors.price = { message: "Укажите поле email" }
    }
    if (body.text == "") {
        errors.text = { message: "Укажите поле описание!" }
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json(errors)
    }

    try {
        let sendMessageTxtx = `{name: "${body.name}", email: "${body.email}", message: "${body.text}"}`;
        const TOKEN = process.env.TOKEN;
        const CHAT_ID = process.env.CHAT_ID;
        const url = "https://api.telegram.org/bot" + TOKEN + "/sendMessage?chat_id=" + CHAT_ID;
        const data = "parse_mode=HTML&text=" + encodeURIComponent(sendMessageTxtx);

        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: data,
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Успех");
                }
                return response.json();
            })
            .then((data) => {
                console.log(data);
            })
            .catch((error) => {
                console.error("Ошибка", error);
            });
        res.status(200).json({ message: "Сообщение успешно отправлено" });
    } catch (error) {
        console.error(error); // Выведите ошибку в консоль
        res.status(500).json({ message: "Не удалось отправить сообщение" });
    }

}

module.exports = {
    sendMessage
}