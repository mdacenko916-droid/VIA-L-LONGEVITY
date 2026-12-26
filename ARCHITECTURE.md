# VIA-L LONGEVITY — Архитектура всего проекта

> Полная карта проекта: маркетинговый сайт + Интерпретатор (ИП) + бэкенд
> (Cloudflare Worker + Google Apps Script) + интеграции (Hotmart, Google,
> Telegram, Claude, Brevo).
> Документ описывает **фактическое** состояние кода на дату ревизии.
> Дата: 2026-05-29.
>
> Узкая документация по подсистеме интерпретатора — в
> [`interpreter/ARCHITECTURE.md`](interpreter/ARCHITECTURE.md). Этот файл —
> верхнеуровневая карта всего репозитория.

---

## 0. Два продукта в одном репозитории

**Целевая аудитория (общая для обоих продуктов):** женщины 35+
(пременопауза / менопауза / постменопауза) и мужчины 40+ (андропауза /
предандропауза). Это сужает контент, скоринг и KB-паттерны: фокус — на
гормональном здоровье после 35/40, а не на общем wellness.

Проект состоит из двух независимых, но связанных продуктов:

| Продукт | Что это | География | Точка входа | Оплата |
|---|---|---|---|---|
| **Программы ведения** | Сопровождение нутрициолога (Менопауза / Андропауза / Антивозрастное / Эстроген) | Европа, 4 языка (uk+ru ядро, en/es) | Лендинг + 4 program-страницы | Hotmart → анкета → сессии |
| **Интерпретатор (ИП)** | Веб-приложение для расшифровки данных носимых устройств (Oura и др.) | Мир, 12 языков (EN-fallback) | `interpreter/` | Hotmart → код доступа |

ИП работает как **воронка** в программы ведения: пользователь из любой
страны интерпретирует свои показатели → конвертируется в платное
сопровождение (uk/ru/en/es).

Оба продукта используют **один** Cloudflare Worker и **один** Google Apps
Script, **один** Telegram-бот (`@viael_backstage_bot`) и **один** аккаунт
рассылки.

Хостинг сайта: **GitHub Pages** (статика, домен `via-l.com`, см. `CNAME`).
Бэкенд-логика: **Cloudflare Worker** + **Google Apps Script** (serverless).

---

## 1. Карта всех страниц (сайт и ИП)

### 1.1 Маркетинговый сайт (корень репозитория)

| Файл | Назначение | i18n | В sitemap |
|---|---|---|---|
| `index.html` | Лендинг (HERO → ABOUT → HOW → PROGRAMS → GUIDES → FOR-WHOM → REVIEWS → ME → FAQ → BOOKING) | `data-i18n` (uk/ru/es/en) | ✓ |
| `Menopauza-program.html` | Программа «Менопауза» | `.lang-content` CSS (uk=`ua`) | ✓ |
| `Andropauza-program.html` | Программа «Андропауза» | `.lang-content` CSS (uk=`ua`) | ✓ |
| `Antivikove-program.html` | Программа «Антивозрастное питание» | `data-i18n` | ✓ |
| `Estrogen-program.html` | Программа «Эстрогеновый метаболизм» | смешанная | ✓ |
| `program-intake.html` | Анкета-опросник после оплаты программы (токен в URL) | uk/ru | — (noindex по смыслу) |
| `cabinet/index.html` | **Внутренний** кабинет нутрициолога — локальный CRM клиентов в `localStorage` | — | — |
| `legal/{cookies,legal,privacy,terms}.html` | Юридические страницы | — | — |
| `monogram/index .html` | SVG-монограмма (логотип-ассет, пробел в имени) | — | — |
| `404.html` | Заглушка 404 | — | — |
| `google4a96f72a66a53cca.html` | Подтверждение владения для Google Search Console | — | — |
| `robots.txt`, `sitemap.xml`, `.nojekyll`, `CNAME` | Служебные файлы GitHub Pages | — | — |

### 1.2 Книги-гайды (`book/`)

Флипбук-система: `index.html#guides` → iframe `book/carousel.html` → один из
семи `book/*_index.html` (Hormones, Testosteron, Blood_Tests, Longevity,
Sugar_40, Inflammation, Beauty). Протокол `postMessage` (`openBook` /
`bookReady`). Десктоп — turn.js; мобильный — кастомный свайп-ридер (продублирован
во всех 7 файлах). Подробно — в [`CLAUDE.md`](CLAUDE.md).

### 1.3 Интерпретатор (`interpreter/`, отдаётся как `via-l.com/interpreter`)

> ⚠️ **Таблица ниже устарела (сверено 2026-09-14).** Тарифов VIO/PRO/ELITE и их файлов больше нет.
> Сейчас: `interpreter-via-l.html` — **VIA-L** (App Store / Google Play); `interpreter-via-l-expert.html` —
> **VIA-L EXPERT** (PWA, ведение специалистом). Актуальная карта — `interpreter/ARCHITECTURE.md` §2 (баннер).

| Файл | Назначение | Шагов | AI | Expert-PDF | Zoom | i18n |
|---|---|---|---|---|---|---|
| `index.html` | Лендинг ИП: галерея устройств (3D) + тарифы | — | — | — | — | 12 яз. |
| `methodology.html` | «Научная база» (`noindex`) | — | — | — | — | 12 яз. |
| `interpreter-vio.html` | VIO — платный, €9.90 | 7 | ✓ | — | — | 12 яз. |
| `interpreter-via-l.html` | PRO | 16 | ✓ | — | — | 12 яз. |
| `interpreter-pro-expert.html` | PRO + EXPERT | 17 (16 + Анкета) | ✓ | 2 в 30 дней | — | 12 яз. |
| `interpreter-elite.html` | ELITE (8w / 12w) | 17 (16 + Анкета) | ✓ | 8 за 8 нед / 12 за 12 нед (еженедельный) | опц. для uk/ru, 1:1 ≈ раз в 1–3 нед | 12 яз. |
| `code-generator.html` | **Внутренний** генератор кодов доступа | — | — | — | — | — |
| `Logo/`, `images-in/` | Ассеты (логотип, фото устройств) | — | — | — | — | — |

### 1.4 Бэкенд (исходники в репозитории, исполняются вне его)

| Файл | Где исполняется | Назначение |
|---|---|---|
| `interpreter/cloudflare-worker.js` | Cloudflare Workers (edge) | AI-прокси + Hotmart-webhook + Telegram-бот + intake-поток |
| `interpreter/wrangler.jsonc` | Конфиг деплоя Worker | имя `interpreter`, KV-биндинги, vars |
| `interpreter/apps-script.js` | Google Apps Script (web app) | валидация кодов, Expert-запросы, генерация PDF-отчётов |
| `interpreter/knowledge-base.md` + `Infa Cloude/*.txt` | — (источник для промпта) | клиническая база (25 паттернов + LAB MODULE) |

---

## 2. Поток пользователя (от входа до результата)

### 2.1 Поток A — Интерпретатор (ИП)

```
1. Покупка на Hotmart (тариф PRO / EXPERT / ELITE-8W / ELITE-12W)
        │
        ▼ Hotmart Webhook (PURCHASE_APPROVED) → Worker /hotmart-webhook
        │   product.type === 'interpreter'
        ▼ handleInterpreterPurchase()
        │   → Apps Script {action:'assign_code', tier} → резервирует FREE-код
        │   → Telegram нутрициологу: «🧬 Интерпретатор — TIER + код»
        │   → Email покупателю с кодом (Brevo, 12 языков)
        │
2. Клиент открывает /interpreter → выбирает тариф → открывает interpreter-*.html
        │
        ▼ Вводит код → checkCode() → GET Apps Script ?code=XXX → validateCode()
        │   FREE/ASSIGNED → ACTIVE (ставит срок) | ACTIVE → проверка срока/лимитов
        │   Ответ: {ok, plan, expiry, expert_used, expert_max, onboarding_required}
        │
        ▼ (ELITE, первый вход) onboarding_required=true → анкета-анамнез stepOnboarding
        │
3. Пошаговый ввод биометрии (7 / 16 / 17 шагов — VIO / PRO / EXPERT+ELITE) — вручную или импортом устройства
        │   (Oura API-токен, Apple Watch XML, Garmin/Polar/Samsung/Fitbit/WHOOP/Xiaomi CSV…)
        │
        ▼ showResults() собирает объект `data`
        │   VIO  → локальный скоринг (без AI) + paywall
        │   PRO+ → fetch(AI_WORKER) POST {data, lang} → handleAnalyze() → Claude Haiku
        │
4. Результат рендерится на экране (#aiResult, Markdown→HTML)
        │
        ▼ downloadPDF() → печатное окно → window.print() → клиент сохраняет PDF
        │
5. (EXPERT / ELITE) Кнопка «Expert-разбор» → Apps Script ?action=expert
        │   проверка лимитов (см. §6) → письмо нутрициологу (Gmail)
        │   + подтверждение клиенту (Gmail, 12 яз.) + Worker /draft (карточка в TG)
        │
        ▼ Нутрициолог в Telegram: ✏️ пишет ответ → ✅ «Отправить клиенту»
        │   Worker translateReply() (на язык клиента) → Apps Script {action:'send_report'}
        │   → Google Doc → PDF → Gmail клиенту с вложением
```

### 2.2 Поток B — Программа ведения

```
1. Покупка программы на Hotmart (Разовая €120 / Базова 8 тиж €390 / Повна 12 тиж €590)
        │
        ▼ Hotmart Webhook → Worker /hotmart-webhook (product.type !== 'interpreter')
        │   → KV PROGRAM_INTAKES: {token → {email, name, program, plan, lang, status:'pending'}} (TTL 90 дней)
        │   → Telegram нутрициологу: «💳 Новая оплата» + ссылка на анкету
        │   → Email клиенту (Brevo): ссылка program-intake.html?t=TOKEN
        │
2. Клиент открывает program-intake.html?t=TOKEN
        │   ▼ GET Worker /intake-validate?t=TOKEN → {program, name, plan, lang}
        │   ▼ Заполняет анкету (4 секции, ~20 вопросов)
        │   ▼ POST Worker /intake-submit {token, answers, lang}
        │       → KV status='submitted'
        │       → Claude: перевод на ru + AI-bullets (buildIntakeAiBlock)
        │       → Telegram карточка нутрициологу + кнопка [📅 Назначить сессию]
        │       → Email клиенту: «анкета получена»
        │
3. Нутрициолог жмёт [📅 Назначить сессию] → бот САМ шлёт клиенту письмо
        │   (calinvite_*) со ссылкой на Cal.com 60-мин (cal.com/marynaviael/консультация-60-мин)
        │   и дублирует ссылку нутрициологу в TG. Это gate: ссылка уходит,
        │   только когда нутрициолог посмотрел анкету.
        │
4. Клиент бронирует в Cal.com → Cal.com шлёт письма/видео обеим сторонам
        │   + webhook BOOKING_CREATED → Worker /cal-webhook → TG-карточка нутрициологу
```

---

### Запись на консультации: ФИНАЛЬНАЯ архитектура (Cal.com + webhook → TG)

> Подтверждено end-to-end 2026-06-01. **Основная система записи — Cal.com** (account `marynaviael`). Cal.com сам ведёт календарь, проверяет занятость (free/busy из Google Calendar), создаёт видео (Cal Video), шлёт письма организатору и клиенту, даёт перенос/отмену. Worker лишь добавляет то, чего Cal.com не делает, — **уведомление в Telegram-бот**.

**A. Публичная 15-мин «бесплатная консультация» (знакомство) — через Cal.com.**
- Event type: `cal.com/marynaviael/бесплатная-консультация` (URL-encoded в коде).
- Встроен **inline-эмбедом** (`<iframe ...?embed=true&embedType=inline&theme=light>`) в модалку `#calModal`.
- Точки входа (все открывают одну и ту же модалку):
  - **index.html** — `openCalModal()`: hero, блок 5 (FOR WHOM), блок 6 (REVIEWS/истории), блок 9 (booking card), футер (иконка), guides-modal. **⚠️ Для `en`/`es` все 6 точек скрыты — см. §5.2a.**
  - **4 `*-program.html`** — кнопки «знакомство» → `openModal('calModal')` (тело модалки = тот же Cal.com-iframe). **⚠️ Для `en`/`es` кнопки intro и hero-note скрыты — см. §5.2a.**
- Клиент бронирует прямо в Cal.com → Cal.com шлёт письма (организатору `viaelcom@gmail.com` + клиенту) и **webhook** (см. ниже).

**B. Telegram-уведомление о брони Cal.com — `POST /cal-webhook` → `handleCalWebhook`.**
- Cal.com (Settings → Developer → Webhooks) шлёт `BOOKING_CREATED` (опц. rescheduled/cancelled) на `https://interpreter.viaelcom.workers.dev/cal-webhook`.
- Worker парсит payload (`payload.attendees[0]`, `startTime`, `videoCallUrl`/`metadata.videoCallUrl`/`location`, `organizer.timeZone`), форматирует время через `Intl.DateTimeFormat` в TZ участника, шлёт TG-карточку «📅 Новая запись (Cal.com)».
- Webhook **привязан к event type, а НЕ к странице** — Worker не знает, с какой страницы пришла бронь (и не должен). Путь один для всех точек входа A.
- Подпись HMAC-SHA256 проверяется, если задан секрет `CAL_WEBHOOK_SECRET` (`verifyCalSig`, header `x-cal-signature-256`); не задан → пропускаем.
- `sendTelegramTo` делает **ретрай при 429/5xx** (учитывая `retry_after`) — иначе серия броней теряла карточки из-за flood-лимита Telegram.

**C. 60-мин первая сессия программы (ПОСЛЕ оплаты, по токену) — через Cal.com 60-мин event, с gate.**
1. Оплата Hotmart → `/hotmart-webhook` → KV `PROGRAM_INTAKES:intake:{token}` + письмо со ссылкой на анкету + TG.
2. Анкета → `/intake-submit` → `handleIntakeSubmit`: AI-bullets → TG-карточка с кнопкой **[📅 Назначить сессию]** + письмо «анкета получена».
3. **Gate:** нутрициолог жмёт кнопку → `handleTgCallback` ветка `sched` → бот **сам шлёт клиенту письмо** `calinvite_*` со ссылкой на **Cal.com 60-мин** (`cal.com/marynaviael/консультация-60-мин`) + дублирует ссылку себе в TG. Календарь открывается только после просмотра анкеты.
4. Клиент бронирует в Cal.com → Cal.com шлёт письма/видео + webhook `BOOKING_CREATED` → `/cal-webhook` → TG-карточка нутрициологу.

**D. 60-мин ELITE-видеоконсультация (внутри ИП, только uk/ru) — через Cal.com 60-мин event.**
- Блок `#zoomBlock` в `interpreter-elite.html` (виден только uk/ru, управляется в `setLang`) — **inline-эмбед** того же Cal.com 60-мин event. Бронь → письма Cal.com + TG через `/cal-webhook`. (Кастом-пикер и `bookEliteCall()` удалены.)

**Event types Cal.com (account `marynaviael`):**
- `бесплатная-консультация` — 15 мин (поток A).
- `консультация-60-мин` — 60 мин (потоки C и D, один event на оба).

**Эндпоинты Worker (`cloudflare-worker.js`):**

| Назначение | Эндпоинт | Хендлер |
|---|---|---|
| Cal.com webhook → TG (ВСЕ брони: A, C, D) | `POST /cal-webhook` | `handleCalWebhook` (+ `verifyCalSig`, `fmtCalTime`) |
| Gate-кнопка «Назначить сессию» (поток C) | TG callback `sched:` | `handleTgCallback` → письмо `calinvite_*` со ссылкой на Cal.com 60-мин |
| Покупка/анкета программы | `/hotmart-webhook`, `/intake-submit` | `handleHotmartWebhook`, `handleIntakeSubmit` |

- **Удалено 2026-06-01 (Worker):** `/book-call` + `handleBookCall`, `/schedule-session` + `handleScheduleSession`, `zoomEmailBlock`/`zoomTgLine`/`ZOOM_T`, ключи `EMAIL_T.sched_*`/`intro_*`/`elite_*`. Осталась inert (никуда не ведёт) только фронт-разметка: кастом-календарь в `program-intake.html?calendar=1` и мёртвый calendar-JS в 4 `*-program.html` — переплетены с живой анкетой/лендингами, оставлены намеренно.
- KV `PROGRAM_INTAKES`: `intake:<token>` (анкета программы), TTL 180д.
- Секреты: `CAL_WEBHOOK_SECRET` (опц., подпись Cal.com). `ZOOM_LINK` больше НЕ используется (можно удалить: `wrangler secret delete ZOOM_LINK`). Деплой: `wrangler deploy`.
- Cal.com webhook URL: `https://interpreter.viaelcom.workers.dev/cal-webhook`, событие `Booking created`.

**Итог: единая система — Cal.com везде** (15-мин знакомство + 60-мин сессии/ELITE), TG через `/cal-webhook`. Cal.com даёт реальную занятость, видео и письма; Worker — только уведомление в бот.

---

## 3. Система оплат и получение кодов доступа

### 3.1 Hotmart как касса

Все продукты продаются через Hotmart. Сопоставление `product_id → продукт`
зашито в Worker (`HOTMART_PRODUCTS`, `cloudflare-worker.js`):

**Программы ведения** (по €120 / €390 / €590 каждая):

| program_id | Программа · план |
|---|---|
| 7706092 / 7705959 / 7706047 | Menopauza · Разовая / 8 тиж / 12 тиж |
| 7706220 / 7706135 / 7706176 | Andropauza · Разовая / 8 тиж / 12 тиж |
| 7706301 / 7706250 / 7706270 | Antivikove · Разовая / 8 тиж / 12 тиж |
| 7706424 / 7706337 / 7706370 | Estrogen · Разовая / 8 тиж / 12 тиж |

**Тарифы интерпретатора:**

| product_id | Тариф | Цена |
|---|---|---|
| 7838739 | PRO | €29/мес |
| 7838826 | EXPERT | €79/мес |
| 7838876 | ELITE-8W | €390 |
| 7838925 | ELITE-12W | €590 |

> Гайды-книги (`book/`) продаются по отдельной матрице Hotmart-ссылок —
> хардкод в `index.html` (~стр. 3371), источник истины — `адреса гайдов.xlsx`.

### 3.2 Webhook аутентификация

Hotmart шлёт `POST /hotmart-webhook` с заголовком `x-hotmart-hottok`. Worker
сверяет его с `env.HOTMART_TOKEN` (`vial-hotmart-2026`, см. `wrangler.jsonc`
→ `vars`). Обрабатывается только событие `PURCHASE_APPROVED`. Язык клиента
определяется `detectLangFromHotmart()` (locale → страна → домен email → `en`).

### 3.3 Коды доступа интерпретатора

- Формат (генерируются в `code-generator.html`): `VL-P-XXXXXXXX` (PRO),
  `VL-M-XXXXXXXX` (MAX/Expert). Символы A–Z без `O/I/L`, цифры 2–9 без `0/1`.
- Хранятся в Google Sheets (см. §4.1). Колонка B = тариф.
- **Выдача автоматическая**: после оплаты интерпретатора Worker зовёт Apps
  Script `assign_code` → берёт первый `FREE`-код нужного тарифа → помечает
  `ASSIGNED` → возвращает Worker → код уходит покупателю письмом.
- **Dev-коды** (обход таблицы, без лимитов): `VIAL-PRO-2024`,
  `VIAL-EXPERT-2024`, `VIAL-ELITE-2024`, `VIAL-ELITE-8W`, `VIAL-ELITE-12W`.

### 3.4 Жизненный цикл кода

```
FREE → (assign_code после оплаты) → ASSIGNED → (первый вход, validateCode) → ACTIVE → (срок вышел) → EXPIRED
```

При активации (`validateCode`, статус FREE/ASSIGNED) ставится дата активации и
дата истечения по сроку тарифа (см. §6).

---

## 4. Google Apps Script (`apps-script.js`) — что делает каждая функция

### 4.1 Структура Google Sheet (лист 1, строка 1 — заголовки)

| Кол. | Поле |
|---|---|
| A | Код доступа |
| B | Тариф (PRO / EXPERT / ELITE-8W / ELITE-12W) |
| C | Статус (FREE → ASSIGNED → ACTIVE → EXPIRED) |
| D | Дата активации (ISO) |
| E | Дата истечения (ISO) |
| F | JSON-массив дат Expert-запросов клиента (legacy: одна ISO-строка) |
| G | JSON-массив дат отправленных клиенту PDF-отчётов |
| H | ELITE Onboarding — JSON-объект ответов анкеты-анамнеза (пусто = не пройдена) |

### 4.2 Эндпоинты и функции

| Функция | Триггер | Что делает |
|---|---|---|
| `doGet(e)` | GET | `?action=expert` → Expert-запрос; иначе `?code=` → `validateCode` |
| `doPost(e)` | POST | роутер: `send_report` / `assign_code` / иначе Expert-запрос |
| `doOptions(e)` | OPTIONS | CORS-preflight (пустой ответ) |
| `validateCode(code)` | вход в ИП | FREE/ASSIGNED → ACTIVE (+срок); ACTIVE → проверка срока и лимитов; EXPIRED → отказ. Возвращает `{plan, expiry, expert_used, expert_max, expert_next_at, onboarding_required}` |
| `handleAssignCode(p)` | после оплаты ИП | резервирует первый `FREE`-код нужного тарифа → `ASSIGNED` |
| `handleExpertRequest(p)` | Expert-разбор | проверяет лимиты тарифа → пишет дату в кол. F → письмо нутрициологу + клиенту → `notifyBackstageBot` |
| `getPlanLimits(plan)` | helper | параметры тарифа (срок, max, окно, cooldown, isElite, hasExpert) |
| `isElitePlan(plan)` | helper (legacy alias) | `getPlanLimits(plan).isElite` |
| `parseExpertHistory(value)` | helper | парсит кол. F: JSON-массив дат **или** legacy одиночную ISO |
| `expertStateFromHistory(h, now, plan)` | helper | `{used, max, next_at}` для отображения счётчика |
| `sendExpertEmail(...)` | — | письмо нутрициологу (всегда ru, plain-text) + подтверждение клиенту (12 яз., `CLIENT_CONFIRM`) |
| `handleSendReport(p)` | финал backstage | строит Google Doc → PDF → шлёт клиенту вложением, лог в кол. G |
| `reportLabels(lang)` / `jsLocale(lang)` / `safeFilename(...)` | helpers PDF | локализация и имя файла отчёта |
| `notifyBackstageBot(payload)` | — | `POST` на Worker `/draft` (fail-safe, ошибки не пробрасываются) |
| `respond(data)` | helper | JSON-ответ через `ContentService` |

Константы: `SUBSCRIPTION_DAYS=30`, `EXPERT_MAX=2`, `EXPERT_WIN_MS=30д`,
`EXPERT_COOL_MS=7д`, `ELITE_8W_DAYS=56`, `ELITE_12W_DAYS=84`,
`ELITE_8W_MAX=8`, `ELITE_12W_MAX=12`, `MARINA_EMAIL='viaelcom@gmail.com'`,
`BACKSTAGE_DRAFT_URL`, `DEV_CODES`.

### 4.3 Cloudflare Worker (`cloudflare-worker.js`) — функции

| Функция | Маршрут / роль |
|---|---|
| `fetch()` | роутер: GET `/intake-validate`; POST `/tg-test`, `/draft`, `/tg-webhook`, `/hotmart-webhook`, `/intake-submit`, `/cal-webhook`, иначе → `handleAnalyze` |
| `handleAnalyze` | POST `{data, lang}` → Claude Haiku (`SYSTEM_PROMPT` + `buildUserMessage`, prompt caching) → `{analysis}` |
| `buildUserMessage` / `selectKBPatterns` | сборка контекста (нормы, паттерны A–G, ИМТ/WHtR, анализы, KB-паттерны) |
| `handleHotmartWebhook` / `detectLangFromHotmart` | приём оплаты → ветка программы или интерпретатора |
| `handleInterpreterPurchase` / `buildInterpreterEmailBody` | выдача кода (Apps Script) + письмо покупателю (12 яз.) |
| `handleIntakeValidate` / `handleIntakeSubmit` / `buildIntakeAiBlock` / `handleScheduleSession` | поток анкеты программы (KV `PROGRAM_INTAKES`) |
| `handleTgTest` / `handleDraft` / `generateAiBullets` / `renderDraftCard` / `buildDraftKeyboard` | backstage-бот: карточка Expert-разбора + AI-подсказки |
| `handleTgWebhook` / `handleTgCallback` / `handleTgMessage` | обработка кнопок и реплаев нутрициолога (KV `EXPERT_DRAFTS`) |
| `translateReply` | перевод ответа нутрициолога на язык клиента (Claude) |
| `sendEmail` | рассылка через **Brevo** API |
| `sendTelegram*` / `tg*` / `esc` / `jsonResponse` | Telegram- и HTTP-хелперы |

---

## 5. Система переводов (12 языков)

### 5.1 Фронтенд интерпретатора — единая система `data-t` + объект `T`

```html
<span data-t="next">Далее →</span>
```
```js
const T = { uk:{…}, ru:{…}, en:{…}, es:{…}, de:{…}, pt:{…}, fr:{…}, pl:{…}, it:{…}, he:{…}, ja:{…}, ko:{…} };
function setLang(l){ document.querySelectorAll('[data-t]').forEach(el => { if(T[l][k]!==undefined) el.innerHTML = T[l][k]; }); }
function t(k){ return T[lang][k] || T.ru[k] || k; }   // fallback на ru
```

- **12 языков:** `uk ru en es de pt fr pl it he ja ko`. Украинский (`uk`) — первый.
- Хранение выбора: `localStorage.vial_lang`. RTL включается для `he`.
- **Правило:** любой новый `data-t` / `data-t-placeholder` добавляется сразу во
  все 12 секций `T` (ИП — мировой продукт). Плейсхолдеры вида `{n}` заменяются в JS.

### 5.2 Фронтенд сайта — ДВЕ несовместимые системы (не смешивать)

1. **`data-i18n` + словарь `translations`** — `index.html`,
   `Antivikove-program.html`, `accompaniment-block.html`.
2. **`.lang-content[data-lang]` + CSS-видимость** — `Andropauza-program.html`,
   `Menopauza-program.html` (там Ukrainian = `ua`, не `uk`!).

Сайт поддерживает 4 языка: `uk/ru/es/en`. Выбор в `localStorage.selectedLang`.

### 5.2a Языковое разграничение доступа к записи (uk/ru vs en/es)

**Логика:** 15-минутная бесплатная консультация (`#calModal`) — сервис только для украино- и русскоязычной аудитории. Англоязычные и испаноязычные пользователи её не видят. Реализовано двумя слоями: **CSS `!important`** (надёжно даже если JS не отработал) + правильный `id` на каждом элементе.

#### Что видит uk/ru — полный доступ к записи

| Страница | Элемент | id |
|---|---|---|
| `index.html` | Кнопка героя «Записатися на безкоштовну консультацію» | `heroCalBtn` |
| `index.html` | Бейдж героя «✦ 15 хв · безкоштовно, без зобов'язань ✦» | `heroNote2` |
| `index.html` | Кнопка блока «Для кого» | `forWhomCalBtn` |
| `index.html` | Кнопка блока «Відгуки / Client stories» | `reviewsCalBtn` |
| `index.html` | Карточка записи в блоке 9 (Booking) | `b9CalCard` |
| `index.html` | Иконка-календарь в футере | `footerCalBtn` |
| `index.html` | Кнопка в модалке гайдов «Coming soon» | `gmodalCalBtn` |
| `Menopauza-program.html` | Кнопка знакомства в герое + в аккомпанименте + hero note | `heroBtnSlots`, `acc_btn1`, `heroNote` |
| `Andropauza-program.html` | Кнопка знакомства в герое + в аккомпанименте + hero note | `heroBtnSlots`, `accBtnSlots`, `heroNote` |
| `Antivikove-program.html` | Кнопка знакомства в герое + в аккомпанименте + hero note | `heroBtnSlots`, `accBtnSlots`, `.hero-note[data-i18n="hero_note"]` |
| `Estrogen-program.html` | Кнопка знакомства в герое + в аккомпанименте + hero note | `heroBtnSlots`, `accBtnSlots`, `hero_note` |

#### Что НЕ видит en/es — всё перечисленное выше скрыто

#### Реализация CSS (по файлам)

**`index.html`** — блок `<style>` перед `</body>`:
```css
html[lang="en"] #heroCalBtn,   html[lang="es"] #heroCalBtn,
html[lang="en"] #heroNote2,    html[lang="es"] #heroNote2,
html[lang="en"] #forWhomCalBtn,html[lang="es"] #forWhomCalBtn,
html[lang="en"] #reviewsCalBtn,html[lang="es"] #reviewsCalBtn,
html[lang="en"] #b9CalCard,    html[lang="es"] #b9CalCard,
html[lang="en"] #footerCalBtn, html[lang="es"] #footerCalBtn,
html[lang="en"] #gmodalCalBtn, html[lang="es"] #gmodalCalBtn { display:none !important; }
```
Селектор — `html[lang]` (устанавливается через `document.documentElement.lang = lang` в `applyLang()`).

**`Menopauza-program.html`**, **`Andropauza-program.html`** — те же id, но **селектор `html[data-current-lang]`** (у этих двух страниц Ukrainian = `ua`, не `uk`):
```css
html[data-current-lang="en"] #heroBtnSlots, html[data-current-lang="es"] #heroBtnSlots, ...
```

**`Antivikove-program.html`**, **`Estrogen-program.html`** — селектор `html[lang]` (как index.html).

> ⚠️ Смешивать `html[lang]` и `html[data-current-lang]` нельзя — это разные атрибуты разных систем i18n. Перед добавлением нового правила grep страницу на `setLang\|applyLang\|data-current-lang`.

### 5.3 Бэкенд-локализация (письма и отчёты)

| Источник | Языков | Где |
|---|---|---|
| `buildInterpreterEmailBody` (письмо с кодом) | 12 | Worker |
| `EMAIL_T` (письма потока программы) | **4** (uk/ru/es/en) | Worker |
| `CLIENT_CONFIRM` (подтверждение Expert-запроса) | 12 | Apps Script |
| `REPORT_LABELS` (PDF-отчёт) | 12 | Apps Script |

> ⚠️ `EMAIL_T` в Worker имеет только 4 языка — для писем потока программы
> (см. §9). Клиент на de/ja/ko получит письма-анкеты на английском (fallback `EMAIL_T.en`).

---

## 6. Счётчики и лимиты по тарифам

Источник истины — `getPlanLimits()` в `apps-script.js`. Тариф определяется по
содержимому колонки B (по подстроке, регистр не важен).

| Тариф | Срок подписки | Expert/отчётов | Окно лимита | Cooldown | Onboarding |
|---|---|---|---|---|---|
| **PRO** | 30 дней | ❌ нет доступа | — | — | нет |
| **EXPERT** | 30 дней | 2 разбора | скользящие 30 дней | 7 дней | нет |
| **ELITE-8W** | 56 дней (8 нед) | 8 отчётов | вся программа (`Infinity`) | 7 дней | **обязателен** |
| **ELITE-12W** | 84 дня (12 нед) | 12 отчётов | вся программа (`Infinity`) | 7 дней | **обязателен** |

Логика проверки в `handleExpertRequest`:
1. `EXPIRED` → отказ.
2. `!hasExpert` (PRO) → `no_expert_access`.
3. `recent.length >= max` → `monthly_limit` (EXPERT) или `program_limit` (ELITE).
4. Между запросами действует cooldown 7 дней → `cooldown_7d`.
5. Иначе — запрос принят, дата дописывается в кол. F.

