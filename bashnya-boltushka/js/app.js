//  APP: точка входа. Выполняется последним — все модули уже готовы.


// 1. Подготовка: модули настраивают свои обработчики
initAuth();   // из auth.js — формы входа и регистрации, кнопка выхода


// 2. «main»
const remembered = localStorage.getItem(CURRENT_KEY);
if (remembered && getUsers()[remembered]) {
    enter(remembered);       // автологин запомненного игрока
} else {
    show('screen-auth');     // первого запуска — экран входа
}

$('btn-menu-nav').onclick = goHome;
$('btn-exit-game').onclick = goHome;

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        const btn = modal.querySelector('#btn-to-menu, #btn-stub-ok');//убрать заглушку
        if (btn) btn.click();
    } else if (running) {
        goHome();
    }
});