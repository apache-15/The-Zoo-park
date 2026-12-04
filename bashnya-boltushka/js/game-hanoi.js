let hanoiTowers = [[],[],[]];
let hanoiPegs =[];//зоны
let hanoiCount = 0;//кол-во колец
let hanoiMoves = 0;//кол-во ходов
let hanoiDiff = '';// сложность текущей партии
let hanoiIndex = 0;// индекс уровня
let hanoiTarget = 0;// номер стержня-цели
let hanoiShift = 0; //сдвиг цвета

let hanoiFrom = -1;
const hanoiInfo = $('hanoi-info');

function startHanoiGame(diff,i){
    hanoiDiff = diff;
    hanoiIndex = i;
    hanoiCount = HANOI_SETTINGS[diff].rings;
    hanoiMoves = 0;
    hanoiShift = Math.floor(Math.random() * RING_COLORS.length);

    hanoiTowers = [[], [], []];
    const startRod = Math.floor(Math.random() * 3);
    hanoiTarget = (startRod + 1 + Math.floor(Math.random() * 2)) % 3;

    for (let size = hanoiCount; size >= 1; size--) {
        hanoiTowers[startRod].push(size);
    }
    //построение поля
    const field = document.createElement('div');
    field.id = 'hanoi-field';
    field.className = 'play-field';

    const rods = document.createElement('div');
    rods.id = 'rods';
    hanoiPegs = [];
    for (let r = 0; r < 3; r++) {
        const peg = document.createElement('div');
        peg.className = 'peg';

        const rod = document.createElement('div');
        rod.className = 'rod';
        peg.appendChild(rod);

        rods.appendChild(peg);
        hanoiPegs.push(peg);
        setupPeg(peg, r);
    }
    hanoiPegs[hanoiTarget].classList.add('target');
    field.appendChild(rods);

    $('game-area').innerHTML = '';
    $('game-area').appendChild(field);

    $('game-title').textContent = GAMES[1].name + ' · уровень ' + (i + 1);
    $('game-hint').textContent = 'Перенесите башню  на стержень «сю да»';

    function restart() {
        startHanoiGame(diff, i);
    }

    function onTimeOut() {
        running = false;
        showResult(MESSAGES.loseTitle, 0, restart);
    }

    show('screen-game');
    startTimer(HANOI_SETTINGS[diff].time, onTimeOut);

    renderHanoi();
    running = true;
}

function renderHanoi(){
    for (let r = 0; r < 3; r++) {
        const peg = hanoiPegs[r];

        // убираем старые кольца этого стержня (сам стержень .rod остаётся)
        const old = peg.querySelectorAll('.hanoi-ring');
        for (let k = 0; k < old.length; k++) old[k].remove();

        // рисуем снизу вверх
        for (let pos = 0; pos < hanoiTowers[r].length; pos++) {
            const size = hanoiTowers[r][pos];
            const maxW = peg.clientWidth * 0.96;
            const minW = Math.min(HANOI_VIEW.minW, maxW * 0.4);
            const wStep = hanoiCount > 1 ? Math.min(HANOI_VIEW.wStep, (maxW - minW) / (hanoiCount - 1)) : 0;
            const width = minW + (size - 1) * wStep;

            const el = document.createElement('div');
            el.className = 'ring hanoi-ring';
            el.textContent = size;
            el.style.width = width + 'px';
            el.style.marginLeft = (-width / 2) + 'px';
            el.style.bottom = (pos * HANOI_VIEW.step) + 'px';
            el.style.backgroundColor = RING_COLORS[(size + hanoiShift) % RING_COLORS.length];

            // тянуть можно только верхнее кольцо стержня
            if (pos === hanoiTowers[r].length - 1) {
                el.draggable = true;
                el.ondragstart = function (e) { startDrag(e, el, r); };
                el.ondragend = function () { endDrag(el); };
                enableTouchDrag(el, r);
            }

            peg.appendChild(el);
        }
    }
}

//=============================================== Перетаскивание

// Начали тянуть кольцо со стержня r
function startDrag(e, el, r) {
    if (!running) {
        e.preventDefault();
        return;
    }
    hanoiFrom = r;
}

// Закончили тянуть (отпустили где угодно, в том числе мимо стержней)
function endDrag(el) {
    hanoiFrom = -1;
    clearHanoiMarks();
}

