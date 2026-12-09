// Глобальный массив, в котором будут храниться статьи
let allArticles = [];
let isLocalMode = false;
const postsContainer = document.getElementById('postsContainer');

// Запасные 5 статей для работы на GitHub Pages (где нет Node.js)
const fallbackArticles = [
  {
    id: 1,
    title: "Почему мы не улетаем в космос? Легенда о яблоке и закон Ньютона",
    date: "5 ноября 2026",
    isoDate: "2026-11-05",
    text: "В 1687 году Исаак Ньютон сформулировал закон всемирного тяготения: любые два тела во Вселенной притягиваются друг к другу с силой, прямо пропорциональной их массам и обратно пропорциональной квадрату расстояния между ними. Именно благодаря огромной массе Земли мы крепко стоим на ногах, а на Луне, которая значительно легче, вес человека становится в 6 раз меньше.",
    tags: "#гравитация #Ньютон #Земля #яблоко",
    likes: 0
  },
  {
    id: 2,
    title: "Что такое невесомость на самом деле?",
    date: "8 ноября 2026",
    isoDate: "2026-11-08",
    text: "Многие думают, что на высоте Международной космической станции (около 400 км) нет гравитации. На самом деле притяжение Земли там ослабевает всего на 10%! Космонавты находятся в состоянии постоянного свободного падения на планету, но станция движется по орбите с первой космической скоростью (около 7,9 км/с) и всё время «промахивается» мимо Земли.",
    tags: "#космос #невесомость #МКС #орбита",
    likes: 0
  },
  {
    id: 3,
    title: "Приливы и отливы: как Луна управляет океанами Земли",
    date: "12 ноября 2026",
    isoDate: "2026-11-12",
    text: "Гравитационное поле Луны притягивает сторону Земли, обращённую к ней, сильнее, чем противоположную. Из-за этой разницы сил водная оболочка нашей планеты слегка вытягивается в эллипс, образуя два приливных горба. По мере вращения Земли вокруг своей оси побережья проходят через эти зоны, вызывая регулярные приливы и отливы.",
    tags: "#Луна #приливы #физика #океан",
    likes: 0
  },
  {
    id: 4,
    title: "Искривление пространства-времени: взгляд Альберта Эйнштейна",
    date: "18 ноября 2026",
    isoDate: "2026-11-18",
    text: "В 1915 году общая теория относительности перевернула представление о тяготении. Эйнштейн показал, что гравитация — это не невидимая нить между телами, а геометрическое искривление четырёхмерного пространства-времени под действием массы. Планеты вращаются вокруг Солнца так же, как шарик катится по воронке на натянутой ткани вокруг тяжёлого шара.",
    tags: "#Эйнштейн #ОТО #пространство #время",
    likes: 0
  },
  {
    id: 5,
    title: "Чёрные дыры и горизонт событий: ловушка для света",
    date: "25 ноября 2026",
    isoDate: "2026-11-25",
    text: "Когда массивная звезда сжимается до критически малых размеров, гравитация вблизи неё становится настолько чудовищной, что вторая космическая скорость превышает скорость света (300 000 км/с). Граница, за которой ничто не может вырваться наружу, называется горизонтом событий, а в центре скрывается сингулярность с бесконечной плотностью.",
    tags: "#черныедыры #астрофизика #космос #гравитация",
    likes: 0
  }
];

// Функция отрисовки массива статей на странице
function renderArticles(articlesArray) {
  postsContainer.innerHTML = '';

  if (articlesArray.length === 0) {
    postsContainer.innerHTML = '<p>Статьи не найдены.</p>';
    return;
  }

  articlesArray.forEach(article => {
    const articleElement = document.createElement('article');

    articleElement.innerHTML = `
      <header>
        <h3>${article.title}</h3>
        <p><time datetime="${article.isoDate || ''}">${article.date}</time></p>
      </header>
      <p class="article-text short">${article.text}</p>
      <button class="readmore-btn" type="button">Читать далее</button>
      <footer>
        <span>${article.tags}</span>
        <button class="likebtn" type="button" data-id="${article.id}">❤️ <span class="likecount">${article.likes || 0}</span></button>
      </footer>
    `;

    postsContainer.appendChild(articleElement);
  });
}

