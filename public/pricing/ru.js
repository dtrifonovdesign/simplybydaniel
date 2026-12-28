// The Russian side of the pricing page, and the EN / RU slider that switches to it.
// Keys are the English text of an element (spaces collapsed); values are the Russian HTML that replaces its contents.
// If you change English wording in index.html, change the matching key here too, or that line stays in English.
(() => {
  const term = (key, text) => `<button class="term" type="button" data-term="${key}" aria-expanded="false">${text}</button>`;
  const none = '<span aria-hidden="true">—</span><span class="sr">Не входит</span>';

  const RU = {
    'Book a call': 'Записаться на звонок',
    'Pricing': 'Цены',
    'Pick a starting point.': 'Выберите, с чего начать.',
    'Four website packages, then an optional plan to keep it running. These are base prices and can change with the size of your project.':
      'Четыре пакета сайта и, по желанию, план поддержки. Это базовые цены, они могут меняться в зависимости от объёма проекта.',
    'Words with a gray dotted underline explain themselves. Hover, tap or tab to them.':
      'Слова с серым пунктирным подчёркиванием можно раскрыть: наведите курсор, нажмите или перейдите клавишей Tab.',
    'Your website': 'Ваш сайт',

    'Starter': 'Стартовый',
    'Business Starter': 'Бизнес Старт',
    'Full Business': 'Полный Бизнес',
    'Business VIP': 'Бизнес VIP',
    'A simple, polished page to get you online.': 'Простая, аккуратная страница, чтобы вы появились в интернете.',
    'For a business that needs a few pages and wants to keep its own hours and text current.':
      'Для бизнеса, которому нужно несколько страниц и возможность самому обновлять часы работы и тексты.',
    'The complete site, built to be found and easy to run.': 'Полноценный сайт, который легко найти и легко вести.',
    'Built around the job, with everything unlocked and extra attention after launch.':
      'Под ваш проект: открыты все возможности и больше внимания после запуска.',
    'Custom': 'Индивидуально',
    '$1,999+Depending on the job': '$1,999+<small>Зависит от проекта</small>',

    'or rent it for $69 a month': 'или в аренду за <b>$69</b> в месяц',
    'or rent it for $149 a month': 'или в аренду за <b>$149</b> в месяц',
    'or rent it for $199 a month': 'или в аренду за <b>$199</b> в месяц',
    'or rent it from $269 a month': 'или в аренду от <b>$269</b> в месяц',
    'Own it or rent it': 'Купить или арендовать',
    'Buy your website once and it\'s yours. Or rent the same package by the month, with hosting and Basic Care included. Cancel any time, and the site goes offline at the end of the month you\'ve paid for. Your domain, logo, words and photos stay yours. VIP Visibility is a separate plan, apart from the 3 months that come with Business VIP.':
      'Оплатите сайт один раз, и он ваш. Или арендуйте тот же пакет помесячно: хостинг и план «Базовый уход» уже включены. Отменить можно в любой момент, и сайт отключится в конце оплаченного месяца. Ваш домен, логотип, тексты и фотографии остаются вашими. «VIP-Видимость» — отдельный план, не считая 3 месяцев, которые входят в «Бизнес VIP».',
    'Special feature ideas': 'Идеи особых функций',
    'See what your site could do': 'Что может ваш сайт',
    'Business Starter includes 1, Full Business includes 2 and Business VIP is unlimited.': 'В «Бизнес Старт» входит 1, в «Полный Бизнес» — 2, в «Бизнес VIP» — без ограничений.',
    'Some, like the chat assistant or text alerts, have small running costs from outside services. Have another idea? Ask.': 'У некоторых, например у чат-помощника или СМС, есть небольшие расходы на сторонние сервисы. Есть своя идея? Спросите.',
    'Special feature ideas See what your site could do': 'Идеи особых функций <span>Что может ваш сайт</span><i class="chev" aria-hidden="true"></i>',
    'Answering customers': 'Ответы клиентам',
    'A chat assistant that answers from your business info': 'Чат-помощник, отвечающий по информации о вашем бизнесе',
    'Instant price estimator': 'Мгновенный расчёт цены',
    'A short quiz that points people to the right service': 'Короткий опрос, который подсказывает нужную услугу',
    'Search across your site': 'Поиск по сайту',
    'Quote requests with photo uploads': 'Заявки на расчёт с загрузкой фото',
    'Showing your work': 'Показать вашу работу',
    'Before and after slider': 'Слайдер «до и после»',
    'Photo gallery you can filter': 'Фотогалерея с фильтрами',
    '3D product viewer': '3D-просмотр товара',
    'Service area map': 'Карта зоны обслуживания',
    'Review showcase': 'Витрина отзывов',
    'Motion, video and sound': 'Анимация, видео и звук',
    'Animated logo intro': 'Анимированное появление логотипа',
    'Scroll animations': 'Анимации при прокрутке',
    'Short animated promo video': 'Короткий анимированный промо-ролик',
    'Natural-voice audio versions of your pages': 'Аудиоверсии страниц с естественным голосом',
    'Voiceover for your promo video': 'Озвучка промо-ролика',
    'A custom jingle or sound effects': 'Свой джингл или звуковые эффекты',
    'A small interactive game or scene': 'Небольшая интерактивная игра или сцена',
    'Connections and time savers': 'Интеграции и экономия времени',
    'Google Calendar connection': 'Связь с Google Календарём',
    'Text or email alerts for new requests': 'СМС или письма о новых заявках',
    'Requests saved straight to a spreadsheet': 'Заявки сразу в таблицу',
    'Email newsletter sign-up': 'Подписка на рассылку',
    'Automatic replies to new inquiries': 'Автоответы на новые обращения',
    'Extras for regulars': 'Для постоянных клиентов',
    'Job or order status page': 'Страница статуса заказа',
    'Digital punch card': 'Электронная карта лояльности',
    'Waitlist': 'Лист ожидания',
    'Event sign-ups': 'Запись на мероприятия',
    'A second language': 'Второй язык',
    'Pages': 'Страницы',
    'Be found on Google': 'Поиск в Google',
    'Edit it yourself': 'Редактируйте сами',
    'Special features': 'Особые функции',
    '1 page': '1 страница',
    'Up to 3 main pages': 'До 3 основных страниц',
    'Up to 5 main pages': 'До 5 основных страниц',
    'As many as the project needs': 'Столько, сколько нужно проекту',
    'Basic SEO': term('basic-seo', 'Базовое SEO'),
    '—Not included': none,
    'Full SEO, uploaded to Google Search Console': `${term('full-seo', 'Полное SEO')} и загрузка в ${term('search-console', 'Google Search Console')}`,
    'A very simple admin portal for your hours and text': `Очень простая ${term('admin-simple', 'панель управления')} для часов работы и текстов`,
    '1 special feature': `1 ${term('special', 'особая функция')}`,
    'Full SEO plus a Google Business Profile audit': `${term('full-seo', 'Полное SEO')} и ${term('gbp-audit', 'аудит профиля компании в Google')}`,
    'A full admin portal, with seasonal themes': `Полная ${term('admin-full', 'панель управления')} с сезонными темами`,
    '2 special features': `2 ${term('special', 'особые функции')}`,
    'Full SEO, a Google Business Profile audit and a yearly SEO check-up': `${term('full-seo', 'Полное SEO')}, ${term('gbp-audit', 'аудит профиля компании в Google')} и ежегодная проверка SEO`,
    'A full admin portal, shaped to how your business works': `Полная ${term('admin-full', 'панель управления')}, настроенная под работу вашего бизнеса`,
    'Unlimited special features': `Неограниченные ${term('special', 'особые функции')}`,

    'VIP perks': 'VIP-привилегии',
    'Your own brand guidelines site See an example ↗':
      `<span>${term('guidelines', 'Собственный сайт с гайдлайном бренда')} <a class="eg" href="/guidelines/" target="_blank" rel="noopener">Пример (на английском) ↗</a></span>`,
    'Priority scheduling: your project goes to the front of the line': 'Приоритет в расписании: ваш проект идёт без очереди',
    'A quarterly check-in call about how the site is doing': 'Звонок раз в квартал о том, как работает сайт',
    'A strategy session before design starts': 'Стратегическая встреча до начала дизайна',
    'A basic business card design, ready to print': `Базовый ${term('bizcard', 'дизайн визитки')}, готовый к печати`,
    'A free yearly refresh of your homepage': 'Бесплатное обновление главной страницы раз в год',
    '3 months of VIP Visibility included': '3 месяца плана «VIP-Видимость» включены',
    'Every website also includes a 404 page, image alt text and a privacy policy.':
      `В каждый сайт также входят ${term('404', 'страница 404')}, ${term('alt', 'alt-тексты для изображений')} и политика конфиденциальности.`,

    'Keep it running': 'Поддержка',
    'Optional. Tap a plan to see what\'s inside and how it works.': 'По желанию. Нажмите на план, чтобы увидеть, что в нём и как он работает.',
    'Pay-Per-Update': 'Оплата за обновление',
    'Only pay when you need a change.': 'Платите, только когда нужно изменение.',
    '$25per update': '$25<small>за обновление</small>',
    'How it works': 'Как это работает',
    'Send me what you want changed.': 'Пришлите, что нужно изменить.',
    'I make it and you review it live.': 'Я вношу изменение, а вы проверяете его на сайте.',
    'You pay $25 for each update.': `Вы платите $25 за каждое ${term('update', 'обновление')}.`,
    'What counts as an update': 'Что считается обновлением',
    'Swap the photo at the top of your homepage': 'Заменить фото вверху главной страницы',
    'Swap that photo and change the headline above it': 'Заменить это фото и заголовок над ним',
    'Change a photo, a headline and a button': 'Изменить фото, заголовок и кнопку',
    '1 update': '1 обновление',
    '2 updates': '2 обновления',
    '3 updates': '3 обновления',
    'Each element you change counts as its own update.': `Каждый изменённый элемент — это отдельное ${term('update', 'обновление')}.`,
    'Good to know': 'Полезно знать',
    'Up to 3 updates a month. Best if your site rarely changes and you\'d rather not pay a monthly fee.':
      'До <b>3 обновлений в месяц</b>. Подходит, если сайт меняется редко и вы не хотите платить ежемесячно.',

    'Basic Care': 'Базовый уход',
    'Your site stays fresh and healthy.': 'Ваш сайт остаётся свежим и исправным.',
    '$29per month': '$29<small>в месяц</small>',
    'Send me a change any time.': 'Присылайте изменения в любое время.',
    'I make it, usually as a text or image swap.': 'Я вношу их — обычно это замена текста или картинки.',
    'I check the whole site still looks consistent.': 'Я проверяю, что весь сайт по-прежнему выглядит цельно.',
    'What\'s included': 'Что входит',
    'Regular text updates': 'Обычные правки текста',
    'New hours, a new price, a new phone number, a rewritten paragraph.': 'Новые часы работы, цена, номер телефона или переписанный абзац.',
    'Publishing your blog posts': 'Публикация ваших статей в блоге',
    'You write the post. I format it, add the pictures and put it live.': 'Вы пишете текст. Я оформляю его, добавляю картинки и публикую.',
    'Image changes': 'Замена изображений',
    'Replace a photo with a newer one, or add a photo to a page.': 'Заменить фото на новое или добавить фото на страницу.',
    'Consistency checks': term('consistency', 'Проверка единого стиля'),
    'I check that fonts, colors and spacing still match after every change.': 'После каждого изменения я проверяю, что шрифты, цвета и отступы совпадают.',
    'Analytics': term('analytics', 'Аналитика'),
    'A simple look at how many people visit and what they open.': 'Простая сводка: сколько людей заходит и что они открывают.',

    'Quarterly Care': 'Квартальный уход',
    'Basic Care, with updates once a quarter.': 'Базовый уход с обновлениями раз в квартал.',
    '$49per quarter': '$49<small>в квартал</small>',
    'It\'s everything in Basic Care, but your changes are gathered and done together once every three months. A good fit when your site changes a few times a year, not every week.':
      'Всё из «Базового ухода», но изменения копятся и вносятся вместе раз в три месяца. Подходит, если сайт меняется несколько раз в год, а не каждую неделю.',
    'Your year': 'Ваш год',
    'Q1One batch of updates': '<b>1 кв.</b>Один пакет обновлений',
    'Q2One batch of updates': '<b>2 кв.</b>Один пакет обновлений',
    'Q3One batch of updates': '<b>3 кв.</b>Один пакет обновлений',
    'Q4One batch of updates': '<b>4 кв.</b>Один пакет обновлений',
    'Text and image updates': 'Обновления текста и изображений',
    'The same as Basic Care.': 'Как в «Базовом уходе».',
    'Blog posts': 'Статьи в блоге',
    'Published for you, in the same batch.': 'Публикую за вас в том же пакете.',
    'Consistency checks and analytics': `${term('consistency', 'Проверка единого стиля')} и ${term('analytics', 'аналитика')}`,
    'Each quarter, with the update.': 'Каждый квартал, вместе с обновлением.',

    'VIP Visibility': 'VIP-Видимость',
    'Everything in Basic Care, plus help getting seen.': 'Всё из «Базового ухода» и помощь в том, чтобы вас замечали.',
    '$149per month': '$149<small>в месяц</small>',
    'Everything in Basic Care': 'Всё из «Базового ухода»',
    'Text, image and blog updates, plus checks and analytics.': 'Обновления текста, изображений и блога, проверки и аналитика.',
    'A monthly report on your SEO': 'Ежемесячный SEO-отчёт',
    'How you\'re showing up on Google and what to do next.': 'Как вас видно в Google и что делать дальше.',
    '10 social media posts a month': '10 постов для соцсетей в месяц',
    'A batch, ready at the start of every month.': 'Готовый набор в начале каждого месяца.',
    'Theme changes': 'Смена тем оформления',
    'Your site dresses up for holidays and more.': 'Ваш сайт наряжается к праздникам и не только.',
    'Featured on Simply': 'Место на сайте Simply',
    'A spot on the Simply website as a VIP Simply Member.': 'Ваш бизнес на сайте Simply в статусе VIP-участника.',
    'See an example': 'Посмотреть пример',
    'Social posts': 'Посты',
    'SEO report': 'SEO-отчёт',
    'Holiday themes': 'Праздничные темы',
    'Featured spot': 'Витрина',

    'Fresh out of the oven.': 'Только из печи.',
    'Photo postSaturday\'s cinnamon rolls are here until they\'re gone. Come early.': '<span class="kind">Фотопост</span>Субботние булочки с корицей — пока не разберут. Приходите пораньше.',
    '3 ways to enjoy sourdough': '3 способа насладиться хлебом на закваске',
    'Tips postToast it, dip it, or build the ultimate sandwich. Which one are you?': '<span class="kind">Советы</span>Поджарить, обмакнуть или собрать идеальный сэндвич. А вы что выберете?',
    'Meet the baker.': 'Знакомьтесь: пекарь.',
    'Behind the scenes5 a.m. starts and a lot of flour. Here\'s how a loaf is made.': '<span class="kind">За кулисами</span>Подъём в 5 утра и много муки. Вот как рождается буханка.',
    'Holiday orders open.': 'Праздничные заказы открыты.',
    'AnnouncementPre-order pies and boxes now. Pickup times fill up fast.': '<span class="kind">Объявление</span>Заказывайте пироги и наборы заранее. Время самовывоза разбирают быстро.',
    'A made-up bakery, to show the idea. You get 10 like these every month, with captions, ready to post.':
      'Пекарня выдуманная, для примера. Каждый месяц вы получаете 10 таких постов с подписями, готовых к публикации.',
    'March SEO report': 'SEO-отчёт за март',
    'visits from Google +18%': 'переходов из Google <span class="up">+18%</span>',
    'for "bakery near me" up from #7': 'по запросу «пекарня рядом» <span class="up">было #7</span>',
    'pages need attention': 'страницы требуют внимания',
    'Next month': 'В следующем месяце',
    'Add a photo and description to the catering page': 'Добавить фото и описание на страницу кейтеринга',
    'Shorten two page titles that get cut off on Google': 'Сократить два заголовка, которые Google обрезает',
    'Ask recent customers for reviews': 'Попросить недавних клиентов оставить отзывы',
    'Sample numbers. Your report uses your real ones.': 'Цифры для примера. В вашем отчёте будут настоящие.',
    'Everyday': 'Будни',
    'Book now': 'Записаться',
    'Christmas': 'Рождество',
    'Gift cards': 'Подарочные карты',
    'Valentine’s Day': 'День святого Валентина',
    'Order flowers': 'Заказать цветы',
    'Fall': 'Осень',
    'Seasonal menu': 'Сезонное меню',
    'Snowflakes for Christmas, hearts for Valentine’s Day, falling leaves in fall. Your site changes for the holiday, then switches back.':
      'Снежинки на Рождество, сердечки ко Дню святого Валентина, листопад осенью. Сайт меняется к празднику, а потом возвращается.',
    'VIP Simply Member · Chanhassen, MN': 'VIP-участник Simply · Чанхассен, Миннесота',
    'Visit their website ↗': 'Перейти на их сайт ↗',
    'How your business would appear on the Simply website.': 'Так ваш бизнес будет выглядеть на сайте Simply.',

    'Need something extra? Add-ons and extras': 'Нужно что-то ещё? <span>Дополнения</span><i class="chev" aria-hidden="true"></i>',
    'Extra page $100': 'Дополнительная страница <b>$100</b>',
    'Extra round of changes $75': 'Дополнительный круг правок <b>$75</b>',
    'Logo $300': 'Логотип <b>$300</b>',
    'Brand guidelines site $350': `<span>${term('guidelines', 'Сайт с гайдлайном бренда')}</span> <b>$350</b>`,
    'Social profiles $349': 'Профили в соцсетях <b>$349</b>',
    'Blog $250': 'Блог <b>$250</b>',
    'Online booking $100': 'Онлайн-запись <b>$100</b>',
    'Payment buttons $200': 'Кнопки оплаты <b>$200</b>',
    'Online store $700': 'Интернет-магазин <b>$700</b>',
    'Secure sign-in $600': 'Безопасный вход <b>$600</b>',
    'Saved data $400': 'Сохранение данных <b>$400</b>',
    'Need it fast? Rush work is 25% more.': 'Нужно срочно? Срочная работа — на 25% дороже.',
    'Domain management is the cost of the domain plus $30 a year, with free email forwarding.': 'Управление доменом: стоимость домена плюс $30 в год, с бесплатной переадресацией почты.',

    'Not sure which one fits?': 'Не уверены, что подойдёт?',
    'Tell me about your business on a short call and I\'ll point you to the right one.': 'Расскажите о своём бизнесе на коротком звонке, и я подскажу подходящий вариант.',
    '© 2026 Simply by Daniel · Back to Simply': '© 2026 Simply by Daniel · <a href="/">Назад на Simply</a>',
  };

  const card = (front, back) => `<div class="cardsx">
    <div class="bcx" style="background:#F4EEE3;color:#1A1816"><span class="lg"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M48 10H75A5 5 0 0 1 80 15V41A5 5 0 0 1 75 46H48A18 18 0 0 1 48 10Z" fill="#1A1816"/><path d="M52 54H25A5 5 0 0 0 20 59V85A5 5 0 0 0 25 90H52A18 18 0 0 0 52 54Z" fill="#B8935A"/></svg><b>Maple &amp; Main</b></span><small>${front}</small></div>
    <div class="bcx" style="background:#1A1816;color:#F4EEE3"><div class="who"><b>Sam Rivera</b><i>Владелец</i></div><div class="ct"><i>hello@maplemain.com</i><i>(555) 010-0123</i><i>maplemain.com</i></div><small>${back}</small></div>
    </div>`;
  const check = (ok, text, fix) => `<li><span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'}</span><span>${text}${fix ? `<small>${fix}</small>` : ''}</span></li>`;
  const portal = (extra) => `<div class="mini"><div class="bar">Ваш сайт <em>Админ</em></div>
    <label>Часы работы<span class="row2"><span class="field">Пн–Пт</span><span class="field">9:00–17:00</span></span></label>
    <label>Заголовок главной<span class="field">Свежий хлеб каждый день.</span></label>${extra}
    <span class="save">Сохранить</span><span class="live">Сразу появляется на сайте</span></div>`;

  // The pop-up explanations, read by the page script when the page is in Russian.
  window.RU_TERMS = {
    'basic-seo': ['Базовое SEO', '<p>Основа, благодаря которой Google понимает вашу страницу: ясный заголовок и описание, правильная структура, быстрая загрузка и удобство на телефоне.</p><p>Этого достаточно, чтобы вас находили по названию.</p>'],
    'full-seo': ['Полное SEO', '<p>Всё из базового SEO, плюс слова, которые ваши клиенты действительно ищут, заголовок и описание для каждой страницы, карта сайта и отправка сайта в Google, чтобы он о вас узнал.</p><p>Помогает появляться и по другим запросам, а не только по названию.</p>'],
    'search-console': ['Google Search Console', '<p>Бесплатный инструмент Google, который показывает, как сайт выглядит в поиске. Загрузка сайта туда сообщает Google о страницах, и их находят быстрее.</p>'],
    'admin-simple': ['Панель управления: простая', '<p>Закрытая страница, где вы сами меняете тексты и часы работы, никому не звоня. Выглядит так.</p>' + portal('')],
    'admin-full': ['Панель управления: полная', '<p>Всё из простой панели, плюс управление большей частью сайта и переключатель сезонных тем. Выглядит так.</p>' + portal('<label>Сезонная тема<span class="row2"><span class="field">Будни</span><span class="field">Зимние праздники</span></span></label>')],
    'special': ['Особые функции', '<p>То, что делается специально для вашего сайта и выходит за рамки обычных страниц: например, интерактивный инструмент или эффектная анимация, которая приносит пользу бизнесу.</p>'],
    'gbp-audit': ['Аудит профиля компании в Google', `<p>Проверка карточки, которую люди видят в Google Картах и поиске, со списком того, что исправить. Отчёт выглядит так.</p>
      <div class="mini audit"><div class="bar">Аудит профиля <em>Пример</em></div>
      <div class="score"><b>72</b><span>сейчас</span><span aria-hidden="true">→</span><b>94</b><span>после правок</span></div>
      <ul>${check(true, 'Название и телефон совпадают с сайтом')}${check(false, 'Не указаны часы в воскресенье', 'Исправить: добавить')}${check(false, 'Выбрана только 1 категория из 3', 'Исправить: добавить ещё 2')}${check(false, '4 фотографии', 'Цель: 10 и больше')}${check(true, 'Ссылка на сайт верная')}</ul></div>`],
    'guidelines': ['Сайт с гайдлайном бренда', `<p>Закрытый сайт со сводом правил вашего бренда: логотип и как его использовать, цвета с точными кодами, шрифты и стиль. Ему может следовать любой, кто работает с брендом: типография, изготовитель вывесок или новый дизайнер.</p>
      <div class="mini"><div class="bar">Гайдлайн бренда <em>Версия 1.0</em></div>
      <span class="sws"><i style="background:#1A1816"></i><i style="background:#3D5A80"></i><i style="background:#98C1A4"></i><i style="background:#B8935A"></i><i style="background:#F4EEE3;box-shadow:inset 0 0 0 1px rgba(26,24,22,.2)"></i></span>
      <ul class="audit">${check(true, 'Версии логотипа и охранное поле')}${check(true, 'Цвета с кодами HEX, RGB и CMYK')}${check(true, 'Шрифты и размеры')}${check(true, 'Что можно и чего нельзя')}${check(true, 'Ваши файлы, готовые к скачиванию')}</ul></div>`],
    'bizcard': ['Дизайн визитки', card('Лицо', 'Оборот') + '<p class="samplenote2">Образец для выдуманного бизнеса.</p>'],
    'update': ['Обновление', '<p>Любое существенное изменение дизайна или макета сайта.</p><p>Каждый изменённый элемент считается отдельным обновлением. Заменить фото и заголовок — это 2 обновления.</p>'],
    'consistency': ['Проверка единого стиля', '<p>После изменений я просматриваю сайт, чтобы он по-прежнему выглядел как один бренд: те же шрифты, цвета и отступы, ничего не сломано и не съехало.</p>'],
    'analytics': ['Аналитика', '<p>Простая сводка о том, как люди пользуются сайтом: сколько их, откуда они приходят и какие страницы открывают.</p>'],
    '404': ['Страница 404', '<p>Дружелюбная страница для тех, кто попал по несуществующей ссылке, чтобы они вернулись на сайт, а не упёрлись в тупик.</p>'],
    'alt': ['Alt-тексты изображений', '<p>Короткое описание каждой картинки. Помогает тем, кто пользуется программами чтения с экрана, и помогает Google понимать изображения.</p>'],
  };

  const KEY = 'simply-pricing-lang';
  const flat = (s) => s.replace(/\s+/g, ' ').trim();
  const originals = new Map();
  const english = document.title;
  const box = document.querySelector('.lang');

  // Outermost match wins: once a block is translated its children are gone, so they are skipped.
  function toRussian() {
    document.querySelectorAll('body > header *, main *, body > footer, body > footer *').forEach((el) => {
      if (!el.isConnected || el.closest('.lang, svg')) return;
      const key = flat(el.textContent);
      if (!Object.prototype.hasOwnProperty.call(RU, key)) return;
      // A bare term button keeps its own tag; only its words change.
      const html = el.matches('.term') ? RU[key].replace(/^<button[^>]*>|<\/button>$/g, '') : RU[key];
      // Skip wrappers whose translation is itself the element's only child (a dd holding one term button).
      if (el.children.length === 1 && el.firstElementChild.matches('.term') && flat(el.firstElementChild.textContent) === key) return;
      originals.set(el, el.innerHTML);
      // The top bar is tight on phones, so its button gets the short wording.
      el.innerHTML = key === 'Book a call' && el.closest('body > header') ? 'Записаться' : html;
    });
  }
  function toEnglish() {
    originals.forEach((html, el) => { el.innerHTML = html; });
    originals.clear();
  }

  function set(lang, remember) {
    const ru = lang === 'ru';
    if (ru !== (document.documentElement.lang === 'ru')) ru ? toRussian() : toEnglish();
    document.documentElement.lang = ru ? 'ru' : 'en';
    document.title = ru ? 'Цены | Simply by Daniel' : english;
    box.dataset.lang = ru ? 'ru' : 'en';
    box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); // close an open explanation
    if (remember) try { localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked */ }
  }

  box.addEventListener('click', (e) => { const b = e.target.closest('[data-set]'); if (b) set(b.dataset.set, true); });

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  const asked = new URLSearchParams(location.search).get('lang');
  if ((asked || saved) === 'ru') set('ru', false);
})();
