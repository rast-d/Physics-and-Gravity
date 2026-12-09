const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// Подключаемся к базе данных SQLite
const db = new sqlite3.Database('./blog.db', (err) => {
  if (err) {
    console.error('Ошибка подключения к базе данных:', err.message);
  } else {
    console.log('Успешное подключение к базе данных SQLite (blog.db).');
  }
});

// Инициализация таблицы и 5 стартовых статей о гравитации
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    isoDate TEXT NOT NULL,
    text TEXT NOT NULL,
    tags TEXT DEFAULT '#гравитация',
    likes INTEGER DEFAULT 0
  )`);

  db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
    if (!err && row && row.count === 0) {
      const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
      const initialPosts = [
        [
          'Почему мы не улетаем в космос? Легенда о яблоке и закон Ньютона',
          '5 ноября 2026',
          '2026-11-05',
          'В 1687 году Исаак Ньютон сформулировал закон всемирного тяготения: любые два тела во Вселенной притягиваются друг к другу с силой, прямо пропорциональной их массам и обратно пропорциональной квадрату расстояния между ними. Именно благодаря огромной массе Земли мы крепко стоим на ногах, а на Луне, которая значительно легче, вес человека становится в 6 раз меньше.',
          '#гравитация #Ньютон #Земля #яблоко'
        ],
        [
          'Что такое невесомость на самом деле?',
          '8 ноября 2026',
          '2026-11-08',
          'Многие думают, что на высоте Международной космической станции (около 400 км) нет гравитации. На самом деле притяжение Земли там ослабевает всего на 10%! Космонавты находятся в состоянии постоянного свободного падения на планету, но станция движется по орбите с первой космической скоростью (около 7,9 км/с) и всё время «промахивается» мимо Земли.',
          '#космос #невесомость #МКС #орбита'
        ],
        [
          'Приливы и отливы: как Луна управляет океанами Земли',
          '12 ноября 2026',
          '2026-11-12',
          'Гравитационное поле Луны притягивает сторону Земли, обращённую к ней, сильнее, чем противоположную. Из-за этой разницы сил водная оболочка нашей планеты слегка вытягивается в эллипс, образуя два приливных горба. По мере вращения Земли вокруг своей оси побережья проходят через эти зоны, вызывая регулярные приливы и отливы.',
          '#Луна #приливы #физика #океан'
        ],
        [
          'Искривление пространства-времени: взгляд Альберта Эйнштейна',
          '18 ноября 2026',
          '2026-11-18',
          'В 1915 году общая теория относительности перевернула представление о тяготении. Эйнштейн показал, что гравитация — это не невидимая нить между телами, а геометрическое искривление четырёхмерного пространства-времени под действием массы. Планеты вращаются вокруг Солнца так же, как шарик катится по воронке на натянутой ткани вокруг тяжёлого шара.',
          '#Эйнштейн #ОТО #пространство #время'
        ],
        [
          'Чёрные дыры и горизонт событий: ловушка для света',
          '25 ноября 2026',
          '2026-11-25',
          'Когда массивная звезда сжимается до критически малых размеров, гравитация вблизи неё становится настолько чудовищной, что вторая космическая скорость превышает скорость света (300 000 км/с). Граница, за которой ничто не может вырваться наружу, называется горизонтом событий, а в центре скрывается сингулярность с бесконечной плотностью.',
          '#черныедыры #астрофизика #космос #гравитация'
        ]
      ];

      initialPosts.forEach(post => db.run(insert, post));
      console.log('5 стартовых статей о гравитации успешно добавлены в базу данных.');
    }
  });
});

// ЭНДПОИНТ 1: Получение всех статей (GET)
app.get('/api/posts', (req, res) => {
  const sql = 'SELECT * FROM posts ORDER BY id DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// ЭНДПОИНТ 2: Добавление новой статьи (POST)
app.post('/api/posts', (req, res) => {
  const { title, date, isoDate, text, tags } = req.body;
  if (!title || !text) {
    return res.status(400).json({ error: 'Заголовок и текст статьи обязательны!' });
  }

  const finalTags = tags || '#гравитация';
  const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
  const params = [title, date, isoDate, text, finalTags];

  db.run(sql, params, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({
      id: this.lastID,
      title,
      date,
      isoDate,
      text,
      tags: finalTags,
      likes: 0
    });
  });
});

// ЭНДПОИНТ 3: Получение одной статьи по ID (GET)
app.get('/api/posts/:id', (req, res) => {
  const postId = Number(req.params.id);
  db.get('SELECT * FROM posts WHERE id = ?', [postId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Статья с таким ID не найдена' });
    }
    res.json(row);
  });
});

// ЭНДПОИНТ 4: Увеличение счётчика лайков (PATCH)
app.patch('/api/posts/:id/like', (req, res) => {
  const postId = Number(req.params.id);
  const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';
  db.run(sql, [postId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Лайк засчитан', changes: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});
