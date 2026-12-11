/* ============================================================
   НАСТРОЙКИ ПЛИТОК «РАБОТА + ЖИЗНЬ»
   Этот файл удобно править через CRM: откройте главную с ?crm,
   включите «Работа + Жизнь», меняйте размеры кнопками на плитках
   и нажмите «Скачать v4-tiles-data.js» — скачанный файл положите
   в папку assets вместо этого.

   Сетка — 12 колонок, клетки квадратные.
     w — ширина в клетках (12 — на всю ширину), h — высота в клетках.
     Телефон 2×4, портрет 3×4, квадрат 3×3, альбом 4×3, широкая 6×3.
   img — картинка из assets (необязательно). Каждая картинка — отдельная плитка.
   fit — "cover" (заполнить, по умолчанию) или "contain" (вписать целиком).

   Пример — керамика с двумя работами:
     ceramics:[{w:3,h:4,img:"assets/ceramics-1.webp"},{w:3,h:4,img:"assets/ceramics-2.webp"}],
============================================================ */
const V4_TILES = {
  site:[{w:12,h:5}],
  assist:[{w:3,h:5}],
  shtang:[{w:3,h:5}],
  ceramics:[{w:3,h:5}],
  rwb:[{w:3,h:5}],
  mts:[{w:6,h:4}],
  medsi:[{w:12,h:6,img:"assets/ru-medsi-One-visual-style.webp",fit:"contain"}],
  sberpravo:[{w:3,h:4}],
  birman:[{w:4,h:6}],
  vtb:[{w:4,h:6}],
  loko:[{w:4,h:6}],
  zephyr:[{w:12,h:5}],
  mda:[{w:3,h:5}],
  freelance:[{w:3,h:5}],
  gym:[{w:3,h:5}],
  photo:[{w:3,h:5}],
  waiter:[{w:6,h:4}],
  camp:[{w:3,h:4}],
  photoshop:[{w:3,h:4}],
  build:[{w:4,h:6}],
  graffiti:[{w:4,h:6}],
  ksu:[{w:4,h:6}],
  school:[{w:12,h:5}],
  born:[{w:3,h:5}],
  "w:medsi-cab":[{w:8,h:5,video:"assets/medsi/schedule-loop.mp4?v=in-window-notices",poster:"assets/medsi/schedule-loop-poster.png?v=in-window-notices",videoMobile:"assets/medsi/schedule-loop-720.mp4?v=in-window-notices"}],
  "w:medsi-app":[{w:4,h:5,video:"assets/medsi/diagnostics-closed-loop-v9.mp4",poster:"assets/medsi/diagnostics-closed-loop-v6-poster.jpg"}],
  "w:medsi-pharm":[{w:4,h:5,video:"assets/medsi/pharmacy-checkout/pharmacy-preview-paid-check.mp4",poster:"assets/medsi/pharmacy-checkout/pharmacy-poster.jpg"}],
  "w:medsi-ehr":[{w:8,h:5,video:"assets/medsi/ehr-motion-preview.mp4?v=dashboard-loop-2",poster:"assets/medsi/ehr-motion-poster.jpg?v=dashboard-loop-2"}],
  "w:sber-video":[{w:8,h:5,video:"assets/sberlegal-demo-720.mp4",poster:"assets/sberlegal-demo-poster.jpg"}],
  "w:sber-app":[{w:7,h:4,motion:"sber-app"}],
  "w:wb-seller":[{w:12,h:2}],
  "w:sber-search":[{w:4,h:5,motion:"sber-search",video:"assets/sber/chat-typing-bubble-loop.mp4",poster:"assets/sber/chat-typing-bubble-poster.png"}],
  "w:wb-promo":[{w:5,h:4}],
  "w:wb-prices":[{w:6,h:4}],
  "w:medsi-doctor":[{w:3,h:4}],
  "w:sber-menu":[{w:4,h:6}],
  "w:sber-flow":[{w:4,h:6}],
  "w:sber-landing":[{w:12,h:5}],
  "w:vtb":[{w:3,h:4}],
  "w:loko":[{w:4,h:6}],
  "w:zephyr-1":[{w:3,h:5}],
  "w:zephyr-2":[{w:6,h:4}],
  "w:zephyr-3":[{w:3,h:4}],
  "w:freelance-1":[{w:3,h:4}],
  "w:edu-1":[{w:4,h:6}]
};

/* порядок плиток (меняется перетаскиванием в CRM) */
const V4_TILES_ORDER = {"work":["w:medsi-cab:0","w:medsi-app:0","w:medsi-pharm:0","w:medsi-ehr:0","w:sber-video:0","w:sber-app:0","w:wb-seller:0","w:sber-search:0","w:wb-promo:0","w:wb-prices:0","w:medsi-doctor:0","w:sber-menu:0","w:sber-flow:0","w:sber-landing:0","w:vtb:0","w:loko:0","w:zephyr-1:0","w:zephyr-2:0","w:zephyr-3:0","w:freelance-1:0","w:edu-1:0"],"life":["site:0","assist:0","shtang:0","ceramics:0","rwb:0","mts:0","medsi:0","sberpravo:0","birman:0","vtb:0","loko:0","zephyr:0","mda:0","freelance:0","gym:0","photo:0","waiter:0","camp:0","photoshop:0","build:0","graffiti:0","ksu:0","school:0","born:0"]};

