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
        const opened = teacherMode || prevId === null || u.stars[prevId][i] > 0;

        const card = document.createElement('div');
        card.className = 'card level';

        if (opened) {
            card.innerHTML =
                '<h3>' + g.name + '</h3>' +
                '<p>' + g.desc + '</p>' +
                '<p class="stars">' + starsHtml(stars) + '</p>';
                
            card.onclick = () => {
                if (g.id === 'sentence') startSentenceGame(currentDiff, i);
                else if(g.id === 'hanoi') startHanoiGame(currentDiff,i);
                else if (g.id === 'builder') startBuilderGame(currentDiff, i);
            };
        } 
        else {
            card.classList.add('locked');
            card.innerHTML =
                '<h3>' + g.name + '</h3>' +
                '<p>' + g.desc + '</p>' +
                '<p class="stars">' + starsHtml(stars) + '</p>' +
                '<p> Пройдите эту игру на предыдущей сложности</p>';
        }

        box.appendChild(card);
    });

    show('screen-levels');
}

function showRules() {

    let html = '<h2>Правила</h2><p>' + RULES_GENERAL + '</p>';
    GAMES.forEach(g => {
        html += '<h3>' + g.name + '</h3><p>' + g.rules + '</p>';
    });
    openModal(html, true);
}