Счётчик пользователю (`expert_used` / `expert_max` / `expert_next_at`)
приходит из `validateCode` при входе и обновляется после каждого запроса.
Отправленные PDF-отчёты логируются отдельно в кол. G (`handleSendReport`).

---

## 7. PDF-генерация и отправка

Два независимых механизма:

### 7.1 Клиентский PDF (самостоятельно, в браузере)

`downloadPDF()` → `_downloadPDFInner()` во всех `interpreter-*.html`:
открывает новое окно с версткой результата и CSS `@media print`, вызывает
`window.print()`. Пользователь сохраняет как PDF через системный диалог печати.
Без библиотек (нет jsPDF/html2pdf).

### 7.2 Серверный PDF-отчёт (backstage, EXPERT/ELITE)

`handleSendReport()` в Apps Script (вызывается Worker'ом после подтверждения
нутрициолога):
1. `DocumentApp.create()` — временный Google Doc.
2. Заполняет: заголовок, дата/тариф/неделя, профиль, биометрия, симптомы,
   вопрос клиента, текст разбора (уже переведён Worker'ом на язык клиента),
   подпись, дисклеймер. Заголовки локализованы (`REPORT_LABELS`, 12 яз.).
3. `docFile.getAs('application/pdf')` → экспорт в PDF.
4. `GmailApp.sendEmail()` клиенту с PDF-вложением.
5. `docFile.setTrashed(true)` — временный Doc удаляется.
6. Лог даты отправки в колонку G таблицы.

---

## 8. Внешние интеграции

| Сервис | Где | Что делает | Секреты / идентификаторы |
|---|---|---|---|
| **Hotmart** | Worker `/hotmart-webhook` | касса; webhook `PURCHASE_APPROVED`; матрица `product_id` | `HOTMART_TOKEN=vial-hotmart-2026` (заголовок `x-hotmart-hottok`) |
| **Anthropic Claude** | Worker | анализ ИП, AI-bullets, intake-разбор, перевод | `CLAUDE_API_KEY`; модель `claude-haiku-4-5-20251001`; prompt caching |
| **Google Apps Script** | web app | БД кодов (Sheets), письма (Gmail), PDF (Docs/Drive) | URL `…/AKfycbxaATfqaJoGYbLJcKnMX_450Sojm_tlfTIzY5mtUsshbPNnIZui00J-QRz0AZl50dkj/exec` |
| **Telegram** | Worker `/tg-webhook`, `/draft` | бот нутрициолога: карточки Expert/intake, inline-кнопки | `@viael_backstage_bot`; `TELEGRAM_BOT_TOKEN`; `NUTRITIONIST_CHAT_ID=383599103` |
| **Brevo** (Sendinblue) | Worker `sendEmail` | транзакционные письма (код, анкета, расписание) | `BREVO_API_KEY`; sender `viaelcom@gmail.com` |
| **Gmail** (Apps Script) | `GmailApp` | письма нутрициологу, подтверждения, PDF-отчёты | аккаунт `viaelcom@gmail.com` |
| **Cloudflare Workers + KV** | edge | хостинг Worker; KV `EXPERT_DRAFTS` (TTL 7д) и `PROGRAM_INTAKES` (TTL 90д) | wrangler `interpreter` |
| **Oura / Fitbit API** | фронт ИП | импорт биометрии (OAuth-токен в браузере) | токен вводит пользователь |
| **Google Fonts / Search Console** | сайт | шрифты; верификация `google4a96f72a66a53cca.html` | — |
| **GitHub Pages** | хостинг сайта | статика, домен `via-l.com` | `CNAME`, `.nojekyll` |

### Деплой

- **Сайт / ИП-страницы:** `git push origin main` → GitHub Pages (~1–2 мин).
- **Worker:** `cd interpreter && wrangler deploy`.
- **Apps Script:** вручную через script.google.com (автодеплоя нет).

### Cloudflare-инфраструктура — единый источник истины

> Зафиксировано 2026-05-30 после проверки дашборда Cloudflare (`dash.cloudflare.com` → Workers & Pages).

**Аккаунт:** `Viaelcom@gmail.com` (account subdomain: **`viaelcom`**, НЕ `viaelcom-gmail-s-a` — этот субдомен не существует и был ошибочно записан в одной из прошлых сессий).

**Активные воркеры:**

| Воркер | Production URL | Назначение | Деплоится из |
|---|---|---|---|
| **`interpreter`** | `https://interpreter.viaelcom.workers.dev` | основной: AI-прокси (`POST /`), Hotmart webhook (`/hotmart-webhook`), TG-бот (`/tg-webhook`, `/draft`), intake-API (`/intake-validate`, `/intake-submit`, `/schedule-session`) | `interpreter/cloudflare-worker.js` (+ `wrangler.jsonc`) |
| `vial-claude-proxy` | `https://vial-claude-proxy.viaelcom.workers.dev` | **legacy**, отдаёт 404. Никто из кода на него не ходит. Оставлен как есть, чтобы случайно не сломать что-то скрытое (можно удалить через `wrangler delete vial-claude-proxy` если решишь почистить) | — |

**Кто куда стучится** (после фикса 2026-05-30):

| Файл | Константа | URL |
|---|---|---|
| `interpreter/interpreter-via-l.html` | `AI_WORKER` | `https://interpreter.viaelcom.workers.dev` |
| `interpreter/interpreter-pro-expert.html` | `AI_WORKER` | `https://interpreter.viaelcom.workers.dev` |
| `interpreter/interpreter-elite.html` | `AI_WORKER` | `https://interpreter.viaelcom.workers.dev` |
| `program-intake.html` | `WORKER` | `https://interpreter.viaelcom.workers.dev` |
| `interpreter/apps-script.js` (Google Apps Script) | `BACKSTAGE_DRAFT_URL` | `https://interpreter.viaelcom.workers.dev/draft` |
| Hotmart panel (webhook на 4 интерпретатор-продуктах и 4 программы-продуктах) | — | `https://interpreter.viaelcom.workers.dev/hotmart-webhook` |

**Worker secrets** (через `wrangler secret put`, НЕ в `vars`): `CLAUDE_API_KEY`, `TELEGRAM_BOT_TOKEN`, `NUTRITIONIST_CHAT_ID`, `BREVO_API_KEY`, `APPS_SCRIPT_URL`, `HOTMART_TOKEN`, `CAL_WEBHOOK_SECRET` (опц. — проверка подписи Cal.com webhook). `ZOOM_LINK` — БОЛЬШЕ НЕ ИСПОЛЬЗУЕТСЯ (legacy-код удалён 2026-06-01, секрет можно удалить).

**Worker KV bindings:** `EXPERT_DRAFTS` (TTL 7д), `PROGRAM_INTAKES` (TTL 180д).

> ⚠️ **Apps Script не деплоится автоматически** из репозитория. После любой правки `interpreter/apps-script.js` нужно: открыть `script.google.com` → проект интерпретатора → вставить новую версию → **Deploy → Manage deployments → New version**. Иначе backend будет работать на старом коде, а файл в репо — расходиться с реальностью.

---

## 9. Задачи и журнал выполненного

**Открытые задачи живут в ОДНОМ файле — [`tasks/TODO.md`](tasks/TODO.md).** Это единственный
живой список; закрытая задача удаляется оттуда, а факт выполнения фиксируется здесь (журнал
ниже) + детальная механика в соответствующем § `interpreter/ARCHITECTURE.md`. Прочитай
`tasks/TODO.md` в начале сессии, чтобы знать, что ещё не сделано.

### Журнал выполненного (что уже в проде + `main`)

- **2026-12-26** — **Мужской разбор ADAM-L `/check-m/` — en/es** (было только uk/ru). `check-m/index.html`: `T.en`/`T.es` (на «you» / «tú»), кнопки языков; на en/es нет знакомства с Мариной (созвон uk/ru) и нет шага заметки (`noteQ` отсутствует → сразу `submit()`), блок «Що далі» показывается только при `t.calT`. Кризисные линии как в женском `/check/`. Воркер `handleCheckReportM`: `lang` uk/ru/en/es, es/en — Haiku 5.5 без думания (max_tokens 1400), повтор при кириллице, иначе `ai_unavailable`; `_SOONL`/строки «сегодня / в ближайшие дни» ×4. Главная: ссылка «Для чоловіків — розбір ADAM-L» в `#tests` теперь и на en/es.
- **2026-12-26** — **Главная: раздел «Безкоштовні тести» `#tests` (BLOCK 4.1) вместо 4 блоков `#sleep-check/#intim-check/#metab-check/#life-check`** (идея владельца: страница растянулась, кнопки разбора повторялись). Главная карточка — «Безкоштовний розбір VIA-L» → `perimenopause/` + 4 карточки (сон, обмін, інтим, довголіття), ключи `ts_*` ×4 языка, `src=site_tests`. Перемикача жінкам/чоловікам нет (владелец 12-26: лишний) — карточки ведут на вступление теста, там «Я жінка / Я чоловік»; мужской разбор — ссылка «Для чоловіків — розбір ADAM-L» под кнопкой главной карточки → `check-m/?src=site_tests` (`ts_main_m`; на en/es скрыта — `check-m` только uk/ru). Телефон (≤640px) — карточки строкой (фото слева). Плавающая кнопка → `#tests` («Безкоштовні тести VIA-L», прячется над разделом). Убраны полосы разбора `qz-strip` в программах, «Для кого» и FAQ (остались меню, hero, «З чим приходять»). Страницы тестов `/sleep/ /intim/ /metabolism/ /lifestyle/` — единый вид (фото вверху вступления, вопросы на фоне `check/bg.jpg`).
- **2026-12-25…26** — **Тест інтимного здоров’я `/intim/` (жінки) і `/intim/?m` (чоловіки, ADAM-L) — ✅ тема закрыта.** Тест на сайте по образцу `/sleep/`, uk/ru/en/es, ≈ 1 хв, правила в коде без ИИ. Вопросы свои («як зараз + чи турбує» по областям), не FSFI/IIEF (пересказ = производная работа, OpenEvidence Q4/Q6); 25 ответов OE в `interpreter/Infa Cloude/FSFI/` (228/228 DOI сверены). Срочные признаки → стоп-экран; блок «Безпека» необязательный, ответы не сохраняются и не уходят в Cal.com. Уровни: «Усе гаразд» → приложение/клуб; «Варто попрацювати» → знакомство + супровід €195/€295 (→ `#accIntim` на Menopauza/Andropauza) или €75; «Покажіться лікарю» → знакомство + письменный разбор €25. en/es — только письменно, без Cal.com и клуба. Главная: BLOCK 4.15 `#intim-check` (свое фото, телефон — вертикальное). Разовая консультация 4 программ €60 → €75 (свои товары Hotmart). `/intim/` и `/sleep/` в sitemap. Фон прохода — спальня (светлая/тёмная, вертикальная на телефоне). Финальная проверка 12-26: 520 случайных проходов ×4 языка × ж/м, 172 вопроса — 0 ошибок, 0 пустых/undefined, ответы безопасности не сохраняются. Рабочая папка `~/Developer/Сексуальное-здоровье/` (вне git).
- **2026-12-24** — **Разбор сна `/sleep/`: 4 уровня + «Назад» (по советам ChatGPT, отобранным владельцем).** Уровень правилами (`build()` → `r.lv`, `r.why`): 4 — опасные признаки (апноэ / сон за рулём / ноги / настроение) → сначала врач; 3 — стойкая бессонница (3+ ночи × 3+ мес.) или «тяжело работать» → программа КПТ-И со специалистом; 2 — 3+ ночи / >3 мес. / усталость днём / эффективность <85% / мало сна → приложение + специалист; 1 — остальное → шаги + дневник в приложении. Карточка уровня сразу под типом: текст, «Чому так» (ответы, на которых стоит уровень), кнопка — uk/ru запись на знакомство (Cal.com с разбором), остальные языки — приложение (`pickStore`: Android → Play). Новое: апноэ + «прокидаюся з відчуттям задухи»; «працюю позмінно або вночі» (вариант в привычках → свой текст и шаг вместо «постоянного подъёма»); «мало сна» (5–6 ч и меньше при эффективности ≥85% → `shortTx` вместо «все непогано»); ранние пробуждения не теряются при засыпании/ночных (`earlyAdd`); боль (`painTx`); поздний ужин → шаг `meal`. Выводы ведут к специалисту VIA-L (uk/ru) / специалисту в приложении (остальные): мелатонин, время в постели, стойкая бессонница; врач — только опасные признаки, снотворное по рецепту, туалет 2+ раза. Мужчинам `br()` меняет VIA-L→ADAM-L во всех текстах разбора. Кнопка «Назад» в опросе (`HIST`, `goBack`). `lc()` — только первая буква (en/de без).
- **2026-12-24** — **Разбор сна `/sleep/`: новый дизайн (макеты владельца/ChatGPT).** Один вопрос на экран: «Питання N з 12» (ключ `qOf` ×12; проверка безопасности — без номера, метка «Важливо»), полоса, метка раздела (`sec` ×12), кружки/галочки, «Назад»/«Далі». Фото — только на первом экране: вертикальный фон во весь рост `sleep/img/hero.jpg` (женщины, кремовый) / `hero-m.jpg` (ADAM-L, графит), под шапкой, растворяется маской; текст поверх слева. В разборе ур. 2+ (uk/ru) карточка «Допомога спеціаліста VIA-L» с фото `sleep/img/marina.jpg` → Cal.com. Подпись у логотипа `sub` ×12. Подсказки «Рекомендація» под вопросами — не сделаны.
- **2026-12-24** — **Главная: BLOCK 4.1 `#sleep-check` «Сон — основа здорового довголіття»** (между #programs и #consultations; идея владельца/ChatGPT). Фото `sleep/img/site-sleep.jpg`, 4 шага (12 питань → тип і рівень → ефективність і 3 кроки → спеціаліст VIA-L; en/es — щоденник і спеціаліст у застосунку, т.к. /sleep/ на en/es ведёт в приложение), кнопки `sleep/?src=site` и `sleep/?m&src=site` (ADAM-L). Ключи `sl_*` ×4 языка. «ІІ пояснює» из совета не взято: разбор считается правилами.
- **2026-12-24** — **Разбор сна `/sleep/`: три правки логики (Марина, ×12 языков).** 1) Часов сна на час и больше, чем времени в постели (по серединам интервалов: напр. после 0:00 + до 6:00 + 6–7 ч) → `r.mism`: эффективность не выводим, текст `mism` + кнопка «Змінити відповіді» (`fixB`, `fixTimes()`): назад к «О котрій лягаєш», остальные ответы сохраняются, после «Скільки годин» — сразу разбор (`FIX`). 2) «Зранку розбита» вместе с другой жалобой → строка `unrefAdd` (лікар: дихання уві сні, залізо, щитовидка), без неё при апноэ; «розбита» в любом сочетании → уровень не ниже 2. 3) Экран помощи (`harm`) — номера из той же сверенной функции, что у PHQ-2 в приложении (`window.vialCrisisNums`, `/interpreter/levers.js` грузится при вопросе безопасности); своих номеров в `stopP` больше нет (была копия с непроверенными: UA 7333, Мексика, Италия, Япония и др.). Нет сверенного номера → только общая фраза `stopG`.
- **2026-12-24** — **Кофеин × эстроген в статье «Вечер» (×12) + реестр.** Фраза про гормональные таблетки/ЗГТ в `docs/articles/<язык>/evening.md`; записи PubMed (efetch, DOI из PubMed) — `Infa Cloude/P-F/pubmed/P-F17-caffeine-estrogen-nightmares-2026-12-24.txt` → `build-evidence-registry.py` (P-F17), пересобраны `articles.js` и `library/` сайта.
- **2026-12-24** — **«После плохой ночи» (×12, VIA-L и ADAM-L).** `interpreter/sleep.js` `badNight()/bnHtml()/bnOk()`: сегодняшняя запись `vialp_daily` с `sleep_qual ≤4` → блок вверху карточки сна (5 советов, строка окна сна), «Понятно» → `vial_sleep_badnight` = день. После `_saveDaily` страница перерисовывает карточку (`vialSleep.card()`). docs/SLEEP-MODULE-MODEL.md §10.
- **2026-12-24** — **Статья «Кошмары» ×12** (`docs/articles/<язык>/nightmares.md` → `tools/build-articles.py` → `interpreter/articles.js`): отличие от плохих снов, ночных страхов и снов «в движении», что учащает, что помогает, терапия репетицией образов (AASM 2018), когда к врачу. Без рода, в разделе «Всё о сне» у VIA-L и ADAM-L.
- **2026-12-24** — **Курс «Сон», неделя 2 (×12, VIA-L и ADAM-L).** `interpreter/courses.js` `W2.bed`: 7 карточек дня (идеи Марины + Стэнфорд своими словами — сон нельзя заставить, время для тревоги, 4 вопроса к мысли, 5 мин внимания, расслабление — помощник, после плохой ночи, последовательность). `card(lever, day, lang, skip, wk)` при `wk≥2` берёт `W2`, возвращает `a` — ключ статьи «Всё о сне»; `levers.js` рисует ссылку `vialLibrary.artLink(a)` (library.js). Неделя подряд на шаге — `n` в эксперименте (`_focusStart(…, n)` в interpreter-via-l.html/adam-l.html) → `st.wk`. docs/SLEEP-MODULE-MODEL.md §10.
- **2026-12-24** — **Сон, этап 2: окно сна в приложении (VIA-L и ADAM-L, ×12).** Решение владельца — даём сами, мягкая версия. `interpreter/sleep.js`: по дневнику (`vialp_daily → sl`) при ≥5 ночах за 7 дней и эффективности <85% — предложение «Вставать в X, ложиться не раньше Y» (подъём — средний, окно = средний сон + 30 мин, пол 6 ч, потолок 8,5 ч), дальше раз в 7 дней ±15 мин по эффективности (≥85% / <80%). Пауза при флагах дня (апноэ, сонливость, ноги, ранний подъём — теперь пишутся в `sl.fl`) и PHQ-2/GAD-2 ≥3 за 14 дней. Хранится `vial_sleep_window` на устройстве; в разбор `sleep_diary.win` (воркер: «поддержи, свои цифры не предлагай»), в кабинет `dyn.sl.win` → строка «Окно сна из приложения». Модель — docs/SLEEP-MODULE-MODEL.md §7.
- **2026-12-23** — **Разбор сна `/sleep/` — 12 языков приложения.** uk/ru — как были (в `index.html`); en es de fr it pt pl he ja ko — `sleep/l/XX.js` (`window.SLEEP_T.XX`, грузится по выбору языка). Для них «Що далі» = только карточка приложения (женщинам; мужчинам блока нет, как и в uk/ru), без Марины, гайда и клуба (`MARINA()` = uk/ru). Экран помощи — местные линии + findahelpline.com. Иврит — `dir=rtl`, диапазоны чисел в LRI/PDI. Язык: `?lang=` → `vial_sleep_lang` (свой ключ: сайт читает `selectedLang`, туда пишем только uk/ru) → `selectedLang` (uk/ru/en/es) → телефон (`?fb=uk|ru` для соцсетей) → en. `num()`/единица часов/строчные буквы — из перевода (`dec`, `hr`, `noLc` для de). Воркер `/check-event` принимает 12 языков (нужен `wrangler deploy`).
- **2026-12-23** — **«Безкоштовний розбір сну VIA-L» — `sleep/index.html` (в `main`, не запушен).** Страница-продукт КПТ-І + бесплатный разбор сна: uk/ru, «Я жінка / Я чоловік» (`?m` — тёмная подача ADAM-L, без вопроса о приливах, без карточек приложения и клуба). 12 вопросов + проверка безопасности после 3-го (апноэ, сонливость за рулём, беспокойные ноги, настроение → предупреждения; мысли о самоповреждении → экран помощи, разбора нет). Результат — правилами в коде, без ИИ: тип (засыпание / ночные / смешанный / ранние / «сплю, но не восстанавливаюсь»), ориентировочная эффективность сна по интервалам, «стойкое» (3+ ночи × 3+ мес) или «недавнее», 3 первых шага (постоянный подъём всегда + по ответам), про снотворное/мелатонин. Окно сна не назначается. Ниже: «Що далі» (гайд Марины — «скоро», программа сна → Cal.com знакомство с разбором в `?notes=`, приложение и клуб — только женщинам), «Що таке КПТ-І» (Европейская рекомендация 2023, AASM 2021), вопросы. Ответы — только на телефоне (`vial_sleep_check_last`); воронка — `/check-event`, src `sleep`/`sleepm`(+`-метка`), `note` = показан результат.
- **2026-12-18** — **EMAS: официальный сертификат членства** (ID 2507, 04.11.2026–04.11.2027). `index.html` «Сертификации» → карточка `cert4_*` с картинкой `дипломы/emas-membership.jpg` (обычная ширина, как остальные); оригинал — `дипломы/EMAS-certificate-2026-2027.png`. Логотип `дипломы/EMAS_Logo.png` рядом с Perry/IUND: первый экран, мобильный блок под цитатой, фото «Обо мне». Неофициальная картинка «член EMAS.PNG» удалена.
- **2026-12-16 (2)** — **PHQ-2 официальным текстом + GAD-2; правило «к врачу» для обеих шкал (в `main`, не запушено; воркер не задеплоен).** Тексты дословно из PDF phqscreeners.com (`_SCALE_OFF` в `interpreter-via-l.html`, PHQ — все 12 языков, GAD — 11, без ja: японского GAD-7 нет на сайте → GAD-2 скрыт `_gadSync`; es — «Spanish for Spain»). Запись дня: `gad_1`, `gad_2`, `pv` (2 — официальный текст, 1 — пересказ). ≥3 по любой шкале → заметка под шагом недели при ЛЮБОМ шаге + номер помощи по часовому поясу (`levers.js` `crisisTel`, только сверенные номера) и причина/вопрос в «Подготовке к визиту» (`doctor-visit.js`, свежий сигнал перекрывает «Уже была у врача»). Воркер: `_moodGateBlock` + GAD-2; `research_days` принимает `sym`/`qv`; строка «Сила сигналов тела» в промпте.
- **2026-12-16** — **«Сигналы тела» VIA-L: вопросы v2 — сила симптома и версия вопросов (в `main`, не запушен).** Подготовка к сверке с MRS (закрытая папка `VIA-L-Исследование/СВЕРКА-MRS.md`). В шаге 4 новая отметка «😣 Раздражительность» (`sym11`); у 4 отметок (беспокойный ум, сердцебиение, скованность, раздражительность) после галочки появляется сила 1–3 (`#sym-sev`, радио `symsev_*` — дневные, не переносятся). Данные: `data.sym_sev`, `data.irritability_day`, `data.qv`; дневная запись `vialp_daily` — `sym:{ключ:1|2|3|null}` + `qv:2` (`VIALP_Q_VER`); без `qv` = v1, старое «да» в силу не превращаем. Индекс, qol, `history.anxiety` (7/1) и `irritability` намеренно не тронуты — тренды не смешивают версии. Воркер новые поля пока не читает (и whitelist `research_days` их отбросит) — следующий шаг. ADAM-L не тронут.
- **2026-12-15 (3)** — **Бесплатный разбор /check/: uk/ru → Haiku 5.5 с думанием (adaptive, effort medium), было Sonnet 5.5.** Решение владельца («у нас не языковая школа»): $0.013 → ≈$0.0013 за разбор. Тест 5 наборов × ru/uk × 3 варианта: по смыслу (стадия по циклу, подсказки ТТГ/ферритин/апноэ, вопросы от её лица) Haiku с думанием = Sonnet; языковых огрехов больше — частые правит `_ukFix` (uk: приливи→припливи — ошибался и Sonnet, проверити→перевірити, колебання→коливання, фериритин/«ферит ин»→феритин; ru: «Может ли мои»→«Могут ли мои»). max_tokens 8000 (думание из того же лимита). es/en — Haiku без думания, как было.
- **2026-12-15 (2)** — **Разбор he/ja: Haiku 5.5 по-русски + перевод Sonnet 5.5 (было Sonnet 4.6 напрямую).** `_AN_VIA_RU = [uk, he, ja]` — язык генерации только в `_analyzeCore` (памятка и прочее — по `_genLang`, как было); `translateReply` для he/ja — Sonnet 5.5 (`_TR_SONNET`, думание between_tools) + правила: иврит во мн. ч. (אתם), японский です/ます, разметку [[S]]/[[D]]/☐ не трогать; лог `translate` пишет настоящую модель. Тест 12 разборов на вымышленных данных: перевод Haiku 5.5 — 5 из 6 провалов (японский → английский, в иврит протекали служебные фразы модели), Sonnet 5.5 — 6 из 6. Цена разбора $0.29 → ≈$0.05 (+ изредка guardrail-rewrite ≈$0.02). ko/ar не тестировались — на Sonnet 4.6. Побочно: короткие переводы he/ja (ответы специалиста, правка языка памятки) тоже идут на Sonnet 5.5.
- **2026-12-15** — **uk-разбор: латиница внутри слова (воркер задеплоен, версия 1398f7ff; коммит cca202c8).** Тест Haiku 5.5 на 6 разборах ru/uk (вымышленные данные, локальный вызов `_analyzeCore`): язык чистый, но в одном uk-разборе латинские буквы в словах («дихаючa», «ранковe», «típовий»). `_ukPolish` меняет латинские двойники на кириллицу, если ВСЯ латиница в слове — двойники (`_UK_LAT2CYR`); обломки других языков («típовий» ← исп. típico) не угадываются — в лог `uk-russism` (left:). Оборванная фраза про витамин D в ru-разборе («…Если хотите его принимать, стандартный ориентир.»): срез дозы оставлял подводку без цифры → `_trimDanglingTail` в `_headOrDrop` убирает последнее предложение, кончающееся словом-подводкой (ориентир/около/обычно…), предыдущие остаются.
- **2026-12-14 (6)** — **«Мой год с VIA-L» (§11.7 п.6) — VIA-L и ADAM-L, в `main`, не запушен.** Новый общий модуль `interpreter/year.js` (блок `#yearReport` под «3 месяца с VIA-L»): кодом, без ИИ и сети. Открывается при первой записи старше 330 дней и ≥120 днях отметок в окне 365 (с 90 дней истории — «откроется через N дн.»). Разделы: тело (первые 30 дней → последние 30: ВСР, пульс, сон, VO₂max, энергия), сила и баланс (`vial_ftest`), талия/вес (`vial_wplan`), восстановление (`vialRecov`), закрепившиеся шаги (`vialp_exp_log` keep), проверки за год (`vial_screen`), «в фокусе» (ухудшения + `vialScreen.due()`). Скачивание текстом через `_dlReport(…,'year')`. ×12.
- **2026-12-14 (7)** — **«Как меняются ваши циклы» — только VIA-L, в `main`, не запушен** (трек «Исследование», идея 2: доказанная часть — в продукт; ТЗ — отзыв внешнего читателя). Модуль `interpreter/cycles.js`, карточка `#rdCycles` в шаге 1 под плашкой фазы; код, без ИИ. Данные — журнал `vialp_cycle_starts` + `lastperiod`: столбики длин ≤10 последних циклов + одна фраза «так часто бывает…» по STRAW+10 (Harlow 2012, PMID 22344196): ранняя часть = разница соседних циклов ≥7 дней, повторившаяся ≥2 раз (один выпавший цикл = один случай), поздняя = перерыв ≥60 дней; с 40 лет, моложе — «покажите врачу». Без прогноза, процентов и «ваша стадия». <3 длин — «Отмечайте начало цикла…». Контрацепция (`meds: cycle_factor`), МГТ (`supplements: hrt`), операция (`meno_surgical`) — карточка с пояснением, без фраз о стадии. Сигналы врачу (блок в карточке + строки от первого лица в «Подготовке к визиту» через `vialCycles.say()` в `doctor-visit.js`, новая причина `why_cycsig`): кровотечение после промежутка ≥365 дней (не на МГТ — там therapy.js), 2+ цикла подряд <21 дня, `heavy_period=yes`. Кровотечения между циклами приложение не записывает — сигнала нет. ×12. Обновление — setLang и `_cycSetLast`. Xcode Cloud: 59 путей. Доработка по второму отзыву (тот же день): пауза 60–364 дня — сначала вопрос «не было или не отмечали?» (`vial_cyc_gaps`, в бэкапе; «не отмечала» = столбик «?», без сравнений); до ответа вывода нет; пауза ≥60 сейчас без контрацепции/МГТ/операции — «если беременность возможна — сделайте тест»; год без месячных сейчас — «так обычно определяют наступление менопаузы». Затем «кровь вне месячных»: кнопка в «Цикл сегодня» (`_spotToggle`, `vialp_spot` до 30 дат, в бэкапе; при `cycle_status=absent` блок теперь виден только с этой кнопкой — «Сегодня было кровотечение или мажущие выделения»); сигнал `spot` в `cycles.js` — отметки за 120 дней вне дней 0–7 от начала цикла → «Сказать врачу» + строка с датами в «Подготовке к визиту».
- **2026-12-14 (5)** — **«Ритм сна» (§11.7 п.5) — VIA-L и ADAM-L, в `main`, не запушен.** `healthkit-bridge.js` отдаёт `sleepWin {d,on,off}` (первый/последний отрезок сна, если сна ≥3 ч) → `_sleepWinSave` → `vialp_sleep_win` → в запись дня `swin`. Новый общий модуль `interpreter/sleepreg.js` (карточка `#rdSleepReg` в шаге 5 над «Сном»): за 21 день, ≥7 ночей (окно с прибора или дневник сна `sl.bed/rise`) — среднее время засыпания/подъёма и разброс (SD); ≤30 мин ровно, ≤60 можно ровнее, >60 — шаг «подъём в одно время». Опора — Windred 2024, Sleep, PMID 37738616. ×12. Health Connect и Oura — TODO 5б.
- **2026-12-14 (4)** — **«Проверки по возрасту» (§11.7 п.4) — VIA-L и ADAM-L, в `main`, не запушен.** Новый общий модуль `interpreter/screen.js` (карточка `#rdScreen` в шаге 3, свёрнута до строки-итога): по возрасту и полу (`DV_SEX`/`gender`) — маммография, шейка матки, кишечник, кости (65+ или 50+ при `balance_trait`/`posture_shift`), давление, холестерин, сахар; мужчинам — ПСА (решение с врачом), УЗИ аорты (если курили). Ориентиры USPSTF/ЕС/ESC, «сроки в странах разные». Отметка месяца (`vial_screen`) или дата из «Моих анализов» → «пора / следующая примерно». `doctor-visit.js`: вопрос `q_screen` с просроченными проверками. ×12. В Xcode Cloud.
- **2026-12-14 (3)** — **«Как быстро вы восстанавливаетесь» (§11.7 п.3) — VIA-L и ADAM-L, в `main`, не запушен.** Новый общий модуль `interpreter/recover.js` (карточка `#rdRecov` в шаге 4, под «Почему у меня так»; пересчёт в конце `_saveDaily`). Норма — медиана ВСР дней без алкоголя (≥14 из последних 60), коридор как у `_pNorm`; эпизод = день `alc==='yes'`: падение ВСР в % и ночей до возврата в коридор (новый алкоголь/пропуск дня — без «ночей», ≥4 → «4+»); ≥4 эпизода — «раньше → теперь». Показ при ≥2 эпизодах за 120 дней. Без ИИ, на устройстве. ×12. Добавлен в Xcode Cloud.
- **2026-12-14 (2)** — **Тренды 3 / 6 / 12 месяцев (§11.7 п.2) — VIA-L и ADAM-L, в `main`, не запушен.** Карточка «Тренды» (`renderTrends`): переключатель периода `_trChips` (кнопка видна, если история покрывает ≥60% окна; `window.__trPer`). 30 дней — как было; длинный период — кривая по недельным средним (`_trLong`), сравнение «первые 14 дней → последние 14 дней» («к началу периода»), под развёрнутым списком подпись о медленных показателях долголетия (VO₂max — Mandsager 2018, PMID 30646252). ADAM-L получил и `ftest.js` (мужской род pt/pl/it по `gender`); `ftest.js` добавлен в Xcode Cloud (54 пути).
- **2026-12-14** — **«Сила и баланс — тест раз в месяц» (ЧТО-КАК-РЕЗУЛЬТАТ §11.7 п.1) — в `main`, не запушен.** Новый модуль `interpreter/ftest.js` (карточка `#rdFtest` в шаге 3, под «Талией и весом»): раз в 28 дней — 5 вставаний со стула на время (порог 15 с, EWGSOP2, PMID 30312372; «не смог без рук» = ниже нормы) и стойка на одной ноге до 30 с (порог 10 с, Araújo 2022, PMID 35728834); встроенный секундомер, «в прошлый раз», вывод кодом без ИИ, в остальные дни — строка итога. Хранение `vial_ftest` (в резервной копии). ×12 языков. ⚠️ `ftest.js` добавить в список файлов Xcode Cloud.
- **2026-12-12** — **Разбор VIA-L полнее по темам (воркер задеплоен, версия 59382485; коммит 2f174775).** Марина: после перехода на Haiku 5.5 (12-11) темы стали короткими — модель точно держит рамки `_STRUCTURED_FMT`, которые Haiku 4.5 перерастала. Рамки расширены: суть темы 3–4 строки (было 2–3), «Что происходит» 2–3 фразы с механизмом под данные человека (было 1), «Что в ваших данных» 2–4 пункта, «Что сделать» 3–5 ☐ с коротким «зачем» через тире, «Где вы сейчас» 4–6 фраз; «Разбор должен читаться быстро» → «полно, но без воды и повторов». Число тем и запреты не тронуты. Цена до правки (D1 `ai_usage`): Haiku 4.5 ≈ $0.09, Haiku 5.5 ≈ $0.011 за разбор; ожидание после ≈ $0.012–0.013 — сверить по первым разборам. Формат EXPERT (`_structuredFmtExpert`) не менялся.
- **2026-12-05** — **VIA-L: старый разбор после смахивания + названия приёмов на языке интерфейса — в `main`, не запушен.** (1) `_renderDayFromSnap` и глава «Разбор дня» памятки: пока разбор этого дня в пути (`_aiJobLive(day)` = `window._anLoading` или живое `vialp_an_job` ≤10 мин), кэш дня не показывается — `_aiDayEntry` нестрогий и отдавал разбор ЛЮБОГО языка; живой случай: немецкий проход, приложение смахнули во время разбора → встал утренний английский, ожидание задания отменилось. Теперь «Разбор готовится» → `_aiAwaitJob` впишет новый. (2) `intake.js` `locName()` / `window._ikName(it)`: вписанное своим текстом (supp_other/meds_other) показывается на языке интерфейса, если узнано — «Vitamin(a/e) X» по букве, магний/цинк/железо/омега-3/коллаген/пробиотики/B-комплекс/ресвератрол/мелатонин/Q10/антидепрессанты ×12; хранимое имя не меняется. Применено: лист приёма, шаг опросника, плашка «Мои приёмы» на «Сегодня», уведомления о старте цикла, листок врачу (`doctor-visit.js`).
- **2026-12-04** — **Клуб UA: «Новини науки» и рубрики публикует воркер (задеплоен, версия 349f4773).** `runClubNews(env)` в ежечасном `scheduled()`: очередь R2 `vial-assets/club/news-queue.json` ({id, date, time по Мадриду, chat_id, thread_id, text HTML ≤4000, img_url}), отметки `club/news-posted.json`; пост = `sendMessage` с большим превью фото над текстом (`link_preview_options`), ≤2 поста за запуск. Секрет `CLUB_BOT_TOKEN` (бот клуба). Очередь собирает Mac: `Библиотека-VIA-L/tools/news_sync.py` (тексты `новини/uk`, `новини/рубрики`). launchd `com.viael.news-uk`/`rubrics-uk` отключены (`.plist.disabled`) — раньше выход зависел от сна Mac.

