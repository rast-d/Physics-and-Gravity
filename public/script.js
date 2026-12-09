// Глобальный массив, в котором будут храниться статьи, полученные с сервера
let allArticles = [];
const postsContainer = document.getElementById('postsContainer');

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

// Функция загрузки статей с нашего бэкенда
async function loadArticlesFromServer() {
  try {
    const response = await fetch('/api/posts');
    allArticles = await response.json();
    renderArticles(allArticles);
  } catch (error) {
    console.error('Не удалось загрузить статьи с сервера:', error);
    postsContainer.innerHTML = '<p>Ошибка соединения с сервером. Попробуйте позже.</p>';
  }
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

    // Сохраняем лайк в SQLite на сервере
    if (postId) {
      await fetch(`/api/posts/${postId}/like`, { method: 'PATCH' });
      const articleObj = allArticles.find(a => a.id == postId);
      if (articleObj) articleObj.likes = currentLikes;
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
