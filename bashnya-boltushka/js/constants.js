//  КОНСТАНТЫ

//Ключи localStorage
const USERS_KEY = 'bashnya_users';//все пользователи
const CURRENT_KEY = 'bashnya_current';//текущий пользователь
const TEACHER_KEY = 'bashnya_teacher';

//Оформление колец
const RING_COLORS = ['#d4a31b', '#C2823F', '#6e00fd', '#9A6A8C', '#f503a4', '#aa1717'];

//Сложности
const DIFFICULTIES = [
    { id: 'easy',   name: 'Лёгкий' },
    { id: 'normal', name: 'Средний'},
    { id: 'hard',   name: 'Сложный'}
];

//Уровни под сложностью: 3 мини-игры
const GAMES = [
    { id: 'sentence', name: 'Дождь слов',      desc: 'Ловите падающие слова и собирайте предложение',
      rules: 'Вверху показан перевод предложения. Сверху падают кольца с английскими словами. Кликайте по словам предложения по порядку, и верное кольцо встанет в башню. Неверный клик считается ошибкой. Ледяное кольцо замораживает падение, золотое добавляет время. Соберите всё предложение, пока не вышло время.' },
    { id: 'hanoi',    name: 'Ханойские башни', desc: 'Перенесите пирамидку колец на другой стержень',
      rules: 'Перетащите мышью все кольца на стержень с надписью «сюда». Двигать можно только верхнее кольцо, и нельзя класть его на кольцо меньше. Чем меньше ходов, тем больше звёзд.' },
    { id: 'builder',  name: 'Строитель',       desc: 'Стройте башню: этаж не должен быть шире нижнего',
      rules: 'Зажмите пробел: блок начнёт расти и сужаться. Отпустите пробел, когда блок не шире нижнего этажа, но и не слишком узкий. Ошибка отнимает жизнь, три ошибки означают проигрыш. Постройте все этажи, пока не вышло время.' }
];

const RULES_GENERAL = 'У каждой игры есть лимит времени. За прохождение даются звёзды. Игра открывается на следующей сложности, когда пройдена на предыдущей.';

// Версий (вариантов) у каждого уровня — для реиграбельности
const VARIANTS_COUNT = 20;

//Запасные слова для игры «Дождь слов» (мусор в общем пуле)
const EXTRA_WORDS = ['cat', 'run', 'big', 'red', 'and', 'but', 'with', 'apple',
  'happy', 'water', 'table', 'in', 'yesterday', 'beautiful', 'tomorrow',
  'morning', 'friend', 'city', 'green', 'me', 'always', 'small', 'lunch', 'tree'];

//Настройки мини-игры 1 «Дождь слов» по сложностям
// speed — скорость падения (px/с), interval — каждые сколько секунд новое кольцо,
// wait — макс. ожидание нужного слова (сек), freeze — длительность заморозки (сек)
const SENTENCE_SETTINGS = {
    easy:   { speed: 90,  interval: 1.0, wait: 3,   freeze: 4, time: 20 },
    normal: { speed: 140, interval: 0.9, wait: 3.5, freeze: 3, time: 30 },
    hard:   { speed: 190, interval: 0.8, wait: 4,   freeze: 2.5, time: 40 }
};

//Настройки игры 2 «Ханойские башни»
// rings — число колец, time — лимит времени (сек), optimum = 2^n − 1 ходов
const HANOI_SETTINGS = {
    easy:   { rings: 4, time: 4 * 60, optimum: 15 },
    normal: { rings: 5, time: 5 * 60, optimum: 31},
    hard:   { rings: 6, time: 6 * 60, optimum: 63 }
};

// Вид колец в ханое (px): ширина самого узкого кольца, прибавка на размер, шаг по высоте
const HANOI_VIEW = { minW: 100, wStep: 34, step: 38 };

//  ДАННЫЕ ДЛЯ ИГРЫ 1: предложения, 20 версий на сложность
//  easy — 4 слова, normal — 6 слов, hard — 8 слов

