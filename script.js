// Имитация базы данных статей
let initialArticles =
JSON.parse(localStorage.getItem('myBlogPosts')) || [
 {
 id: 1,
 title: "Магия Горного Алтая",
 date: "15 сентября 2026",
 isoDate: "2026-09-15",
 text: "В этой статье я расскажу о нашем недельном походе к подножию Белухи. Мы прошли более 50 километров...",
 tags: "#алтай #поход #путешествия"
 },
 {
 id: 2,
 title: "Выходные в Калининграде",
 date: "10 сентября 2026",
 isoDate: "2026-09-10",
 text: "Калининград встретил нас европейской архитектурой и запахом моря...",
 tags: "#калининград #балтика"
 },
 {
 id: 3,
 title: "Осенний Дагестан и каньоны",
 date: "05 сентября 2026",
 isoDate: "2026-09-05",
 text: "Сулакский каньон поражает своими масштабами. Бирюзовая вода реки Сулак и огромные скалы оставляют неизгладимое впечатление...",
 tags: "#дагестан #каньон #кавказ"
 }
];

const postsContainer =
document.getElementById('postsContainer');
function renderArticles(articlesArray) {
 // Очищаем контейнер перед каждым рендером, чтобы статьи не дублировались
 postsContainer.innerHTML = '';
 // Если ничего не найдено, выводим сообщение
 if (articlesArray.length === 0) {
 postsContainer.innerHTML = '<p class="noresults">Ничего не найдено 😢 </p>';
 return;
 }
 // Проходим циклом по каждому объекту в массиве
 articlesArray.forEach(article => {
 // Создаем HTML-шаблон для карточки статьи
 const articleHtml = `
 <article>
 <header>
 <h3>${article.title}</h3>
 <p>Опубликовано: <time datetime="$
{article.isoDate}">${article.date}</time></p>
 </header>
 <p>${article.text}</p>
 <footer>
 <p>Теги: ${article.tags}</p>
 </footer>
 </article>
 `;

 // Вставляем сгенерированный HTML внутрь контейнера
 postsContainer.insertAdjacentHTML('beforeend',
articleHtml);
 });
}

// Запускаем первичный рендер при загрузке страницы
renderArticles(initialArticles);

const searchInput =
document.getElementById('searchInput');
// Слушаем событие ввода текста в поле поиска
searchInput.addEventListener('input', function(event) {
 // Переводим введенный текст в нижний регистр, чтобы поиск не зависел от больших/маленьких букв
 const searchText =
event.target.value.toLowerCase().trim();
 // Фильтруем массив статей
 const filteredArticles =
initialArticles.filter(article => {
 // Проверяем, содержит ли заголовок статьи введенный текст
 return
article.title.toLowerCase().includes(searchText);
 });
 // Перерисовываем страницу с отфильтрованными
статьями
 renderArticles(filteredArticles);
});

// Замените предыдущий обработчик searchInput на этот улучшенный вариант:
searchInput.addEventListener('input', function(event) {
 const searchText =
event.target.value.toLowerCase().trim();
 const filteredArticles =
initialArticles.filter(article => {
 const inTitle =
article.title.toLowerCase().includes(searchText);
 const inText =
article.text.toLowerCase().includes(searchText);
 const inTags =
article.tags.toLowerCase().includes(searchText);

 // Если текст найден хотя бы в одном из мест — статья проходит фильтр
 return inTitle || inText || inTags;
 });
 renderArticles(filteredArticles);
});

// 1. Находим нашу кнопку по её ID
const themeButton = document.getElementById('themeBtn');
// 2. Вешаем слушатель события клик
themeButton.addEventListener('click', function() {
 // 3. Переключаем класс dark-theme на самом верхнем уровне — у тега body
 document.body.classList.toggle('dark-theme');

 // 4. Логическое задание: Меняем текст на кнопке в зависимости от темы
 if (document.body.classList.contains('dark-theme')) {
 themeButton.textContent = '☀ Светлая тема';
 } else {
 themeButton.textContent = '🌙 Темная тема';
 }
});

// Находим ВСЕ кнопки лайков на странице //
const likeButtons = document.querySelectorAll('.likebtn');
likeButtons.forEach(function(button) {
 button.addEventListener('click', function() {
 // Находим спан со счетчиком именно внутри этой нажатой кнопки
 const countSpan = button.querySelector('.likecount');
 // Превращаем текст в число и увеличиваем на 1
 let currentLikes =
parseInt(countSpan.textContent);
currentLikes++;
 // Записываем новое значение обратно
 countSpan.textContent = currentLikes;

 // Визуальный эффект: подсветим кнопку при клике
 button.style.backgroundColor = '#e74c3c';
 button.style.color = 'white';
 });
});

const readMoreButtons = document.querySelectorAll('.readmore-btn');
readMoreButtons.forEach(function(btn) {
 btn.addEventListener('click', function() {
 // Находим текст, который идет ровно перед этой кнопкой
 const textBlock = btn.previousElementSibling;

 textBlock.classList.toggle('short');

 if (textBlock.classList.contains('short')) {
 btn.textContent = 'Читать далее';
 } else {
 btn.textContent = 'Свернуть';
 }
 });
});

// 1. Находим форму и её элементы
const addForm =
document.getElementById('addArticleForm');
const postTitleInput =
document.getElementById('postTitle');
const postTextInput =
document.getElementById('postText');
const postTagsInput =
document.getElementById('postTags');
// 2. Слушаем событие отправки формы (submit)
addForm.addEventListener('submit', function(event) {
event.preventDefault();
 // 3. Собираем данные из полей ввода
 const titleValue = postTitleInput.value.trim();
 const textValue = postTextInput.value.trim();
 // Если теги не введены, ставим дефолтный тег
 const tagsValue = postTagsInput.value.trim() || "#путешествия";
 // Формируем красивую дату для новой статьи (сегодняшний день)
 const today = new Date();
 const formattedDate = today.toLocaleDateString('ruRU', { day: 'numeric', month: 'long', year: 'numeric' });
 const isoDate = today.toISOString().split('T')[0]; // Формат YYYY-MM-DD для тега <time>
 if (titleValue.length < 5) {
 alert('Ошибка: Заголовок статьи должен быть не короче 5 символов!');
 return; // Останавливает выполнение функции, статья не добавится
}
if (textValue.length < 20) {
 alert('Ошибка: Описание слишком короткое. Расскажите подробнее (минимум 20 символов)!');
 return;
};
 // 4. Создаем новый объект статьи
 const newArticle = {
 id: initialArticles.length + 1, // Генерируем новый ID
 title: titleValue,
 date: formattedDate,
 isoDate: isoDate,
 text: textValue,
 tags: tagsValue
 };
 // 5. ДОБАВЛЯЕМ СТАТЬЮ В НАШУ "БАЗУ ДАННЫХ" (в начало массива)
 initialArticles.unshift(newArticle);
 // Запись обновленного массива в память браузера (в виде строки JSON)
localStorage.setItem('myBlogPosts',
JSON.stringify(initialArticles));
 // 6. ОБНОВЛЯЕМ ИНТЕРФЕЙС (перерисовываем список статей)
 renderArticles(initialArticles);
 // 7. Очищаем поля формы для следующей записи
 addForm.reset();
});

