// 1. Импортируем установленный фреймворк Express
const express = require('express');
const sqlite3 = require('sqlite3').verbose(); //Подключаем драйвер SQLite
// 2. Создаем экземпляр серверного приложения
const app = express();
// 3. Определяем сетевой порт (3000 – стандарт для локальной разработки)
const PORT = 3000;
// 4. Подключаем встроенный механизм раздачи статических файлов из папки 'public'
app.use(express.static('public'));

// ОБЯЗАТЕЛЬНО: учим сервер читать JSON-данные, приходящие в теле POST-запросов
app.use(express.json());

// Подключаемся к файлу базы данных. Если файла blog.db нет — Node.js создаст его сам
const db = new sqlite3.Database('./blog.db', (err) => {
 if (err) {
 console.error('Ошибка подключения к базе данных:', err.message);
 } else {
 console.log('Успешное подключение к базе данных SQLite (blog.db).');
 }
});


// ЭНДПОИНТ 1: Получение всех статей (HTTP-метод GET)
app.get('/api/posts', (req, res) => {
 // Сортируем по id в обратном порядке (DESC), чтобы свежие статьи были сверху
 const sql = 'SELECT * FROM posts ORDER BY id DESC';
 
 db.all(sql, [], (err, rows) => {
    if (err) {
        return res.status(500).json({ error:
err.message });
}
res.json(rows); // Отправляем массив строк из БД клиенту
});
});
// ЭНДПОИНТ 2: Добавление новой статьи (HTTP-метод POST)
app.post('/api/posts', (req, res) => {
 const { title, date, isoDate, text, tags } = 
req.body;
 // Серверная валидация (никогда не доверяем только фронтенду)
 if (!title || !text) {
    return res.status(400).json({ error: 'Заголовок и текст статьи обязательны!' });
}
 const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
 const params = [title, date, isoDate, text, tags || '#путешествия'];
 // Используем обычную function(err), чтобы внутри был доступен контекст this.lastID
 db.run(sql, params, function(err) {
    if (err) {
        return res.status(500).json({ error:
err.message });
    }
 // Возвращаем клиенту статус 201 (Создано) и полный объект новой статьи с её реальным ID из БД
 res.status(201).json({
    id: this.lastID,
    title,
    date,
    isoDate,
    text,
    tags: tags || '#путешествия',
    likes: 0
});
});
});
// ЭНДПОИНТ 3: Получение одной статьи по её ID
app.get('/api/posts/:id', (req, res) => {
 // Параметры из URL всегда приходят как строки, преобразуем в число
 const postId = Number(req.params.id);
 
 app.patch('/api/posts/:id/like', (req, res) => {
 const postId = req.params.id; // Получаем ID статьи из адресной строки
 const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';
 db.run(sql, [postId], function(err) {
 if (err) {
 return res.status(500).json({ error:
err.message });
 }
 res.json({ message: 'Лайк засчитан', changes: this.changes });
 });
});

 // Ищем статью в массиве
 const post = articles.find(item => item.id === postId);
 if (!post) {
 return res.status(404).json({ error: 'Статья с таким ID не найдена' });
 }
 res.json(post);
});
app.listen(PORT, () => {
 console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});

// Метод serialize гарантирует, что команды к БД будут выполняться строго по очереди
db.serialize(() => {
    // 1. Создаем таблицу статей
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        isoDate TEXT NOT NULL,
        text TEXT NOT NULL,
        tags TEXT DEFAULT '#путешествия',
        likes INTEGER DEFAULT 0
    )`);
    // 2. Проверяем, пустая ли таблица. Если пустая — добавляем две стартовые статьи
    db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
        if (row.count === 0) {
            const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
            db.run(insert, [
                'Магия Горного Алтая',
                '15 сентября 2026',
                '2026-09-15',
                'В этой статье я расскажу о нашем недельном походе к подножию Белухи. Мы прошли более 50 километров...',
                '#алтай #поход #путешествия'
            ]);
            db.run(insert, [
                'Выходные в Калининграде',
                '10 сентября 2026',
                '2026-09-10',
                'Калининград встретил нас европейской архитектурой и запахом моря. Балтийская коса — обязательное место...',
                '#калининград #балтика'
            ]);
            console.log('Стартовые статьи успешно добавлены в базу данных.');
        }
    });
});