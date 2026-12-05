//CORE хранилище, экраны, таймер, модальное окно результата

const $ = id => document.getElementById(id);

let running = false;
let teacherMode = localStorage.getItem(TEACHER_KEY) === '1';

//Хранилище
function getUsers() {
    
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
        return {};
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

//Экраны показ и уборка
function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    $(id).classList.remove('hidden');
    document.body.classList.toggle('in-game', id === 'screen-game');
}

// Случайный цвет кольца(из константного набора)
function randomRingColor() {
    return RING_COLORS[Math.floor(Math.random() * RING_COLORS.length)];
}

//Таймер
const timer = { id: null, left: 0, onEnd: null, startedAt: 0 };

function startTimer(seconds, onEnd) {
    stopTimer();
    timer.left = seconds;
    timer.startedAt = Date.now();
    timer.onEnd = onEnd;
    updateTimerView();
    timer.id = setInterval(() => {
        timer.left--;
        updateTimerView();
        if (timer.left <= 0) {
        stopTimer();
        if (timer.onEnd) timer.onEnd();
        }
    }, 1000);
}

function stopTimer() {
    if (timer.id !== null) {
        clearInterval(timer.id);
        timer.id = null;
    }
}

function saveResult(diff, gameIndex, stars){

    if(teacherMode) return;

    const users = getUsers();
    const u = users[user]

    const seconds = Math.round((Date.now() - timer.startedAt) / 100) / 10;//время прохождения уровня
    u.stars[diff][gameIndex] = Math.max(u.stars[diff][gameIndex], stars);

    if (!u.times[diff][gameIndex] || seconds < u.times[diff][gameIndex]) u.times[diff][gameIndex] = seconds;

    saveUsers(users);
}

// Золотое кольцо в «Дожде слов» добавляет время
function addTime(sec) {
    timer.left += sec;
    updateTimerView();
}

function updateTimerView() {
    const el = $('timer');
    if (el) el.textContent = MESSAGES.timeLeft + Math.max(timer.left, 0) + ' с';
}

function starsHtml(count) {
    let html = '';
    for (let i = 0; i < STARS_RULES.max; i++) {
        html += '<img src="' + STAR_IMG + '" class="star' + (i < count ? '' : ' off') + '">';
    }
    return html;
}

//Модальное окно результата
function showResult(title, stars, onAgain) {
    stopTimer();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    overlay.innerHTML =
        '<div class="modal">' +
        '<h2>' + title + '</h2>' +
        '<p class="stars">' + starsHtml(stars) + '</p>' +
        '<div class="row">' +
            '<button class="btn" id="btn-again">Ещё раз</button>' +
            '<button class="btn" id="btn-to-menu">К уровням</button>' +
        '</div>' +
        '</div>';

    document.body.appendChild(overlay);

    $('btn-again').onclick = () => {
        overlay.remove();
        onAgain();
    };
    $('btn-to-menu').onclick = () => {
        overlay.remove();
        goToLevels();
    };
}

//Выход из игры в меню (общий для всех мини-игр)
function stopGame() {
    running = false;
    stopTimer();
    const info = $('hanoi-info');
    if (info) info.textContent = '';
}

//Навигация «назад» (кнопки выхода из игры вызывают её)
function goHome() {
    stopGame();
    showMenu();
}

function goToLevels(){
    stopGame();
    showLevels();
}

//универсальное модальное окно
function openModal(html, wide) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML =
        '<div class="modal' + (wide ? ' modal-wide' : '') + '">' + 
        '<div class="modal-body">'+ html + '</div>'+
        '<div class="row"><button class="btn" id="btn-modal-close">Закрыть</button></div>' +
        '</div>';
    document.body.appendChild(overlay);
    $('btn-modal-close').onclick = () => overlay.remove();
}