const SENTENCES = {
    easy: [
        { ru: 'Я люблю читать', en: 'I like to read' },
        { ru: 'Она ходит в школу', en: 'She goes to school' },
        { ru: 'Кот спит', en: 'The cat is sleeping' },
        { ru: 'Я пью горячий чай', en: 'I drink hot tea' },
        { ru: 'Мы живём в Москве', en: 'We live in Moscow' },
        { ru: 'Он хорошо играет в футбол', en: 'He plays football well' },
        { ru: 'Моей сестре нравится музыка', en: 'My sister likes music' },
        { ru: 'Солнце яркое', en: 'The sun is bright' },
        { ru: 'Она читает много книг', en: 'She reads many books' },
        { ru: 'Собака бегает быстро', en: 'The dog runs fast' },
        { ru: 'Я ем яблоко', en: 'I eat an apple' },
        { ru: 'Мой друг добрый', en: 'My friend is kind' },
        { ru: 'Мы едем на автобусе', en: 'We go by bus' },
        { ru: 'Птицы поют песни', en: 'The birds sing songs' },
        { ru: 'Я люблю мою семью', en: 'I love my family' },
        { ru: 'Мы смотрим телевизор вместе', en: 'We watch TV together' },
        { ru: 'Мой папа водит машину аккуратно', en: 'My father drives carefully' },
        { ru: 'Дети любят мороженое', en: 'Children like ice cream' },
        { ru: 'Сад красивый', en: 'The garden is beautiful' },
        { ru: 'Я иногда пишу письма', en: 'I write letters sometimes' }
    ],
    normal: [
        { ru: 'У моего брата есть большая собака', en: 'My brother has a big dog' },
        { ru: 'Она ходит в школу каждый день', en: 'She goes to school every day' },
        { ru: 'Мы часто играем в футбол после школы', en: 'We often play football after school' },
        { ru: 'Мне нравится читать интересные книги', en: 'I like to read interesting books' },
        { ru: 'Моя мама готовит вкусный ужин', en: 'My mother cooks a tasty dinner' },
        { ru: 'Они живут в маленьком городе', en: 'They live in a small town' },
        { ru: 'Я обычно пью чай с молоком', en: 'I usually drink tea with milk' },
        { ru: 'Мой папа работает в банке', en: 'My father works in a bank' },
        { ru: 'Мы часто навещаем нашу дорогую бабушку', en: 'We often visit our dear grandmother' },
        { ru: 'Мои друзья любят плавать летом', en: 'My friends like swimming in summer' },
        { ru: 'Наш учитель очень хорошо говорит по-английски', en: 'Our teacher speaks English very well' },
        { ru: 'Я делаю уроки каждый вечер', en: 'I do my homework every evening' },
        { ru: 'Вчера мы смотрели интересный фильм', en: 'Yesterday we watched an interesting film' },
        { ru: 'Поезд прибывает утром', en: 'The train arrives in the morning' },
        { ru: 'Мой кот спит на диване', en: 'My cat sleeps on the sofa' },
        { ru: 'Они гуляют в парке вместе', en: 'They walk in the park together' },
        { ru: 'Я хочу новый синий велосипед', en: 'I want a new blue bike' },
        { ru: 'Наш учитель даёт нам интересные задания', en: 'Our teacher gives us interesting tasks' },
        { ru: 'Дети играют во дворе', en: 'The children play in the yard' },
        { ru: 'Погода тёплая и солнечная', en: 'The weather is warm and sunny' }
    ],
    hard: [
        { ru: 'Мои друзья часто играют в футбол после уроков', en: 'My friends often play football after the lessons' },
        { ru: 'Она ездит в школу на автобусе каждое утро', en: 'She goes to school by bus every morning' },
        { ru: 'Мне нравится читать интересные книги о космосе', en: 'I like to read interesting books about space' },
        { ru: 'Моя семья любит проводить лето в деревне', en: 'My family likes spending summer in the village' },
        { ru: 'Дети играют в интересную игру на улице', en: 'The children are playing an interesting game outside' },
        { ru: 'Мы обычно навещаем бабушку и дедушку каждое воскресенье', en: 'We usually visit our grandparents every Sunday afternoon' },
        { ru: 'Он никогда не забывает позвонить своей маме', en: 'He never forgets to call his dear mother' },
        { ru: 'Моя сестра хочет когда-нибудь стать врачом', en: 'My sister wants to become a doctor someday' },
        { ru: 'Мы обычно ужинаем вместе в семь часов', en: 'We usually have dinner together at seven o\'clock' },
        { ru: 'Студенты готовятся к важному экзамену', en: 'The students are preparing for an important exam' },
        { ru: 'Летом папа возит нас на озеро', en: 'In summer dad drives us to the lake' },
        { ru: 'Она всегда помогает младшему брату с уроками', en: 'She always helps her little brother with homework' },
        { ru: 'В нашей школьной библиотеке много интересных старых книг', en: 'Our school library has many interesting old books' },
        { ru: 'Я люблю слушать музыку перед сном', en: 'I like to listen to music before bed' },
        { ru: 'Они собираются построить большой дом', en: 'They are going to build a big house' },
        { ru: 'Моя бабушка всегда печёт очень вкусные яблочные пироги', en: 'My grandmother always bakes very tasty apple pies' },
        { ru: 'После ужина мы часто гуляем в парке', en: 'After dinner we often walk in the park' },
        { ru: 'Поезд из Москвы прибывает в девять часов', en: 'The train from Moscow arrives at nine o\'clock' },
        { ru: 'Мой лучший друг живёт в большом городе', en: 'My best friend lives in a big city' },
        { ru: 'Мы учим английский, чтобы путешествовать по миру', en: 'We are learning English to travel the world' }
    ]
};