- **2026-11-24 (8)** — **Волосы, кожа, ногти (§10.5 п.8) — в `main`, не запушен; воркер не задеплоен.** Жалоба `hair` (f:0, оба пола). Карточка `ROWS.hair` (иконка sparkle): причины (железо, щитовидка, белок, резкое похудение), шаги (белок, ферритин+ТТГ при выпадении, солнцезащита ежедневно — Hughes 2013), честно: биотин без дефицита не помогает и искажает анализ щитовидки, коллаген — опора слабая, выпадение пятнами/зуд → дерматолог. Рычаг `protein` покрывает `hair`. Воркер: подписи, KB P-F14, `BY_COMPLAINT` AC-PROTEIN+AC-IRON, условие AC-PROTEIN включает жалобу, анализы ферритин/ТТГ/D/цинк.
- **2026-11-24 (9)** — **Настроение (§10.5 п.9) — в `main`, не запушен; воркер не трогался.** Рычаг `ba` (поведенческая активация, cover mood; стоит перед `wake`, чтобы при одной жалобе «настроение» выигрывал он; бонус при PHQ-2 ≥2 или высоком стрессе) + курс `C.ba` ×7 ×12 (список дел, по плану а не по настроению, оценка 0–10, мысль-ловушка, люди и движение, итог + когда к врачу/экстренная служба). Основа: COBRA (Richards 2016, Lancet), NICE NG222. `_saveDaily` теперь пишет `phq_int`/`phq_down`; `_phqLast()` → `ctx.phq`; при ≥3 под любым рычагом настроения заметка `NOTE.phq` (к врачу/психотерапевту, дополнение не замена).
- **2026-11-26** — **Сон: мелодия, своя музыка, голос на Android (`sleep.js`, общий VIA-L/ADAM-L).** `makeMusic` переписан: аккорды D·Bm·G·Asus2 по 25 с низко, треугольник+синус с расстройкой, фильтр 850 Гц с медленным LFO, громкость качается 0,1 Гц (в такт дыханию 4/6), без колокольчиков; петля 100 с, первый аккорд рисуется в хвосте и доливается в начало. Пилюля `own` «Своя с телефона»: `<input type=file accept=audio/*>` прямо из нажатия (без alert — iOS), Blob в IndexedDB `vial_sleep/f/own` (≤60 МБ), имя в `vial_sleep_own_name`, в бэкап не входит; нет файла → мелодия. `begin()`: на Android `isLanguageSupported` = false и нет записанного голоса → надпись в плеере + `openInstall`.
- **2026-11-26 (2)** — **Сон и гипноз: записанная музыка вместо кода.** Новая кодовая мелодия владельцу не понравилась («как для смерти») — ритуал играет 12 треков Pixabay из R2 `sleep/music/<ID>.m4a` (`soft/` — приглушённые), по очереди с `день % 12`; гипноз — `hypnosis/music/195425(-soft).m4a` в цикле. Громкость зашита в файл (−28/−35 LUFS, под гипнозом −30/−36, голос −16). Ошибка загрузки → `makeMusic` (запасная). Источники и лицензия — `docs/SLEEP-MUSIC-SOURCES.md`.
- **2026-11-24 (7)** — **«Пищеварение: щадящие недели и возврат продуктов» (§10.5 п.7) — в `main`, не запушен.** Новый модуль `interpreter/gut.js` (карточка `#rdGut` в шаге 3): по `P.gi` gi_heaviness/gi_slow/gi_fast или ibs; скрыт при ed_history, pregnancy/breastfeeding (как гейты воркера), celiac, ibd. Та же схема, что слой воркера DM-LOWFODMAP: красные флаги до старта (кровь, похудение, ночные боли, стул изменился после 50, у женщин вздутие >12 дн./мес → яичники, NICE NG12); исходная оценка 0–10 → щадящие недели с еженедельной оценкой; ≥14 дн и −2 балла → возврат; 42 дн без сдвига → «не эти продукты, к врачу». Возврат: 6 групп (пшеница, лук/чеснок, бобовые, лактоза, фруктоза, полиолы) × 3 дня (малая → средняя → обычная порция), одна отметка в день; «сильно» закрывает группу и даёт паузу 2 дня; итог ✓/≈/✕. Хранение `vial_gut` (в резервной копии). Xcode Cloud: 52 пути. ×12.
- **2026-11-24 (6)** — **Сердце и давление (§10.5 п.6) — в `main`, не запушен; воркер не задеплоен.** Жалоба `heart` «Давление, холестерин, сердце» (f:0, оба пола). Карточка `ROWS.heart` (иконка heartbeat): причины, 3 шага, омега-3 в капсулах без пользы при обычном риске, калиевые заменители соли — с врачом, 140/90 → к врачу. Рычаг `dash` (меньше соли, овёс/бобовые/5 горстей, оливковое масло/рыба; бонус при гипертонии/САД≥130/ЛПНП>3; NOTE `kal` при препаратах от давления или ckd, `warf`), `walk` покрывает и `heart`. Курс `C.dash` ×7 ×12. Воркер: подписи, KB P-F13/P-M7, `BY_COMPLAINT` AC-SODIUM+AC-FIBER, условия этих акцентов включают жалобу `heart`, анализы липиды+глюкоза. Заодно `labfollow.js` f_iron: «едой низкий ферритин обычно не поднять — причину и препарат решает врач» (как AC-IRON). Опора: Sacks 2001 (DASH-Sodium), Whitehead 2014 (овёс).
- **2026-11-24 (5)** — **Тяга к сладкому (§10.5 п.5) — в `main`, не запушен; воркер не задеплоен.** Жалоба `crave` в `CMP_ITEMS` (оба пола, f:1). Карточка «что беспокоит» `ROWS.crave` (иконка cookie): причины, 3 шага, «добавок с опорой нет», РПП-флаг → психотерапевт. Рычаг `crave` в `levers.js` (пауза 10 мин, сладкое после еды, не на виду; veto при `ed_history`), `protein` теперь покрывает и `crave`. Курс `C.crave` ×7 ×12. Воркер: подписи `crave` в двух LB, `_KB_BY_COMPLAINT` P-F7+P-F9 / P-M3, `BY_COMPLAINT` AC-LOWGI, анализы глюкоза/HbA1c. Опора: Al Khatib 2017 (недосып), Hoertel 2014 / Leidy 2013 (белковый завтрак), обзоры осознанности и образов (умеренно).
- **2026-11-24 (4)** — **«Мои анализы: что дальше» (§10.5 п.4) — в `main`, не запушен.** История анализов: `_labSave` при новом анализе с более поздней датой кладёт прошлый результат в `vialp_labs_hist` (≤6 на показатель; правка в тот же день архив не трогает); ключ в резервной копии `_BK_KEYS` (+`vial_pelvic`, `vial_wplan`). Новый модуль `interpreter/labfollow.js` (карточка `#rdLabs` в шаге 3, обновляется из `_labsSet`): значение вне диапазона бланка в группах железо (ферритин/железо/Hb), B12, D, ЛПНП/холестерин, ТГ, глюкоза/HbA1c, АЛТ/ГГТ → описание «ниже/выше диапазона вашего бланка», еда под группу без доз, срок пересдачи (дата + 12 нед., «пора» после 84 дн., без даты — «укажите дату»); «было → стало» по архиву (новый анализ ≤120 дн.), «✓ теперь в диапазоне бланка». ТТГ и гормоны не входят (это к врачу). Граница — docs/APP-REVIEW-LAB-NAMING-RATIONALE.md. Xcode Cloud: 51 путь. ×12.
- **2026-11-24 (3)** — **«Талия и вес — 8 недель» (§10.5 п.3) — в `main`, не запушен.** Новый модуль `interpreter/wplan.js` (карточка `#rdWplan` в шаге 3): по жалобе «Вес и живот», при весе и росте в профиле; скрыт при РПП в анамнезе и беременности. Белок в граммах — та же формула, что `{protein}` памятки (вес × `_actFactor` / 3), при ckd/СКФ<60 — «норму подбирает врач». Ориентир NICE NG246 (2022): талия < ½ роста, только при ИМТ < 35. Журнал `vial_wplan` пишется из профиля, когда проверка недели меняет вес/талию; правило недели кодом: <14 дн — без выводов, >1 кг/нед — «ешьте больше белка», талия −1 см/вес −1 % — «так держать», 21+ дн без сдвига — плато (сон, напитки, силовая, новый шаг «Фокуса»), талия +2 см — отёки/лекарства/специалист; после 8 недель — новый отсчёт. Калорий нет. Подключён в `sync-web.sh` и Xcode Cloud (50 путей). ×12.
- **2026-11-24 (2)** — **КПТ при приливах в «Фокусе недели» (§10.5 п.1) — в `main`, не запушен.** Новый рычаг `hfcbt` в `levers.js` (cover hf, metrics hf; после `cool` по приоритету): 3 шага — не бороться/медленный выдох, замена мысли «все видят», ночью без часов. Курс `C.hfcbt` в `courses.js`: 7 карточек ×12 (зачем, крючки, выдох, другая мысль, на людях, ночью, что оставить + к врачу за лечением). Опора: MENOS 2 (Ayers 2012, Menopause) — оценка «насколько мешают» −2/10 за 6 нед., ночная потливость реже, эффект через смену мыслей; The Menopause Society 2023 — КПТ уровень I. В тексте честно: частоту приливов КПТ почти не меняет.
- **2026-11-24** — **«Тазовое дно — 12 недель» (ЧТО-КАК-РЕЗУЛЬТАТ §10.5 п.2, «всё делай» владельца) — в `main`, не запушен.** Новый модуль `interpreter/pelvic.js` (карточка `#rdPelvic` в шаге 3 под тренировкой дня): женщинам с отметкой в профиле `gsm` support_shift/tone_shift; при pelvic_tension — только совет к врачу/физиотерапевту. 12 недель, прогрессия PROG (8×3 с лёжа → 12×10 с стоя + быстрые), 3 подхода в день, голос телефона ведёт «сжать — держать — отпустить», с 5-й недели приём «сжатие перед кашлем»; оценка подтекания 0–10 на старте и на 4/8/12-й неделе → «было → стало»; блок «Когда к врачу». Опора: Cochrane 2018 (PMID 30288727), NICE NG123. Хранение `vial_pelvic` на устройстве, ИИ/сеть не нужны. Подключён в `app/sync-web.sh` и в список Xcode Cloud (49 путей). ×12 языков.
- **2026-11-12 (2)** — **Блок «Сон»: фон «Тише» (владелец).** Фон: «Мелодия для сна» · «Тише» · «Без мелодии» (×12; «Тиша/Тишина» переименована — путали с «тише»). «Тише» = та же мелодия с усилением 0,35 (≈ −9 дБ), зашитым в WAV (`makeMusic(seed, gain)`, кэш `seed:gain`): на iPhone громкость `<audio>` из кода не меняется. Общую громкость регулируют кнопки телефона; подсказка добавлена в (i) ×12. Нужна сборка.
- **2026-11-12** — **«Был ли прилив?» по ночному пробуждению с прибора (решение владельца) — в `main`, не запушен; воркер не задеплоен.** Повод: в «ЧТО-КАК-РЕЗУЛЬТАТ» стояло «прибор ловит проспанные приливы» — неверно (разбор + OpenEvidence N-6/1.3: ни одно кольцо/часы не валидированы, от прибора приходит одно число температуры за ночь). Исправлено: документ (6 мест), «Основы» «Приливы» ×12 + сайт library ×4. Функция: воркер `_ouraNightWakes()` → `night_wakes` {d, w:[{t,m}]} из `sleep_phase_5_min` (бодрствование посреди сна ≥5 мин, до 3); `healthkit-bridge.js` — отрезки `awake` внутри окна сна → `nightWakes`; клиент `vialp_night_wakes` → блок `#hf-wake` в шаге «Приливы» (`_hfWakeRender`, `_HFW_T` ×12, только женщинам, только за сегодня): вопрос «был ли тогда прилив?», Да/Нет/Не помню → `hf_wake` в `vialp_daily` и в разбор (строка в buildUserMessage: «прибор видит только пробуждение»); «Да» считается днём с приливом в `doctor-visit.js`. Обезличенную синхронизацию не трогали (RESEARCH_FIELDS без `hf_wake`). Разбор — `docs/WEARABLE-HOT-FLASH-DETECTION.md`. Этап 2 (Health Connect, Fitbit/Polar/Withings/Ultrahuman) — TODO.
- **2026-11-11 (7)** — **«3 месяца с VIA-L: что изменилось» — квартальный разбор.** Клиент (обе страницы): `quarterTrend()` — окно 90 дн. из `vialp_history`, метрики = последние 30 дн. против 60–90 дн. назад; `_qrGate` — ≥84 дн. с первой записи, ≥45 дней записей, раз в 90 дн. (`vialp_quarterly_*`); `renderQuarterlyReportUI` в «Мой путь» (`#qrSlot` в секции месяца), `genQuarterlyReport` → `/weekly-report` `period:'quarter'` с `_weeklyDaily(90)` (focusLog до 14 недель, сон за 90 дн.: эффективность — последний месяц против первого), `genAiMemory` на этом каденсе; `_reportEnsureLang('quarterly')`; ADAM-L — «3 месяца с ADAM-L». Воркер: `isQuarter` (наследует месячные ветки), порядок текста из 6 частей, строгие правила (шаги дословно, без механизмов и чужих сроков, ≤260 слов), Sonnet на всех языках, `ai_usage` 'quarterly-report', в кабинет — breakdowns `period:'quarter'`.
- **2026-11-11 (6)** — **Блок «Сон» в разборах.** `sleep.js` ведёт журнал `vial_sleep_log` (ритуал начат/дослушан, «Не спится», «выгрузка мыслей»; текст мыслей не уходит) и считает `vialSleep.stats(win)`: дни ритуала, дни дневника, эффективность за окно и за прошлое такое же окно, частое засыпание. Дневной `/analyze`: `sleep_diary` приходит и при выключенном дневнике, если блоком пользуются (`{on:false, use}`); недельный/месячный: `daily.sleep = stats(7|30)` в `_weeklyDaily` обеих страниц. Воркер: `_sleepUseText()` — одна строка «БЛОК «СОН»» с правилом (описать, связать с жалобой «Сон», эффект копится 2–4 нед., без упрёков и диагнозов). Квартального разбора по-прежнему нет. Описание блока — Библиотека-VIA-L `посты/VIA-L-ПРИЛОЖЕНИЕ-ЧТО-КАК-РЕЗУЛЬТАТ.md` §4.2.8.
- **2026-11-11 (5)** — **Блок «Сон»: ритуал всем, дневник сам по сигналу; блокировка экрана.** Карточка «Работаю над сном» всегда полная (ритуал, «Не спится», мысли, напоминание, «Читать о сне»); включается/выключается только **дневник** (3 вопроса утром) — `vial_sleep_on`. Автовключение (`autoCheck`), только если человек сам не трогал переключатель: жалоба «Сон» (`_cmpKeysAll`) / «Фокус недели» на evening·wake·bed·cool / `sleep_qual` ≤4 в 3 из 7 дней `vialp_daily`; в карточке строка «Дневник включился сам: <причина>», выключение — навсегда. Напоминание о ритуале больше не зависит от дневника. `moreBtn` под жалобой «Сон» и шагами сна: + «Ритуал перед сном» → `vialSleep.goCard()` (вкладка «Сегодня», шаг 5). Блокировка/сворачивание во время ритуала (`visibilitychange`) — полная остановка (иначе iOS копит таймеры и фразы звучат разом после разблокировки). Беззвучный режим: iOS — сессия `playback` (ставит плагин голоса при запуске + `navigator.audioSession`), Android — медиапоток.
- **2026-11-11 (4)** — **«Всё о сне» + общий поиск (решение владельца).** Лекция «КПТ сну» целиком — `docs/articles/<язык>/cbti-lecture.md` ×12 (uk = оригинал, правлены опечатки и разметка; без имени автора; про перименопаузу и в женском роде → только женский раздел, `SLEEP_F`). Раздел «Основ» `sleepcbt` переименован во «Всё о сне» и собирает всё о сне: жен. — лекция + 5 статей КПТ-И + sleep/bed/evening/wake/cool; муж. — 5 статей + sleep_m/bed_m/evening_m/wake_m (старые статьи остаются и в своих разделах). Карточка блока «Сон» берёт список из раздела (`vialLibrary.sectionKeys`). `moreBtn` под жалобой «Сон» и шагами сна «Фокуса недели» добавляет «🌙 Всё о сне» → `vialLibrary.goSection` (список «Основ», прокрутка к `#artSec-sleepcbt`) — `complaint-table.js`/`levers.js` не тронуты. **Общий поиск** в шторке книги (`#artSheetQ`, `vialLibrary.find`): «Основы» — по заголовку и всему тексту статей (локально, офлайн), Библиотека VIA-L — по каталогу (заголовок, анонс, тема), выдача двумя группами; без подписки у разборов замок.
- **2026-11-11 (3)** — **Блок «Сон»: «Читать о сне» + (i) про голос.** Новый раздел «Основ» `sleepcbt` «Сон: техники КПТ-И» — 5 статей по материалу Марины «КПТ сну» (`docs/articles/<язык>/cbti*.md` ×12, без рода — одни у VIA-L и ADAM-L): что такое КПТ-И и причины плохого сна в среднем возрасте · дневник сна и трекеры (ортосомния) · окно сна / сжатие (не короче 6 ч сам, противопоказания) · мысли о сне (4 вопроса, отложить заботы, осознанность) · расслабление (помощник, не лечение; музыка vs шум). `tools/build-articles.py`: список `SLEEP`, раздел только в приложении (сайт берёт `SECTIONS` и его не видит). В карточке блока (`sleep.js`): ℹ — текст про голос телефона (путь в настройках не называем — меняется с обновлениями) и мелодию; кнопка «📖 Читать о сне» раскрывает 5 статей + «🔬 Исследования о сне» → `vialLibrary.research('sleep')` (новый метод `library.js`: тема Библиотеки VIA-L, у мужчины `m_sleep`).
- **2026-11-11 (2)** — **Блок «Сон»: голос без пауз и мелодия вместо шума (по живому тесту владельца).** Пул `interpreter/sleep-phrases.js` — 120 фраз ×12 (дыхание/тело/мысли КПТ-І), сдвиг по дню; в дыхании после трёх циклов «вдох/выдох» через цикл идёт фраза, между пунктами расслабления и сканирования — каждые ~11 с (тишина ≤10 с, было до 1,5 мин). Шум убран (доказательства слабые, розовый шум сокращал быстрый сон), вместо него «Мелодия для сна» — собирается в `sleep.js` через OfflineAudioContext (60 уд/мин, без ударных), своя на день. `sleep-phrases.js` — в обеих страницах и `sync-web.sh` обоих приложений.
- **2026-11-11** — **Блок «Сон» (КПТ-І), этап 1 — в `main`, не запушен; воркер не задеплоен.** Модель — `docs/SLEEP-MODULE-MODEL.md` (материал Марины «КПТ сну»). Новый общий модуль `interpreter/sleep.js` (VIA-L и ADAM-L, строки ×12): переключатель блока и карточка в шаге 5 «Мой вечерний ритуал» (`#rdSleep` над `#rdRitual`); при включённом блоке в шаге «Сон» (`#step16`, под пробуждениями) — дневник: легли / засыпание (4 чипа) / встали, подставляется прошлое; эффективность сна = часы сна ÷ время в постели (код). Аудио-ритуал 5/10/15 мин голосом телефона (дыхание 4/6 → мышечное расслабление → сканирование тела), фон — шум, собранный в WAV на лету; «Не спится» (контроль стимулов + дыхание); «Выгрузить мысли» (только на устройстве, утром показывается). Красные флаги из отметок прохода (`slb1–3`, `sym10`) + ранний подъём → тексты в карточке, окно сна не предлагается (этап 2). Данные: `sleep_diary` в разбор (строка «Дневник сна» в `buildUserMessage`), `sl` в `vialp_daily`; в исследовательскую синхронизацию не идёт (нет в `RESEARCH_FIELDS`). Напоминание — `notifySleep` (id 2, текст «🌙», клик → шаг 5). Экран не гаснет только при плагине KeepAwake или Wake Lock API — иначе подсказка «не блокируйте».
- **2026-11-10** — **Памятка дня = «Напоминания на сегодня» (идея Марины, решение владельца).** Новый модуль `interpreter/day-tasks.js`: пул 95 коротких напоминаний ×12 (источники — `docs/DAY-TASKS-POOL.md`: рычаги, курсы, таблица жалоб, паттерны KB), код без ИИ выбирает **два на день** (фокус недели / главные жалобы + бытовое; без повтора 3 дня; пол, выходные, трекер, давление). Шторка «Памятка дня» = два напоминания + до прохода карточка «Как вы сегодня?… Займёт минуту» с кнопкой «Начать» (`_dtStart` → `_startDailyRun`); после прохода — только два напоминания. Карточка «Памятка дня» на «Сегодня» — то же, тарелка скрыта; прежние главы/меню не рисуются, **`/day-plan` больше не заказывается** (экономия ИИ). Утренний пуш VIA-L — приглашение к проходу (`NT_PASS` ×12), ведёт в памятку. Пэйволл: «памятка дня с меню» → «напоминания на день» ×12. VIA-L и ADAM-L; `day-tasks.js` добавлен в `sync-web.sh` обоих приложений.
- **2026-11-06** — **«Подготовка к визиту» (VIA-L, решение владельца: «это должен быть акцент»).** Новый модуль `interpreter/doctor-visit.js` (подключён в `interpreter-via-l.html` после `duo.js`, копируется в `app/www` через `app/sync-web.sh`). Золотая карточка `#rd-doctor` над шагом 1 «Сегодня» (рисует `vialDoctor.render` из `renderFocusUI`), только у женщин 35+ и только на сегодняшнем дне. Повод: жалоба hf/sleep/mood/cycle/libido/fog держится 42+ дней, приливы 8+ из 28 дней, цикл нерегулярный (`cycle_status` или разброс длин ≥7 дн. по `vialp_cycle_starts`) или давление в среднем ≥140/90 (3+ замера за 28 дней). Шторка: к кому идти (гинеколог / семейный врач), «что сказать» от первого лица из её отметок, данные за 4 нед. к 4 предыдущим (сон, пульс покоя, ВСР, приливы, АД), вопросы врачу, что взять (список из «Мои приёмы», даты начала цикла); «Показать врачу» увеличивает шрифт, «Поделиться» отдаёт текст (share/буфер). «Уже была у врача» прячет на 90 дней (`vialp_dv_hide`). Код, без ИИ и сети; адресат + данные + вопросы, без диагноза и назначения. Строки ×12. Сплошная золотая кнопка `.dv-solid` — только в этой карточке (одобрено владельцем 2026-11-06). **Дополнено тем же днём:** (1) «Мои анализы» — всё вписанное в `vialp_labs` (число и единица как на бланке + дата сдачи, подписи из `LAB_DEFS`), в шторке и в «Поделиться»; (2) маршрут по стране — по ЧАСОВОМУ ПОЯСУ телефона, не по языку (украинка в Валенсии): `ROUTE` gp — GB/IE/NL/DK/NO/PT/ES/IT/CA/AU/NZ (семейный врач ведёт менопаузу и направляет; ES/IT/PT + «частно можно без направления»; + вопрос «Нужна ли мне консультация гинеколога?»), gyn — DE/AT/FR/UA/RU/PL/IL/US/JP/KR («обычно без направления»), остальные — гинеколог + общая оговорка. Источники в шапке модуля (Constantine 2016, NHSU). **ADAM-L (тем же днём):** тот же модуль в `adam-l.html` с `window.DV_SEX='male'` (+ `app-adam/sync-web.sh`): мужчины 40+, жалобы energy/sleep/mood/fog/libido/drive/muscle 42+ дней или АД; уролог-андролог напрямую только DE/AT/JP/KR, в остальных странах семейный врач первым («назначит анализы, в том числе тестостерон»; ES/IT/PT — «частно без направления»; страна неизвестна — «профильный — уролог-андролог или эндокринолог»); вопросы про тестостерон (проверить и когда сдавать; варианты, если низкий), мужские формы ru/uk/pl/it/he. В VIA-L мужчинам карточки нет. ⚠️ `doctor-visit.js` нет в списке файлов Xcode Cloud. **2026-11-07 (слово владельца):** маршрут по странам снят — «в госсистеме любой страны к узкому специалисту направляет семейный врач, частно в любой стране — к любому врачу». Теперь везде: семейный врач (подпись «направит к гинекологу» / «к урологу или эндокринологу») + строка «к частному гинекологу/урологу обычно можно и без направления» + вопрос «нужна ли консультация…». `ROUTE`/`ROUTE_M`/`TZ`/`country()` и строки гинеколог/уролог-напрямую удалены. **Воронка к специалисту (2026-11-07):** `vialDoctor.active()` (повод есть, «Уже была» не учитывается) включает `_reviewReason()` → под разбором дня блок «Хотите разобрать это со специалистом?» (разовый разбор; только если `_reviewOn()`, США скрыты). В саму карточку кнопку продажи НЕ ставим — правило ревью: медицинский вывод не заканчивается покупкой. **Специалист VIA·L из карточки (2026-11-07, слово владельца: «с менопаузой/андропаузой в первую очередь занимается специалист в приложении»):** на карточке ссылка «или разобрать со специалистом VIA·L →», в шторке блок «Специалист VIA·L» (знакомство бесплатное — не продажа). Есть связка (`vial_spec_link`, не closed) → `vialGoSpec({chat:1})`; нет → `vialGoSpec({catalog:1, prefer:[…]})`: `specialist.js` `_applyWant()` открывает каталог, `_catPrefer` ставит первыми nutritionist→gynecologist→endocrinologist (мужчины: nutritionist→endocrinologist→urologist/andrologist), внутри — говорящих на языке клиента; пустая витрина — главный экран вкладки. **«К кому идти» → только бесплатная консультация специалиста VIA·L (2026-11-07, слово владельца: «все запросы к кому идти — воронкой на бесплатную консультацию»):** тексты маршрута (семейный врач, «частно без направления», вопрос «нужна ли консультация гинеколога/уролога») из карточки, шторки и «Поделиться» удалены; на карточке «Бесплатная консультация: к кому идти →», вверху шторки «К кому идти — подскажет специалист VIA·L» + «Записаться бесплатно →» (каталог). Остальное (что сказать, данные, анализы, вопросы врачу, что взять) — без изменений.
- **2026-11-08** — **«Мои приёмы»: отметка «Принято» (слово владельца: «чтобы не просто смахнул, а поставил галочку — днём сможет себя проверить»).** `intake.js`: отметки по календарному дню в `<prefix>_intake_done` = {день: {id приёма: 'ЧЧ:ММ'}}, 14 дней, только на устройстве. Кружок-галочка `_ikCheck(it)` в блоке «Приёмы сегодня» на экране дня (`_rdIntake`, VIA-L и ADAM-L; счётчик «Принято n из m» в шапке, принятое зачёркнуто) и в шторке `_ikOpen` (пустой — «Отметить», отмеченный — время отметки; «✓ Отметить всё как принятое», если неотмеченных больше одного). Уведомление о приёме получило кнопку «✓ Принято» (`notify-bridge.js`: `registerActionTypes` VIAL_INTAKE, `actionTypeId`, `foreground:true`) — отмечает все приёмы этого времени (`_ikMarkAt`) и открывает список с галочками; на холодном старте обработка ждёт `load`. Строки ×12. ⚠️ Кнопку в уведомлении проверить на живом iPhone и Android.
- **2026-11-04** — **Украинский разбор: русизмы переводчика.** Живой случай ADAM-L uk (02.11): «закінчили ужин», «ночами пробудженнями». `translateReply` для `uk` получил правило «живая украинская, без кальки с русского» с примерами (ужин→вечеря, нічні пробудження) внутри списка правил; `_UK_RUSSISMS` += ужина/ужину/ужином (сам «ужин» кодом не меняется — род). Воркер задеплоен 2026-11-04 (версия 84a8f77f).
- **2026-11-04** — **Членство Марины в EMAS (Regular Membership 04.11.2026–04.11.2027, подтверждено письмом и счётом J9L9R/1).** `index.html` → блок «Сертификации»: карточка `cert4_*` ×4 на всю ширину (`.cert-card--wide`), без картинки — `дипломы/член EMAS.PNG` не официальный документ (другой номер), не публикуем; счёт с домашним адресом тоже. Лендинг `interpreter/index.html` → `why_b` ×12: «член EMAS» рядом с Perry Academy.
- **2026-10-31** — **Общая разминка.** `tools/workouts/warmup.py` (подключён в `gen_wo.py`): 12 суставных упражнений сверху вниз по времени + подводящие по теме (верх/ноги/всё тело; HIIT и кардио — своё ускорение), 7 новых упражнений ×12, источники в шапке файла. №13 Otago и мягкие тренировки не тронуты. `WU_REBUILD=1` — однократно пересобрать `how_unique.json`.
- **2026-10-31** — **«Нагрузка на сегодня» с фото состояния.** `art/move/<состояние>.jpg` (9 шт.) по причине выбора (`PH`/`photo()` в `tools/workouts/wo_logic.js`), карточка = фото-шапка → `vialWorkouts.open()` на весь экран (`#woFull`: фото, «почему так», инвентарь, голос, план, «Сделано»; назад — кнопка/свайп от края). `window.VIAL_MOVE_ART` задаёт папку (ADAM-L — '' до мужской серии). «Пловец» — выше, с задержкой.
- **2026-10-31** — **Тренировка без видео.** Ролики Евы убраны (`interpreter/clips/`, строки в `app/sync-web.sh` и `app-adam/sync-web.sh`), `CLIPS`/`BOX` в `move-player.js` пусты, механика роликов сохранена. Проигрыватель = «Тренировка с голосом»: название + «как делать» + таймер, голос телефона; «Темп Евы» и «Крупный план» скрыты без роликов. Заголовок карточки `workouts.js` — «Нагрузка на сегодня» ×12. Озвучка иврита: единицы словами (`UNITS.he`). Касается и ADAM-L (общий проигрыватель).
- **2026-10-31** — **Пробник VIA-L = 7 календарных дней от первого прохода** (было: 7 дней с проходом; решение владельца). Приложение — `_trialSpent()` в `interpreter-via-l.html` (флаг `over` вместо прежней заглушки `days=['x','y','z']`, из-за которой после переустановки не показывался экран подписки при входе); воркер — `_trialGuard` считает от `tr:<dev>.start`. Старые сборки отсекает сервер. ADAM-L: серверное правило общее, клиент ещё старый.
- **2026-10-27** — **ADAM-L — мужское приложение (веб-часть) + EXPERT удалён.** `interpreter/adam-l.html` = копия
  `interpreter-via-l.html`: пол заперт на «мужчина» (профиль всегда `gender:'male'`), «Женский организм» → «Кости и осанка»,
  «Приливы» убраны (скрытое поле температуры оставлено); палитра ADAM-L (индиго/слива/серебро, янтарь на действиях), знак AL,
  советник, «Библиотека ADAM-L», мужские тексты ×12. Общие модули не тронуты: shim в начале страницы перекрашивает и
  переименовывает их вывод на лету (в т.ч. теневой DOM `specialist.js`). Удалены `interpreter-via-l-expert.html` и
  `app-expert/`; `sw-expert.js` + `via-l-expert.webmanifest` оставлены (их регистрирует VIA-L). Хвосты ссылок на EXPERT в
  воркере/кабинете, обёртка для сторов и свой tier — TODO «👨 ADAM-L».

