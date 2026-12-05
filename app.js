'use strict';

// Ограничения полей
const NAME_MIN = 2;
const NAME_MAX = 30;
const COMMENT_MIN = 1;
const COMMENT_MAX = 200;

// Состояние
let comments = []; // { id, author, text, time }

// DOM
const form         = document.getElementById('comment-form');
const nameInput    = document.getElementById('name-input');
const commentInput = document.getElementById('comment-input');
const errorEl      = document.getElementById('error');
const listEl       = document.getElementById('comments-list');
const counterEl    = document.getElementById('counter');

// Уникальный идентификатор
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Текущее время в формате ЧЧ:ММ:СС
function formatTime(date) {
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

// Показ ошибки рядом с формой
function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function hideError() {
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

// Подсветка невалидного поля
function markInvalid(el, invalid) {
  el.classList.toggle('invalid', invalid);
}

// Валидация формы. Возвращает { ok, author, text } или { ok: false, message, field }
function validateForm(rawName, rawComment) {
  const author = rawName.trim();
  const text = rawComment.trim();

  if (author.length < NAME_MIN || author.length > NAME_MAX) {
    return {
      ok: false,
      field: nameInput,
      message: `Имя должно содержать от ${NAME_MIN} до ${NAME_MAX} символов.`,
    };
  }

  if (text.length < COMMENT_MIN || text.length > COMMENT_MAX) {
    return {
      ok: false,
      field: commentInput,
      message: `Комментарий должен содержать от ${COMMENT_MIN} до ${COMMENT_MAX} символов.`,
    };
  }

  return { ok: true, author, text };
}

// Создание одного элемента списка
function createCommentElement(comment, index) {
  const li = document.createElement('li');
  li.className = 'comment';
  li.dataset.id = comment.id;

  const header = document.createElement('div');
  header.className = 'comment-header';

  // Имя — через textContent, безопасно
  const authorEl = document.createElement('span');
  authorEl.className = 'comment-author';
  authorEl.textContent = `#${index + 1} ${comment.author}`;

  // Время
  const timeEl = document.createElement('span');
  timeEl.className = 'comment-time';
  timeEl.textContent = comment.time;

  header.append(authorEl, timeEl);

  // Текст комментария — через textContent
  const textEl = document.createElement('p');
  textEl.className = 'comment-text';
  textEl.textContent = comment.text;

  // Кнопка удаления
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Удалить';
  deleteBtn.addEventListener('click', () => removeComment(comment.id));

  li.append(header, textEl, deleteBtn);
  return li;
}

// Перерисовка списка и счётчика
function render() {
  listEl.textContent = '';

  comments.forEach((comment, index) => {
    listEl.appendChild(createCommentElement(comment, index));
  });

  counterEl.textContent = String(comments.length);
}

// Добавление комментария
function addComment(author, text) {
  comments.push({
    id: generateId(),
    author,
    text,
    time: formatTime(new Date()),
  });
  render();
}

// Удаление комментария
function removeComment(id) {
  comments = comments.filter((c) => c.id !== id);
  render();
}

// Отправка формы — без перезагрузки страницы
form.addEventListener('submit', (event) => {
  event.preventDefault();

  // Точка для отладки — поставьте breakpoint на следующей строке в Sources
  const result = validateForm(nameInput.value, commentInput.value);

  if (!result.ok) {
    showError(result.message);
    markInvalid(nameInput, result.field === nameInput);
    markInvalid(commentInput, result.field === commentInput);
    result.field.focus();
    return;
  }

  hideError();
  markInvalid(nameInput, false);
  markInvalid(commentInput, false);

  addComment(result.author, result.text);

  form.reset();
  nameInput.focus();
});

// Сброс ошибки при вводе
[nameInput, commentInput].forEach((el) => {
  el.addEventListener('input', () => {
    hideError();
    markInvalid(el, false);
  });
});

// Стартовый рендер
render();