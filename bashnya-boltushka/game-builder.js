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

function startBuilderGame(diff, i){
    builderDiff = diff;
    builderIndex = i;
    builderSettings = BUILDER_SETTINGS[diff];
    builderFloorsToBuild = builderSettings.floors;
    builderFloorsDone=0;
    builderMistakes = 0;
    builderWidths = [];

    //Постройка игрвого поля
    builderField = document.createElement('div');
    builderField.id = 'builder-field';
    builderField.className = 'play-field';
    
    builderInfo = document.createElement('div');
    builderInfo.id = 'field-info';
    builderField.appendChild(builderInfo);

    $('gamearea').innerHTML= '';
    $('gamearea').appendChild(builderField);

    $('game-title').textContent = Games[2].name + ' · уровень ' + (i+1);
    $('game-hint').textContent = 'Зажмите пробел, отпустите — блок не шире этажа под ним';

    show('screen-game');//Вывод собраного результаа

    const rows = builderFloorsToBuild + 2;
    builderFloorHeight = Math.min(BUILDER_VIEW.maxFloorHeight,Math.floor((builderField.clientHeight - BUILDER_VIEW.topReserve) / rows));//Высота этажа.

    //Задаём фундамет
    const foundationWidth = Math.round(builderField.clientWidth * builderSettings.firstWidthShare);//ширина фундамента
    builderWidths.push(foundationWidth);
    drawFloor(0, foundationWidth, builderRandomColor());

    createHangingBlock();
    updateBuilderInfo();

    function restart() {
        startBuilderGame(diff, i);
    }

    function onTimeOut() {
        running = false;
        showResult(MESSAGES.loseTitle, 0, restart);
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
    builderBlock = drawFloor(floorNumber, builderBlockWidth, builderRandomColor());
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
    builderInfo.textContent = 'Этаж: ' + builderFloorsDone + ' из ' + builderFloorsToBuild +'   Жизни: ' + '♥'.repeat(livesLeft) + '♡'.repeat(builderMistakes);
}

function builderRandomColor() {
    return RING_COLORS[Math.floor(Math.random() * RING_COLORS.length)];
}

