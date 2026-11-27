//  MENU: выбор сложности, затем уровни (тип 1.2 из методички)


let currentDiff = null; // выбранная сложность, id из DIFFICULTIES

// Экран выбора сложности. Вызывается из auth.js после входа
function showMenu() {
    currentDiff = null;
    $('hello').textContent = hello + ', ' + user + '!';

    const box = $('difficulty-list');
    box.innerHTML = '';

    DIFFICULTIES.forEach(d => {
        const card = document.createElement('div');
        card.className = 'card level';
        card.innerHTML = '<h3>' + d.name + '</h3>';
        card.onclick = () => { currentDiff = d.id; showLevels(); };
        box.appendChild(card);
    });

    show('screen-difficulty');
}

// Экран уровней выбранной сложности
function showLevels() {
    const d = DIFFICULTIES.find(x => x.id === currentDiff);
    const dIndex = DIFFICULTIES.findIndex(x => x.id === currentDiff);
    const u = getUsers()[user];

    $('levels-title').textContent = d.name + ': выберите уровень';

    const box = $('levels-list');
    box.innerHTML = '';

    GAMES.forEach((g, i) => {
        const stars = u.stars[currentDiff][i];

        // Лёгкий уровень открыт всегда; остальные — если та же игра
        // на предыдущей сложности пройдена хотя бы на одну звезду
        const prevId = dIndex > 0 ? DIFFICULTIES[dIndex - 1].id : null;
        const opened = prevId === null || u.stars[prevId][i] > 0;

        const card = document.createElement('div');
        card.className = 'card level';

        if (opened) {
            card.innerHTML =
                '<h3>' + g.name + '</h3>' +
                '<p>' + g.desc + '</p>' +
                '<p class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p>';
                
            card.onclick = () => {
                if (g.id === 'sentence') startSentenceGame(currentDiff, i);
                else if(g.id === 'hanoi') startHanoiGame(currentDiff,i);
                else showStub(g.name);
            };
        } else {
            card.classList.add('locked');
            card.innerHTML =
                '<h3>' + g.name + '</h3>' +
                '<p>' + g.desc + '</p>' +
                '<p class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p>' +
                '<p>🔒 Пройдите эту игру на предыдущей сложности</p>';
        }

        box.appendChild(card);
    });

    show('screen-levels');
}

// Заглушка для игры 3 (пока в разработке)
function showStub(name) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML =
        '<div class="modal">' +
        '<h2>' + name + '</h2>' +
        '<p>Мини-игра в разработке — появится на следующем этапе.</p>' +
        '<div class="row"><button class="btn" id="btn-stub-ok">Понятно</button></div>' +
        '</div>';
    document.body.appendChild(overlay);
    $('btn-stub-ok').onclick = () => overlay.remove();
}
