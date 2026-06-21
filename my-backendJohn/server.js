// === ОТЛАДКА СТАРТА ===
console.log("🚀 Скрипт server.js начал выполнение...");
process.on("uncaughtException", (err) => {
  console.error("❌ КРИТИЧЕСКАЯ НЕОБРАБОТАННАЯ ОШИБКА:", err);
});
process.on("exit", (code) => {
  console.log(`⏹ Процесс завершился с кодом: ${code}`);
});
// =======================

require("dotenv").config();
const https = require("https");
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Строго заглавными буквами для синхронизации во всех роутах
const DATA_PATH = path.join(__dirname, "../blogJohn/data.json");

// Единый почтовый транспорт Яндекс для всех задач (Объявлен строго вверху)
const yandexTransporter = nodemailer.createTransport({
  host: "smtp.yandex.ru",
  port: 465,
  secure: true,
  auth: {
    user: process.env.YANDEX_USER,
    pass: process.env.YANDEX_PASS,
  },
});

// Мидлвар для защиты админских роутов
const authenticatetoken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ error: "Доступ запрещен" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Невалидный токен" });
    req.user = user;
    next();
  });
};

// Функция отправки красивых постов в Telegram через Email-шлюз
async function sendToTelegram(message) {
  if (!process.env.TELEGRAM_EMAIL) {
    console.log("⚠️ Переменная TELEGRAM_EMAIL не настроена в .env");
    return;
  }

  try {
    const htmlBody = `
      ${message}
      ━━━━━━━━━━━━━━━━━━━━━━━━━━
      Понравился материал? Подпишитесь, чтобы не пропустить новые статьи! НАЖМИТЕ КНОПКУ «ПОДПИСАТЬСЯ» ВНИЗУ ЭКРАНА
    `;

    const mailOptions = {
      from: process.env.YANDEX_USER,
      to: process.env.TELEGRAM_EMAIL.trim(),
      subject: "New publication on the blog",
      html: htmlBody,
    };

    const info = await yandexTransporter.sendMail(mailOptions);
    console.log("📧 Яндекс успешно передал письмо для Telegram!");
    console.log("Успешно отправлено на адреса:", info.accepted);

    if (info.rejected.length > 0) {
      console.log("❌ Сервер отклонил эти адреса:", info.rejected);
    }
  } catch (err) {
    console.error(
      "❌ Ошибка на этапе отправки Яндексом в Telegram:",
      err.message,
    );
  }
}