- **2026-10-26** — **IMPART (учебный курс IMS, модули 1–2) → база воркера; в `main`, деплой воркера в очереди TODO.** Тексты IMS
  не публикуем — взяты только факты, сверенные по PubMed. P-F1: «стадия перехода по циклу» (STRAW+10: соседние циклы стойко
  расходятся на ≥7 дн — ранний этап, пауза ≥60 дн — поздний; ФСГ после 45 не нужен — NICE NG23; предохранение до подтверждённой
  менопаузы; курение — менопауза примерно на год раньше). P-F21: талия ≥80 см при нормальном ИМТ. Приложение VIA-L шлёт
  `cycle_log` {lens, since} из журнала начал циклов, воркер (`_cycleLogLine`) считает расхождения кодом и кладёт строку в корм
  разбора (ворота как у `_cycleTemp` + операция). Нового вопроса в ежедневнике нет — хватает кнопки «начались сегодня». Реестр 1644.

- **2026-10-20** — **Настроение: 2 вопроса PHQ + ядро P-F9 (материалы специалиста, Perry Academy).** Анкета VIA-L, шаг «Стресс» (раз в 2 недели): `phq_int`/`phq_down` (0–3, «последние 2 недели», ×12, не переносятся со вчера); профиль → «Нервная система»: `pp_dep` (послеродовая депрессия, только жен.). Воркер: `_moodGateBlock` в начале корма дневного разбора (сумма ≥3 или любой ответ «почти каждый день» → обязательный тёплый абзац «к врачу/психотерапевту», без диагноза; 1–2 → мягкий контекст; `pp_dep` → контекст чувствительности); вето `mood_dx` (не менять лечение, без добавок «для настроения»). P-F9: снято «риск первой депрессии не повышен» → симптомы ~вдвое чаще, риск ~+40% (мета-анализы), факторы (прошлая/послеродовая депрессия, ПМДР, приливы→сон «домино», события, одиночество, отмена ГТ), травма 40–55 (бережно, без расспросов). Воркер задеплоен 5ce9e0cb; веб — ждёт пуша/сборки.
- **2026-10-19** — **Советник знает Библиотеку VIA-L.** `/advisor-chat` (self-serve) параллельно с FAQ-подбором делает `advisorLibPick`: Haiku выбирает по русским названиям каталога (канон, id общие) один материал или -1; советнику идут только название+анонс на языке полки (ru/uk/en/es, иначе en), он может назвать материал одной фразой, текст не пересказывает. Мужчине — только общие темы. Поиск по словам отвергнут (терял синонимы, не работал he/ja/ko). Цена: ~$0.002 за сообщение сверх ответа (2k токенов при 63 материалах, растёт с каталогом; `ai_usage` endpoint `advisor-lib`, в суточный бюджет советника не входит). При ~200+ материалах — добавить предотбор по словам. Только воркер.
- **2026-10-18** — **База воркера обогащена курсом клинической нутрициологии IUND.** Папка `скрин/1/3/Iund doki` (49 уроков
  + конспект + статья Lancet о ГПП-1 в менопаузе) перенесена в `interpreter/Infa Cloude/IUND/`. Взяты только факты, которых
  в базе не было: ГПП-1 и быстрое похудение, честный масштаб окон питания/низкоуглеводного/FMD, желчный пузырь, гистамин,
  камни в почках, розацеа, нюансы МГТ и тестостерона у женщин, практика восполнения железа, взаимодействия витамина D;
  вето по состояниям, сверка HbA1c при нехватке железа, две сверки добавок, подсказки классификатору жалоб. Механика —
  `interpreter/ARCHITECTURE.md` §5.5, карта «что куда» — `Infa Cloude/IUND/_ЧТО ВЗЯТО В ВОРКЕР.md`.

- **2026-10-16** — **«Специалист» — вкладка-панель внутри приложения, без перезагрузки (мерцание).** Раньше вкладка была
  отдельной страницей `my-specialist.html`: каждый переход туда/обратно заново грузил всё приложение. Дешёвый шаг
  (фон `<html>` + `@view-transition`, 10-11) не помог. Теперь весь код вкладки — `interpreter/specialist.js` (разметка,
  стили, тексты ×12 перенесены без изменений) в теневом DOM: стили приложения (`.card`, `.btn`, светлые поля с `!important`)
  и id не пересекаются. В `interpreter-via-l.html` — `#specPanel` (поверх ленты и шапки, z 650; нижняя строка поднимается
  над ним); `navTo('guide', {chat|review})` → `_specShow`, другая вкладка → `_specHide` (закрыть переписку, выбросить
  незаконченную запись голоса). Панель монтируется заранее, через 2,5 с после загрузки. Все переходы — через
  `vialGoSpec()` (кнопки «Написать специалисту», разбор €50, глава «Специалист ответил», `levers.js`,
  `complaint-table.js`, пуш — после снятия `booting`); `?tab=guide&chat=1` с других страниц. `my-specialist.html` —
  тонкая оболочка над тем же `specialist.js` (лендинг, `science.html`, `research-consent.html`). `app/sync-web.sh`
  копирует `specialist.js`. Проверено в Chrome (390×844): 0 перезагрузок при переключении, остальные вкладки
  пиксель-в-пиксель как до правки, отдельная страница = старой. ⏳ Живая проверка iOS (TestFlight) и Android («v4»).
- **2026-10-15** — **Лендинг `interpreter/index.html` переделан под VIA-L** (решение владельца: EXPERT больше не нужен —
  VIA-L с кабинетом закрывает ведение). Убраны блок VIA-L EXPERT 8/12 недель и Hotmart-кнопки; 14 блоков: hero со
  ссылками App Store / Google Play, проблема, для кого, «Что делает VIA-L» (устройства→объяснение→рекомендация,
  Фокус недели, жалобы), почему создали, день из 5 шагов, «Вдвоём», движение, еда/приёмы/давление/анализы, устройства,
  специалист, на чём основано (почти 1 600 работ), приватность, что получаете + цена словами, скачать. Тексты ×12 —
  `LP_T` (вливается в `T`). Кадры — `images-app/store/<en|es|ru|uk>/`, по смыслу через `SHOT_MAP`, иначе английский.
  Цвета — под бренд-тему страницы (беж фон, графитовые карточки). Само приложение EXPERT не трогали.
- **2026-10-15** — **VIA-L: «Вдвоём» (шаг недели вместе с близким человеком).** Идея — `docs/НОВЫЕ-ИДЕИ.md` §1.
  Модуль `interpreter/duo.js` (×12), блок `#rd-duo` под «Фокусом недели». Пара — любая (муж, подруга, мама, дочь),
  связь по одноразовому коду (7 дней). Видно только: имя, которое человек сам указал, ключ шага недели, день,
  7 отметок. Подписка у каждого своя (решение владельца). Воркер `/duo/invite|join|push|peer|leave` (POST), хранение
  в **D1** (`duo_m`, `duo_inv`; `interpreter/duo-schema.sql`, применена) — НЕ KV: KV кэширует чтение до 60 с, и
  свежая пара на устаревшей записи «распадалась» (поймано тестом). id — случайный секрет устройства `vialp_duo_id`,
  партнёру не виден. Политика ×12 — абзац «Вдвоём». Воркер выложен; веб и приложения — после пуша/сборки.
  **То же число — пара у специалиста.** В «Вдвоём» переключатель «Показать специалисту, что мы вдвоём» (виден, если
  есть `vial_spec_link`). `/duo/push` шлёт `spec_code`+`spec_share`; `_duoSyncSpec` ставит `clients.duo_code` ОБОИМ,
  только если оба согласны, в паре друг с другом и обе карточки у одного `specialist_id`, иначе снимает (и при
  выходе из пары). Ответ push — `linked` (надпись «Специалист видит вас вместе» только по факту связи).
  Миграция `interpreter/cabinet-step16-duo.sql` применена. Кабинет: значок 👥 в списке, строка «Пара: …» в шапке
  карточки, «Открыть вместе» — окно с двумя колонками (Анкета/Обзор/Биометрия), только просмотр. Подключение duo.js
  на странице VIA-L владелец выключил («ещё не готова») — включать по его слову.
- **2026-10-12** — **VIA-L: метки Oura в разборе.** Воркер: scope `tag` добавлен в `OURA_SCOPES`, `/oura/metrics`
  отдаёт `tags` (Enhanced Tags за 7 дней: код, своё название, комментарий; ≤20). Страховка: если Oura после входа
  вернёт ошибку разрешений (не `access_denied`), callback один раз перезапускает вход без `tag` (`notag=1`, флаг
  `nt` в state). Клиент (`interpreter-via-l.html`): `_wearTagsSave` → `vialp_wear_tags`, в разбор `wearable_tags`
  — только метки за 3 дня; воркер `_wearTagsLine` — отдельная строка «метки, которые человек САМ поставил в Oura,
  не измерения кольца». Подключения до 2026-10-12 меток не дают, пока человек не переподключит Oura. MIS (шкала
  менопаузы Oura) в открытом API v1.41 нет — только по партнёрству. Политика (`legal-app/privacy.html`) ×12:
  фраза о метках. Воркер выложен; веб — пушем; в приложениях — со сборкой.
  Дополнение того же дня: кнопка «Отключить Oura» (`/oura/disconnect`), строка «Ваши метки из Oura» в карточке, и
  `_ouraTagsToPass` — метки вчерашнего дня отмечают ПУСТЫЕ ответы прохода (alcohol → `alc`, late coffee →
  `caffeine_late`, latemeal → `last_meal`), серия меток period → `prof-lastperiod`, только если новый цикл (≥15 дней).
  Живые коды владельца: period, alcohol, caffeine, latemeal, late coffee.
- **2026-10-11** — **Воркер: удалена старая Telegram-модель ведения** (−513 строк): клиентский бот заботы (`/care-webhook` → теперь
  тихий 200), `/cabinet/tg-send`, зеркала сообщений в топик, ежедневные напоминания через бота (`runDailyReminders`), словарь
  `CARE_PHRASES`. Анкета по коду больше не требует настроек Telegram; анкета без кода — письмом на support@ (ИИ-сводка + ответы).
  Остались живыми: `careTranslate`, `careLang`, FAQ-память советника, backstage-бот специалиста, программная анкета. Выложено.
- **2026-10-11** — **«Тренировка дня», этап 2б «Как прошло»** (правила §3, §11): после «Сделано» и после проигрывателя —
  легко / нормально / тяжело + боль 0–10 (`askFeel`/`saveFeel` в `workouts.js`, ×12). Два «тяжело» подряд → уровень на ступень
  ниже (`vialp_wo_lv`), два «легко» → на карточке «Перейти на уровень выше?» (только с согласия); боль ≥6 за 2 дня → только
  мобильность («почему»: недавно была сильная боль); 4–5 вчера → день полегче. Строка срочных признаков (тёмная моча, отёк…).
- **2026-10-11** — **TODO почищен:** 1257 → ~400 строк, только открытое (закрыто выпущенное 1.0.1–1.0.10, проверки «после сборки»,
  старые планы видео, дубли Android/сторов/тренировок). Утренний экран читаем на графите, кнопки источника — как карточки,
  порядок «Oura · Ultrahuman · …», без белой вспышки при переходах, в приложении нет переключателя языка в шапке.
- **2026-10-10** — **«Тренировка дня», этап 1 — текстом.** Новый `interpreter/workouts.js`: 30 тренировок из
  `docs/FITNESS-WORKOUTS.md` (женский трек w1–w17, мужской m1–m15; по каталогу v2 от 10-08 добавлены №16 «Пилатес» и
  №17 «Тело-разум» (по разу в неделю; сон/спина → пилатес, приливы/настроение/туман → тело-разум), заменены тяга к
  подбородку, «Лодочка», мяч; в №13 — ходьба Otago; у М6 при давлении — отжимания с пола; добавлены пропущенные дыхательные разминки
  №10–12/14, М10/М11/М15 — минуты сходятся), 232 названия упражнений ×12, дозы по-русски + перевод единиц `dose()`.
  Выбор — КОДОМ по `docs/FITNESS-SELECTION-RULES.md`: давление выше своей нормы/симптомы → без тренировки;
  временное недомогание / 2+ сигнала хуже нормы / 3 дня нагрузки подряд → мобильность; ограничение врача,
  беременность, онкология сейчас → корпус-старт/баланс/мобильность; 1 сигнал или «мышцы слегка» → на ступень ниже;
  «вчера → сегодня нельзя»; недобор недели (сила 2/3, корпус 1, 3 при подтекании; баланс 1; HIIT только
  тренированной в зелёный день без сердечных диагнозов; мужчинам кардио 1). Вход собирает `_woCtx()` на главной,
  выбор дня — `vialp_wo_pick`, отметка «Сделано» — `vialp_workouts` (в переносе на устройство) и наутро
  подставляет ответ «Движение вчера» с зоной. Карточка — шаг 3 после плана, «Открыть план ›» — шит с
  инвентарём, частями, дозами, темпом и стоп-сигналами. Воркер: `data.workout_today` → строка в `p.today`
  (модель называет именно эту тренировку, свою не придумывает). На телефонах — со сборкой (`app/sync-web.sh`).
  **Этап 2а (тот же день):** в плане под каждым упражнением — «как делать», «Легче» и ⚠ «осторожно» (коды каталога v2:
  остеопороз, давление, подтекание, колени, спина, плечо, риск падения) ×12; 239 уникальных строк (`how_*.py`), основа — пункты
  в `FITNESS-WORKOUTS.md`. `workouts.js` ≈ 440 КБ.
  **Проигрыватель (тот же день):** `interpreter/move-player.js` — перенос пробы владельца (`скрин/Eva тренер видео/player.html`)
  в приложение: шаги из `vialWorkouts.steps(id)`, ролики Евы `interpreter/clips/<номер каталога>.mp4|jpg` (20 шт., 720p, 4 МБ;
  разметка строчка → номер — `tools/workouts/clip_map.py`), счёт повторов по ролику, писки, музыка WebAudio, голос телефона
  (TextToSpeech / speechSynthesis), таймер на setInterval; по завершении — `vialWorkouts.mark`. `app/sync-web.sh` копирует `clips/`.
- **2026-10-09** — **Памятка, «Утро»: строка про кофе.** Было «через 60–90 мин после подъёма, не натощак» — под отсрочкой исследований нет (PubMed пусто). Стало «с завтраком или после него, не натощак; последняя чашка — до 14:00» ×12: кофе натощак ухудшает ответ на глюкозу (Smith 2020, Br J Nutr, PMID 32475359 — кофе через ~1 ч после подъёма, до еды); кофеин за 6 ч до сна ещё режет сон (Drake 2013, J Clin Sleep Med, PMID 24235903). `dayplan-base.js` перегенерирован, воркер выложен.
- **2026-10-09** — **«Драйв» получил «Фокус недели».** Мужчина с главной жалобой «Мотивация и драйв» раньше оставался без фокуса (рычагов не было). Теперь `drive` в `cover` у `wake` (первый) и `strength` (`interpreter/levers.js`; P-M1/P-M2). Либидо и цикл — по-прежнему карточки + специалист.
- **2026-10-09** — **Пробник VIA-L 3 → 7 дней.** Польза (итог «Фокуса недели», недельный разбор) приходит на 5–7-й день — пробник до неё доживает. `_TRIAL_DAYS=7` в `interpreter-via-l.html`, `_trialGuard` в воркере `>= 7`, окно отзыва (`review-bridge.js`) — после 7-го дня. Тексты сторов — с версией 1.0.11.
- **2026-10-09** — **Анкета: «менопауза после операции» + «тяжёлый ПМС в прошлом».** Оба вопроса — в блоке
  «менструаций нет» (`#cyc-absent-block`) VIA-L и EXPERT, ключи `meno_surg_q`/`pms_past_q` ×12, поля профиля
  `meno_surgical`/`pms_past`; в данные разбора уходят только при `cycle_status=absent`. Воркер: `meno_surgical=yes`
  включает P-F13, оба ответа — отдельными строками в `buildUserMessage`. Основание — обзор Science 2026 (aeg5004).
  На телефонах — со сборкой (`app/sync-web.sh`).
- **2026-10-08** — **Обзор Science 2026 (Gravelsins…Galea, doi 10.1126/science.aeg5004) → реестр + воркер.**
  Обзор и 22 работы из его списка литературы найдены в PubMed по выходным данным (ecitmatch), 4 нерелевантные
  отброшены; записи — `interpreter/Infa Cloude/P-F/pubmed/P-F{1,9,10,12,13,15,17}-science-aeg5004.txt`. Реестр:
  паттерны 1177 → **1193**. Воркер: ранняя менопауза (`bone_risk: early_menopause`) включает и P-F13 (сердце),
  в промпт — отдельной строкой «окно профилактики», не только «риск по костям». Выводы — `docs/PATTERN-ESTROGEN-EVIDENCE.md`.
- **2026-10-08** — **VIA-L: системное окно «Оцените приложение».** `interpreter/review-bridge.js`, плагин
  `@capacitor-community/in-app-review` 6.0.0 (iOS SKStoreReviewController, Android Play In-App Review; на вебе
  ничего). Просим, когда в истории ≥3 разных дней с разбором, не в пробные дни, не чаще раза в 120 дней и не
  больше 3 раз (`vialp_review_asks`); через 6 с после появления разбора, если экран на виду. Показ решает
  система. Нативная часть — со следующей сборкой iOS/Android. EXPERT (PWA) не затронут.
- **2026-10-07** — **VIA-L: давление по личной норме + самочувствие (решение Марины).** Норма — медиана ≥5 прошлых замеров
  (`_bpNorm`); флаг `_bpFlag`: severe ≥180/110 · rel выше нормы на 20/10 · abs без нормы ≥160/100. При флаге под полями давления —
  отметки самочувствия ×12 (`bp_sym`). Воркер: флаг или симптомы → `selectExercisePlan` «сегодня БЕЗ ТРЕНИРОВКИ» (разбор и памятка),
  в промпт — блок с DASH-питанием, при боли в груди/одышке/зрении — первой строкой скорая/врач. Ограничение «гипертензия» больше не
  запрещает статику — только задержку дыхания. `docs/FITNESS-SELECTION-RULES.md` §10.
- **2026-10-06** — **VIA-L: дата цифрами во всех полях даты.** iOS/Android рисуют `input[type=date]` на языке телефона
  («27 мая 2026 г.» при PT в приложении). Скрипт в конце `interpreter-via-l.html` оборачивает каждое поле, прячет
  системный текст и пишет поверх ДД.ММ.ГГГГ; выбор даты остаётся системным. Анализы, фото анализов, цикл, «Мои приёмы».
  На телефонах — со сборкой.
- **2026-10-05** — **«Помочь улучшить»: Фокус недели в обезличенных днях + окно при запуске.** В `research_days` теперь
  (только из закрытых списков, `RESEARCH_ENUMS`): `lever`, `exp_done`, `exp_outcome`, `cmp` (ключи жалобы, ≤2), `sex`,
  `age5`, `phase`. День переотправляется при отметке «делал» и с исходом эксперимента. Месячные сводки: разрезы
  `lever:<рычаг>` × фаза, `leverdone:<рычаг>`, `cmp:<жалоба>|lever:<рычаг>` по `cmp_delta`. Окно согласия один раз при
  запуске (`vialp_rc_asked`), две равные кнопки, по умолчанию выкл. Политика §5 и `research-consent.html` s2_b ×12.
- **2026-10-05** — **VIA-L анализы: красная рамка + «Отправить бланк специалисту».** Значение вне диапазона бланка —
  рамка `--alert` (не заливка) в поле и в сводке (`_labOut`). При связке со специалистом в сводке после фото — кнопка
  отправить снимок бланка в переписку (`/chat/upload` + `/expert/message`, как фото из чата): специалист видит весь
  бланк, включая ОАК и мочу, которых нет в полях. Без нажатия снимок живёт только в памяти (`window.__lpImg`). ×12.
- **2026-10-05** — **VIA-L: сводка «Что видно в ваших анализах».** Сразу после подтверждения фото и вверху блока
  «Анализы»: выше/ниже/в пределах **диапазона из бланка человека** (не нашей таблицы — граница MDCG 2019-11,
  `docs/LABS-LEGAL-BOUNDARY.md`), «покажите семейному врачу», «войдут в следующий разбор», разбор €50 — только при
  значениях вне диапазона, в США скрыт. `/labs/parse` читает `lo`/`hi`; экран проверки даёт их править; `_labSave`
  хранит диапазон, пока единица та же; диапазон уходит в карточку специалиста. ×12.
- **2026-10-05** — **Анализы из приложения → карточка специалиста.** Раньше в кабинет шли жалоба, показатели и текст
  разбора, анализов не было (живой случай на «Разборе со специалистом»). Приложение после каждого `_labsSet` (и при
  запуске) шлёт весь набор в `/specialist/labs` при связке с включённой передачей; воркер кладёт `data.app_labs`
  (заменяет набор), `/cabinet/save` берёт его с сервера (как `review`). Кабинет: блок «Из приложения клиента» над
  полями специалиста во вкладке «Анализы», ×12. Политика §6 ×12 — абзац «Показатели анализов». Плюс красный флаг
  воркера: насыщение трансферрина >45% → пересдать натощак и показать семейному врачу.
- **2026-10-04** — **VIA-L: анализы с фото бланка.** Кнопка «📷 Распознать с фото» в блоке «Анализы» (порт из EXPERT):
  согласие один раз (`vialp_labphoto_ok`), выбор камера/галерея/скриншот, экран подтверждения, сохранение через `_labSave`;
  `_labUnitMatch` сводит кириллические единицы бланка к латинице выбора. Воркер `/labs/parse`: tier `pro` → лимит 3/сутки
  на cid (KV `lpl:`). Политика `legal-app/privacy.html` §4 ×12. Анкеты приватности магазинов — в TODO.
- **2026-10-04** — **VIA-L: вкладка «Мой путь» вместо «Наш подход».** Нижняя панель: Сегодня · Мой путь · Мой наставник ·
  Мой профиль. «Мой путь» = та же `#cardPanel` в режиме `window._cardMode='path'`: динамика (открыта первой), траектория
  по жалобе, анализы, добавки+«Мои приёмы», дневник, история разборов, ниже недельный/месячный итог и память ИИ.
  Профиль — данные о себе и настройки; «Наш подход» стал секцией перед правовой информацией. EXPERT не тронут; ждёт сборки.
  Доработка: недельный итог → «Динамика за неделю» (7 дн.), месячный → «Динамика за месяц» (30 дн.), обе открыты и первые;
  итоги вставляются в слоты `#wrSlot/#mrSlot` и перед перерисовкой возвращаются из `#cardBody`.
- **2026-10-03** — **Кабинет, телефон: шапка карточки свёрнута.** Одна строка «← имя ▾ [статус] [⋯]» + строка жалобы;
  бейджи и почта — по нажатию на имя (`#clientHeaderEl.ch-open`); отдельная полоса «← Клиенты» в карточке скрыта.
- **2026-10-03** — **Анкета клиенту: чат + почта, ссылки кликабельны.** Кнопка во вкладке «Анкета» шлёт ссылку в чат и
  дублирует письмом через Brevo (`/cabinet/anketa-mail`, `ANKETA_INVITE_MAIL` ×12, почтовик спеца не открывается;
  нет почты → только чат). Ссылки в переписке кликабельны: кабинет (`linkify`), EXPERT (`renderExpertThread`),
  VIA-L `my-specialist.html` (на телефонах — со сборкой; в Capacitor `_blank` открывается в браузере системы).
- **2026-10-03** — **Кабинет: жалоба в шапке + анкета из кабинета.** «С чем пришёл клиент» — строкой под именем
  (`complaintLine`, свои слова и даты в подсказке), большой блок из «Обзора» убран. Во вкладке «Анкета», пока её нет:
  «Отправить анкету в чат клиента» (`/cabinet/chat-send`, текст на языке клиента `ank_invite_msg`) и «Скопировать
  ссылку» — `book/anketa/?code=<код>&lang=<язык>`. Воркер `deliverAnketa`: анкета с кодом, сохранённая в D1,
  больше не идёт в Telegram (только карточка + письмо-подтверждение); ТГ-путь остался лишь для анкет без кода.
- **2026-10-03** — **Кабинет: шапка карточки клиента в одну строку.** Имя · почта · статус · меню «⋯»
  (Редактировать/PDF/Передать/Акт/Удалить, `toggleHdrMenu`). Плашки «клиент в приложении» (`chanHint`) и
  разового разбора (`reviewNote`, с кнопкой «Разбор выдан») — наверху «Обзора»; разбор ещё строкой над полем
  ввода в «Переписке». Бейджи на компьютере только в списке слева, в шапке — на телефоне. Кнопка «В ТГ-топик» убрана.
- **2026-10-03** — **VIA-L: старый ИИ-эксперимент уступает «Фокусу недели».** Если жалобы отмечены и общий рычаг
  есть, эксперимент от ИИ, заведённый до 10-02, закрывается в журнал (`outcome:'replaced'`, в пройденные рычаги не
  идёт), сегодняшняя отметка снимается, фокус стартует сразу (`_focusState`). Иначе доживает в карточке `rd-exp`.
- **2026-10-03** — **VIA-L: проект «КУРСЫ» + «Фокус недели» по всем данным клиента.** Выбор рычага недели
  (`interpreter/levers.js` → `fit`) учитывает не только жалобы, а всё о человеке (`_focusCtx` в
  `interpreter-via-l.html`): карточку (возраст, ИМТ, активность, белок), состояния, лекарства, временные
  ограничения и запрет врача, привычки за 7 дней из дневных проходов, давление, анализы. Противопоказанное не даётся,
  подходящее получает балл (≤+2), лишние шаги прячутся (не пьёт — нет шага про алкоголь), под шагами
  предостережения по лекарствам и состояниям ×12. Добавки на выбор не влияют. Карточка дня — `interpreter/courses.js`:
  9 рычагов × 7 дней × 12 языков + 4 запасные (ALT) для спрятанных шагов; серый блок над «Что делаем», без ИИ.
  Тексты вычитаны владельцем и Мариной. Правила и канон — `docs/COURSES-PLAN.md`. На телефонах — со сборкой.
- **2026-10-03** — **VIA-L: «Слушать разбор» голосом телефона.** Кнопка в шапке карточки разбора дня
  (`#ai-tts`), логика — `interpreter/tts-bridge.js`. В приложении — плагин `@capacitor-community/text-to-speech`
  4.1.1 (системный голос: iPhone — «Устный контент», Android — «Синтез речи»; `category:'playback'` — звучит
  при выключенном звуке и погашенном экране), в браузере — `speechSynthesis` (в Android WebView его нет, отсюда
  плагин). Бесплатно, без сервера. Текст берётся из готовой карточки `#aiResult` без кнопок, «На чём основано»,
  пробной плашки, эмодзи; куски ≤1500 знаков (Android читает ≤4000 за раз). Новый разбор / смена языка гасят
  озвучку. Нет голоса для языка → подсказка, на Android ещё и экран установки голоса. Нативная часть — со
  сборкой iOS 1.0.10 / следующей Android. EXPERT PWA — та же кнопка (браузерный голос), сразу в проде. Платный голос (Cartesia) — отдельная задача в TODO.