// Обработчики одной зоны-стержня
function setupPeg(peg, r) {
    peg.ondragenter = function (e) {
        e.preventDefault();
        if (hanoiFrom === -1 || hanoiFrom === r) return;
        peg.classList.add(canMove(hanoiFrom, r) ? 'can-drop' : 'no-drop');
    };

    peg.ondragover = function (e) {
        e.preventDefault();      // без этого браузер не разрешит отпустить кольцо здесь
    };

    peg.ondragleave = function (e) {
        if (peg.contains(e.relatedTarget)) return;   // курсор перешёл на кольцо внутри зоны, это не выход
        peg.classList.remove('can-drop', 'no-drop');
    };

    peg.ondrop = function (e) {
        e.preventDefault();
        const from = hanoiFrom;
        hanoiFrom = -1;
        clearHanoiMarks();

        if (!running || from === -1 || from === r) return;

        if (canMove(from, r)) moveRing(from, r);
        else shakeTop(from);
    };
}

function enableTouchDrag(el, fromPeg) {
    let startX = 0, startY = 0;
    let dragging = false;
    let savedMargin = '', savedBottom = '';

    function restoreStyles() {
        el.style.position = '';
        el.style.left = '';
        el.style.top = '';
        el.style.marginLeft = savedMargin;
        el.style.bottom = savedBottom;
        el.style.pointerEvents = '';
        el.style.zIndex = '';
    }

    function endDrag() {
        restoreStyles();
        hanoiFrom = -1;
        clearHanoiMarks();
    }

    el.addEventListener('touchstart', e => {
        if (!running || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    }, { passive: true });

    el.addEventListener('touchmove', e => {
        if (!running || e.touches.length !== 1) return;
        const t = e.touches[0];

        if (!dragging) {
            // сдвиг < 10px — это тап, а не drag
            if (Math.abs(t.clientX - startX) < 10 &&
                Math.abs(t.clientY - startY) < 10) return;
            dragging = true;
            hanoiFrom = fromPeg;

            // запоминаем и обнуляем позиционные стили, чтобы таскать за «центр»
            savedMargin = el.style.marginLeft;
            savedBottom = el.style.bottom;
            el.style.position = 'fixed';
            el.style.marginLeft = '0';
            el.style.bottom = 'auto';
            el.style.pointerEvents = 'none'; // палец «видит» стержень под кольцом
            el.style.zIndex = '1000';
        }
        e.preventDefault();
        el.style.left = (t.clientX - el.offsetWidth  / 2) + 'px';
        el.style.top  = (t.clientY - el.offsetHeight / 2) + 'px';
    }, { passive: false });

    el.addEventListener('touchend', e => {
        if (!dragging) return;
        dragging = false;

        const last = e.changedTouches[0];
        const target = document.elementFromPoint(last.clientX, last.clientY);
        const peg = target ? target.closest('.peg') : null;
        const from = hanoiFrom;      // сохраняем до endDrag(), там он сбросится

        endDrag();

        if (!peg || !running || from === -1) return;
        const to = hanoiPegs.indexOf(peg);
        if (to === -1 || to === from) return;

        if (canMove(from, to)) moveRing(from, to);
        else shakeTop(from);
    });

    el.addEventListener('touchcancel', () => {
        if (!dragging) return;
        dragging = false;
        endDrag();
    });
}

// Можно ли переложить верхнее кольцо со стержня from на стержень to
function canMove(from, to) {
    if (from === -1 || from === to) return false;
    const source = hanoiTowers[from];
    const dest = hanoiTowers[to];
    if (source.length === 0) return false;
    if (dest.length === 0) return true;
    return source[source.length - 1] < dest[dest.length - 1];   // можно только на кольцо побольше
}

function moveRing(from, to) {
    hanoiTowers[to].push(hanoiTowers[from].pop());
    hanoiMoves++;
    updateHanoiInfo();
    renderHanoi();

    if (hanoiTowers[hanoiTarget].length === hanoiCount) hanoiWin();
}

// Неверный ход
function shakeTop(from) {
    const rings = hanoiPegs[from].querySelectorAll('.hanoi-ring');
    const top = rings[rings.length - 1];
    if (!top) return;
    top.classList.add('shake');
    setTimeout(function () { top.classList.remove('shake'); }, 400);
}

function clearHanoiMarks() {
    for (let r = 0; r < 3; r++) {
        hanoiPegs[r].classList.remove('can-drop', 'no-drop');
    }
}

function updateHanoiInfo() {
    hanoiInfo.textContent = 'Ходов: ' + hanoiMoves + ' (минимум: ' + HANOI_SETTINGS[hanoiDiff].optimum + ')';
}

// =============== Победа
function hanoiWin() {
    running = false;
    stopTimer();

    const optimum = HANOI_SETTINGS[hanoiDiff].optimum;
    let stars = 1;
    if (hanoiMoves <= optimum) stars = 3;
    else if (hanoiMoves <= optimum * 1.5) stars = 2;

    saveResult(hanoiDiff, hanoiIndex, stars);

    showResult(MESSAGES.winTitle, stars, function () {
        startHanoiGame(hanoiDiff, hanoiIndex);
    });
}