// =========================================================
// 1. РОУТ ДЛЯ ОБРАБОТКИ ПОДПИСКИ С ФРОНТЕНДА
// =========================================================
app.post("/api/subscribe", async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: "Пожалуйста, заполните все поля" });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    console.log(`✉️ Получена заявка на подписку: ${cleanName} (${cleanEmail})`);

    if (!fs.existsSync(DATA_PATH)) {
      fs.writeFileSync(
        DATA_PATH,
        JSON.stringify({ posts: [], works: [], subscribers: [] }, null, 2),
      );
    }

    const fileData = fs.readFileSync(DATA_PATH, "utf8");
    const db = JSON.parse(fileData);

    if (!db.subscribers) db.subscribers = [];

    // 1. Проверяем на дубликаты
    const isAlreadySubscribed = db.subscribers.some((sub) => {
      if (!sub || !sub.email) return false;
      return sub.email.trim().toLowerCase() === cleanEmail;
    });

    // 2. ЕСЛИ ПОЛЬЗОВАТЕЛЬ УЖЕ ПОДПИСАН — СТРОГИЙ СТОП 🛑
    if (isAlreadySubscribed) {
      console.log(
        `ℹ️ Подписчик ${cleanEmail} уже есть в базе данных. Запрос отклонён.`,
      );
      // return мгновенно прерывает выполнение всей функции, код ниже НЕ выполнится!
      return res.status(200).json({
        success: true,
        message: "Вы уже подписаны на наши обновления! ✨",
      });
    }

    // 3. ЕСЛИ ПОЛЬЗОВАТЕЛЯ НЕТ — ЗАПИСЫВАЕМ ЕГО В БАЗУ ДАННЫХ
    const newSubId =
      db.subscribers.length > 0
        ? Math.max(...db.subscribers.map((s) => Number(s.id) || 0)) + 1
        : 1;

    db.subscribers.push({
      id: String(newSubId),
      name: cleanName,
      email: cleanEmail,
      subscribedAt: new Date().toISOString(),
    });

    fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2));
    console.log(
      `💾 Подписчик ${cleanEmail} успешно сохранен в файл data.json!`,
    );

    // =========================================================
    // 📧 ОТПРАВКА ПИСЕМ (Выполняется ТОЛЬКО для новых подписчиков!)
    // =========================================================

    // Письмо клиенту
    const clientMailOptions = {
      from: process.env.YANDEX_USER || process.env.yandex_user,
      to: cleanEmail,
      subject: "🎉 Успешная подписка на обновления блога!",
      html: `
        <div style="font-family: sans-serif; color: #333; line-height: 1.6; max-width: 500px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 8px;">
          <h2 style="color: #00A8CC;">Здравствуйте, ${cleanName}!</h2>
          <p>Вы успешно подписались на рассылку новых публикаций нашего блога.</p>
          <p>Как только выйдет новая статья, вы первыми получите уведомление! 🚀</p>
        </div>
      `,
    };
    await yandexTransporter.sendMail(clientMailOptions);
    console.log(`📧 Приветственное письмо успешно отправлено на ${cleanEmail}`);

    // Уведомление вам (администратору)
    const adminMailOptions = {
      from: process.env.YANDEX_USER || process.env.yandex_user,
      to: process.env.YANDEX_USER || process.env.yandex_user,
      subject: "🔔 Новый подписчик на блоге John!",
      html: `
        <h3>Ура! На вашем сайте новый подписчик!</h3>
        <p><b>Имя:</b> ${cleanName}</p>
        <p><b>Email:</b> ${cleanEmail}</p>
        <p><i>Дата подписки:</i> ${new Date().toLocaleString("ru-RU")}</p>
      `,
    };
    await yandexTransporter.sendMail(adminMailOptions);
    console.log(
      `🔔 Уведомление о новом подписчике успешно отправлено вам на почту!`,
    );

    return res
      .status(200)
      .json({ success: true, message: "Подписка успешно оформлена" });
  } catch (err) {
    console.error("❌ Ошибка в роуте подписки:", err.message);
    return res
      .status(500)
      .json({ error: "Не удалось оформить подписку. Попробуйте позже." });
  }
});

// =========================================================
// 2. РОУТ ДЛЯ ОТПРАВКИ ПИСЕМ ЧЕРЕЗ ФОРМУ КОНТАКТОВ
// =========================================================
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body;

  const mailOptions = {
    from: process.env.YANDEX_USER || process.env.yandex_user,
    to: process.env.YANDEX_USER || process.env.yandex_user, // отправляем письмо самому себе
    subject: `Новое сообщение от ${name}`,
    text: `Имя: ${name}\nEmail отправителя: ${email}\n\nСообщение:\n${message}`,
  };

  yandexTransporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("❌ Ошибка при отправке сообщения через контакты:", error);
      return res.status(500).json({ success: false, error: error.message });
    }
    res.status(200).json({ success: true });
  });
});

// =========================================================
// 3. АВТОРИЗАЦИЯ В АДМИНКУ
// =========================================================
app.post("/api/admin/login", async (req, res) => {
  try {
    const { password } = req.body;
    const isMatch = await bcrypt.compare(
      password,
      process.env.ADMIN_PASSWORD_HASH,
    );

    if (isMatch) {
      const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
        expiresIn: "2h",
      });
      return res.json({ success: true, token });
    } else {
      return res.status(401).json({ success: false, error: "Неверный пароль" });
    }
  } catch (error) {
    res
      .status(500)
      .json({ success: false, error: "Ошибка сервера при авторизации" });
  }
});