// Функция загрузки статей (с сервера SQLite или из памяти браузера на GitHub Pages)
async function loadArticlesFromServer() {
  try {
    const response = await fetch('/api/posts');
    if (!response.ok) throw new Error('Сервер недоступен');
    allArticles = await response.json();
    isLocalMode = false;
  } catch (error) {
    isLocalMode = true;
    const saved = localStorage.getItem('gravityArticles');
    allArticles = saved ? JSON.parse(saved) : fallbackArticles;
  }
  renderArticles(allArticles);
}

// Запускаем загрузку сразу при открытии страницы
loadArticlesFromServer();

// Живой поиск по заголовку, тексту и тегам
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', function(event) {
    const searchText = event.target.value.toLowerCase().trim();
    const filteredArticles = allArticles.filter(article => {
      const inTitle = article.title.toLowerCase().includes(searchText);
      const inText = article.text.toLowerCase().includes(searchText);
      const inTags = (article.tags || '').toLowerCase().includes(searchText);
      return inTitle || inText || inTags;
    });
    renderArticles(filteredArticles);
  });
}

// Переключение светлой и тёмной темы
const themeButton = document.getElementById('themeBtn');
if (themeButton) {
  themeButton.addEventListener('click', function() {
    document.body.classList.toggle('light-theme');
    if (document.body.classList.contains('light-theme')) {
      themeButton.textContent = '🌙 Темная тема';
    } else {
      themeButton.textContent = '☀ Светлая тема';
    }
  });
}

// Делегирование кликов для кнопок лайков и «Читать далее»
postsContainer.addEventListener('click', async function(event) {
  const likeBtn = event.target.closest('.likebtn');
  if (likeBtn) {
    const postId = likeBtn.dataset.id;
    const countSpan = likeBtn.querySelector('.likecount');
    let currentLikes = parseInt(countSpan.textContent);
    currentLikes++;
    countSpan.textContent = currentLikes;
    likeBtn.style.backgroundColor = '#e74c3c';
    likeBtn.style.color = 'white';

    const articleObj = allArticles.find(a => a.id == postId);
    if (articleObj) articleObj.likes = currentLikes;

    if (isLocalMode) {
      localStorage.setItem('gravityArticles', JSON.stringify(allArticles));
    } else if (postId) {
      await fetch(`/api/posts/${postId}/like`, { method: 'PATCH' });
    }
    return;
  }

  const readMoreBtn = event.target.closest('.readmore-btn');
  if (readMoreBtn) {
    const textBlock = readMoreBtn.previousElementSibling;
    textBlock.classList.toggle('short');
    readMoreBtn.textContent = textBlock.classList.contains('short') ? 'Читать далее' : 'Свернуть';
  }
});

// Добавление новой статьи через форму
const addForm = document.getElementById('addArticleForm');
const postTitleInput = document.getElementById('postTitle');
const postTextInput = document.getElementById('postText');
const postTagsInput = document.getElementById('postTags');

addForm.addEventListener('submit', async function(event) {
  event.preventDefault();

  const titleValue = postTitleInput.value.trim();
  const textValue = postTextInput.value.trim();
  const tagsValue = postTagsInput.value.trim() || '#гравитация';

  if (titleValue.length < 5 || textValue.length < 10) {
    alert('Пожалуйста, заполните заголовок (от 5 симв.) и текст (от 10 симв.)!');
    return;
  }

  const today = new Date();
  const formattedDate = today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const isoDate = today.toISOString().split('T')[0];

  const articleData = {
    title: titleValue,
    date: formattedDate,
    isoDate: isoDate,
    text: textValue,
    tags: tagsValue
  };

  if (isLocalMode) {
    const newPost = { id: Date.now(), ...articleData, likes: 0 };
    allArticles.unshift(newPost);
    localStorage.setItem('gravityArticles', JSON.stringify(allArticles));
    renderArticles(allArticles);
    addForm.reset();
    return;
  }

  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(articleData)
    });

    if (response.ok) {
      const createdArticle = await response.json();
      allArticles.unshift(createdArticle);
      renderArticles(allArticles);
      addForm.reset();
    } else {
      alert('Ошибка при сохранении статьи на сервере.');
    }
  } catch (error) {
    console.error('Сетевая ошибка:', error);
  }
});