//Правила начисления звёзд по числу ошибок
const STARS_RULES = { max: 3, twoStarMistakes: 2 };
const STAR_IMG = 'images/star.png';


const MESSAGES = {
    helloNew: 'Добро пожаловать',
    helloBack: 'С возвращением',
    nameRule: 'Имя: 3–15 символов (буквы, цифры, _)',
    passRule: 'Пароль: минимум 4 символа',
    nameTaken: 'Это имя уже занято',
    noUser: 'Пользователь не найден',
    badPass: 'Неверный пароль',
    winTitle: 'Уровень пройден!',
    loseTitle: 'Время вышло!',
    loseBuilder: 'Башня рухнула!',
    timeLeft: 'Время: '
};

//  ИГРА 3 «СТРОИТЕЛЬ»
// floors - сколько этажей нужно построить(без фундамента)
// period - за сколько секунд блок успевает вырасти и сузиться один раз
// minShare - какую долю ширины нижнего этажа блок должен иметь минимум, иначе можно заспамить пробел и это чит
// firstWidthShare - ширина фундамента как доля ширины игрового поля
// time - лимит времени в секундах
const BUILDER_SETTINGS = {
    easy:   { floors: 4,  period: 2.4, minShare: 0.70, firstWidthShare: 0.40, time: 60 },
    normal: { floors: 6,  period: 1.9, minShare: 0.75, firstWidthShare: 0.32, time: 90 },
    hard:   { floors: 9, period: 1.7, minShare: 0.78, firstWidthShare: 0.25, time: 120 }
};

// Блок пульсирует между этими долями ширины нижнего этажа
const BUILDER_PULSE = { low: 0.5, high: 1.2 };

// У каждого этажа своя скорость: период меняется не больше чем на этот процент (0.08 = 8%)
const BUILDER_SPEED_SPREAD = 0.08;

// Сколько ошибок можно сделать (три ошибки — проигрыш)
const BUILDER_MAX_MISTAKES = 3;

// Размеры в пикселях: самая большая высота этажа, запас под висящий блок и зазор над башней
const BUILDER_VIEW = { maxFloorHeight: 44, topReserve: 40, hangGap: 5 };