// =========================================================
// 4. СОЗДАНИЕ ПОСТОВ, ОТПРАВКА В TELEGRAM И ЯНДЕКС-РАССЫЛКА
// =========================================================
app.post("/api/posts", authenticatetoken, async (req, res) => {
  try {
    const newPostData = req.body;

    if (!fs.existsSync(DATA_PATH)) {
      fs.writeFileSync(
        DATA_PATH,
        JSON.stringify({ posts: [], works: [], subscribers: [] }, null, 2),
      );
    }

    const fileData = fs.readFileSync(DATA_PATH, "utf8");
    const db = JSON.parse(fileData);

    const newPost = {
      id:
        db.posts && db.posts.length > 0
          ? String(Math.max(...db.posts.map((p) => Number(p.id) || 0)) + 1)
          : "1",
      ...newPostData,
      createdAt: new Date().toISOString(),
    };

    if (!db.posts) db.posts = [];
    db.posts.push(newPost);
    fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2));
    console.log(`💾 Пост успешно сохранен в базу под ID: ${newPost.id}`);

    // Форматирование для Telegram ленты
    const formattedTags = newPost.tags ? newPost.tags.join(" ") : "";
    const messageText = `
<b> ВНИМАНИЕ! 🔥 НОВАЯ ПУБЛИКАЦИЯ В БЛОГЕ 🔥</b>
<br>
━━━━━━━━━━━━━━━━━━━━━━━━━━
<br><br>
<b>${newPost.title.toUpperCase()}</b>
<br><br>
${newPost.description || ""}
<br><br>
━━━━━━━━━━━━━━━━━━━━━━━━━━
<br>
📌 ${formattedTags}
<br><br>
✍️ <i>Автор: Елена</i>
<br><br>
👇 👇 👇
    `.trim();

    // Отправляем красивый пост в шлюз Telegram
    if (typeof sendToTelegram === "function") {
      await sendToTelegram(messageText);
    }

    // Персональная рассылка по людям (Gmail, iCloud)
    if (db.subscribers && db.subscribers.length > 0) {
      console.log(
        `📬 Запуск персональной рассылки для ${db.subscribers.length} подписчиков...`,
      );

      const chatId =
        process.env.TELEGRAM_CHAT_ID ||
        process.env.telegram_chat_id ||
        "blogjohn";
      const cleanChannelName = chatId.replace("@", "").trim();

      // Шаблон письма (С косыми кавычками и правильным /$ для Gmail)
      const emailTemplate = {
        from: process.env.YANDEX_USER || process.env.yandex_user,
        subject: `Новая статья: ${newPost.title}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 8px;">
            <h2 style="color: #333;">${newPost.title}</h2>
            <p style="color: #666; line-height: 1.6;">${newPost.description ? newPost.description.substring(0, 250) : ""}...</p>
            <br />
            <a href="https://t.me/${cleanChannelName}" target="_blank" style="display: inline-block; background-color: #0088cc; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Читать в Telegram-канале</a>
          </div>
        `,
      };

      // Поочередная личная отправка в поле "to" (Обходим блок спам-фильтра iCloud)
      db.subscribers.forEach((subscriber) => {
        if (!subscriber.email) return;
        const cleanEmail = subscriber.email.trim().toLowerCase();

        yandexTransporter.sendMail(
          {
            ...emailTemplate,
            to: cleanEmail,
          },
          (err) => {
            if (err) {
              console.error(
                `❌ Ошибка рассылки на адрес ${cleanEmail}:`,
                err.message,
              );
            } else {
              console.log(
                `✅ Письмо успешно доставлено подписчику: ${cleanEmail}`,
              );
            }
          },
        );
      });

      console.log(
        "📧 Все запросы на рассылку успешно переданы почтовому серверу Яндекс!",
      );
    }

    res.status(201).json({ success: true, post: newPost });
  } catch (error) {
    console.error("❌ Ошибка сервера при создании поста:", error);
    res.status(500).json({ error: "Ошибка сервера при сохранении поста" });
  }
});

// === КОНЕЦ РОУТОВ ===

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Сервер успешно запущен на порту ${PORT}`);
});