- **2026-10-02** — **Разовый разбор со специалистом: серверная часть и кабинет в проде.** Клиент VIA-L без
  своего специалиста будет покупать письменный разбор разовой встроенной покупкой (€50, товар
  `via_l_specialist_review`); план, решения владельца и текст «Что входит» — `docs/SPECIALIST-REVIEW-PLAN.md`.
  Воркер: `POST /review/claim` сверяет чек с RevenueCat, гасит транзакцию в D1 `review_orders` (один чек —
  один разбор), заводит карточку у дежурного специалиста (`REVIEW_SPEC_REF`, по умолчанию `FOUNDER`) как
  обычную связку — дальше работают готовые ингест, переписка и «Мои приёмы». Срок ответа 48 часов;
  `runReviewSweep` в ежечасном cron один раз продлевает его ещё на 48 и затем помечает заказ `overdue`
  (возврат — по правилам стора). `POST /cabinet/review-done` открывает 7 дней уточняющих вопросов. Кабинет:
  бейдж и строка срока в карточке, кнопка «Разбор выдан», свой текст пуша (`/cabinet/push-peek` → `sw.js`),
  12 языков. Telegram в этом потоке не используется. Приложение ещё не трогали — звать ручку пока некому;
  остаток (товар в сторах, экран покупки, состояние заказа для клиента, правовые тексты) — `tasks/TODO.md`, «🧾».
- **2026-10-01** — **VIA-L копит кривую ночной температуры и журнал начал циклов; Android подан в production.**
  Первый шаг температурной проверки цикла (остальные — `tasks/TODO.md`, раздел «🌡»): `/oura/metrics` отдаёт
  `temp_series` за 45 ночей, мост Apple Health читает 45 ночей температуры запястья, клиент хранит ряд в
  `vialp_temp_series` (до 90 ночей) и начала циклов в `vialp_cycle_starts` (до 12 дат). Экран и разбор не
  менялись — только сбор. Google Play: сборка 16 подана в production, 17 — в закрытый тест, обе на проверке;
  `play-release.py` получил `--fraction` для поэтапных выпусков. Решение владельца: развиваем только VIA-L,
  EXPERT как отдельный продукт неактуален после появления кабинета в VIA-L.
  В тот же день: фазу цикла подтверждает или отключает кривая температуры (`_cycTempState` → `cycle_temp` →
  `_phaseTrusted`, `_cyclePhaseLine` в воркере) и в памятке дня появилась таблица «что беспокоит → что сделать»
  (`interpreter/complaint-table.js`, фиксированный текст ×12 языков, без доз; `docs/DAYPLAN-COMPLAINT-TABLE.md`).
- **2026-09-24** — **Памятка дня собирается движком у всех; пробник не обнуляется переустановкой.**
  (1) **Движок памятки включён всем** (`DAYPLAN_ENGINE=on`, секрет воркера). Выключатель стоял с 22.09,
  но в режиме «по устройствам» не совпадал ни с одним живым проходом: в `ai_usage` были только наши
  `engine-test`, а реальные памятки 23 и 24.09 делала модель ($0.0855 / $0.0576). Воркер помечает план
  движка полем `engine`; обе страницы по метке пишут «Собрано по вашим данным: пол, фаза, вес и сон»
  (12 языков) вместо «Персонализировано ИИ» (`9c8b9d6`). Пробник памятку у ИИ не заказывает — обещание
  «меню с фото при подписке» не нарушено. (2) **Постоянный номер устройства `dev`** (`2a045df`, ждёт
  сборки): iOS — связка ключей (`VialDeviceId.swift`, переживает удаление приложения), Android — SSAID
  (`@capacitor/device`); серверный счётчик пробных дней `tr:<dev>` больше не сбрасывается переустановкой.
  (3) **Решено не делать** перевод суточного лимита платящих с `cid` на `dev`: переустановка стоит
  подписчику всей локальной истории ради повтора разбора того же дня. (4) Звук таймера пульса, кнопки на
  узких экранах, звук уведомлений на iPhone (`vialchime.wav`) — в `main`, ждут сборки (`696ae7c`).
  (5) **Проверено живьём в тот же день, 13:55 UTC:** реальная покупка в App Store по коду предложения
  (€2,99) → RevenueCat (боевые данные, 1 активная подписка) → приложение сняло пейволл → полный разбор
  без `trial` ($0.0827) → памятка `dayplan-engine` за $0 (утром модель брала $0.0576).
- **2026-09-13** — **Синк устройства честно доходит до разбора; цикл отмечается одной кнопкой; «Помочь улучшить» в EXPERT.**
  (1) **Пульс с прибора.** Живой iPhone, Oura: панель показала пульс 61, в проходе остался «Живой замер
  пульса», разбор написал 60. Лента строится сразу, данные приходят через секунду-две — пересборку
  (`_hkAfterFill`) 4 сентября добавили только для Health; теперь её зовут Oura, Polar, Withings,
  Ultrahuman, WHOOP, Fitbit и тихий рефреш Fitbit. Разбор берёт пульс из поля ленты `#rhr`, а путь Oura
  не звал `applyImportedToSliders` — в разбор уходило прежнее значение. Оба файла (VIA-L и EXPERT).
  (2) **«Сегодня начались месячные»** — карточка «Цикл сегодня» в начале дневного шага 2 (оба
  приложения, 12 языков). День цикла считается от даты в профиле и сам не узнаёт, что цикл пришёл
  раньше; отметку в Oura мы не получаем (OAuth-скоупы без тегов). Кнопка ставит дату = сегодня, есть
  «Отменить», у мужчин и при «Менструаций больше нет» скрыта, гейт её не требует.
  (3) **«Размер текста»** перенесён из EXPERT в VIA-L (в нативке подпись «сохранится на этом
  устройстве» — аккаунта нет; ключ `vialp_bigtext` в резервной копии). Прочие различия «Мой профиль»
  намеренные: «Подписка» и нативное напоминание — только VIA-L, веб-пуш — EXPERT.
  (4) **«Помочь улучшить VIA·L» в EXPERT.** Вместо заглушки — отправка с `tier:'expert'`; воркер хранит
  метку в `data` и считает такие записи в сводках отдельно (`expert:*`, не в общих `*`).
  `research-consent.html?app=expert` — ключи `viae_`, навигация EXPERT, два абзаца на 12 языках
  переписаны (в нативной версии «текст остаётся на устройстве» и «аккаунта нет» — для ведения
  неправда). `viae_pid` проверен: в синхронизацию с карточкой не входит. Абзац в `legal/privacy.html`
  §7-bis ×12, дата 13.09. Включать по умолчанию нельзя — GDPR ст. 9, явное согласие.

- **2026-09-12** — **Ведение стало видно как приложение, а оплата PWA — как строка в кабинете.**
  (1) **Сайт и лендинг перестали врать друг другу.** Блок на сайте Марины звал «Розпочати аналіз»
  и вёл на `interpreter/index.html`, где никакого анализа нет — там ведение за €390/€590.
  Переписан во всех 4 языках в «Ведення в застосунку · VIA-L EXPERT» (8/12 недель, 7 дней
  поддержки, недельный PDF), кнопки ведут на `#how-it-works` и `#plans`; пункт меню
  «Інтерпретатор» → «Ведення в застосунку».
  (2) **На лендинге EXPERT появилось приложение.** Плашка в hero, блок «Ведення проходить у
  застосунку» (оплата → код письмом → установка из браузера → каждый день) и три экрана
  (uk/ru — из PWA, en — кадры нативки без нативной специфики; `interpreter/images-app/`,
  галерея только для uk/ru/en). Значков сторов нет и не будет: EXPERT — PWA вне магазинов.
  (3) **Чистка лендинга:** удалена мёртвая витрина устройств (`DEVICES`/`renderDevices`/
  `selectDevice` — контейнера `#devicesGrid` нет с прошлой переделки) и 34 осиротевших ключа;
  осталось ровно 47 ключей = 47 `data-t` в 12 языках.
  (4) **Язык сайта:** определяется по `?lang=` → сохранённому выбору (общий ключ с ИП) → языку
  браузера → uk; `title`/`description`/og/canonical меняются вместе с языком; `hreflang` uk+ru,
  русская версия на `?lang=ru` и в `sitemap.xml`. Мёртвый ключ `via_lang_lon` убран.
  (5) **`methodology.html`:** дисклеймеры «Анализ носит информационный характер» → «Материалы
  носят…» (24 строки, 12 языков), кнопка возврата больше не зовёт лендинг «Інтерпретатором».
  (6) **Кабинет — оплата клиентом приложения (€30/мес).** Новая таблица `client_payments`
  (`interpreter/cabinet-step10-client-payments.sql`, применена на боевой D1 2026-09-12) —
  отдельно от `payments`, где деньги идут в другую сторону (специалист → платформа) и гасят его
  долг. Ручки `/cabinet/client-payments` и `/cabinet/client-payment`: список, «оплачено до»,
  отметка и удаление; период считается встык к оплаченному, чтобы два перевода не съедали друг
  друга. В карточке клиента — блок с суммой, способом (карта/Hotmart/наличные), итогом и двумя
  предупреждениями: «просрочено» и «доступ выдан дальше оплаченного периода». 16 ключей ×
  12 языков. Проверено живьём: выдача 93 дня + оплата 1 месяца → предупреждение горит.

- **2026-09-04** — **Нативный импорт здоровья доведён до цифр на обеих платформах; канал HRV с Fitbit признан тупиковым.**
  (1) **Кнопка перестала молчать.** «Ввод данных с трекера» запускала чтение в фон на скрытую
  кнопку и сразу скроллила к карточке: при пустом ответе человек видел прочерки без объяснения,
  а «нет данных» и «не выданы разрешения» неразличимы (Apple намеренно не сообщает об отказе в
  чтении). Теперь экран ждёт результата и пишет статус в подпись карточки — «Читаем данные
  из …», при пустом ответе текст про разрешения / ручной ввод / синхронизацию устройства
  (12 языков, `_hkReading`/`_hkEmpty` в обоих тарифах). В Android-мост добавлен
  `healthConnectRequest()` — запрос прав отдельно от обработчика кнопки.
  (2) **Пульс покоя считаем сами.** Ни Google Health в Apple Health, ни мосты Fitbit → Health
  Connect не пишут отдельный тип «пульс покоя» — поле оставалось пустым при живых ночных
  замерах. Фолбэк в обоих мостах: 10-й перцентиль пульса внутри окна сна (перцентиль, не
  минимум — одиночный артефакт не должен занижать сутки). Проверено вживую: **57 bpm**.
  (3) **Живая проверка Android** (Huawei AMN-LX9, Android 9, Health Connect + Health Sync как
  мост от Fitbit): пришли сон 6:54, глубокий 60 мин, SpO₂ 97 %, пульс покоя 57. Прочерками
  остались HRV, температура, VO₂, готовность.
  (4) **Вывод по HRV, чтобы не выяснять заново:** вариабельность из Fitbit наружу не уходит
  вообще — её нет ни в списке типов, которые Google Health пишет в Apple Health, ни в
  категориях Health Sync. Единственный канал — прямой Fitbit Web API, который отключается
  09.2026. После этого HRV с Fitbit у нас не будет ни одним путём; у Oura прямой канал открыт
  и лимит снят, поэтому в рекомендациях трекеров приоритет за ней.
  (5) **Автодетект Oura больше не выдаётся за тренировки** — в `workouts7d` идут только записи
  с `source != 'autodetected'`, автодетект уходит отдельным `activityAuto7d` и отдельной
  строкой промпта с запретом считать его сессиями. Повод: разбор Марины прочитал 20 прогулок
  как 20 тренировок и сделал вывод о перегрузке. Заодно снята вторая половина ошибки — по
  этому числу молча выставлялась частота тренировок (`>=5 → high`) со скрытым вопросом.
  (6) **Экран ежедневного прохода помещается в экран без прокрутки** (скрин с Huawei): ужаты
  верхний отступ, монограмма, шрифты шапки и воздух между карточками источника; юр-ссылки
  отошли от нижней навигации. Прокрутку не запрещаем — при крупном системном шрифте
  содержимое должно прокручиваться, а не обрезаться.
  (7) **Сборка Android чинена:** `versionCode (getenv ?: '1') as Integer` Groovy разбирал как
  вызов с приведением, делегат получал null → «Value is null» на конфигурации. Теперь
  `Integer.parseInt(...)`, правка в `app/scripts/setup-android.js` (папка `app/android/`
  в .gitignore и пересоздаётся). Релизный AAB собран с `VIAL_VERSION_CODE=20260904`.

- **2026-09-03** — **Исследовательский синк переведён в рамку «улучшение», задан срок хранения.**
  Повод: форма Google Play «Приложения для здоровья» требует объявить, ведём ли мы исследование
  на людях. Сверка с текстом правил (`~/Developer/VIA-L-Исследование/партнёры/HEALTH-RESEARCH-POLICY-CHECK.md`, с цитатами)
  показала, что **обе** площадки требуют для такого исследования одобрения независимого
  этического комитета — Apple 5.1.3(iv), Google через определение категории «credentialed
  researchers… approved by an IRB or EC». Прежний комментарий в коде утверждал обратное
  (будто у Apple исследование легче «улучшения») — неверно: 5.1.3(i) выводит «improving health
  management» из-под запрета на data mining наравне с research. Что сделано:
  (1) **Текст согласия × 12 языков** — «Помочь улучшить VIA·L» вместо «Участие в исследовании»,
  убрано обещание публиковать результаты и бессрочное хранение; название пункта в профиле
  приложения приведено к тому же. (2) **Срок хранения**: `research_days` — скользящее окно
  730 дней от `received_ts`, чистка порциями раз в сутки из крона; удаление постепенное.
  (3) **Сводки** — новая таблица `research_stats` (период, источник, язык, метрика, n, среднее,
  sd, квартили), считается раз в месяц за закрывшийся месяц, ячейки меньше 5 наблюдений не
  сохраняются; персональных данных нет, поэтому хранятся бессрочно и переживают удаление строк.
  (4) Данные Apple/Health Connect в выборке **не режем** — оснований, как выяснилось, нет;
  в `WEARABLE_RESEARCH_BLOCK` остаётся только Oura (договорный запрет, не сторовый).
  (5) Страница удаления данных и ответы анкеты «Безопасность данных» приведены в соответствие.
  ⏳ Не сделано: применить `research-schema.sql` к D1 и задеплоить воркер.

