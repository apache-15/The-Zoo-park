//  GAME 3: Строитель

let builderDiff = '';
let builderIndex = 0; //номер игры в списке (нужен для сохранения звёзд)
let builderSettings = null; //настройки дял опр. сложности
let builderFloorsToBuild = 0;
let builderFloorsDone = 0;
let builderMistakes = 0;

let builderWidths = []; // ширины уже имеющихся этажей в px;0/
let builderFloorHeight = 0; // высота одного этажа в px

let builderField = null;
let builderInfo = null;
let builderBlock = null;
let builderBlockWidth = 0;
let builderPhase = 0; //фаза пульсации (угол в радианах)
let builderPeriod = 0; //период пульсации для этого этажа (секунды)

let builderHolding = false;//зажат ли сейчас пробел
let builderLoopActive = false;
let builderLastTime = 0;// время прошлого кадра

function builderRestart() {
        startBuilderGame(builderDiff, builderIndex);
}

function startBuilderGame(diff, i){
    builderDiff = diff;
    builderIndex = i;
    builderSettings = BUILDER_SETTINGS[diff];
    builderFloorsToBuild = builderSettings.floors;
    builderFloorsDone=0;
    builderMistakes = 0;
    builderWidths = [];
    builderHolding = false;

    //Постройка игрвого поля
    builderField = document.createElement('div');
    builderField.id = 'builder-field';
    builderField.className = 'play-field';
    
    builderInfo = document.createElement('div');
    builderInfo.id = 'field-info';
    builderField.appendChild(builderInfo);

    //кнопка для телефонов
    const holdBtn = document.createElement('button');
    holdBtn.id = 'builder-hold';
    holdBtn.type = 'button';
    holdBtn.textContent = 'ДЕРЖИ';
    holdBtn.onpointerdown = (e) => {
        e.preventDefault();
        holdBtn.classList.add('active');
        builderPressStart();
    };
    builderField.appendChild(holdBtn);

    $('game-area').innerHTML= '';
    $('game-area').appendChild(builderField);

    $('game-title').textContent = GAMES[2].name + ' · уровень ' + (i+1);
    $('game-hint').textContent = 'Зажмите пробел, отпустите - блок не шире этажа под ним';

    show('screen-game');//Вывод собраного результаа

    const rows = builderFloorsToBuild + 2;
    builderFloorHeight = Math.min(BUILDER_VIEW.maxFloorHeight,Math.floor((builderField.clientHeight - BUILDER_VIEW.topReserve) / rows));//Высота этажа.

    //Задаём фундамет
    const foundationWidth = Math.round(builderField.clientWidth * builderSettings.firstWidthShare);//ширина фундамента
    builderWidths.push(foundationWidth);
    drawFloor(0, foundationWidth, randomRingColor());

    createHangingBlock();
    updateBuilderInfo();


    function onTimeOut() {
        running = false;
        showResult(MESSAGES.loseTitle, 0, builderRestart);
    }

    startTimer(builderSettings.time, onTimeOut);
    running = true;

}

function drawFloor(floorNumber, width, color) {
    const floor = document.createElement('div');
    floor.className = 'ring tower-ring';
    floor.style.width = width + 'px';
    floor.style.height = builderFloorHeight + 'px';
    floor.style.lineHeight = builderFloorHeight + 'px';
    floor.style.borderRadius = (builderFloorHeight / 2) + 'px';
    floor.style.left = ((builderField.clientWidth - width) / 2) + 'px';   // по центру поля
    floor.style.bottom = (floorNumber * builderFloorHeight) + 'px';
    floor.style.backgroundColor = color;
    builderField.appendChild(floor);
    return floor;
}

function createHangingBlock(){
    const lowerWidth = builderWidths[builderWidths.length -1];//ширина прошлого блока

    // Скорость этого этажа: период колеблется вокруг уровневого в пределах разброса
    const spread = (Math.random() * 2 - 1) * BUILDER_SPEED_SPREAD;   //число от −0.08 до +0.08
    builderPeriod = builderSettings.period * (1 + spread);

    // Случайная фаза - блок каждый раз начинает с разного размера
    builderPhase = Math.random() * 2 * Math.PI;
    builderBlockWidth = blockWidthByPhase(builderPhase, lowerWidth);

    // Блок приподнят над башней
    const floorNumber = builderFloorsDone+1;
    builderBlock = drawFloor(floorNumber, builderBlockWidth, randomRingColor());
    builderBlock.style.bottom = (floorNumber + BUILDER_VIEW.hangGap) * builderFloorHeight + 'px';

}

