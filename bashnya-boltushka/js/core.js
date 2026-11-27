//CORE: хранилище, экраны, таймер, модальное окно результата

const $ = id => document.getElementById(id);

let running = false; // общий флаг «игра активна» — гасится из любой точки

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
}

//Таймер
const timer = { id: null, left: 0, onEnd: null };

function startTimer(seconds, onEnd) {
    stopTimer();
    timer.left = seconds;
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

// Золотое кольцо в «Дожде слов» добавляет время
function addTime(sec) {
    timer.left += sec;
    updateTimerView();
}

function updateTimerView() {
    const el = $('timer');
    if (el) el.textContent = MESSAGES.timeLeft + Math.max(timer.left, 0) + ' с';
}

//Модальное окно результата (CSS-анимация появления)
function showResult(title, stars, onAgain) {
    stopTimer();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    let starsLine = '';
    for (let i = 0; i < STARS_RULES.max; i++) {
        starsLine += i < stars ? '★' : '☆';
    }

    overlay.innerHTML =
        '<div class="modal">' +
        '<h2>' + title + '</h2>' +
        '<p class="stars">' + starsLine + '</p>' +
        '<div class="row">' +
            '<button class="btn" id="btn-again">Ещё раз</button>' +
            '<button class="btn" id="btn-to-menu">В меню</button>' +
        '</div>' +
        '</div>';

    document.body.appendChild(overlay);

    $('btn-again').onclick = () => {
        overlay.remove();
        onAgain();
    };
    $('btn-to-menu').onclick = () => {
        overlay.remove();
        stopGame();
        showMenu();
    };
}

//Выход из игры в меню (общий для всех мини-игр)
function stopGame() {
    running = false;
    stopTimer();
}

//Навигация «назад» (кнопки выхода из игры вызывают её)
function goHome() {
    stopGame();
    showMenu();
}