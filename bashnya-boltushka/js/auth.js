//  AUTH: регистрация, вход, автологин-подготовка, выход из аккаунта


let user = null;// имя вошедшего игрока — глобальный контекст
let hello = '';// строка приветствия для меню

// Правило имени: 3–15 символов, буквы (русские тоже), цифры, подчёркивание
const NAME_RE = /^[\wа-яё]{3,15}$/i;

function initAuth() {
  //Вкладки Вход / Регистрация
  document.querySelectorAll('#auth-tabs .tab').forEach(tab => {
    tab.onclick = () => {
        document.querySelectorAll('#auth-tabs .tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        $('form-login').classList.toggle('hidden', tab.dataset.tab !== 'login');
        $('form-register').classList.toggle('hidden', tab.dataset.tab !== 'register');
    };
  });

  $('form-register').onsubmit = e => {
    e.preventDefault();
    const name = $('reg-name').value.trim();
    const pass = $('reg-pass').value;
    const users = getUsers();

    if (!NAME_RE.test(name)) return $('reg-error').textContent = MESSAGES.nameRule;
    if (pass.length < 4)     return $('reg-error').textContent = MESSAGES.passRule;
    if (users[name])         return $('reg-error').textContent = MESSAGES.nameTaken;

    users[name] = {
        password: pass,
        createdAt: new Date().toISOString().slice(0, 10),
        lastVisit: null,
        stars: { easy: [0, 0, 0], normal: [0, 0, 0], hard: [0, 0, 0] }
    };
    saveUsers(users);
    enter(name);
  };

  $('form-login').onsubmit = e => {
    e.preventDefault();
    const name = $('login-name').value.trim();
    const u = getUsers()[name];

    if (!u) return $('login-error').textContent = MESSAGES.noUser;

    if (u.password !== $('login-pass').value)
        return $('login-error').textContent = MESSAGES.badPass;

    enter(name);
  };


  $('btn-logout').onclick = () => {
        stopGame();
        localStorage.removeItem(CURRENT_KEY);
        user = null;
        $('header').classList.add('hidden');
        $('login-name').value = $('login-pass').value = '';
        $('login-error').textContent = '';
        $('reg-name').value = $('reg-pass').value = '';
        $('reg-error').textContent = '';
        show('screen-auth');
    };
}

function enter(name) {
    
    const users = getUsers();
    hello = users[name].lastVisit ? MESSAGES.helloBack : MESSAGES.helloNew;
    users[name].lastVisit = new Date().toISOString().slice(0, 10);
    saveUsers(users);
    localStorage.setItem(CURRENT_KEY, name);
    user = name;

    $('header').classList.remove('hidden');
    $('user-name').textContent = name;
    showMenu();
}