- **2026-09-02** — **Сборка iOS через Xcode Cloud дошла до устройства + заведён аккаунт Google Play.**
  (1) **iOS:** билд Xcode Cloud из `main` установился на живой iPhone и подтвердил накопленные
  правки юр-ссылок — из профиля открываются «Конфиденциальность» и «Условия», возврат ведёт
  обратно **в профиль** (`?tab=card` в копии `legal/*.html`, которую делает `sync-web.sh`),
  «Наш подход» → «Научная база» (`science.html`) открывается и по ✕ возвращает в «Наш подход».
  Проверено владельцем на устройстве.
  (2) **Google Play:** аккаунт разработчика создан — личный, `viaelcom@gmail.com`,
  идентификация и платёжный профиль на **Кирилла Селиванова** (как ответственное лицо в
  `legal-app/`), контакт для Google — Игорь; монетизация заявлена как покупки в приложении +
  подписки, категории — «ничего из перечисленного» (медицину не отмечаем осознанно).
  Проверка устройства Google (Android 10+ с сервисами) пройдена с чужого телефона: Huawei
  владельца на Android 9, а эмулятор на MacBook Air 2018 — тупик (API 30 несёт Play-сервисы
  2020 года и вечно висит на «Checking info…», API 34 грузится 10 мин и упирается в
  «System UI isn't responding»). Подробности и остаток пути — `docs/ANDROID-PLAY-LAUNCH-PLAN.md`.

- **2026-08-25** — **День живых правок VIA-L/EXPERT + «Помочь улучшить приложение».**
  (1) **Разбор перестал теряться:** ключ воркера смотрел в исчерпанный аккаунт Anthropic
  (`dacigor`), пополнен был другой (`viaelcom`) — отсюда «Your credit balance is too low» вместо
  разбора; ключ заменён. Сырая ошибка API больше не может уйти клиенту как текст разбора и в
  карточку кабинета (`ai_unavailable`). Плюс страховочный кэш готового разбора в KV на 72 ч
  (`/analysis-cache`, ключ `an:<cid>:<день>`) — ответ большой, и при свёрнутом приложении он терялся,
  хотя вызов был оплачен; в приложении появилась кнопка «Получить разбор заново».
  (2) **Триаж давления в трёх слоях:** пороги в KB → готовая оценка тира в промпте → код
  (`_appendTriage` с маркером `[[T]]`, `_fixBpTier`, `_stripUrgencyVerdicts`). Живой случай: при
  165/66 модель написала «слегка выше» и «не срочное состояние»; теперь занижение и вердикты о
  срочности правятся кодом, а блок «На что обратить внимание» открывается любым замером вне
  ориентира (раньше — только симптомами из опросника).
  (3) **Проход:** починены разъезд экрана после импорта Fitbit, перескок блока «Что нового»
  (`_blockComplete` не видела свободный текст), подтверждение перенесённых ответов (чип «Всё так
  же» + `blk-normal`), счётчик блоков не исчезает в конце, «Перейти к анализу» ведёт в ленту.
  Жалоба «С чем вы пришли» вынесена в свой разовый шаг рядом с профилем.
  (4) **Навигация:** «Наш подход», «Мой наставник» и «Мой профиль» стали вкладками с постоянным
  нижним баром и без ✕; приложение понимает `?tab=`.
  (5) **`science.html`** — своя «Научная база» для базового тарифа (12 языков) вместо клинической
  `methodology.html`: там каталог протоколов специалиста с диагнозами и добавками, для App Store
  это неприемлемо. Материал — из `docs/INDEX-SCORING-SOURCES.md`,
  `CYCLE-PHASE-WEARABLES-EVIDENCE.md`, `BLOOD-PRESSURE-EVIDENCE.md`.
  (6) **«Помочь улучшить приложение» (этапы 1–3 пути B):** таблица `research_days` в D1,
  `POST /research/day` с **whitelist на сервере** (свободные тексты не принимаются там, а не в
  клиенте — фильтр не должен зависеть от версии приложения), `POST /research/forget` (GDPR ст. 17),
  `_syncPushDaily` шлёт только при согласии, страница `research-consent.html` с полным текстом и
  переключателем, вход из «Моего профиля». Текст написан без юриста по стандартной структуре
  информированного согласия — решение владельца; EN-эталон + RU/UK, остальные 9 языков после
  ревью. Обе политики (`legal-app/`, `legal/`) описывают и 72-часовой кэш, и opt-in — 12 языков.
  ⚠️ Следствие для подачи: «Data Not Collected» отпало, метки — Health & Fitness / App Functionality /
  Not Linked to You.
  (7) **Согласие переведено на все 12 языков** (вечер того же дня): `research-consent.html` —
  все 9 недостающих языков (es/de/pt/fr/pl/it/he/ja/ko), 31 ключ на язык, порядок и названия языков
  как в приложении, иврит переключает `dir="rtl"`. EN остаётся эталоном: правку текста согласия
  начинать с него и потом раскатывать на 11.

- **2026-08-24 (2)** — **Анализы: красные флаги → семейный врач + «что обычно смотрят».** Постановка
  выбрана после разбора рынка: Oura заказывает панель прямо в приложении только потому, что за
  заказом стоит врач-партнёр (SteadyMD) и лаборатория (Quest), и лишь в США; без врача и во всех
  странах она принимает готовые результаты и объясняет их как educational insight. Мы идём тем же
  путём. Сделано: (1) `_labRedFlags()` — детерминированные пороги из `Infa Cloude/LAB MODULE 1–4`
  (глюкоза, HbA1c, ТГ, ЛПНП, инсулин, ТТГ, пролактин, тестостерон у женщины, ДГЭА-С, гемоглобин,
  рСКФ, АЛТ/АСТ, кальций, CRP, ферритин): называем значение и адресата — СЕМЕЙНЫЙ ВРАЧ, без болезни,
  причины и прогноза; (2) `_labSuggest()` — список «что обычно смотрят» под жалобу клиента с
  таймингом сдачи, в VIA-L строго образовательно (запрещено «сдайте»), в EXPERT как предложение к
  разговору со специалистом; гейт частоты — раз в 7 дней на клиенте (`_labHintDue`, поле `labs_hint`).
  Попутно найдена тихая дыра: в `LAB_TARGETS_EXPERT` пропущенный `+` съедал две последние строки —
  правило «ориентир ≠ доза» не доходило до модели ни разу.

- **2026-08-24** — **Де-медикализация: падежи, орган, анализы, симптомы + петля жалобы.**
  Владелец увидел в проде «когда гормонального баланса становятся менее стабильными» — это была
  фронтовая подмена `_wl` в VIA-L (гормон → «гормонального баланса» в любой позиции). Прогон показал
  тот же класс дефекта в выходном скрабе воркера (`wellnessHardScrub` идёт ПОСЛЕ guardrail, значит
  виден клиенту): «При то, как тело отвечает на сахар», «велнес картина», «Речь о обмен веществ и
  энергия». Сделано: `_wl` доведён до no-op (как в EXPERT с 2026-07-31); в `_FEED_DEMED` ретированы
  подмены ОРГАНА и АНАЛИЗОВ (щитовидная железа, ТТГ, АТ-ТПО, АТ-ТГ, обратный Т3, св.Т3/Т4) и
  симптом-ярлыков (бессонница, ПМС, предменструальный) — канон «прячем диагноз, а не то, о чём
  человек сообщил сам»; прилагательные заменяются через `_adj()` с учётом парадигмы (падеж и регистр
  целы); «абдоминальный жир» — перестановкой, правило поднято выше правил ожирения; `AI_RISK_RE`
  дополнен диагнозами, оставшимися под подменой (гипертиреоз, гипогонадизм, хашимото, тиреоидит,
  остеопороз, остеопения, ожирение, инсомния) — модель перепишет фразу грамотно, подмена стала
  аварийной страховкой. Заодно починен блок «С чем вы пришли»: `_cmpToggle` строил черновик от
  сохранённого профиля и второй клик затирал первый выбор (выбиралось одно вместо двух), а
  пересборка профиля не переносила поле `complaint` — жалоба стиралась и опросник всплывал каждый
  проход (оба тарифа).

- **2026-08-04** — **Распознавание анализов с фото (только EXPERT).** Воркер `POST /labs/parse`:
  base64-картинка → модель извлекает ТОЛЬКО числа по белому списку из 44 ключей и возвращает JSON;
  чужие ключи и нечисловые значения отбрасываются кодом, файл нигде не сохраняется (живёт в памяти
  запроса). В VIA-L этого нет намеренно: там данные не покидают устройство, и фото бланка сломало бы
  и обещание, и privacy-манифест App Store. Модель — **Sonnet, не Haiku**: на тесте Haiku уверенно
  путала ЛПВП с ЛПНП даже с явной подсказкой; после перехода 10 из 10 значений и дата распознаны верно.
  В промпт вложена таблица соответствий русских/украинских названий ключам.
  Клиент (EXPERT): кнопка «Распознать с фото» в секции «Анализы», сжатие на устройстве до 1600 px,
  затем **обязательный экран подтверждения** — значения в единицах бланка, всё правится, сохраняется
  только подтверждённое и через тот же `_labSave`, что и ручной ввод. Автосохранения нет by design.

- **2026-08-04** — **Дозы в EXPERT: граница по АВТОРУ, а не по тарифу (решение владельца).** Спор был
  не о том, можно ли дозировать добавки — специалист вправе, это его работа, и в кабинете есть протокол
  с колонкой «Доза». Вопрос был, кто называет цифру. Решено: из автоматического текста ИИ дозы уходят
  («название есть, специалист скажет сколько, на банке инструкция»), протокол специалиста не трогаем.
  В `handleAnalyze` для не-велнес ветки включены `_stripSupplementDoses` + `_stripHerbLines`;
  предупреждения о травах (`_HERB_WARN_RE`) сохраняются, терминология не трогается.
  ⚠️ При проверке всплыли два молчаливых бага: `_SUPP_RE` не знал сокращений (D3, K2, Q10, EPA/DHA,
  креатин, NAC) — строки с ними проходили мимо фильтра; и в `_DOSE_RE` стояло `МЕ\b`, а `\b` в JS
  не видит кириллицу, поэтому «2000–3000 МЕ» не ловилось НИКОГДА. Оба исправлены (границы через
  `(?![\p{L}])`, флаг `u`). Живой прогон после правки: доз нет, порции еды и белок в г/кг целы.

- **2026-08-04** — **Сверки по расширенной панели + ориентиры для EXPERT.** В `_labCrossChecks`
  добавлены детерминированные правила: кальций+ПТГ вместе, кальций при высоком витамине D, антитела
  щитовидной (проверяются однократно), биотин перед тиреоидным анализом, тестостерон общий без
  свободного при известном ГСПГ, B12 на метформине/ИПП, гомоцистеин с невысокими B12/фолатом,
  HOMA-IR ≥2.5, ПСА >4 у мужчины. Проверено прогоном по 10 сценариям: срабатывают точно, у мужчины
  с ферритином и у женщины с ПСА молчат. В промпт EXPERT добавлен блок `LAB_TARGETS_EXPERT` —
  функциональные ориентиры (обмен, липиды, железо, витамины, щитовидка по возрасту, печень/почки,
  кости, половые гормоны с оговоркой о скачках в переходе); в VIA-L его нет намеренно: «вы вне
  оптимума» = вердикт о здоровье.

- **2026-08-04** — **Панель анализов: 11 маркеров → 45, группами.** По аудиту
  `docs/LABS-PANEL-AUDIT.md`: добавлены щитовидная панель (fT4/fT3/АТ-ТПО/АТ-ТГ), половые гормоны
  (E2/ФСГ/ЛГ/прогестерон/тестостерон общий и свободный/ГСПГ/ДГЭА-С/пролактин/ПСА), железо и кровь,
  липиды до полного профиля (общий/HDL/Лп(а)), инсулин, печень и почки, кости, витамины и
  гомоцистеин — с единицами и коэффициентами пересчёта. В UI `LAB_GROUPS`: 8 свёрнутых групп
  (базовое открыто, у групп с данными — счётчик), иначе 45 полей стеной. **HOMA-IR не поле, а
  расчёт** (`_homaLine`, глюкоза×инсулин/22.5). В воркере расширены словари N/U — без них новые
  ключи молча выпадали бы из разбора.
  Пороги из исходного PDF взяты НЕ как есть: в промпт вписаны правила «ТТГ растёт с возрастом
  (не применять 2.5 к 40+)», «рСКФ снижается с возрастом», «у ПСА нет оптимума, только >4 → уролог»,
  «HDL не «чем выше тем лучше»», «половые гормоны в переходе скачут — только контекст», «Лп(а) и
  антитела однократны». Плюс запрет ярлыков на цифру («сниженный эстрадиол» у мужчины с E2 22 —
  живой прогон это поймал) и скраб вердиктов «в верхней норме»/«на нижней границе нормы».

- **2026-08-04** — **Эксперимент недели в EXPERT замыкает специалист, а не приложение.** Развилка:
  либо портировать петлю эксперимента в EXPERT, либо убрать обещание. Выбрано третье и, по-моему,
  верное: в EXPERT петлю и так замыкает человек — но специалист не видел, что клиенту предложено,
  и предложение повисало. Теперь воркер парсит `[[EXP]]` и дописывает к тексту, уходящему в карточку,
  строку «Эксперимент, предложенный клиенту на неделю: … (смотреть: sleepHours, hrv, stress)».
  Клиенту хвост по-прежнему не виден. В VIA-L всё как было: петлю ведёт приложение.
  Тогда же в обоих приложениях у секции «Анализы» появилась своя иконка (`_CAT.labs`,
  `ph-test-tube`, холодный лабораторный акцент) — ключа не было, и вместо иконки печаталось слово.

- **2026-08-04** — **Недельный разбор в EXPERT показывал служебный хвост.** Воркер добавляет к
  недельному разбору машинную строку `[[EXP]]{...}` — её читает петля эксперимента в VIA-L, и VIA-L
  её вырезает у себя (`_expCapture`). В EXPERT петли нет, и хвост с JSON уходил прямо в текст,
  который видит клиент. Теперь EXPERT режет его на входе (до записи в `viae_weekly_text`, иначе
  оседает в кэше), плюс одноразовая чистка уже сохранённых текстов. Заодно `_wrMd` в обоих
  приложениях: одиночные `*HRV*` превращаются в курсив (модель ставит их регулярно, раньше
  звёздочки были видны) и переводы строк — в абзацы, текст шёл одной простынёй.

- **2026-08-04** — **Карточка темы: «Что сделать» наверх, объяснения — под стрелку.** Действия лежали
  внутри [[D]] вместе с «Что происходит»/«Что в ваших данных», и человек, открыв тему, получал
  простыню, где то, ради чего он пришёл, было в конце. Теперь `_splitActions()` режет [[D]] по самому
  символу «☐» (не по переведённому заголовку — он на 12 языках): действия рисуются сразу под краткой
  мыслью в золотой рамке `.ai-sec-act` с собственной подписью `_actLbl()`, остальное — под «Подробнее».
  Осиротевшие подзаголовки («На этой неделе» без своей ☐) вычищаются. Гармошка «одна открыта» была и
  осталась. Проверено рендером живого разбора: 6 карточек, 6 блоков действий, 0 раскрытых по умолчанию.
  Тогда же: убран финал «Ваш анализ завершён + Скачать PDF-отчёт» (вопрос владельца «кому это нужно?») —
  функция `downloadPDF()` жива, блок вернуть из git; баннер импорта получил сплошной тёмный фон,
  подпись «Скорректируйте вручную» была нечитаемой на полупрозрачном.

- **2026-08-04** — **«Обсудить с человеком» под дневным результатом.** Из предложения соседнего чата
  взята идея, но не исполнение: кнопку в КАЖДОЙ шторке не делаем — показатели превратились бы в
  витрину, а медицински выглядящий вывод заканчивался бы продажей услуги (первое, к чему цепляется
  App Review). Сделан один сдержанный блок внизу результата, `_renderHumanCta()` рядом с `#aiDisc`.
  Порог — набранная личная база: **14 дней** (наш реальный порог `_pbTile`/`_hrvTileBase`, а не
  «17 дней» из того чата — цифра там взята с потолка). В **VIA-L** ведёт на внутреннюю витрину
  `my-specialist.html` («15 минут, бесплатно — знакомство»), в **EXPERT** — в чат со своим
  специалистом («он видит эти же данные»), витрина там бессмысленна. 12 языков, без обещаний
  результата. Причинные формулировки вида «это связано с пиками кортизола» отвергнуты: канон —
  паттерн, а не причина, привязанная к человеку.

- **2026-08-04** — **Перенесённые ответы больше не считаются пройденным блоком.** `_restoreAnswers()`
  подтягивает ответы прошлой сессии и клал их в `window.__touched` — а гейт заполнения смотрит ровно
  туда, поэтому блок («Энергия и образ жизни» и любой другой) горел зелёным, хотя человек сегодня
  ничего не вводил; кнопка разбора могла разблокироваться на вчерашних данных. Баннер «данные
  перенесены» убран в июле, механизм стал невидимым. Теперь перенесённые ключи дублируются в
  `window.__carried`: в разбор значения по-прежнему уходят (иначе стали бы «не указано»), но
  `_blockAnswered` требует поле, тронутое сегодня и не помеченное как перенесённое; реальный ввод
  снимает пометку. ⚠️ Грабли: восстановление текстовых полей диспатчит синтетический `input`, и
  слушатель снимал метку сразу после установки — метка ставится ПОСЛЕ dispatch. Оба приложения.
  Аудит блоков: единственный шаг без обычных полей — step15 «Пульс покоя» (только hidden `#rhr`,
  виджет сам зовёт `__touched.add('rhr')`), остальные 14 гейт видит.

- **2026-08-04** — **Возврат из OAuth для Polar/Withings/WHOOP.** У Oura (и в EXPERT у Fitbit) он
  был, у остальных — нет: в установленном приложении вход уходит в системный браузер и обратно не
  редиректит, поэтому обработчик `?polar=connected` не срабатывал и подключение зависало на
  «Подключаем…» навсегда. Теперь `connectWearable()` ставит метку `*_pending`, общий слушатель
  `visibilitychange` при возврате открывает вендор-панель и до-тягивает метрики по `sid`
  (токен уже в KV воркера), окно 10 минут; `fetchWearableLive()` метку снимает. Сделано в обоих
  приложениях (`vialp_*` / `viae_*`).

- **2026-08-04** — **Все три вендора отвечают.** После заведения секретов Polar владельцем и починки
  Withings проверка `/{oura,polar,withings}/start` даёт 302 на страницу входа вендора у всех трёх.
  Polar: секреты применились не сразу — первые запросы ~40 секунд отдавали `polar_secrets_missing`,
  это пропагация, а не ошибка. Живой приход данных не проверялся ни у одного вендора.

- **2026-08-04** — **Polar и Withings: «готово» в доках ≠ работает.** Проверка живыми запросами
  показала: `/withings/start` и `/polar/start` отдавали 500. Withings — секрет был залит **со
  значением в ИМЕНИ** (`WITHINGS_CLIENT_SECRET8d82…`), а у `WITHINGS_CLIENT_ID` в начале стоял
  пробел (в URL уезжал как `+83fe…`); перезаписаны правильно, кривой удалён, теперь 302 на вход
  Withings. ⚠️ Секрет засветился в имени — перевыпустить в кабинете Withings. Polar — секретов
  в воркере **нет вовсе**, нужен client_id/secret от владельца. В воркер добавлен `_sec()`:
  все вендорские секреты тримятся на входе (34 места) — пробел в секрете больше не ломает OAuth молча.
  Статусы в `interpreter/wearables/{polar,withings}.md` исправлены на фактические.

- **2026-08-04** — **Подготовка к App Store: support-страница, privacy manifest, США на витрине.**
  (1) `legal-app/support.html` под обязательный Support URL — 4 языка, `support@via-l.com`, FAQ,
  ссылка на политику; ни одной ссылки на сайт нутрициолога и на витрину (изоляция VIA-L).
  (2) `PrivacyInfo.xcprivacy` теперь создаётся `app/scripts/setup-ios.js` (папка `app/ios` в
  .gitignore, иначе теряется): tracking=false, собираемых типов нет, `UserDefaults`/CA92.1;
  файл надо один раз добавить в таргет App в Xcode. (3) Из `legal-app/privacy.html` вычищены
  несуществующие тарифы VIO/PRO во всех 12 языках. (4) **США на витрине:** `_isUS()` по часовому
  поясу — скрыты кнопка оплаты, сайт и контакты специалиста, остаётся бесплатное 15-минутное
  знакомство + строка `us_note` (12 языков) про лицензирование нутрициологов по штатам. Причина
  не в Apple, а в законах штатов; побочно снимает вопрос «продажа услуг мимо IAP».
  Чек-лист подачи — `docs/APP-STORE-SUBMISSION-CHECKLIST.md`.

- **2026-08-04** — **Политики разведены по продуктам (E3-хвост).** Раньше и VIA-L, и EXPERT вели на
  `legal-app/privacy.html` с обещанием «device-only, велнес-историю на серверах не храним» — для
  EXPERT это неправда, там данные лежат в карточке. Теперь: **VIA-L → `legal-app/privacy.html`**
  (device-only, туда добавлен абзац про MHMDA штата Вашингтон и про кнопку удаления, 12 языков);
  **EXPERT → `legal/privacy.html`**, куда добавлен раздел «7-бис. Данные о здоровье: хранение,
  выгрузка и удаление» (12 языков): два режима хранения, 90 дней после ведения, факт услуги 3 года,
  экспорт зашифрованной копией, удаление кнопкой. Под кнопкой удаления в обоих приложениях —
  ссылка «Как мы обращаемся с данными» на свою политику.

- **2026-08-04** — **Cron: данные о здоровье удаляются через 90 дней после ведения (E3 §5).**
  `eraseExpiredHealthData()` в `scheduled` (ежедневно 09:00 UTC, к уже висевшим `runDailyReminders`
  и `expireSpecialistAccess`): берёт карточки, у которых ВСЕ выдачи доступа закончились раньше
  отсечки `-90 дней`, и стирает разборы, биометрию, переписку, анкету, профиль, анализы, импорт —
  оставляя `erased`-снимок со счётчиками и пометкой `auto:1`. Карточки без выдач не трогает,
  повторно не обрабатывает (`if(d.erased) continue`). Факт услуги живёт 3 года и остаётся виден в
  акте `/service-act`. Проверка на проде до деплоя: под удаление сегодня 0 карточек.
  Смысл: политика обещает срок — его должен исполнять код, иначе обещание хуже отсутствия.

- **2026-08-04** — **Кнопка оплаты закрыта на языках без оферты.** Потребитель вправе получить
  условия на языке, на котором ему сделали предложение, а витрина работает на 12 языках, тогда как
  текст оферты будет на четырёх. `OFFER_LANGS = ['uk','en','es','ru']` в `my-specialist.html`:
  вне списка вместо кнопки — строка «условия пока на этих языках, переключите язык или запишитесь
  на знакомство» (12 языков). Список расширяется по мере перевода. Политика данных —
  черновик `docs/DATA-POLICY-CLIENT-DRAFT.md` (E3).

- **2026-08-04** — **Удаление данных о здоровье по требованию (GDPR ст.17 / CCPA / MHMDA).**
  Закон штата Вашингтон требует удаления именно ДАННЫХ О ЗДОРОВЬЕ, а не «аккаунта», поэтому кнопка
  отдельная. Воркер `POST /client/erase`: стирает из карточки разборы, биометрию, переписку, анкету,
  анализы, профиль — но записывает `data.erased` со снимком счётчиков (сколько разборов, сообщений,
  дата последнего). Акт `/service-act` берёт цифры из снимка, если данных больше нет: удаление не
  должно стирать доказательство оказанной услуги. Хранение «5 лет на всякий случай» этому праву
  противоречит — так не делаем.
  В приложениях кнопка «Удалить мои данные о здоровье» в секции «Резервная копия и удаление данных»,
  два подтверждения, 12 языков: **VIA-L** (`vlEraseHealth`) чистит всё пространство `vialp_*` на
  устройстве — серверной копии нет; **VIA-L EXPERT** сначала зовёт `/client/erase`, потом чистит
  `viae_*`/`vialp_*`, и при ошибке сервера ничего не удаляет локально.
  Тарифов два: VIA-L и VIA-L EXPERT — легаси-имя «PRO» в старых документах помечено баннером.

- **2026-08-03** — **Правовой контур в интерфейсе.** По разбору вопросов E4: кнопка оплаты теперь
  называет специалиста («Оплатить ведение у {Имя} →», 12 языков) — клиент не должен думать, что платит
  платформе; строка `catIndep` в каталоге переписана в оговорку в рамке (независимые подрядчики,
  платформа даёт софт и каталог, не гарантирует результат, не отвечает за действия специалистов);
  в галочку акцепта до оплаты влито подтверждение «мне есть 18», `OFFER_VERSION` → `offer-v2`;
  добавлено поле `specialists.insurance` (миграция `cabinet-step12-insurance.sql`) — страховка
  профответственности как преимущество в карточке, а не условие допуска (для украинского ФОП она
  недоступна), самодекларация. Разбор ответов и мои возражения — `docs/LEGAL-QUESTIONS.md`.

- **2026-08-03** — **Черновики договоров (E1+E2).** `docs/OFFER-CLIENT-SPECIALIST-DRAFT.md` —
  рамочная оферта маркетплейса: специалист поручает платформе транслировать типовые условия,
  клиент принимает их до оплаты, договор возникает между ними напрямую, платформа не сторона.
  `docs/AGREEMENT-PLATFORM-SPECIALIST-DRAFT.md` — платформа↔специалист: лицензия на КАБИНЕТ и право
  выдавать EXPERT, деньги (€30/мес абонплата `PLATFORM_FEE_EUR` + €30/мес софт за клиента из `grants`),
  стадии неплатежа `_accessStage`, indemnity, прямой запрет называться работником платформы,
  обязательство НЕ отключать уже выданные клиентские доступы при долге специалиста, DPA-раздел.
  Оба — черновики для юриста, вопросы ему собраны списком в конце каждого файла.

- **2026-08-03** — **Страна и юр. статус специалиста (основа международной схемы).** Договор
  клиент↔специалист заключается по праву страны специалиста, значит страна должна быть машинно-читаемой:
  миграция `cabinet-step11-jurisdiction.sql` добавила `specialists.country` (ISO-2) и `legal_form`
  («ФОП 3 гр.», «Autónomo»). Свободная строка «Город, страна» для этого не годилась. Поля правятся в
  карточке кабинета (публичный раздел), отдаются в `/specialists/public` и в акт `/service-act`.
  На витрине в «Подробнее о специалисте» — строка «Страна и статус» плюс пояснение: применяется право
  страны специалиста, но для резидента ЕС сохраняются императивные потребительские нормы его страны
  (Rome I ст. 6(2)). Клиент видит это ДО оплаты. Канон — `docs/OFFER-CLIENT-SPECIALIST-DRAFT.md`
  (рамочная оферта маркетплейса + динамическое Приложение №1). Там же зафиксировано, что оговорка
  «суд по месту ответчика» для потребителей ЕС ничтожна (Brussels I bis ст. 17–19) и барьером служат
  досудебная стадия, жалоба владельцу, акт и страхование профответственности.

- **2026-08-03** — **Акт-выгрузка по клиенту (D3).** В споре нужен не рассказ, а документ; данные и так
  логировались, не хватало сборки. Воркер `POST /service-act {code}` → `handleServiceAct`: `grants`
  (когда выдан доступ, срок, дней, отозван), KV `expert_access:<CODE>` (использовано/квота), карточка
  (`breakdowns`, `biometrics`, сообщений всего и от специалиста, дата последнего), `transfers` и данные
  специалиста с публично проверяемым регистрационным номером. Доступ: клиент — по своему коду карточки,
  специалист — только по своим клиентам, владелец — по любым. В кабинете кнопка «↓ Акт» в карточке
  клиента (`downloadAct()` собирает .txt и скачивает), i18n ×12. В хвосте акта зафиксировано разделение
  ответственности: платформа даёт программу, консультирует специалист.

- **2026-08-02** — **Добавки и анализы: модуль целиком.** *Анализы:* селектор паттернов давно читал
  `data.labs` (ТТГ, B12, глюкоза, HbA1c, CRP, ЛПНП, ApoB, ТГ, кортизол, витамин D), а вводить их было
  негде — карточка «LAB TESTS» осталась пустой заглушкой. Достроено: 11 полей в «Моём профиле» (не в
  дневной ленте — анализы сдают раз в полгода), переключатель единиц с пересчётом в каноническую
  (у витамина D шкалы расходятся в 2.5 раза, у глюкозы в 18 — иначе «глюкоза 100» читается как
  катастрофа), дата у каждого значения → в промпт уходит давность в месяцах, отсев опечаток на
  порядок. Хранение `vialp_labs`/`viae_labs`, в резервную копию. **Ферритин добавлен в селектор** —
  его не было вовсе, хотя для нашей аудитории он самый ценный (железо падает раньше анемии).
  *Добавки:* сквозной `KB_SUPPLEMENTS` (практика приёма, взаимодействия с лекарствами, вред без
  показаний, суммирование, чтение этикетки, анти-вуду, три ситуации «без анализов», потолок вместо
  дозы) + тема «Добавки» в разборе при поводе + **`_suppCrossChecks()`** — сверки считаются КОДОМ
  (чек-лист в промпте исполнялся через раз: 2–3 условия из 6, каждый прогон разные; кодом — 7 из 7).
  Источник: OpenEvidence N-11, `interpreter/Infa Cloude/E`. Канон вопросов и аудита —
  `docs/SUPPLEMENTS-EVIDENCE-QUESTIONS.md`. **Отвергнуто:** «пиши не дозу, а сколько раз по порции с
  упаковки» — порция на этикетке решение производителя, содержание её систематически превышает,
  потолок перебирают именно добавками. Даём частоту/время/разнесение (это не доза) + чтение строки
  «в одной порции» + потолок.
  *Три бага, каждый убивал безопасность молча:* де-медикализация превращала `thyroid` в «фактор
  энергии/обмена» → проверки взаимодействий были невозможны в принципе (класс лекарства теперь
  называем прямо); фильтр доз не знал B12/биотина/B-комплекса/железа; фильтр трав вырезал не только
  рекомендации, но и **предупреждения** об ашваганде, оставляя заголовок без текста.
  *EXPERT:* травы с дозой разрешены (фильтр туда и не заходил — глушила ложная строка «фильтр всё
  равно вырежет»), но только в связке с противопоказаниями; при противопоказании в данных клиента —
  не рекомендовать вовсе.

- **2026-08-02** — **Guardrail: перегенерация 9 из 10 была следствием собственного дисклеймера.**
  Очистка перед проверкой знала форму «не ЯВЛЯЕТСЯ медицинским диагнозом», а в дисклеймере стоит
  «не ЯВЛЯЮТСЯ» — одна буква, и слово-триггер «диагноз» оставалось в КАЖДОМ ответе: платный
  self-check на каждом разборе, треть расхода на переписывание уже написанного. Починено: дисклеймер
  вырезается предложением целиком по юр-маркерам; каузальные маркеры («означает», «прямое следствие»,
  «приводит к», «является причиной») гейтятся объектом-диагнозом — связывать метрики клиента между
  собой это задача разбора, а не claim; псевдо-формула «A + B = C» ловится только с медицинским
  объектом (под неё попадала наша же арифметика суммирования добавок). **`ai_usage.note`** пишет,
  какой фрагмент сработал и с каким контекстом → причина перегенерации перестала быть невидимой.

- **2026-08-02** — **App Review: плашка про дозировки и прозрачность источника.** «Не является
  медицинским диагнозом. Проконсультируйтесь с врачом перед изменением дозировки лекарств или
  добавок» дописывается **кодом**, когда разбор задел лекарства/добавки/анализы (инструкция в
  промпте для такого не годится — на строке «На чём это основано» видели, как она молча теряется на
  неделю). Прозрачность: каждая сверка обязана называть источник словами клиента («вы указали, что
  принимаете…», «по введённому вами анализу ТТГ»). Маркеры плашки внесены в очистку guardrail.
  Сторож дубликата сперва искал слово «дозировка» и глушил плашку, когда модель употребляла его в
  обычном тексте — теперь проверяется маркер самой плашки.

- **2026-08-02** — **EXPERT: строка «На чём это основано» не выводилась в проде НИ РАЗУ.**
  `_STRUCTURED_FMT` жёстко задаёт разделы внутри `[[D]]` и объявлен перекрывающим — требование из
  `EXPERT_EVIDENCE_MODE` молча терялось. Приписка в конец промпта тоже игнорировалась (два прогона —
  ноль строк). Сработало вживление требования **внутрь описания структуры** (`_structuredFmtExpert()`):
  6 тем из 6. Правило на будущее — [[project_prompt_rules_placement]].

- **2026-08-01/02** — **Кабинет: бухгалтерия владельца.** Сумма к оплате жила только в KV-записи
  доступа с TTL «срок + 60 дней» — запись о деньгах самоуничтожалась через два месяца после ведения,
  и перебрать её по специалисту было нельзя. Теперь KV отвечает за доступ, D1 — за деньги: журнал
  выдач `grants` (пишется при выдаче/продлении/отзыве; отозванные остаются — за отработанное
  начислено), журнал оплат `payments` (владелец вносит руками), `specialists.platform_since` (пусто =
  абонплату не начисляем) + **поле для его правки в карточке специалиста**, бэкфилл журнала из
  карточек клиентов. Вкладка «Бухгалтерия» (owner-only): клиенты, ведения, дни, начислено за софт и
  платформу, оплачено, долг, расшифровка построчно, отметка оплаты, CSV. Месяцы в селекторе — от
  реального начала платформы, а не «минус год от сегодня». Схема: `interpreter/cabinet-step9-billing.sql`.

- **2026-08-01** — **Экономика токенов: учёт расхода + KB по паттернам.** Две части.
  *Учёт:* API возвращает фактический расход в каждом ответе, мы его выбрасывали — экономика тарифа
  обсуждалась на оценках. `logUsage()` пишет в D1 `ai_usage` (схема и готовые запросы —
  `interpreter/ai-usage-schema.sql`, применена на боевой БД): маршрут, модель, тариф, язык, входные/
  выходные токены, запись и чтение кэша, стоимость по прайсу. Строка обезличена (ни кода, ни
  клиента, ни текстов), пишется в фоне и не имеет права ронять ответ. Подключено к `analyze`,
  `day-plan`, `weekly/monthly-report`, `ai-memory`, обоим вызовам guardrail, `advisor-chat`,
  `care-translate`. *KB по паттернам:* раньше в КАЖДЫЙ разбор уходила вся библиотека (~160k симв,
  порядка 60–70k токенов), хотя `selectKBPatterns` уже определял 2–4 темы этого человека — девять
  десятых модель не использовала, а платили мы за всё, ещё и с надбавкой за запись в кэш, который к
  следующему визиту (раз в день) протухал. Монолит разбирается regex-ом на карту `id → блок` один
  раз на изолят (34 темы), `buildWellnessKB(ids)` вкладывает шапку с правилами + только выбранное.
  На живых профилях выходит **6–18%** прежнего объёма. Ни одного узнанного id → фолбэк на полную
  базу. Ссылки «см. P-F17» на невложенные темы объявлены игнорируемыми (не додумывать). `/ai-memory`
  получает только шапку: там на выходе короткий JSON, содержимое тем не цитируется.

- **2026-08-01** — **Цепочка и «почему это обычно работает» (VIA-L).** Три входа в дневной разбор:
  (1) накопленная AI-память (`vialp_ai_memory` → `data.ai_memory`, как в EXPERT) — разбор опирается
  на закреплённое, не предлагает заново то, что человек делает, и называет ОДИН следующий шаг;
  память теперь обновляется и на **недельном** каденсе (раньше только месячный — цепочка просыпалась
  слишком редко, чтобы дневной разбор её видел); (2) активный эксперимент недели (`data.experiment`,
  «идёт N-й день») — дневной разбор не советует параллельное в ту же сторону и не подводит итог сам,
  это дело недельного; (3) `VIAL_MECHANISM_MODE` — зеркало `EXPERT_EVIDENCE_MODE` для тарифа, где
  называть доказательную базу нельзя: к каждой рекомендации короткое «почему это обычно работает»,
  механизм бытовым языком, как общее правило про людей («еда позже даёт телу переваривать ночью, и
  сон чаще становится рваным»), без исследований, процентов, сроков и без превращения механизма в
  замер/диагноз. Подключается при `isWellness` в `/analyze` и `/day-plan` (в `/ai-memory` не нужен — там JSON).

- **2026-08-01** — **Личная база на плитках дня (VIA-L).** Механика «вы против вас» в приложении
  была (`_pBase`/`_pNorm`/`_pFreq`, `docs/PERSONAL-BASELINE-RECON.md`), но клиенту почти не
  показывалась: плитки говорили языком возрастных таблиц. Добавлен `_pbTile(field)` — медиана
  последних 30 записей `vialp_daily` БЕЗ сегодняшней, минимум 14 значений — и строка `_pbLine`
  под плитками «Восстановление» (HRV), «Качество сна» и «Пульс покоя»: «обычно у вас 59 · сегодня +4».
  Пульс покоя при набранной базе **перестаёт мериться возрастным диапазоном**: вместо «в пределах
  нормы» (ничего не говорит человеку с постоянным пульсом 48 или 72) — «как обычно у вас / выше /
  ниже вашего обычного», порог max(3 уд, 5% базы); без базы остаётся прежняя таблица. Балл и индекс
  не тронуты. i18n `_PB_T` ×12.

- **2026-08-01** — **Петля эксперимента (VIA-L).** Недельный разбор и раньше кончался ОДНИМ
  экспериментом, но к нему никто не возвращался: каждый день начинался с нуля, человек не видел
  последствий собственных действий. Теперь разбор отдаёт последней строкой служебный
  `[[EXP]]{"what","metrics"}` (только недельный, не месячный; ключи из белого списка
  `sleepHours/deepMin/rhr/hrv/spo2/energy/stress/hf`) — клиент вырезает её из текста, запоминает
  формулировку и **снимок личной базы за 7 дней до**. Через 7 дней карточка `#rd-exp` на экране дня
  (над трендами) показывает «до → после» по его же `vialp_daily`: «Сон 6:24 → 7:01, +37 мин».
  Пока идёт — одна строка «день 3 из 7» + какие метрики смотрим. Δ по-человечески: сон в минутах,
  приливы в днях/неделю. Итог уходит в следующий разбор (`exp` в `/weekly-report`), и модель обязана
  **открыть** им разбор: назвать, что человек делал и что сделали его цифры, не предлагать то же
  повторно, а строить следующее звено. Юридически чисто: описание собственных чисел клиента,
  без вывода о здоровье (подпись под итогом это и говорит). Хранение `vialp_experiment` +
  журнал закрытых `vialp_exp_log` (12), оба в резервную копию. Специалисту в кабинет разбор
  уходит уже без служебного хвоста.

- **2026-07-20** — **Тренды за 30 дней + чистка профиля + фиксы смены языка (VIA-L).**
  *Тренды:* новая карточка на экране разбора под лентой недели — строка на метрику
  (иконка · значение · Δ к среднему словами · спарклайн · % справа), источник `vialp_daily`,
  окно считается на показываемый день. Метрика с <3 точками не рисуется, нет данных — карточки нет.
  Полярность зашита (рост пульса покоя = ухудшение), температура нейтральна и без процентов
  (процент от отклонения около нуля бессмыслен). Линии единым золотом — цветом говорит только
  дельта (зелёный / янтарный «внимание» до 5% / красный), всегда рядом со знаком, не цветом одним.
  Тап по строке — крупный график с осью и мин/макс. Всё inline-SVG, без библиотек.
  *Профиль:* «По дням» лишилась приборных плиток (их заменили тренды), осталась строка
  субъективных ответов — того, чего в трендах нет; блок стал обычной сворачиваемой секцией
  `_vcSec` (`_renderDaily` → `_dailyInner`, отдельный `#dailyList` удалён) и встал перед
  «Правовой информацией», которая снова последняя.
  *Фиксы:* смена языка на разборе перерисовывает день **из снимка** `vialp_days`
  (`window.__snapDay` + `_renderDayFromSnap`), а не пересчитывает из полей формы — из-за этого
  разбор «переезжал» на вчера; панель «Данные с трекера» при смене языка обновляется только
  если уже видима (`renderGadgetPanel()` сам ставит `display:block` и всплывал поверх утренней
  карточки); утренняя карточка — статичный экран, футер и «Конфиденциальность · Условия»
  прижаты к низу (`body:has(#morning-gate)`, без класса и его снятия в трёх местах);
  ✕ в «Мой профиль» вызывал `navTo('home')` = `startFunnel()`, т.е. закрытие профиля запускало
  проход — теперь `navTo('today')`. Коммит `2d2efed`.

- **2026-07-20 (b)** — **Экспорт: «Скачать памятку дня» убрана, в разбор добавлено имя клиента.**
  Кнопка удалена в обоих местах вместе с `downloadDayPlan()`: она не скачивала, а открывала окно
  на печать (`window.open`+`print` — в WebView не работает), дублировала то, что и так на экране,
  и была однодневной. Сама памятка на месте. «Скачать разбор» (недельный + месячный) оставлен —
  настоящий Blob `.txt`, markdown зачищается, заголовок на языке интерфейса, ключ `dl` во всех
  12 языках (месячный наследует его от недельного через `Object.assign`). Добавлено имя клиента
  из профиля — и в имя файла (`VIA-L-weekly-Игорь-Даценко-2026-07-20.txt`), и первой строкой
  внутри: специалист видит, чей файл. В имени файла чистятся `/ \ : * ? " < > |` и управляющие
  символы, внутри имя как есть; без профиля — прежний формат без пустых дефисов. Обе выгрузки
  сведены на общую `_dlReport()`. Коммит `196bbd9`.

- **2026-07-14 (d)** — **Единый App-Store-safe модал «Важно» (consent) в VIO+PRO, 12 языков.** Текст владельца
  (нейтральный, юридически корректный): информационный характер → назначение (здоровые привычки, анализ
  образа жизни, персонализация по данным пользователя и «при наличии» совместимых устройств) → «не
  медицинское изделие, не для диагностики/лечения/профилактики/мониторинга, не заменяет врача, не для
  медицинских решений» → «консультируйтесь перед изменениями, не игнорируйте врача». Правки при вшивке:
  ¶4+¶5 склеены, в EN добавлено «cure» (боилерплейт diagnose/treat/cure/prevent), чекбокс → «Я ознакомился(ась)…
  и принимаю условия использования». Абзацы через `<br><br>` (data-t применяется innerHTML). В PRO удалён
  поздний _APP-оверрайд consent_body («основаны на масштабных научных исследованиях» — красный флаг
  модерации), канон живёт в D-IIFE; тот же текст автоматом в секции «Правовая» карточки (`t('consent_body')`).
  EXPERT/ELITE модала согласия не имеют (гейт кода Hotmart, вне App Store) — не трогались.

- **2026-07-14 (c)** — **Разделение localStorage тарифов (баг владельца: проход в PRO появился в карточке
  VIO).** Все четыре продукта живут на одном origin (via-l.com) и делили ключи `vial_*` — данные текли между
  тарифами. Теперь: **VIO остаётся на `vial_*`** (вся накопленная история у него), **PRO → `vialp_*`**
  (чистый старт, без миграции — смесь VIO/PRO в старых ключах не тащим; старые .vlbackup с ключами `vial_*`
  импорт принимает через legacy-маппинг), **EXPERT → `vialx_*`**, **ELITE → `viale_*`** (+ одноразовая
  миграция-IIFE перед `const T={`: копирует старые `vial_*` → новые, клиентские данные/история целы; гейт
  кода — sessionStorage, вводится за сессию как раньше). Общими намеренно остались только `vial_lang` /
  `vial_lang_manual` (их читает shared `app-mode.js`) и имя файла экспорта `vial_history_*.json`.
  ⚠️ Канон на будущее: **новые ключи хранения в PRO/EXPERT/ELITE — только с префиксом тарифа**
  (vialp_/vialx_/viale_); `vial_*` = зона VIO.

- **2026-07-14 (b)** — **PRO: полнота импорта гаджетов — «каждый гаджет отдаёт ВСЁ, что умеет» (принцип
  владельца).** Дотянуты наши разрывы: **Fitbit OAuth** (воркер `handleFitbitMetrics`: + skin-temperature
  → tempDev, cardio-fitness-score → vo2; типы терпимы к отказу — gh() при 4xx отдаёт []; ⚠️ воркер требует
  отдельного `wrangler deploy`); **Fitbit токен-путь** (+ SpO₂/temp-skin/cardioscore за 7 дней, каждый fetch
  терпим — нужны scopes у Personal App); **Fitbit Takeout-JSON** (+ spo2/tempSkin/cardioScore);
  **Apple XML** (+ SpO₂ HKQuantityTypeIdentifierOxygenSaturation ×100; + температура запястья
  AppleSleepingWristTemperature — абсолютные °C → tempDev = последняя ночь минус медиана выгрузки);
  **Whoop CSV** (+ Blood oxygen % → spo2, Skin temp → tempDev-девиация; ⚡фикс реального бага: селекторы
  колонок были с точками `heart.rate.variability`, а заголовки Whoop с пробелами — HRV/пульс/готовность
  вообще не матчились; smoke node: парсится); **Xiaomi JSON** (+ spo2 — доровнён до CSV-пути);
  **Oura файл** (+ daily_spo2). Превью импорта: добавлен слот SpO₂ (не показывался). Подписи всех карточек
  источников приведены к тому, что реально импортируется (fitbit/apple/whoop/samsung −ЭКГ/withings −Вес/
  garmin, 12 языков + инлайн-дефолты). Труба до ИИ проверена: все 8 метрик в `device{}` анализа + `_saveDaily`.
  Вендорские пределы (не наши): Samsung не экспортирует HRV; Fitbit Daily Readiness — только их премиум-API.
  **Зеркало EXPERT/ELITE СДЕЛАНО в тот же день** (interpreter-pro-expert.html + interpreter-elite.html:
  код-якоря совпали 1:1, подписи адаптированы под их формулировки (ЧСС/ВСР); node-чек + smoke парсеров ок;
  SpO₂-слот в превью там уже был). **Воркер задеплоен** (`wrangler deploy`, версия f5928b6d, /fitbit/metrics
  отвечает). Остаток: живой прогон OAuth-путей владельцем (поля Google Health API по temp/vo2 подобраны
  терпимо, точную форму покажет FITBIT-DEBUG в логах воркера).

- **2026-07-14** — **PRO: карточка «Мой профиль» = внутренности VIO (interpreter-via-l.html).** Порт
  `renderCard` VIO 1:1 (золото вместо фиолета, localStorage вместо `_SEC`): hero (имя Oswald 600/24 +
  пол·возраст + прогресс-бар заполнения + «В программе с») + энергетический ориентир ккал; 13 раскрывающихся
  секций `_vcSec`/`_CAT` (Phosphor-иконки, все закрыты, порядок профиль→инструменты); Baseline и мини-тренды
  Динамики на гаджет-метриках (`hrv`/`sleepHours`/`rhr`/`energy` + вес/талия — добавлены в `_saveDaily`);
  «Памятка дня» в карточке (те же `_bpChapters`); «История разборов» из `vial_ai_daily` (рендер `_aiMd`,
  структурный `_renderAnalysis` — остаток); месячный AI-разбор + AI-память «Что ИИ запомнил»/«Зоны внимания»
  (`weeklyTrend(win)`, `/weekly-report period:'month'`, `/ai-memory tier:'pro'`); «Изменить профиль» →
  полная лента в `__editMode` (обход гейта 1/день, футер «Сохранить и вернуться»); `saveProfile` переведён
  на VIO-стиль keep-prev (пустой DOM на перезагрузке больше не перетирает профиль) + дособраны act/стресс/
  gsm/cort/lifestyle_notes/goal/priorities/created. Панель карточки = порядок VIO (weekly/monthly/aiMemory
  над cardBody), PRO-специфика «По дням» (`_renderDaily`) сохранена, экспорт/импорт JSON заменён vlBackup.
  `node --check` всех блоков ок, дублей функций нет.

- **2026-07-13** — **PRO = строение VIO (interpreter-via-l.html, сессия «задача PRO»).** (1) Единая лента
  с зонами каденса VIO (`FLOW_ALL=[0,7,9,2,3,5,6,1,8,14,10]`, `_NOW=[1]`, двухстрочные `_flowHead` 12 яз,
  flow-intro); мёртвый 2-стадийный `showDaily/showWeekly` удалён. (2) Гаджет-приоритет: `_AUTO_STEP_METRIC=
  {1:'hrv',3:'sleepHours'}` — приборные шаги HRV/Сон вернулись в ленту и авто-скрываются при импорте
  (`_reflowSteps` из `closeImport`/`_gRefresh`). (3) Гейт «1 проход/день» + ЛОКАЛЬНЫЙ `_dayKey` (6 UTC-ключей
  заменены; Fitbit API — внешний, оставлен). (4) Памятка дня: порт blueprint-стека VIO (главы, `_DISH`+фото
  `[dish:KEY]`, тарелка+«Принцип VIA·L», кэш `vial_day_plan` 1×/день, печать) на `tier:'pro'`, localStorage
  вместо шифрослоя, золотая палитра; кэш разбора `vial_ai_daily` подключён к fetchAIAnalysis. (5) Нав-паритет:
  топбар без ссылок на маркетинг-index (App Store), лого=«домой», футер 4 таба Подход·Сегодня·Наставник·Карточка
  (phosphor), модалы approachPanel/dayplanPanel/circModal. (6) Косметика: убраны pulse-rings+ECG-анимации,
  фикс step6 (шапка «Когниция» вместо «Биоимпеданс»), step14 undefined-статики. Память: project-pro-vio-parity.

- **2026-07-13** — **VIO «Памятка дня»: фото блюд (a97486f, воркер `1d8ed8d4`).** 22 webp
  (`interpreter/food/`, 512px ~23КБ, из PNG владельца по `docs/FOOD-PHOTO-SPEC.md`); воркер `/day-plan`
  получил каталог в промпте и метит variants-пункты `[dish:KEY]` (в пост-фильтре метка снимается ДО
  `_stripCodeTokens` — иначе он выгрызал `bf_*` — и возвращается); клиент: `_DISH`+`_dishOf` →
  карточка варианта = фото 74px + текст ИИ + строка ≈Б/Ж/У; метка счищена в обычных пунктах и печати.
  Фолбэк без метки — текстом. Живой smoke: 17/17 вариантов с метками. Хвост: паритет PRO.
- **2026-06-20 (b)** — **ELITE: приём+анализ данных = PRO (A1–A4 + дневной агрегатор, зеркало expert).**
  A1 гаджет-панель (золото) → A2 редактируемые плитки + `vial_imported` → A3 когниция pro-формат
  (`_mapMem`/`_mapFog`, cogndur убран) → A4 убран лишний `hotfreq` (у elite `hf_count`/`hf_intensity`
  уже эмитились → pro-ветки приливов были живыми) → `_saveDaily`/`_weeklyDaily` + `daily` в `/weekly-report`.
  Обкатанная связка ELITE (Zoom/Cal.com-эмбед, PDF `generatePDF`, Google Apps Script заявки) — НЕ тронута.
  `node`-чек ок, баланс div ровный. Остаётся VIO (отдельная модель) + общий дизайн-проход A5.
- **2026-06-20** — **EXPERT: приём+анализ данных доведён до паритета с PRO (A2–A4 + дневной агрегатор).**
  Канон: EXPERT = PRO + слой специалиста; обкатанные пост-шаговые кнопки (заявка `sendMaxRequest`,
  гейт `APPS_SCRIPT_URL`, CTA) НЕ трогали. **A2:** гаджет-панель → редактируемые плитки (`_gEdit`/`_gSave`)
  + персистентность `vial_imported` (восстановление при перезагрузке). **A3:** когниция → pro-формат
  (память 1–10, туман Да/Нет) через `_mapMem`/`_mapFog`; вход упрощён, но инсайт-ветки
  (`data.memory==='severe'`, `data.fog==='constant'`) матчатся без изменений; `cogndur` убран. **A4:**
  приливы — в payload добавлены `hf_count`/`hf_intensity` (ожили дремавшие pro-ветки `data.hf_count==='high'`),
  убран лишний `hotfreq`. **Дневной агрегатор:** `_saveDaily`(хук в `saveSession`) + `_weeklyDaily`
  (идентичен pro — поля сошлись), `daily` прокинут в `/weekly-report` (воркер уже принимает). Каждый
  юнит: бэкап + `node`-чек + тест владельцем на живом → пуш. Родословная: expert = старый pro (один
  коммит 17.05), pro ушёл вперёд в июне. План — `tasks/TODO.md` §0 Этап A (A5 каденс — опц.). Дальше: ELITE.
- **2026-06-19 (b)** — **EXPERT, юнит 1 порта из PRO: read-only гаджет-панель.** Установлена
  родословная: `interpreter-via-l.html` и `interpreter-pro-expert.html` родились одним коммитом
  (`f9ed143`, 17.05), различались 57 строк; pro пересобран в июне (гаджет-панель/каденс/`vial_daily`),
  expert застрял на старой базе + получил онбординг/счётчик. Метод — **forward-port интейка pro в
  expert, результат-экран/кнопки (заявка `sendMaxRequest`, гейт, CTA, Cal.com у elite) не трогаем.**
  A1: панель «Данные с трекера» (8 окошек, read-only зеркало `importedData`, синий акцент, ×12 языков,
  сверху потока, видна только при наличии данных) — CSS `.gp-*`, `_GMETA`/`_GLAB`/`renderGadgetPanel`,
  рендер в `applyImportedToSliders`/`updateImportSummary`/`setLang`. Чисто аддитивно, движок анкеты не
  тронут. `node`-чек ок, в проде. План — `tasks/TODO.md` §0 Этап A.
- **2026-06-19** — **Недельный AI-разбор расширен на `vial_daily` + профиль (PRO).** Раньше разбор
  опирался только на 7 числовых полей `vial_history` (`weeklyTrend`), не видя половины внесённого за
  неделю. Добавлен клиентский агрегатор `_weeklyDaily()` (`interpreter-via-l.html`): за 7 дней из
  `vial_daily` — приливы (дней + модальная частота/интенсивность), `tempDev`/`spo2`/`stress`/`memory`
  средние, дни тумана/алкоголя; + контекст `vial_profile` (фаза/ПМС/диета/режим питания). Прокинут в
  `/weekly-report` как `daily` рядом с `summary`. Воркер `buildWeeklyUserMessage(summary, daily, lang)`
  дописывает «Daily detail» + «Client context», строка в `weeklySystem`. Обратно совместимо (без
  `daily` — прежнее сообщение, EXPERT-кабинет не задет). `node --check` обоих, воркер задеплоен
  (Version `750c4fd1`), клиент запушен. Детали — `interpreter/ARCHITECTURE.md` §4.8/§5.7. ⏳ при
  желании — перенести `_weeklyDaily` в expert/elite (когда туда приедет дневной сбор vial_daily).
- **2026-06-12 (c)** — **Прямая интеграция Oura Ring (OAuth2) построена и задеплоена.** Выяснилось
  (офиц. доки), что партнёрство для кодов НЕ нужно — регистрация приложения самообслуживающая
  (дефолт 10 польз.; одобрение только для >10, его Becky отклонила). Владелец зарегистрировал
  приложение, Client ID заложен (`wrangler secret put OURA_CLIENT_ID`). В воркере — роуты
  `/oura/start|callback|metrics` (`handleOura*`, по образцу WHOOP: OAuth2 + refresh, KV `oura:<sid>`,
  scopes `personal daily heartrate workout spo2`). Метрики 7-дн: HRV=`average_hrv` (ночной RMSSD —
  «настоящая» цифра кольца), RHR=`lowest_heart_rate`, сон/deep, SpO2, readiness→energy, +
  **тренировки** (`/v2/usercollection/workout`). Фронт (pro/pro-expert/elite): кнопка «🔗 Подключить
  кольцо Oura» в карточке Oura — self-contained `_ouraUI`/`connectOura`/`fetchOuraLive` (12 языков,
  синхрон в `setLang`), generic-флоу `connectWearable` не трогали. Воркер `c3cb99c0`, `node --check`
  ОК на воркере + 3 JS-блоках. ⏳ Остаётся: владелец кладёт `OURA_CLIENT_SECRET`, живой OAuth-тест +
  сверка имён полей Oura v2; фаст-фоллоу — завести тренировки в `buildUserMessage`. Детали —
  `interpreter/wearables/oura.md`.
- **2026-06-12 (b)** — **KB-дообогащение N-3: андропауза × носимые метрики (честность вывода).**
  Из подборки `interpreter/Infa Cloude/N-3` (20 txt по тестостерону) вытянут самый продукт-релевантный
  пласт — связка HRV / пульса покоя / восстановления / стресса с тестостероном, которой в KB не было.
  Новый раздел П-М1 §7 в `knowledge-base.md` + сжатая «честная рамка» в `SYSTEM_PROMPT` воркера (P-M1):
  пульс покоя с T НЕ связан (менделевская рандомизация); HRV — НЕспецифический маркёр (при дефиците T
  снижен, но через воспаление, не напрямую; нет популяционных данных, связь U-образная) → трактовать
  как поддерживающий сигнал, не диагноз; стресс-связанное падение T (стресс/дефицит энергии/недосып/
  перетрен) ОБРАТИМО (центральная адаптация, лаг кортизол→T ~0.5–3 дня) → сначала чинить сон/энергию/
  стресс, потом оценивать T; HRV-направленная нагрузка (тяжёлое только по восстановленному ночному
  RMSSD). Воркер задеплоен (version `22e42d38`), `node --check` ОК. Также: лёгкие текстовые подборки
  N-1/N-2/N-3 выведены из-под `.gitignore` (исключения; тяжёлый провенанс типа «Perry Academi» ~882 МБ
  остаётся локальным) — чтобы не терялись при переносе репо.
- **2026-06-12** — **Недельный AI-разбор динамики (PRO/EXPERT/ELITE) + его доставка специалисту.**
  Новый эндпоинт воркера `/weekly-report` (`handleWeeklyReport`): принимает 7-дневную сводку
  (`weeklyTrend()` → средние + дельты к прошлой неделе), отдаёт связный разбор 4–6 фраз (что
  улучшилось / просело / вероятная причина / один фокус-эксперимент), образовательная рамка, без
  диагнозов и личных имён; роутинг модели как в `/analyze`. На клиенте (pro/pro-expert/elite, блок
  `_wrUI`/`_wrGate`/`renderWeeklyReportUI`/`genWeeklyReport` под `#weeklyReport`) — кнопка «Получить
  разбор» с гейтом **1 раз/нед** на localStorage (`vial_weekly_last/text/date`), строки во всех 12
  языках. В EXPERT/ELITE запрос идёт с `code` → `cabinetIngestWeekly` кладёт тот же разбор в карточку
  как `breakdowns[type:'weekly']` (дедуп «не чаще 6 дней», UPDATE существующей карточки); в кабинете
  добавлен тип `weekly` в выпадашку (`bd_weekly` ×12). Механика — `interpreter/ARCHITECTURE.md` §4.8 +
  §5.7. Воркер задеплоен (version `13d68fff`), `node --check` ОК на воркере и на трёх извлечённых
  JS-блоках. Также в эту сессию: фикс HRV в `healthkit-bridge.js` — ночное усреднение SDNN в окне сна
  вместо «последнего сэмпла за 7 дней» (коммит `19025ea`).
- **2026-06-08** — **Платформа, Шаг 2 (хвост): веб-экран пациента «Мой специалист».** Новый
  самостоятельный файл `interpreter/my-specialist.html` (галактика/золото, 12 языков, дефолт
  EN/`vial_lang`, RTL для he): поле кода специалиста → debounce-превью «Вы подключитесь к …»
  через `/specialist-by-ref`; email (валидация) + имя (опц.) + чекбокс GDPR-согласия, текст
  которого подставляет имя специалиста (как `consentText()` в анкете при `?ref`); привязка —
  `POST /specialist/connect` (`ref_code`+`email`+`consent`), при `specialist_not_found` —
  отдельная ошибка; экран «подключено» + отзыв согласия `POST /specialist/unlink`; статус в
  `localStorage.vial_spec_link`. Бэкенд не трогали — ручки `/specialist/*` уже были в проде.
  Вход «🩺 Мой специалист» добавлен в топбар 4 интерпретаторов (`topbar_specialist`) и меню
  лендинга ИП (`nav_specialist`) — ключ во всех 12 языках на каждой странице (порядок языков
  разный: ru-первый в интерпретаторах, uk-первый в лендинге). Проверки: inline-JS
  `vm.Script` на 5 страницах, паритет 26 ключей×12 языков в новом файле. Это же — первый
  экран будущего app пациента (Capacitor). Коммит `6980867`.
- **2026-06-07** — **KB-дообогащение: партия `Infa Cloude/books new` (Perry Academy) влита в `knowledge-base.md` + `SYSTEM_PROMPT` воркера.** Из 40 PDF реально новых — 9 (остальное дубли `books/`). Темы: **скелетно-мышечный синдром менопаузы** (Wittstein, *Climacteric* 2024 — расширен P-F12: артралгия/замороженное плечо/тендиниты/саркопения, эстроген=регулятор воспаления, креатин 5 г, Fortibone-коллаген, DEXA на менопаузе/FRAX; кросс-связь в P-F8); **аллостатическая нагрузка/«weathering»** (J. Morgan, ACC 2024 — P-F13); **волосы/телесные изменения + SPF50** (Barbara Dehn — P-F14); **меноожирение/биология возврата веса** (Megha Poddar — P-F7); **здоровье груди и питание** (Cappuccino — новый KB-раздел REF-F + профилактический фрейминг в P-F2: алкоголь — сильнейший пищевой фактор риска, безопасной дозы нет). Атрибуция честная, дозы только из первоисточника. Воркер задеплоен (`wrangler deploy`), `node --check` ОК. Все хвосты закрыты в ту же сессию: (1) **P-F21 «Здоровье груди» → полноценный детектор-паттерн** (`add()` в `selectKBPatterns`, блок в `SYSTEM_PROMPT`, канон KB П-Ж21, PATTERN-REGISTRY) + новый вопрос Шага 12 «Здоровье груди» (масталгия/уплотнение/семейный анамнез, `data.breast`) в PRO+pro-expert+elite на 12 языках; (2) **OCR 354-МБ скана** (`ocrmypdf`, лекция E. Ward, ~90% дубль) → влиты только новые крупицы: холин 425 мг + мультивитамин/COSMOS (P-F10), NEAT + порог 1800 ккал (P-F7), железо 18→8 мг + танины чая (P-F18); (3) **WHI-transdermal** (NAMS *Menopause* 2014) → KB-блок «МГТ — рамка направления» (путь введения/тип прогестагена/тайминг; только KB — роль воркера запрещает обсуждать препараты). Воркер-версии: `9e05649d`→`5c49d33a`→`a138e354`→`1c3b3951`. Источники-PDF — провенанс в gitignore `Infa Cloude/`.
- **2026-06-06 (большая сессия)** — **Кабинет → ПЛАТФОРМА для многих специалистов + локализация
  (12 языков) + PWA + вид под профиль.** Всё в проде. Детали — обновлённый §11 + спеки
  [`docs/PLATFORM-MODEL.md`](docs/PLATFORM-MODEL.md), [`docs/MOBILE-APP-MODEL.md`](docs/MOBILE-APP-MODEL.md).
  - *Мелкие фиксы кабинета:* `deleteClient` шлёт `code` (не `id`) → удаление ручных карточек;
    `autoGenSchedule` спрашивает подтверждение (не стирает Cal-брони); `/cabinet/leads` прячет
    знакомства тех, у кого уже есть оплаченная карточка (по email) + guard `d.sharing===false` в ингесте.
  - *Платформа (Шаги 1–6, спека §8 PLATFORM-MODEL):* таблица **`specialists`** + колонка
    **`clients.specialist_id`** (миграции `cabinet-step1-specialists.sql`, `cabinet-step4-specialist-email.sql`,
    применены к боевой D1, бэкфилл на №1=основатель). Подключение пациента **по реф-коду + согласие**
    (`/specialist/connect|unlink`, `data.sharing/consent`). Многопользовательский **вход** (логин+пароль
    PBKDF2 `salt:hash`, сессия `{id,role}`, **видимость по `specialist_id`**, `cabinetOwns` → 403 на чужого,
    лиды только owner). **Абонплата специалиста** (`specialists.email`, `/specialist-access-webhook`
    Hotmart, cron `expireSpecialistAccess`). **Панель владельца** (`/cabinet/specialists|specialist-save|
    specialist-delete`, вид «🩺 Специалисты»). **Мост перевода** (`/cabinet/translate`, ИИ-черновик на
    языке специалиста, авто-перевод ответа на язык клиента при отправке, кнопки «🌐 Перевести»).
  - *Локализация кабинета — **12 языков*** (uk/ru/en/es/de/pt/fr/pl/it/he/ja/ko): движок i18n (словарь
    `T` key-major, `t()`/`tl()`, `applyI18n()` по `data-i18n`/`-ph`/`-title`, переключатель языка,
    `localStorage`). Локализованы вход, навигация, окна, боковая панель, все 9 вкладок, Календарь,
    панель Специалисты, статусы, confirm/alert и **PDF-отчёт на языке пациента** (`generatePDF`+`PDF_LOCALE`).
    ~275 ключей. he/ja/ko в переводе контента — через Sonnet. Язык кабинета = язык специалиста
    (`/cabinet-auth`→`lang`), владелец-ru не замечает миграции (фолбэк на ru).
  - *PWA:* кабинет — **устанавливаемое приложение** (`cabinet/manifest.json`, `cabinet/icon.svg`,
    `cabinet/sw.js` — офлайн-оболочка, network-first HTML, POST/cross-origin не трогает; кнопка
    «📲 Установить» на Android/десктоп + iOS-подсказка «Поделиться→На экран Домой»). iOS-значок пока SVG.
  - *Вид под профиль:* не-нутрициологам скрыты вкладки «Протокол»/«Анализы» (`applyTabProfile`,
    `specialty` из `/cabinet-auth` и `/cabinet/clients`).
- **2026-06-06** — Кабинет нутрициолога, **Этапы 2–5 + аудит + «полный функционал»** —
  ПОЛНОСТЬЮ в проде. Подробности и схема работы — новый **§11 «Кабинет нутрициолога»**.
  Кратко: ингест анкет в D1 (Этап 2); вкладки Биометрия/Сессии/Разборы (Этап 3);
  Переписка + ИИ-черновик + отправка в ТГ (Этап 4); поиск/группировка/статусы/мобайл (Этап 5);
  фикс `id=code` (анкетные карточки не открывались); живой «Обзор» вместо мёртвого
  прототипа; **карточка рождается при оплате** (Hotmart→D1); **автоингест данных ИП**
  (биометрика+ИИ-разбор по коду); **вид Календарь**; **бот-напоминалка (Cron 09:00 UTC)**
  с заботливым тоном, зовущим пройти ИП; **Cal.com-брони→карточка** + секция «Знакомства»
  (лиды). Ключевая ценность бота — **ЗАБОТА** (прописана в клиентских текстах).
- **2026-06-05** — Кабинет нутрициолога, **Этап 1 (фундамент)** — закрыты обе дыры прототипа.
  Хранилище: новый **D1** `vial-cabinet` (id `b4ee9324…`, биндинг `env.DB`), схема
  `interpreter/cabinet-schema.sql` (таблица `clients`: поля шапки новой модели + JSON-колонка
  `data` под досье вкладок до Этапов 2–4). Авторизация: пароль ушёл из HTML в секрет
  `CABINET_PASS`; воркер-маршруты `/cabinet-auth` (токен в `EXPERT_DRAFTS` `cabinet_sess:*`,
  TTL 12ч, rate-limit 8/10мин по IP) + `/cabinet/clients|save|delete` (Bearer-проверка, D1
  upsert по `code`); в CORS добавлен `Authorization`. Фронт `cabinet/index.html`: gate бьёт в
  воркер, CRUD через D1, кнопка «⇪ Імпорт» для разовой миграции из localStorage. Воркер
  задеплоен, эндпоинты прогнаны живым смоук-тестом (auth/list/save/delete). Спека —
  `docs/CABINET-MODEL.md`; следующий — Этап 2 (ингест анкет в D1).
- **2026-06-05** — KB мягкое обогащение из библиотеки Perry Academy (`Infa Cloude/books/`,
  план `LIBRARY-MAP.md`) — ВЫПОЛНЕНО полностью: физиология/образ-жизни/поведенческий фрейминг
  без новых доз/DOI, честная атрибуция (Shelby Harris, Laurie Mintz, Stacy Sims, Jayne Morgan,
  Barbie Boules, Mary Jane Minkin). Главы: P-F17 (КПТ-И + дифдиагноз СБН/СОАС/циркадный),
  P-F15 §5c (self-care + партнёрские, Mintz), P-F7 (критика диет-трендов), P-F12 (нагрузки как
  «внешний эстроген», иерархия интенсивности), P-F13 (связь сердце↔мозг), P-F11 (второй проход
  гормонов) + два кросс-блока: «Питание — частые мифы» и «МГТ — рамка направления». KB воркером
  не грузится — деплой не требовался, только `git push`.
- **2026-06-05** — KB нутри-кластер: всё имеющееся сырьё `Infa Cloude/N-1…N-5`
  переработано в `interpreter/knowledge-base.md` и сверено по первоисточникам.
  N-1→P-M1/M5/M6/M7/M8/M9; N-2→P-F2/F3/F4/F14/F16/F18; N-3→новые P-F19/P-F20/P-M11 +
  функц-ЖКТ в P-F11; N-4→P-F6/P-M5; N-5→P-F8/P-M4. Дальнейшее обогащение ждёт НОВЫХ
  выверенных обзоров от Игоря (необяз. мягкая ветка — Perry Academy `books/`, см. `LIBRARY-MAP.md`).
- **2026-06-05** — Reject-ветка Expert-разбора: при «❌ Отклонить» клиенту уходит вежливое
  письмо «нужна доработка» (`EMAIL_T.reject_subj/body`, uk/ru/es/en, ост.→EN); `sendEmail`
  возвращает результат; TG показывает статус отправки. Воркер задеплоен (version f1c26ebc).
- **2026-06-05** — Форма анкеты `book/anketa/index.html` переведена на все 12 языков
  (объект `TR`: en/es/uk/de/pt/fr/pl/it/he/ja/ko + ru=оригинал, 464 ключа × язык; pt —
  бразильский под флаг 🇧🇷). Валидация — Node-парсинг `TR` + сверка ключей с эталоном `en`.
- **2026-06-05** — Анкета: связка «один топик» через код доступа; анкета доставляется
  в письме-подтверждении EXPERT/ELITE (механика — `interpreter/ARCHITECTURE.md` §18.11).
  Это закрыло задачу «PRO+EXPERT анкета» (старый дизайн «тариф EXPERT в колонке B»
  откатан 0670dd5 и заменён доставкой по коду; обкатано вживую PRO+EXPERT + ELITE).
- **Аудит ИП — единый канон паттернов** — ветка `audit/ip-pattern-taxonomy` полностью
  влита в `main` (tip 2026-06-02, 0 уникальных коммитов): унификация таксономии, фикс
  KB-детектора, закрытие входных дыр и зеркалирование шагов в PRO-EXPERT/ELITE — в проде.
- **2026-06-04** — Цифровая анкета здоровья (форма `book/anketa`, 110 Q, ИИ-сводка,
  доставка нутрициологу + email; §18, §18.10). FAQ-память `faq:db` засеяна (409 пар, §16).
  Словарь фраз `CARE_PHRASES` расширен (7 ключей × 12 яз). Cal.com → письмо с анкетой
  при брони 60-мин (§18.10).
- **2026-06-03** — Канал ведения `@viael_care_bot` + Topics-супергруппа, автоперевод,
  `/anketa`, `/zoom` (§17). Честность вывода ИП (QoL, sanity биоимпеданса, чекбоксы,
  карточка биозагрузки). VIO Pro-апселл на 12 языков.
- **Программный бот онбординга** (в проде с 2026-05-30): Hotmart webhook → email →
  анкета → TG-карточка нутрициологу. Поток программ переведён на `book/anketa`;
  `program-intake.html` оставлен дремлющим намеренно.
- **Носимые:** Fitbit (Google Health API), Polar, Withings — в проде (§16).

---

## 10. Механика работы Интерпретатора — operational handbook

> Зафиксировано 2026-05-30 чтением `cloudflare-worker.js`, `apps-script.js`,
> `code-generator.html` и 4 интерпретатор-HTML. Все цифры/URL/обработчики
> сверены с актуальным кодом. **Этот раздел читается каждой новой сессией —
> не выдумывай альтернатив, ground truth здесь.**

### 10.1 Кнопки на результирующей странице — по тарифам

| Тариф | Кнопки в `stepResult` | JS-обработчик | Что делает |
|---|---|---|---|
| **VIO** (`interpreter-vio.html`) | `restart` · `downloadPDF` · `navTo('history')` · `navTo('home')` | стандартные | пройти заново · скачать PDF · перейти в историю · перейти на главную |
| **PRO** (`interpreter-via-l.html`) | `restart` · `downloadPDF` · `navTo(history/home)` · `checkCode` (re-auth) · `toggleGateVis` · `sendMaxRequest` (показывается?) | те же + Expert-блок если код активен | то же + кнопка «Pro+Expert» — апсейл-форма (запрос разбора нутрициолога), отправляет на Apps Script `?action=expert` |
| **PRO+EXPERT** (`interpreter-pro-expert.html`) | `restart` · `downloadPDF` · `navTo(history/home)` · `sendMaxRequest` | те же | то же + основная функция: `sendMaxRequest()` шлёт письменный запрос разбора (до 2 в окне 30 дней, cooldown 7 дней) |
| **ELITE** (`interpreter-elite.html`) | `restart` · `downloadPDF` · `navTo(history/home)` · `sendMaxRequest` · **`requestZoom`** · `window.location='index.html'` | те же + Zoom-блок | + еженедельный PDF (до 8 для 8w / 12 для 12w) + Zoom-запрос (только uk/ru — см. §10.6) |

**Общий поток для всех тарифов** (после прохождения шагов):
- кнопка «Показать результат →» вызывает `showResults()` (или `proceedFromStep15()` для PRO+EXPERT/ELITE — гейтит на Анкету при `_onboardingPending=true`)
- `showResults` запускает `fetchAIAnalysis(data, lang)` → POST на Cloudflare Worker
- параллельно отображаются клинические паттерны (KB) и блок Expert (если тариф позволяет)

### 10.2 Анкета (Onboarding) — flow

Применима к **ELITE** (живёт давно) и **PRO+EXPERT** (frontend закоммичен в `5124cca`, backend ещё нужно дописать в Apps Script).

```
Клиент жмёт «Показать результат» на step15
        │
        ▼ proceedFromStep15() → если _onboardingPending=true:
        │   • прячет все .step, показывает stepOnboarding (HTML-блок ~140 строк)
        │   • 3 секции, ~14 полей: Контакты / Цели / История здоровья
        │
        ▼ Клиент жмёт «Показать мой результат →» (submitOnboarding)
        │   • валидация email
        │   • window._onboardingAnswers = {...все поля...}
        │   • переход на stepResult
        │
        ▼ Клиент жмёт «Отправить запрос нутрициологу →» (sendMaxRequest)
        │   • POST на APPS_SCRIPT_URL?action=expert
        │     params: action, code, name, email, question, lang,
        │             data (биометрия), onboarding (JSON-строка ответов анкеты)
        │
        ▼ Apps Script handleExpert (apps-script.js:88+)
            • сохраняет анкету в колонку H Sheet (один раз — повторно не пишет)
            • вызывает POST BACKSTAGE_DRAFT_URL (= interpreter.viaelcom.workers.dev/draft)
            • Worker handleDraft: пишет в KV EXPERT_DRAFTS (TTL 7д), генерирует AI-bullets, шлёт TG-карточку нутрициологу
```

- **Endpoint:** `https://script.google.com/.../exec?action=expert` (POST через URLSearchParams)
- **Поля в payload:** `code`, `name`, `email`, `question`, `lang`, `data` (JSON биометрии), `onboarding` (JSON-строка) опционально
- **Хранилище:** Sheet (Google Sheets) колонка H = JSON-объект ответов анкеты + lang + ts. Storage один раз — повторная анкета игнорируется
- **Язык:** Анкета хранится на языке, на котором заполнялась (поле `lang` сохраняется). Сообщение нутрициологу в TG — на русском (нутрициолог работает на ru/uk, Worker не переводит анкету)
- **Дублирование:** клиент видит/заполняет 1 раз за всю подписку (флаг `onboarding_required` из validateCode становится false после сохранения)

### 10.3 Telegram-бот `@viael_backstage_bot`

**Один бот для нутрициолога** — никаких клиентских ботов. Только back-stage.

| Событие | Триггер | Сообщение генерируется | Куда | Как (Worker handler) |
|---|---|---|---|---|
| **Покупка ИП** | Hotmart `PURCHASE_APPROVED` → `/hotmart-webhook` | `🧬 Интерпретатор — TIER\n👤 имя\n📧 email\n💰 цена\n🇺🇦 язык\n🔑 Код` | `NUTRITIONIST_CHAT_ID` | `handleHotmartWebhook` → `handleInterpreterPurchase` → `sendTelegram` |
| **Закончились коды тарифа** | Apps Script вернул `no_codes_available` | `🚨 КОДЫ {TIER} ЗАКОНЧИЛИСЬ` + инструкция | `NUTRITIONIST_CHAT_ID` | тот же `handleInterpreterPurchase` шлёт отдельный алерт |
| **Покупка программы** | Hotmart `PURCHASE_APPROVED` для product_id программы | `🧬 Менопауза / Andro / Anti / Estro\n👤\n📧\n💰\n🇺🇦 + token-link на анкету` | `NUTRITIONIST_CHAT_ID` | `handleHotmartWebhook` (ветка programs) → KV `PROGRAM_INTAKES:intake:{token}` |
| **Заполнена анкета программы** | клиент сабмитит `program-intake.html` → `/intake-submit` | блок «Программа: ... · Анкета 4 секции» с inline-кнопкой «📅 Назначить сессию» | `NUTRITIONIST_CHAT_ID` | `handleIntakeSubmit` |
| **Выбрана дата сессии** | клиент жмёт календарь → `/schedule-session` | `📅 Клиент выбрал время · дата · время UTC+2` + Zoom-ссылка | `NUTRITIONIST_CHAT_ID` | `handleScheduleSession` |
| **Бронь Cal.com** (ВСЁ: 15-мин знакомство + 60-мин сессия/ELITE) | Cal.com webhook `BOOKING_CREATED` → `/cal-webhook` | `📅 Новая запись (Cal.com) · имя · email · TZ · время · видео-ссылка` | `NUTRITIONIST_CHAT_ID` | `handleCalWebhook` |
| **Expert-запрос (PRO+EXPERT / ELITE)** | Apps Script → POST `/draft` | детальная карточка: биометрия + симптомы + AI-bullets (5–7) + Anketa-блок (если ELITE) + inline-кнопки `📝 Ответить` `🔄 Перевести` | `NUTRITIONIST_CHAT_ID` | `handleDraft` → renders + sendTelegram + KV `EXPERT_DRAFTS:draft:{request_id}` TTL 7д |
| **Inline-кнопка нажата нутрициологом** | Telegram callback_query → `/tg-webhook` | edit message + сохраняет состояние редактирования в KV `EXPERT_DRAFTS:editing:{chat_id}` (10 мин) | сам нутрициолог | `handleTgWebhook` → `handleTgCallback` |
| **Нутрициолог ответил текстом** | `handleTgMessage` (text after «📝 Ответить») | `translateReply()` → Apps Script `{action:'send_report'}` → клиенту email с PDF | клиент (через Apps Script + Brevo) | `handleTgMessage` |

**Идентификаторы:**
- Bot username: `@viael_backstage_bot`
- `NUTRITIONIST_CHAT_ID = 383599103` (хранится в Worker env, не в коде)
- Webhook URL Telegram → Worker: `https://interpreter.viaelcom.workers.dev/tg-webhook`

### 10.4 AI-анализ (handleAnalyze)

| Параметр | Значение |
|---|---|
| **URL** | `POST https://interpreter.viaelcom.workers.dev/` (root, без префикса) |
| **Method** | POST `application/json` |
| **Body** | `{ data: {…биометрия…}, lang: 'en'\|... }` |
| **Модель** | `claude-haiku-4-5-20251001` (Anthropic) |
| **max_tokens** | 1600 |
| **Cache control** | `cache_control: { type: 'ephemeral' }` на system-сообщение (5-минутный кэш) |
| **System prompt структура** | `SYSTEM_PROMPT` (статичная клиническая KB, ~1500 строк на русском) + per-request language directive: «весь твой ответ на {langName}» + glossary 12 языков + BMI/IMC/ИМТ маппинг |
| **User message** | `buildUserMessage(data, lang)` — структурированный summary биометрии и симптомов на русском |
| **Response** | `{ analysis: "..." }` — markdown текст на языке пользователя |
| **Запрос инициирует** | `fetchAIAnalysis(data, lang)` во всех 4 интерпретаторах (VIO + PRO + PRO+EXPERT + ELITE) после `showResults()` |
| **Fallback** | Если Claude упал — UI показывает «⚠ Не удалось получить анализ. Попробуйте позже» |

### 10.5 PDF-отчёт

**Локальный PDF (генерируется в браузере):**
- Кнопка `downloadPDF()` есть в `stepResult` всех 4 интерпретаторов
- Использует `html2pdf.js` или встроенный механизм печати браузера (см. конкретный файл)
- Сохраняется клиентом локально, на сервер не уходит

**PDF от нутрициолога (PRO+EXPERT / ELITE):**
- Не генерируется автоматически. Нутрициолог получает Expert-запрос (см. §10.3, ряд «Expert-запрос»), пишет ответ в TG-боте
- Ответ через `handleTgMessage` → Apps Script `action=send_report` → Apps Script собирает HTML/PDF (используя `GmailApp` + Docs) и отправляет клиенту через Gmail/Brevo
- Apps Script колонка G — JSON-массив дат отправленных PDF (счётчик лимита)

### 10.6 Zoom и календарь

**Zoom (ELITE-эксклюзив):**
- Кнопка `Запросить Zoom →` в блоке `#zoomBlock` (line 3098 `interpreter-elite.html`)
- Обработчик `requestZoom()` (line 3228) — отправляет запрос нутрициологу в TG
- **Условие показа:** блок скрыт по умолчанию (`display:none`), показывается по логике приложения (вероятно только для uk/ru — `[[project_ip_tariffs]]` память подтверждает «ELITE Zoom-встречи опц. для uk/ru»). **Проверить** реальную условную логику в JS — флаг к доразбору
- Zoom-ссылку и время нутрициолог отправляет вручную через TG/email — **не автоматизировано** (см. TODO §9)

**Календарь (программы, не ИП):**
- В `program-intake.html` есть `?calendar=1` режим с 21-дневной сеткой и слотами 09–19 UTC+2
- Клиент выбирает дату/время → POST `/schedule-session` → KV PROGRAM_INTAKES обновляется + TG-уведомление нутрициологу

### 10.7 Все секреты Worker'a (env variables)

> Задаются через `wrangler secret put <NAME>` — никогда не в `vars`/файлах. Список из `wrangler.jsonc` комментариев + grep по коду:

| Secret | Назначение | Используется в |
|---|---|---|
| `CLAUDE_API_KEY` | API-ключ Anthropic Claude для AI-анализа и AI-bullets | `handleAnalyze`, `generateAiBullets`, `translateReply` |
| `TELEGRAM_BOT_TOKEN` | Токен @viael_backstage_bot | `sendTelegram*`, `tg*` функции |
| `NUTRITIONIST_CHAT_ID` | `383599103` — chat нутрициолога для backstage-уведомлений | `sendTelegram` (default chat) |
| `BREVO_API_KEY` | API Brevo (ex-Sendinblue) для транзакционных писем | `sendEmail` |
| `APPS_SCRIPT_URL` | URL Google Apps Script web-app (валидация кодов, Expert-разборы, send_report) | `handleInterpreterPurchase`, `handleTgMessage`, и др. |
| `HOTMART_TOKEN` | Ожидаемое значение заголовка `x-hotmart-hottok` для проверки подлинности webhook'а | `handleHotmartWebhook` |

**KV namespaces** (заданы в `wrangler.jsonc`, не secret):
- `EXPERT_DRAFTS` (id `646385ffc4d445f2b530dc8270249765`) — TTL 7д для draft'ов + 10 мин для editing-state
- `PROGRAM_INTAKES` (id `f7e717d9bd6d4304aac8a28302b1dbfd`) — TTL 180д для intake-токенов программ

### 10.8 Проверка доставки (health check от 2026-05-30)

| Endpoint / Service | Тест | Результат |
|---|---|---|
| Worker root `https://interpreter.viaelcom.workers.dev/` | `GET /` | 404 (норма — root принимает только POST для AI) |
| `POST /` AI-анализ | `curl POST {data,lang:'en'}` | ✅ 200, возвращает живой Claude markdown |
| `POST /hotmart-webhook` | POST с пустым body + правильным token | 200 `{ok:true}` (skipped — нет event) |
| `POST /hotmart-webhook` с заведомо НЕВЕРНЫМ `x-hotmart-hottok` | `curl -H 'x-hotmart-hottok: wrong' …` | ✅ 401 `{ok:false,error:'invalid_token'}` (после установки секрета 2026-05-30 21:35) |
| `POST /hotmart-webhook` без заголовка `x-hotmart-hottok` | `curl …` | ✅ 401 — токен-валидация защищает endpoint |
| KV `PROGRAM_INTAKES.put` | косвенно — через `/intake-submit` (не тестировано через curl) | предполагается ОК — KV namespace привязан |
| KV `EXPERT_DRAFTS.put` | косвенно — через `/draft` | предполагается ОК |
| Brevo email | косвенно — через `handleInterpreterPurchase` после выдачи кода | предполагается ОК (BREVO_API_KEY должен быть установлен) |
| Telegram bot | не тестировано напрямую (требует токен) | предполагается ОК (бот в продакшне работает per [[project-program-bot]]) |

#### Заметки

1. ✅ **HOTMART_TOKEN секрет установлен и работает** (подтверждено 2026-05-30 21:35 серией curl-тестов: левый токен → 401, правильный `vial-hotmart-2026` → 200). Webhook защищён от спуфинга.

2. **`vial-claude-proxy` legacy worker всё ещё активен** (см. §8). Никто из кода на него не ходит, но он живёт. Можно удалить `wrangler delete vial-claude-proxy` для чистоты, если хочешь.

3. **Apps Script BACKSTAGE_DRAFT_URL** в `apps-script.js:40` — захардкожен. После любого изменения URL воркера нужно **вручную** пересохранить и задеплоить Apps Script (нет автодеплоя из репо). На 2026-05-30 значение корректное: `https://interpreter.viaelcom.workers.dev/draft`.

4. **Тестовые curl-запросы к `/hotmart-webhook` могут шуметь в TG-боте** если они проходят token-валидацию: с правильным `x-hotmart-hottok` + body `{"event":"PURCHASE_APPROVED"}` без productId Worker отправит «⚠ Hotmart: неизвестный product_id» нутрициологу. При диагностических curl-тестах либо посылай пустой body `{}` (skipped, без TG), либо предупреди нутрициолога.

### 10.10 Google Apps Script — проект и деплой

> Зафиксировано 2026-05-30 по скриншоту панели script.google.com.

| Параметр | Значение |
|---|---|
| **Имя проекта** | `Проект без названия` (untitled — не переименован) |
| **URL проекта** | `https://script.google.com/u/0/home/projects/1DY7E8HEMxBxAMAiR73F0fr0CY32X0qMp7N4pPg2HTVB_AUNZ_wCbJHE/edit` |
| **Project ID** | `1DY7E8HEMxBxAMAiR73F0fr0CY32X0qMp7N4pPg2HTVB_AUNZ_wCbJHE` |
| **Файл кода** | `Код.gs` (одна вкладка, ~всё содержимое `interpreter/apps-script.js` из репо) |
| **Манифест** | `appsscript.json` — см. ниже |
| **Библиотеки** | пусто (`Бібліотеки` слева — без записей) |
| **Сервисы** | пусто (`Сервіси` слева — без записей) |
| **Web-app URL (deploy)** | Хранится в Worker secret `APPS_SCRIPT_URL` (значение вида `https://script.google.com/macros/s/AKfycb…/exec`) |

**`appsscript.json` — манифест проекта:**

```json
{
  "timeZone": "Europe/Kyiv",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.external_request",
    "https://mail.google.com/",
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/drive"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
```

**Что значит этот манифест:**
- `timeZone: Europe/Kyiv` — все даты в Sheet (активация, истечение, история) записываются в киевском поясе
- `oauthScopes` — права аккаунта владельца, которые скрипт использует:
  - `/spreadsheets` — читать/писать в Google Sheet с кодами доступа
  - `/script.external_request` — `UrlFetchApp` для вызова Cloudflare Worker (`BACKSTAGE_DRAFT_URL`)
  - `mail.google.com/` — отправка писем через `GmailApp` (письма нутрициологу + клиенту)
  - `/documents` + `/drive` — генерация и сохранение PDF (Google Docs → PDF в Drive → ссылка в письме)
- `executeAs: USER_DEPLOYING` — скрипт выполняется от имени аккаунта, который сделал deploy (= владельца ящика `viaelcom@gmail.com`). Все письма уходят с этого ящика
- `access: ANYONE_ANONYMOUS` — endpoint Apps Script публичный, без токена. Защита — через токены в URL (validateCode принимает только зарегистрированные коды из Sheet)

**Процедура деплоя после правки `interpreter/apps-script.js` в репо:**

1. Скопировать всё содержимое `interpreter/apps-script.js` (из git репо)
2. Открыть проект: <https://script.google.com/u/0/home/projects/1DY7E8HEMxBxAMAiR73F0fr0CY32X0qMp7N4pPg2HTVB_AUNZ_wCbJHE/edit>
3. Открыть файл `Код.gs` → выделить всё (Cmd+A) → вставить
4. **Deploy → Manage deployments → выбрать существующий deployment → ✏ Edit → Version: New version → Deploy**
5. URL deployment не меняется (тот же `APPS_SCRIPT_URL` в Worker остаётся валидным)

> ⚠ Если случайно создашь **новый** deployment вместо «New version» существующего — получишь новый URL, и нужно будет обновить `APPS_SCRIPT_URL` секрет в Worker (`wrangler secret put APPS_SCRIPT_URL`). Всегда выбирай «New version» у уже существующего deployment.

### 10.9 Оплата Hotmart → код доступа

**1. Webhook URL** (настраивается в Hotmart panel для каждого product_id):
```
https://interpreter.viaelcom.workers.dev/hotmart-webhook
```
Header: `x-hotmart-hottok: vial-hotmart-2026` (на 2026-05-30 проверка может быть отключена — см. красный флаг §10.8).

**2. product_id → tier mapping** (Worker `HOTMART_PRODUCTS`, lines 252–270):

| product_id | Тариф | Цена | Code prefix (из `code-generator.html`) |
|---|---|---|---|
| `7838739` | PRO | $29/мес | **`VL-P-XXXXXXXX`** |
| `7838826` | EXPERT | €79/мес | **`VL-X-XXXXXXXX`** |
| `7838876` | ELITE-8W | €390 | **`VL-8-XXXXXXXX`** |
| `7838925` | ELITE-12W | €590 | **`VL-12-XXXXXXXX`** |

> Префиксы — `VL-P`, `VL-X`, `VL-8`, `VL-12` (НЕ `VL-E-`/`VL-L8-`/`VL-L12-` — последние были предположением, не реальностью). См. `interpreter/code-generator.html:157`.

**3. Что происходит после успешной оплаты ИП:**

```
Hotmart POST /hotmart-webhook  (x-hotmart-hottok)
        │
        ▼ handleHotmartWebhook валидирует токен (если HOTMART_TOKEN установлен)
        │   проверяет event === 'PURCHASE_APPROVED'
        │   detectLangFromHotmart(data) — определяет язык клиента (12 опций)
        │   HOTMART_PRODUCTS[productId] → tier
        │
        ▼ handleInterpreterPurchase  (если product.type === 'interpreter')
        │   1) POST APPS_SCRIPT_URL {action:'assign_code', tier:'PRO'}
        │   2) Apps Script handleAssignCode — ищет первую FREE-строку с этим tier
        │      → меняет статус на ASSIGNED, ставит timestamp
        │      → возвращает {ok:true, code:'VL-P-AB12CD34'}
        │      → если нет FREE кодов: {ok:false, reason:'no_codes_available'}
        │
        ▼ Если код выдан:
        │   • sendTelegram → карточка покупки нутрициологу
        │   • sendEmail (Brevo) → клиенту: тариф, код, ссылка на ИП
        │
        ▼ Если кодов нет:
            • sendTelegram → 🚨 алерт «КОДЫ {TIER} ЗАКОНЧИЛИСЬ»
            • email клиенту НЕ отправляется (клиент платит, но кода нет — критично!)
```

**4. Где хранится код** (после генерации в `code-generator.html` → CSV → Google Sheets):
- Google Sheet (один лист), колонки: `A=Код · B=Тариф · C=Статус · D=Дата активации · E=Истечение · F=Expert-history · G=PDF-history · H=Onboarding-JSON`
- Статусы: `FREE` (свободен) → `ASSIGNED` (выдан клиенту, ещё не активен) → `ACTIVE` (клиент ввёл) → `EXPIRED` (срок вышел)

**5. Доставка клиенту:**
- Email от Brevo с темой типа `VIA-L Interpreter PRO — your access code` (12-язычные шаблоны в `buildInterpreterEmailBody`)
- Sender: `viaelcom@gmail.com` (через Brevo)
- Письмо содержит: код, ссылку «Open Interpreter», базовые инструкции
- Hotmart также показывает страницу подтверждения после оплаты — это отдельный канал, не от нас

**6. Ввод кода клиентом:**
- На любой странице интерпретатора (`interpreter-vio/pro/pro-expert/elite.html`) первый экран — gate с полем `gateInput`
- Кнопка «Увійти →» вызывает `checkCode()`:
  ```
  POST APPS_SCRIPT_URL?code=VL-P-AB12CD34
  → Apps Script validateCode (apps-script.js:229+)
    • FREE/ASSIGNED → переводит в ACTIVE, ставит expiry (30/56/84 дня)
    • ACTIVE + срок не вышел → возвращает meta (плана, лимиты, onboarding_required)
    • ACTIVE + истёк → переводит в EXPIRED, возвращает reason:'expired'
    • EXPIRED → reason:'expired'
    • нет в Sheet → reason:'invalid'
  ```
- На основе ответа: либо `gateUnlock(plan, code)` (показывает рабочий экран), либо `gateError(reason)` (показывает локализованное сообщение об ошибке — `gate_err_invalid`/`gate_err_used`/`gate_err_expired`/`gate_err_network`)

**7. DEV-коды для тестирования** (обходят Apps Script, не записываются в Sheet):

| Интерпретатор | DEV-коды |
|---|---|
| PRO | `VIAL-PRO-2024` |
| PRO+EXPERT | `VIAL-EXPERT-2024` (без Анкеты) · `VIAL-EXPERT-ONB-2024` (с Анкетой) |
| ELITE | `VIAL-ELITE-2024` · `VIAL-ELITE-8W` · `VIAL-ELITE-12W` |

DEV-коды также допущены в Apps Script (`apps-script.js:43`) — там они получают плейсхолдер-email для send_report flow.

**8. Что если код:**
- **Неверный** (нет в Sheet) → `reason:'invalid'` → UI показывает «Code not found. Check your email.» (локализовано на 12 языках, ключ `gate_err_invalid`)
- **Уже использован** (status=ACTIVE с истёкшим сроком) → `reason:'expired'` → «Your subscription has expired. Please renew.» (`gate_err_expired`)
- **Истёк срок** (status=EXPIRED) → то же сообщение `gate_err_expired`
- **Сетевая ошибка** → `reason:'network'` → «Connection error. Please try again.» (`gate_err_network`)

(Кейса «уже использован но активен» нет — код переходит из FREE/ASSIGNED сразу в ACTIVE при первом входе, повторный вход с тем же кодом работает пока ACTIVE.)

---

## 11. КАБИНЕТ СПЕЦИАЛИСТА → ПЛАТФОРМА (CRM на D1)

Рабочее место специалиста — «1С, только лёгкое». **Всё досье клиента собирается и
разбирается В КАБИНЕТЕ, а не в Telegram.** Источник правды = кабинет; Telegram = слой
уведомлений. Модель-спека кабинета: [`docs/CABINET-MODEL.md`](docs/CABINET-MODEL.md).

С 2026-06-06 кабинет вырос в **платформу для многих профильных специалистов** (нутрициолог,
гинеколог, эндокринолог, андролог…). Один кабинет, у каждого специалиста — свой вход, свои
пациенты, свой язык. Интерфейс на **12 языках**, ставится как приложение (**PWA**), подстроен
под профиль. **Источник правды и все детали платформы (офлайн §1–9 + онлайн §10) — в одной
папке [`docs/`](docs/README.md), файл [`docs/PLATFORM-MODEL.md`](docs/PLATFORM-MODEL.md).**
Здесь, в архитектуре, держим только указатель — детали не дублируем.

### 11.1 Где что лежит

| Что | Где |
|---|---|
| Фронт кабинета (1 файл, всё inline) | [`cabinet/index.html`](cabinet/index.html) |
| Бэкенд (маршруты `/cabinet/*`, ингесты, cron) | [`interpreter/cloudflare-worker.js`](interpreter/cloudflare-worker.js) |
| Схема БД | [`interpreter/cabinet-schema.sql`](interpreter/cabinet-schema.sql) |
| Хранилище | Cloudflare **D1** `vial-cabinet` (id `b4ee9324…`, биндинг `env.DB`) |
| Сессии входа / лиды / связки | KV `EXPERT_DRAFTS` (`cabinet_sess:*`, `cal_lead:*`, `code_topic:*`, `care_client:*`) |
| URL воркера | `https://interpreter.viaelcom.workers.dev` |
| URL кабинета | `https://via-l.com/cabinet/` (GitHub Pages) |

### 11.2 Модель данных (D1 `clients`)

Одна таблица `clients`: колонки-«шапка» (`code` PK, `name`, `email`, `tg`, `phone`,
`lang`, `product`, `program`, `tier`, `price`, `format`, `duration_weeks`, `start_date`,
`end_date`, `status`, `gender`, `age`, `phase`, `created_at`, `updated_at`) + **JSON-колонка
`data`** со всем досье вкладок: `data.anketa`, `data.biometrics[]`, `data.schedule[]`,
`data.breakdowns[]`, `data.messages[]`, `data.protocol[]`, `data.labs`, `data.notes[]`,
`data.marks`, `data.payment`, `data.last_data_nudge`.

**`code` — сквозной ключ** (тот же у оплаты, анкеты, ТГ-топика). Фронт оперирует `c.id`;
для карточек из воронки `cabinetRowToClient` подставляет `id = data.id || code` — иначе
анкетные карточки не открывались (баг закрыт). В базу основателя попадают **оплаченные**:
сайт-программы (Разовая/8нед/12нед) + ИП **EXPERT/ELITE** (НЕ VIO/PRO). **Платформа добавила**:
колонку **`specialist_id`** (чей это пациент; DEFAULT 1 = основатель) — и пациент внешнего
специалиста заводит карточку, когда **подключается по реф-коду** (§11.8). Отдельная таблица
**`specialists`** (см. §11.8). Поля платформы в `data`: `data.sharing`/`data.consent` (согласие
пациента на передачу данных).

### 11.3 Как клиент попадает в кабинет (3 источника, все по `code`)

1. **Оплата** (Hotmart webhook) → `cabinetUpsertFromPayment`: карточка рождается сразу,
   `status='new'`. Формат/длительность выводятся из тарифа+языка (`cabinetTariffMeta`):
   разовая=`once`/1нед; 8-12нед uk/ru=`zoom`, иначе `pdf`; EXPERT=`pdf`/4нед;
   ELITE uk/ru=`zoom`, иначе `pdf`. Ключ: token (программы) / код доступа (ИП).
   Реальная сумма — в `data.payment`.
2. **Анкета** (`deliverAnketa` / `deliverAnketaProgram`) → до-обогащает ту же карточку:
   `data.anketa = {answers, summary (ИИ-сводка), submitted_at, lang}`.
3. **Прохождение ИП** (`handleAnalyze`, фронты pro-expert/elite шлют `code`) →
   `cabinetIngestIpAnalysis` (фоном, `ctx.waitUntil`): добавляет недельный срез
   биометрики (hrv/rhr/weight) + лог ИИ-разбора (`source:'ip'`, текст+метрики).
   **UPDATE-only** — если карточки нет (VIO/PRO/аноним), запись пропускается.

Плюс **Cal.com** (`handleCalWebhook`): реальная бронь по email → `cabinetIngestCalBooking`
пишет в `data.schedule` (`source:'cal'`, `cal_uid`; перенос обновляет, отмена помечает
`cancelled`). Бронь без карточки (15-мин знакомство до оплаты) → лид в KV `cal_lead:*`.

### 11.4 Маршруты воркера (все POST, Bearer-токен кроме auth)

| Маршрут | Назначение |
|---|---|
| `/cabinet-auth` | вход: **логин+пароль** по `specialists` (PBKDF2) ИЛИ владелец по `CABINET_PASS` (логин пустой) → токен `cabinet_sess:*` `{id,role}` (TTL 12ч, rate-limit 8/10мин/IP); отдаёт `role`,`lang`,`specialty` |
| `/cabinet/clients` | список карточек: владелец — все, специалист — только `specialist_id=свой`; отдаёт `role`,`specialty` |
| `/cabinet/save` | upsert карточки по `code` (специалист сохраняет только своих; пишет `specialist_id`) |
| `/cabinet/delete` | удалить карточку (проверка `cabinetOwns` — чужого нельзя) |
| `/cabinet/ai-draft` | ИИ-черновик ответа на **языке специалиста** (Haiku/Sonnet по языку), контекст анкета+биометрика+сообщения; `cabinetOwns` |
| `/cabinet/translate` | перевод текста на язык вошедшего (кнопки «Перевести»; движок `careTranslate`) |
| `/cabinet/leads` | будущие знакомства-лиды (Cal.com без карточки) — **только owner** |
| `/cabinet/specialists` | **(owner)** список специалистов + счётчик пациентов |
| `/cabinet/specialist-save` | **(owner)** создать/править специалиста (пароль→PBKDF2; уникальность login/ref_code) |
| `/cabinet/specialist-delete` | **(owner)** удалить (нельзя №1; нельзя с пациентами) |
| `/specialist/connect` | **(публичный)** пациент: реф-код+email+согласие → карточка под `specialist_id`, код пациента `P+6` |
| `/specialist/unlink` | **(публичный)** пациент отзывает согласие (`sharing=false`, `specialist_id=NULL`) |
| `/specialist-access-webhook` | **(Hotmart)** абонплата специалиста по email → `access_status`/`access_paid_until` |

### 11.5 Интерфейс кабинета (`cabinet/index.html`)

Два **вида** (переключатель в шапке, БЕЗ отдельных страниц — общий вход/данные):
- **👥 Клиенты** — sidebar (поиск имя/email/код/программа + фильтр статуса + сортировка,
  группировка по статусу с счётчиками, пагинация 25) и карточка с вкладками:
  **Обзор** (живая сводка: прогресс сессий, недель биометрики, анкета, переписка + «нужен
  ответ»; профиль с расчётным окончанием; ближайшая точка; последняя биометрика; ИИ-сводка),
  **Протокол**, **Анализы**, **Заметки**, **Анкета**, **Биометрия** (нед 1/4/8 выделены),
  **Сессии** (план+факт, авто-расписание от start_date, метка 📅 Cal у реальных броней),
  **Разборы** (ручные + 📲 ИП с раскрывающимся текстом), **Переписка** (лог + ⚡ИИ-черновик
  → «В чат клиента»; кнопка ТГ-топика убрана 2026-10-03). Глобальный маркер-инструмент (заливка/цвет текста) в шапке.
- **📅 Календарь** — агенда всех встреч (Сегодня/Завтра/Неделя/Позже) из расписаний всех
  карточек, клик → карточка; отдельная секция **🤝 Знакомства** (лиды Cal.com).
- **🩺 Специалисты** (только владелец) — управление специалистами (см. §11.8).

**Локализация (12 языков):** переключатель языка в шапке; движок i18n — словарь `T`
(key-major), `t()`/`tl()`, `applyI18n()` по атрибутам `data-i18n`/`-ph`/`-title`; язык по
умолчанию = язык вошедшего специалиста (`localStorage` помнит ручной выбор), фолбэк на ru.
Локализованы интерфейс, все вкладки и **PDF-отчёт** (`generatePDF` — на языке пациента).
**Вид под профиль:** `applyTabProfile()` скрывает «Протокол»/«Анализы» всем, кроме нутрициолога.
**PWA:** `cabinet/manifest.json` + `icon.svg` + `sw.js` → кабинет ставится как приложение
(кнопка «📲 Установить» / iOS-подсказка на входе).

### 11.6 Бот: автоматизация (Cron + забота)

**Cron Trigger** `0 9 * * *` (09:00 UTC ≈ 11–12 ЕС), `scheduled()` → `runDailyReminders`:
обходит активные карточки, шлёт клиенту в ТГ-личку (через care-бота, с переводом
`careTranslate` на язык клиента) + копию в топик нутрициолога. Триггеры: Zoom за 24ч и в
день встречи; для ИП — заботливо зовёт **пройти шаги в интерпретаторе** со ссылкой по
тарифу (`ipLinkFor`); «нет данных ≥5 дней» — мягкий пинг. Дедуп — пометки в карточке
(`reminded_24h`/`reminded_day`/`last_data_nudge`). Писать можно только тем, кто нажал
`/start` у care-бота (правило Telegram).

**ЗАБОТА — главная ценность бота VIA-L.** Все КЛИЕНТСКИЕ тексты (напоминания +
`/cabinet/ai-draft`) — тёплые, поддерживающие, без давления. Внутренние тексты для
нутрициолога (сводки/аналитика) — сухая конкретика.

### 11.7 Деплой и push (важно!)

- **Фронт кабинета** `cabinet/index.html` → деплоится как весь сайт: **`git push origin main`**
  = деплой на `via-l.com/cabinet/` (GitHub Pages, ~1–2 мин). Отдельного «залить» нет.
- **Воркер** `interpreter/cloudflare-worker.js` (вся логика `/cabinet/*`, ингесты, cron) →
  **`cd interpreter && wrangler deploy`** (домен `interpreter.viaelcom.workers.dev`). Push в
  git воркер НЕ деплоит — нужен `wrangler deploy` отдельно. Cron-триггер регистрируется при
  деплое (в выводе видно `schedule: 0 9 * * *`).
- **Порядок при правке обоих:** правка → `node --input-type=module < cloudflare-worker.js`
  (синтаксис-чек воркера) и проверка inline-JS кабинета → `wrangler deploy` → `git push`.
- **Секреты** (репо публичный, только `wrangler secret put NAME`): `CABINET_PASS` (запасной
  вход владельца). Остальные общие с ИП — см. §10.7. БД-миграции (`wrangler d1 execute
  vial-cabinet --remote --file=…`): `cabinet-schema.sql` (база `clients`), `cabinet-step1-specialists.sql`
  (таблица `specialists` + `specialist_id` + запись №1), `cabinet-step4-specialist-email.sql` (email).

### 11.8 Платформа для многих специалистов — ОФЛАЙН-модель

**Замысел.** ИП — инструмент для **смежных специалистов офлайн-приёма** (гинеколог,
эндокринолог, андролог…), которые ведут СВОИХ местных пациентов. Специалист рекомендует
пациенту гаджет → пациент покупает **подписку на приложение ИП** (App Store / Google Play) →
**подключается к специалисту** → специалист ведёт его из кабинета (биометрия + ИИ-разборы).
Живой эксперт для пациента = его собственный врач; платформа даёт инструмент. **EXPERT/ELITE
остаются личной воронкой основателя** (иначе два эксперта на одном пациенте).

**Три денежных потока — через платформу идёт только один:** пациент платит магазину за
приложение; пациент платит специалисту напрямую по его расценкам (мимо нас); **специалист
платит нам абонплату за доступ** (`/specialist-access-webhook` → `access_status`; cron
`expireSpecialistAccess` закрывает вход при просрочке, данные сохраняются).

**Сущность `specialists`** (D1): `id`, `name`, `login`, `email`, `pass_hash` (PBKDF2 `salt:hash`),
`lang` (рабочий язык = язык интерфейса), `specialty` (профиль → какие вкладки видны), `role`
(`specialist`/`owner`), `ref_code` («код клиники»), `access_status`/`access_paid_until`, `status`.
Запись №1 = основатель (`owner`, `nutritionist`, `ref_code` FOUNDER). Создаются/правятся из
панели «🩺 Специалисты» (только owner).

**Алгоритм «специалист заводит пациента» (по согласию):** у пациента уже куплено приложение ИП
→ он вводит **код специалиста** (`ref_code`) и даёт **согласие на передачу данных** → в кабинете
специалиста авто-появляется карточка (`specialist_id`, `data.consent`), а каждый ИП-разбор пациента
сам течёт в неё по уже работающему ингесту (`cabinetIngestIpAnalysis` по коду). Отзыв согласия
(`/specialist/unlink`) → `sharing=false` (новые разборы не пишутся), `specialist_id=NULL`.

**Вход и видимость:** `/cabinet-auth` принимает логин+пароль специалиста (или `CABINET_PASS` =
владелец); сессия помнит `{id,role}`; `/cabinet/clients` отдаёт владельцу всех, специалисту —
только своих (`specialist_id`); `cabinetOwns` не даёт открыть/править/удалить чужого. Лиды
знакомств — только владельцу.

**Мост перевода (для офлайн почти не нужен — врач и пациент чаще на одном языке; станет ядром
в онлайн-модели):** анкета/входящие переводятся на язык специалиста кнопкой «🌐 Перевести»
(`/cabinet/translate`); ИИ-черновик генерится на языке специалиста; при отправке текст
авто-переводится на язык пациента. Движок — `careTranslate` (he/ja/ko через Sonnet).

**Что осталось (не в проде):** экран в приложении, где пациент вводит код специалиста (бэкенд
`/specialist/connect` готов — ждёт UI приложения пациента, спека [`docs/MOBILE-APP-MODEL.md`]
(docs/MOBILE-APP-MODEL.md)); подключить реальный платёжный продукт абонплаты в Hotmart на
`/specialist-access-webhook` (пока абонплата управляется вручную в панели). **Онлайн-модель**
(специалист ведёт пациентов по миру удалённо, как основатель в EXPERT/ELITE; пациент на PRO,
оба платят нам) — описана в [`docs/PLATFORM-MODEL.md` §10](docs/PLATFORM-MODEL.md).

---

*Связанные документы: [`CLAUDE.md`](CLAUDE.md) (правила работы с репозиторием),
[`docs/CABINET-MODEL.md`](docs/CABINET-MODEL.md) (модель кабинета),
[`docs/PLATFORM-MODEL.md`](docs/PLATFORM-MODEL.md) (платформа для многих специалистов),
[`docs/MOBILE-APP-MODEL.md`](docs/MOBILE-APP-MODEL.md) (приложение пациента — слепок 1),
[`interpreter/ARCHITECTURE.md`](interpreter/ARCHITECTURE.md) (детали ИП),
[`interpreter/knowledge-base.md`](interpreter/knowledge-base.md) (клиническая база).*