const V4_WORK_TILES = [
  {
    "id": "medsi-cab",
    "co": "Medsi",
    "ti": {
      "ru": "Расписание",
      "en": "Schedule"
    },
    "href": "case-medsi.html#schedule"
  },
  {
    "id": "medsi-ehr",
    "co": "Medsi",
    "ti": {
      "ru": "Запись о приёме в ЭМК",
      "en": "Visit note in the EHR"
    },
    "href": "case-medsi.html#dashboard"
  },
  {
    "id": "sber-video",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Как проходит заказ",
      "en": "How an order works"
    },
    "href": "case-sberpravo.html#video"
  },
  {
    "id": "wb-promo",
    "co": "Wildberries",
    "ti": {
      "ru": "Акции WB",
      "en": "WB promotions"
    },
    "href": "case-rwb.html#wbpromo"
  },
  {
    "id": "wb-seller",
    "co": "Wildberries",
    "ti": {
      "ru": "Акции селлера",
      "en": "Seller promotions"
    },
    "href": "case-rwb.html#sellerpromo"
  },
  {
    "id": "wb-prices",
    "co": "Wildberries",
    "ti": {
      "ru": "Цены и скидки",
      "en": "Prices and discounts"
    },
    "href": "case-rwb.html#prices"
  },
  {
    "id": "medsi-app",
    "co": "Medsi",
    "ti": {
      "ru": "Запись на диагностику",
      "en": "Booking a diagnostic exam"
    },
    "href": "case-medsi.html#flow-video"
  },
  {
    "id": "medsi-doctor",
    "co": "Medsi",
    "ti": {
      "ru": "Выбор врача",
      "en": "Choosing a doctor"
    },
    "href": "case-medsi.html#doctor"
  },
  {
    "id": "medsi-pharm",
    "co": "Medsi",
    "ti": {
      "ru": "Аптека",
      "en": "Pharmacy"
    },
    "href": "case-medsi.html#pharmacy-video"
  },
  {
    "id": "sber-menu",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Меню и заказы",
      "en": "Menu and orders"
    },
    "href": "case-sberpravo.html#menu"
  },
  {
    "id": "sber-flow",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Путь юзера",
      "en": "User flow"
    },
    "href": "case-sberpravo.html#flow"
  },
  {
    "id": "sber-landing",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Лендинг",
      "en": "Landing"
    },
    "href": "case-sberpravo.html#landing"
  },
  {
    "id": "sber-app",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Приложение",
      "en": "App"
    },
    "href": "case-sberpravo.html#app"
  },
  {
    "id": "vtb",
    "co": {
      "ru": "ВТБ Банк",
      "en": "VTB Bank"
    },
    "ti": {
      "ru": "ВТБ Банк",
      "en": "VTB Bank"
    },
    "href": "case-vtb.html"
  },
  {
    "id": "loko",
    "co": {
      "ru": "Локо Банк",
      "en": "Loko Bank"
    },
    "ti": {
      "ru": "Локо Банк",
      "en": "Loko Bank"
    },
    "href": "case-loko.html"
  },
  {
    "id": "zephyr-1",
    "co": "ZephyrLab",
    "ti": {
      "ru": "ZephyrLab",
      "en": "ZephyrLab"
    },
    "href": "case-zephyr.html"
  },
  {
    "id": "zephyr-2",
    "co": "ZephyrLab",
    "ti": {
      "ru": "ZephyrLab",
      "en": "ZephyrLab"
    },
    "href": "case-zephyr.html"
  },
  {
    "id": "zephyr-3",
    "co": "ZephyrLab",
    "ti": {
      "ru": "ZephyrLab",
      "en": "ZephyrLab"
    },
    "href": "case-zephyr.html"
  },
  {
    "id": "freelance-1",
    "co": {
      "ru": "Фриланс",
      "en": "Freelance"
    },
    "ti": {
      "ru": "Фриланс",
      "en": "Freelance"
    },
    "href": "life.html?id=freelance"
  },
  {
    "id": "edu-1",
    "co": {
      "ru": "Обучение",
      "en": "Education"
    },
    "ti": {
      "ru": "Обучение",
      "en": "Education"
    },
    "href": "life.html?id=education"
  },
  {
    "id": "sber-search",
    "co": {
      "ru": "СберПраво",
      "en": "SberPravo"
    },
    "ti": {
      "ru": "Чат с юристом",
      "en": "Chat with a lawyer"
    },
    "href": "case-sberpravo.html#flow-design"
  }
];
