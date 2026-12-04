//  AUTH: регистрация, вход, автологин-подготовка, выход из аккаунта


let user = null;// имя вошедшего игрока

// Правило имени: 3–15 символов, буквы (русские тоже), цифры, подчёркивание
const NAME_RE = /^[\wа-яё]{3,15}$/i;

function initAuth() {
  $('form-auth').onsubmit = e => {
    e.preventDefault();
    const name = $('auth-name').value.trim();
    const pass = $('auth-pass').value;
    const users = getUsers();

    //Проверяем формат
    if (!NAME_RE.test(name)) return $('auth-error').textContent = MESSAGES.nameRule;
    if (pass.length < 4)     return $('auth-error').textContent = MESSAGES.passRule;

    const existing = users[name];

    //Имя свободно → создаём запись и входим
    if (!existing) {
      users[name] = {
        password: pass,
        stars: { easy: [0, 0, 0], normal: [0, 0, 0], hard: [0, 0, 0] },
        times: { easy: [], normal: [], hard: [] }
      };
      saveUsers(users);
      enter(name);
      return;
    }

    //Имя занято, пароль верный - входим
    if (existing.password === pass) {
      enter(name);
      return;
    }

    //Имя занято, пароль неверный
    $('auth-error').textContent = MESSAGES.wrongPass;
  };

  $('btn-logout').onclick = () => {
    stopGame();
    localStorage.removeItem(CURRENT_KEY);
    user = null;
    $('header').classList.add('hidden');
    $('auth-name').value = $('auth-pass').value = '';
    $('auth-error').textContent = '';
    show('screen-auth');
  };
}

function enter(name) {
    localStorage.setItem(CURRENT_KEY, name);
    user = name;

    $('header').classList.remove('hidden');
    $('user-name').textContent = name;
    showMenu();
}