// Ширина блока при данной фазе: пульсирует между долями low и high от ширины нижнего этажа
function blockWidthByPhase(phase, lowerWidth){

    const centre = (BUILDER_PULSE.low + BUILDER_PULSE.high)/2
    const amplitude = (BUILDER_PULSE.high - BUILDER_PULSE.low)/2
    return lowerWidth*(centre-amplitude * Math.cos(phase))

}

function updateBuilderInfo() {
    const livesLeft = BUILDER_MAX_MISTAKES - builderMistakes;
    builderInfo.innerHTML = 'Этаж: ' + builderFloorsDone + ' из ' + builderFloorsToBuild + ' ' + starsHtml(livesLeft);
}

function builderPressStart() {
    if (!running || !$('builder-field')) return;
    if (builderHolding || !builderBlock) return;
    builderHolding = true;
    builderLastTime = 0;
    if (!builderLoopActive) {
        builderLoopActive = true;
        requestAnimationFrame(builderLoop);
    }
}

function builderPressEnd() {
    const btn = $('builder-hold');
    if (btn) btn.classList.remove('active');

    if (!running || !$('builder-field')) return;
    if (!builderHolding) return;
    builderHolding = false;
    if (builderBlock) builderRelease();
}

document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space') return;
    e.preventDefault();
    builderPressStart();
});

document.addEventListener('keyup', function (e) {
    if (e.code !== 'Space') return;
    builderPressEnd();
});

// Отпускание пальца/мыши в любом месте экрана — надёжнее, чем ловить только на кнопке
document.addEventListener('pointerup', builderPressEnd);
document.addEventListener('pointercancel', builderPressEnd);

function builderLoop(time){

    if (!running || !builderHolding || !builderBlock) {
        builderLoopActive = false;
        return;
    }

    if(builderLastTime === 0) builderLastTime=time;
    let seconds = (time - builderLastTime)/1000;
    builderLastTime = time;

    // За один период фаза проходит полный оборот (2pi)
    builderPhase += seconds * 2 * Math.PI / builderPeriod;
    updateBlockSize();

    requestAnimationFrame(builderLoop);
}

function updateBlockSize(){
    const lowerWidth = builderWidths[builderWidths.length -1];
    builderBlockWidth = blockWidthByPhase(builderPhase, lowerWidth);
    builderBlock.style.width = builderBlockWidth + 'px';
    builderBlock.style.left = ((builderField.clientWidth - builderBlockWidth) / 2) + 'px';

    builderBlock.style.outline = builderWidthIsGood(builderBlockWidth) ? '0.25em solid var(--color-primary)' : '';//подсказка о верном размере
}

//Правило и финал
function builderWidthIsGood(width) {
    const lowerWidth = builderWidths[builderWidths.length - 1];
    return width <= lowerWidth && width >= lowerWidth * builderSettings.minShare;
}

function builderRelease() {
    if (builderWidthIsGood(builderBlockWidth)) builderPlaceBlock();
    else builderMistake();
}

//Если всё окей, то блок опускается на башню и становится этажом
function builderPlaceBlock(){
    builderWidths.push(builderBlockWidth);
    builderFloorsDone++;

    builderBlock.style.outline = '';
    builderBlock.style.transition = 'bottom 0.2s';
    builderBlock.style.bottom = (builderFloorsDone * builderFloorHeight) + 'px';
    updateBuilderInfo();


    if (builderFloorsDone === builderFloorsToBuild) {
        builderWin();
        return;
    }
    createHangingBlock();
}

//Ошибка
function builderMistake(){
    builderMistakes++;
    updateBuilderInfo();

    const failedBlock = builderBlock;
    builderBlock = null;
    failedBlock.style.outline = '';
    failedBlock.classList.add('shake');

    if (builderMistakes >= BUILDER_MAX_MISTAKES) {
        builderLose();
        return;
    }

    setTimeout(function () {
        failedBlock.remove();
        if (running ) createHangingBlock();
    }, 400);
}

function builderLose() {
    running = false;
    stopTimer();

    showResult(MESSAGES.loseBuilder, 0, builderRestart);
}

function builderWin(){

    running = false;
    stopTimer();

    const stars = BUILDER_MAX_MISTAKES - builderMistakes;
    
    saveResult(builderDiff, builderIndex, stars);

    showResult(MESSAGES.winTitle, stars, builderRestart);
}


