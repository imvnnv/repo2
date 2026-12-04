const GOAL = 2000; // дневная цель в мл

// Локальная дата вида 2026-12-04 (так счётчик обнуляется в полночь по твоему времени)
const today = new Date().toLocaleDateString('sv-SE');

// ---------- Данные ----------
let total = 0;
try {
  const saved = JSON.parse(localStorage.getItem('water') || '{}');
  if (saved.date === today) total = saved.total;
} catch (e) {
  total = 0; // если сохранённые данные повреждены, начинаем с нуля
}

function save() {
  try {
    localStorage.setItem('water', JSON.stringify({ date: today, total: total }));
  } catch (e) { /* хранилище недоступно, не страшно */ }
}

// ---------- Отрисовка ----------
const currentEl = document.getElementById('current');
const waterEl = document.getElementById('water');

function render() {
  currentEl.textContent = total;
  const percent = Math.min(100, (total / GOAL) * 100);
  waterEl.style.height = percent + '%';
}

function addWater(ml) {
  total += ml;
  save();
  render();
}

function resetWater() {
  total = 0;
  save();
  render();
}

// ---------- Обычные кнопки ----------
document.querySelectorAll('[data-add]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    addWater(Number(btn.dataset.add));
  });
});
document.getElementById('reset').addEventListener('click', resetWater);

// ---------- Панель выбора объёма для кофе и чая ----------
const sheet = document.getElementById('sheet');
const backdrop = document.getElementById('backdrop');
const sheetTitle = document.getElementById('sheet-title');
const titles = {
  coffee: '☕ Кофе: сколько налили?',
  tea: '🍵 Чай: сколько налили?'
};
let opener = null; // кнопка, которая открыла панель (вернём на неё фокус)

function openSheet(drink, button) {
  opener = button;
  sheetTitle.textContent = titles[drink];
  sheet.classList.add('open');
  backdrop.classList.add('open');
  sheet.querySelector('[data-ml]').focus();
}

function closeSheet() {
  sheet.classList.remove('open');
  backdrop.classList.remove('open');
  if (opener) opener.focus();
}

document.querySelectorAll('[data-drink]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    openSheet(btn.dataset.drink, btn);
  });
});

sheet.querySelectorAll('[data-ml]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    addWater(Number(btn.dataset.ml));
    closeSheet();
  });
});

document.getElementById('cancel').addEventListener('click', closeSheet);
backdrop.addEventListener('click', closeSheet);
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeSheet();
});

render(); // показываем данные при открытии страницы
