//  APP: точка входа. Выполняется последним — все модули уже готовы.


// 1. Подготовка: модули настраивают свои обработчики
initAuth();


// 2. «main»
const remembered = localStorage.getItem(CURRENT_KEY);
if (remembered && getUsers()[remembered]) {
    enter(remembered);       // автологин запомненного игрока
} else {
    show('screen-auth');// первого запуска - экран входа
}

$('btn-menu-nav').onclick = goHome;
$('btn-exit-game').onclick = goHome;

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;

    const modal = document.querySelector('.modal-overlay');
    
    if (modal) {
        const btn = modal.querySelector('#btn-to-menu, #btn-modal-close');
        if (btn) btn.click();
    } else if (running) {
        goHome();
    }
});

//режим проверяющего
function updateTeacherButton() {
    $('btn-teacher').textContent = teacherMode ? 'Режим преподавателя: вкл' : 'Режим преподавателя';
    $('btn-teacher').classList.toggle('active', teacherMode);
}

$('btn-teacher').onclick = () => {
    teacherMode = !teacherMode;
    localStorage.setItem(TEACHER_KEY, teacherMode ? '1' : '0');
    updateTeacherButton();

    //если открыт экран уровней - перерисуем карточки
    if (!$('screen-levels').classList.contains('hidden')) showLevels();
};

updateTeacherButton();

//показ правил
$('btn-rules').onclick = showRules;
//показ рейтинга
$('btn-rating').onclick = showRating;