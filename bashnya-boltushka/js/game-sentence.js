//  GAME 1

let words = [];// слова предложения по порядку
let pool = [];// общий пул падающих слов
let step = 0;// сколько слов уже стоит на башне
let rings = [];//кольца в небе
let mistakes = 0;// ошибки за игру
let level = null;// настройки текущего запуска
let gameIndex = 0;// индекс уровня
let lastTime = 0;
let spawnTimer = 0;
let sinceNeeded = 0;// как давно не падало нужное слово
let frozenUntil = 0;// до какого времени кольца заморожены

let gameDiff = '';// сложность этой игры (нужна в win)
let sentenceField = null;// поле игры
let sentenceSky = null;

// Запуск  i - индекс уровня
function startSentenceGame(diff, i) {

    const sentence = SENTENCES[diff][Math.floor(Math.random() * VARIANTS_COUNT)];

  //Настройки
    level = {
        speed: SENTENCE_SETTINGS[diff].speed,
        interval: SENTENCE_SETTINGS[diff].interval,
        wait: SENTENCE_SETTINGS[diff].wait,
        freeze: SENTENCE_SETTINGS[diff].freeze
    };
    gameIndex = i;
    gameDiff = diff;

    words = sentence.en.split(' ');
    pool = words.concat(EXTRA_WORDS);
    step = 0;
    mistakes = 0;
    rings = [];
    lastTime = 0;
    spawnTimer = 0;
    sinceNeeded = 0;
    frozenUntil = 0;

    //cтроим поле заново на каждый запуск
    $('game-area').innerHTML =
        '<div id="field" class="play-field">' +
        '<div id="sky"></div>' +
        '<div id="stand"></div>' +
        '<div id="tower"></div>' +
        '</div>';
    
    sentenceField = $('field');
    sentenceSky = $('sky');

    $('game-title').textContent = GAMES[0].name + ' · уровень ' + (i + 1)+ ' · соберите по переводу';
    $('game-hint').textContent = sentence.ru;

    show('screen-game');
    
    function restart() {
        startSentenceGame(diff, i);
    }

    function onTimeOut() {
        running = false;
        showResult(MESSAGES.loseTitle, 0, restart);
    }

    startTimer(SENTENCE_SETTINGS[diff].time, onTimeOut);
  

    running = true;
    spawn();
    requestAnimationFrame(loop);
}

function loop(time) {
    if (!running) return;
    if (lastTime === 0) lastTime = time;
    let dt = (time - lastTime) / 1000;
    lastTime = time;
    if (dt > 0.1) dt = 0.1; // предохранитель: сворачивание вкладки не роняет всё

    const frozen = Date.now() < frozenUntil;
    sentenceField.classList.toggle('frozen', frozen);

    if (!frozen) {
        spawnTimer += dt;
        sinceNeeded += dt;
        if (spawnTimer >= level.interval) {
        spawnTimer = 0;
        spawn();
        }
        moveRings(dt);
    }

    requestAnimationFrame(loop);
}

function spawn() {
    // Бонусные кольца: примерно каждое десятое — специальное
    if (Math.random() < 0.1) {
        createSpecial();
        return;
    }

    // Защита от застоя: давно не падало нужное слово — сбрасываем именно его
    let word;
    if (sinceNeeded >= level.wait) {
        word = words[step];
    } else {
        word = pool[Math.floor(Math.random() * pool.length)];
    }
    if (word === words[step]) sinceNeeded = 0;

    createRing(word);
}

function createRing(word) {
    const el = document.createElement('div');
    el.className = 'ring';
    el.textContent = word;
    el.style.backgroundColor = randomRingColor();
    $('sky').appendChild(el);
    el.style.left = Math.random() * ($('field').clientWidth - el.offsetWidth) + 'px';
    el.style.top = '-44px';
    el.style.zIndex = 2;

    const ring = { el: el, y: -44, word: word };

    el.onpointerdown = () => clickRing(ring);
    el.onmouseover = () => el.classList.add('glow');
    el.onmouseout = () => el.classList.remove('glow');

    rings.push(ring);
}

function createSpecial() {
    const el = document.createElement('div');
    const gold = Math.random() < 0.15;
    el.className = 'ring special ' + (gold ? 'gold' : 'ice');
    el.textContent = gold ? '★' : '❄';
    $('sky').appendChild(el);
    el.style.left = Math.random() * ($('field').clientWidth - el.offsetWidth) + 'px';
    el.style.top = '-44px';

    const ring = { el: el, y: -44, word: null, special: gold ? 'gold' : 'ice' };

    el.onpointerdown = () => {
        if (!running) return;
        if (ring.special === 'ice') frozenUntil = Date.now() + level.freeze * 1000;
        else addTime(5);
        removeRing(ring);
    };

    rings.push(ring);
}

function removeRing(ring) {
    const idx = rings.indexOf(ring);
    if (idx !== -1) rings.splice(idx, 1);
    ring.el.remove();
}

function moveRings(dt) {
    for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.y += level.speed * dt;
        ring.el.style.top = ring.y + 'px';
        if (ring.y > sentenceField.clientHeight) removeRing(ring);
    }
}

function clickRing(ring) {
    if (!running || ring.special) return;

    if (ring.word !== words[step]) {
        mistakes++;
        ring.el.classList.add('shake');
        setTimeout(() => ring.el.classList.remove('shake'), 400);
        return;
    }

    // Верное слово: снимаем с неба, ставим на башню
    removeRing(ring);
    addToTower(ring.word, ring.el.style.backgroundColor);
    step++;

    if (step === words.length) win();
}

function addToTower(word, color) {
    const field = $('field');
    const stand = $('stand');

    
    const standW = stand ? (parseFloat(getComputedStyle(stand).width) || 400) : 400;

    //Кольцо не шире подставки
    const maxW = Math.max(100, Math.min(standW - 20, field.clientWidth - 20));
    const minW = Math.max(80, maxW * 0.55);
    const width = Math.round(maxW - step * (maxW - minW) / Math.max(words.length - 1, 1));

    const el = document.createElement('div');
    el.className = 'ring tower-ring';
    el.textContent = word;
    el.style.backgroundColor = color;
    el.style.width = width + 'px';
    el.style.left = (-width / 2) + 'px';
    $('tower').appendChild(el);

    
    const ringH = el.offsetHeight;
    const usable = Math.max(field.clientHeight - 16 - 12, ringH);
    const rowStep = Math.min(ringH + 4, usable / words.length);
    el.style.bottom = (16 + step * rowStep) + 'px';
}


function win() {
    running = false;
    stopTimer();

    // Звёзды: 3 — без ошибок, 2 — до двух ошибок, 1 — прошёл любой ценой
    const stars = mistakes === 0 ? 3 : (mistakes <= STARS_RULES.twoStarMistakes ? 2 : 1);

    // Сохраняем лучший результат на этой сложности
    saveResult(gameDiff, gameIndex, stars);

    showResult(MESSAGES.winTitle, stars, () => startSentenceGame(gameDiff, gameIndex));
}
